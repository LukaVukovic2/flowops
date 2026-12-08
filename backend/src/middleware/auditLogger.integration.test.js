/**
 * Integration tests for Audit Logger Middleware
 * Tests the middleware integration with routes and actual audit logging
 * Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6
 */

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import express from 'express';
import request from 'supertest';
import { auditLog, auditAuthAttempt, auditTicketStatusChange } from './auditLogger.js';
import supabase from '../config/database.js';

describe('Audit Logger Middleware Integration', () => {
  let app;
  let testAuditLogId;

  before(async () => {
    // Create test Express app
    app = express();
    app.use(express.json());

    // Test route with audit logging
    app.post('/test/login', auditAuthAttempt(), (req, res) => {
      res.status(200).json({
        user: { id: 'test-user-123' },
        token: 'test-token'
      });
    });

    app.patch('/test/ticket/:id/status', auditTicketStatusChange(), (req, res) => {
      res.status(200).json({ success: true });
    });

    app.post('/test/action', auditLog({
      actionType: 'test.action',
      resourceType: 'test_resource',
      getResourceId: (req, res, body) => 'resource-456'
    }), (req, res) => {
      res.status(201).json({ id: 'resource-456', created: true });
    });
  });

  after(async () => {
    // Clean up test audit logs
    if (testAuditLogId) {
      await supabase
        .from('audit_logs')
        .delete()
        .eq('id', testAuditLogId);
    }
  });

  it('should log authentication attempt to database', async () => {
    const response = await request(app)
      .post('/test/login')
      .send({ email: 'test@example.com', password: 'password' })
      .expect(200);

    // Wait for async audit logging to complete
    await new Promise(resolve => setTimeout(resolve, 100));

    // Query the audit logs table
    const { data: auditLogs, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('action_type', 'auth.login_attempt')
      .order('created_at', { ascending: false })
      .limit(1);

    assert.ok(!error, 'Should query audit logs without error');
    assert.ok(auditLogs && auditLogs.length > 0, 'Should have audit log entry');

    const auditLog = auditLogs[0];
    testAuditLogId = auditLog.id;

    assert.strictEqual(auditLog.action_type, 'auth.login_attempt');
    assert.strictEqual(auditLog.resource_type, 'user');
    assert.strictEqual(auditLog.resource_id, 'test-user-123');
    assert.ok(auditLog.details.email === 'test@example.com');
    assert.ok(auditLog.details.success === true);
    assert.ok(auditLog.created_at);
  });

  it('should log ticket status change to database', async () => {
    const response = await request(app)
      .patch('/test/ticket/ticket-789/status')
      .send({ status: 'Riješena' })
      .expect(200);

    // Wait for async audit logging to complete
    await new Promise(resolve => setTimeout(resolve, 100));

    // Query the audit logs table
    const { data: auditLogs, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('action_type', 'ticket.status_changed')
      .order('created_at', { ascending: false })
      .limit(1);

    assert.ok(!error, 'Should query audit logs without error');
    assert.ok(auditLogs && auditLogs.length > 0, 'Should have audit log entry');

    const auditLog = auditLogs[0];

    assert.strictEqual(auditLog.action_type, 'ticket.status_changed');
    assert.strictEqual(auditLog.resource_type, 'ticket');
    assert.strictEqual(auditLog.resource_id, 'ticket-789');
    assert.strictEqual(auditLog.details.newStatus, 'Riješena');
  });

  it('should capture IP address and user agent', async () => {
    const response = await request(app)
      .post('/test/action')
      .set('User-Agent', 'Test-Agent/1.0')
      .send({ data: 'test' })
      .expect(201);

    // Wait for async audit logging to complete
    await new Promise(resolve => setTimeout(resolve, 100));

    // Query the audit logs table
    const { data: auditLogs, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('action_type', 'test.action')
      .order('created_at', { ascending: false })
      .limit(1);

    assert.ok(!error, 'Should query audit logs without error');
    assert.ok(auditLogs && auditLogs.length > 0, 'Should have audit log entry');

    const auditLog = auditLogs[0];

    assert.ok(auditLog.ip_address, 'Should have IP address');
    assert.ok(auditLog.user_agent.includes('Test-Agent'), 'Should have user agent');
  });

  it('should include request details in audit log', async () => {
    const response = await request(app)
      .post('/test/action')
      .send({ data: 'test' })
      .expect(201);

    // Wait for async audit logging to complete
    await new Promise(resolve => setTimeout(resolve, 100));

    // Query the audit logs table
    const { data: auditLogs, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('action_type', 'test.action')
      .order('created_at', { ascending: false })
      .limit(1);

    assert.ok(!error, 'Should query audit logs without error');
    assert.ok(auditLogs && auditLogs.length > 0, 'Should have audit log entry');

    const auditLog = auditLogs[0];

    assert.strictEqual(auditLog.details.statusCode, 201);
    assert.strictEqual(auditLog.details.method, 'POST');
    assert.ok(auditLog.details.path.includes('/test/action'));
    assert.strictEqual(auditLog.details.success, true);
  });
});
