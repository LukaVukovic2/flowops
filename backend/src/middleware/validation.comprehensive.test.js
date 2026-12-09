/**
 * Comprehensive Validation Tests
 * Tests input validation across all API endpoints
 * Requirements: 9.6, 11.1, 11.2, 11.3, 20.1
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import supabase from '../config/database.js';
import { hashPassword } from '../utils/password.js';

describe('Comprehensive Input Validation Tests', () => {
  let adminToken;
  let technicianToken;
  let userToken;
  let testUserId;
  let testTicketId;
  let testAnnouncementId;
  let testAssetId;
  let testWorkflowId;
  let testCategoryId;

  beforeAll(async () => {
    // Create test users with different roles
    const hashedPassword = await hashPassword('TestPass123!');

    // Create administrator
    const { data: admin, error: adminError } = await supabase
      .from('users')
      .insert([
        {
          email: 'admin-validation@test.com',
          password_hash: hashedPassword,
          role: 'Administrator',
          first_name: 'Admin',
          last_name: 'Test',
        },
      ])
      .select()
      .single();

    if (adminError) throw new Error(`Failed to create admin: ${adminError.message}`);

    // Create technician
    const { data: technician, error: techError } = await supabase
      .from('users')
      .insert([
        {
          email: 'tech-validation@test.com',
          password_hash: hashedPassword,
          role: 'Tehničar',
          first_name: 'Tech',
          last_name: 'Test',
        },
      ])
      .select()
      .single();

    if (techError) throw new Error(`Failed to create technician: ${techError.message}`);

    // Create regular user
    const { data: user, error: userError } = await supabase
      .from('users')
      .insert([
        {
          email: 'user-validation@test.com',
          password_hash: hashedPassword,
          role: 'Registrirani_Korisnik',
          first_name: 'User',
          last_name: 'Test',
        },
      ])
      .select()
      .single();

    if (userError) throw new Error(`Failed to create user: ${userError.message}`);

    testUserId = user.id;

    // Get tokens
    const adminRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin-validation@test.com', password: 'TestPass123!' });
    adminToken = adminRes.body.token;

    const techRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'tech-validation@test.com', password: 'TestPass123!' });
    technicianToken = techRes.body.token;

    const userRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'user-validation@test.com', password: 'TestPass123!' });
    userToken = userRes.body.token;

    // Create test data
    const { data: category } = await supabase
      .from('announcement_categories')
      .insert([{ name: 'Test Category Validation', description: 'Test' }])
      .select()
      .single();
    testCategoryId = category.id;

    const { data: announcement } = await supabase
      .from('announcements')
      .insert([
        {
          title: 'Test Announcement',
          content: 'Test content',
          author_id: technician.id,
          category_id: testCategoryId,
        },
      ])
      .select()
      .single();
    testAnnouncementId = announcement.id;

    const { data: ticket } = await supabase
      .from('tickets')
      .insert([
        {
          title: 'Test Ticket',
          description: 'Test description',
          creator_id: user.id,
          status: 'Novi',
        },
      ])
      .select()
      .single();
    testTicketId = ticket.id;

    const { data: asset } = await supabase
      .from('assets')
      .insert([
        {
          name: 'Test Asset',
          type: 'Hardware',
          status: 'Active',
        },
      ])
      .select()
      .single();
    testAssetId = asset.id;
  });

  afterAll(async () => {
    // Cleanup test data
    if (testWorkflowId) {
      await supabase.from('workflow_rules').delete().eq('id', testWorkflowId);
    }
    if (testAssetId) {
      await supabase.from('assets').delete().eq('id', testAssetId);
    }
    if (testTicketId) {
      await supabase.from('tickets').delete().eq('id', testTicketId);
    }
    if (testAnnouncementId) {
      await supabase.from('announcements').delete().eq('id', testAnnouncementId);
    }
    if (testCategoryId) {
      await supabase.from('announcement_categories').delete().eq('id', testCategoryId);
    }
    await supabase.from('users').delete().eq('email', 'admin-validation@test.com');
    await supabase.from('users').delete().eq('email', 'tech-validation@test.com');
    await supabase.from('users').delete().eq('email', 'user-validation@test.com');
  });

  describe('Authentication Endpoints Validation', () => {
    it('should reject registration with invalid email', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'not-an-email',
          password: 'TestPass123!',
          firstName: 'Test',
          lastName: 'User',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject registration with short password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          email: 'newuser@test.com',
          password: 'short',
          firstName: 'Test',
          lastName: 'User',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject login with missing fields', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'test@test.com',
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject login with invalid email format', async () => {
      const res = await request(app).post('/api/v1/auth/login').send({
        email: 'invalid-email',
        password: 'password',
      });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('Ticket Endpoints Validation', () => {
    it('should reject ticket creation with missing title', async () => {
      const res = await request(app)
        .post('/api/v1/tickets')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          description: 'Test description',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject ticket creation with invalid priority', async () => {
      const res = await request(app)
        .post('/api/v1/tickets')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Test Ticket',
          description: 'Test description',
          priority: 'InvalidPriority',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject ticket update with invalid status', async () => {
      const res = await request(app)
        .patch(`/api/v1/tickets/${testTicketId}/status`)
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({
          status: 'InvalidStatus',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject ticket operations with invalid UUID', async () => {
      const res = await request(app)
        .get('/api/v1/tickets/not-a-uuid')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject comment creation with empty content', async () => {
      const res = await request(app)
        .post(`/api/v1/tickets/${testTicketId}/comments`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          content: '',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('Announcement Endpoints Validation', () => {
    it('should reject announcement creation with missing title', async () => {
      const res = await request(app)
        .post('/api/v1/announcements')
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({
          content: 'Test content',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject announcement with invalid image URL', async () => {
      const res = await request(app)
        .post('/api/v1/announcements')
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({
          title: 'Test Announcement',
          content: 'Test content',
          imageUrl: 'not-a-url',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject category creation with missing name', async () => {
      const res = await request(app)
        .post('/api/v1/announcements/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          description: 'Test description',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject category with invalid color format', async () => {
      const res = await request(app)
        .post('/api/v1/announcements/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Category',
          color: 'not-a-color',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('Asset Endpoints Validation', () => {
    it('should reject asset creation with missing name', async () => {
      const res = await request(app)
        .post('/api/v1/assets')
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({
          type: 'Hardware',
          status: 'Active',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject asset with invalid type', async () => {
      const res = await request(app)
        .post('/api/v1/assets')
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({
          name: 'Test Asset',
          type: 'InvalidType',
          status: 'Active',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject asset with invalid status', async () => {
      const res = await request(app)
        .post('/api/v1/assets')
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({
          name: 'Test Asset',
          type: 'Hardware',
          status: 'InvalidStatus',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject asset with invalid date format', async () => {
      const res = await request(app)
        .post('/api/v1/assets')
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({
          name: 'Test Asset',
          type: 'Hardware',
          status: 'Active',
          purchaseDate: 'not-a-date',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('Workflow Endpoints Validation', () => {
    it('should reject workflow creation with missing name', async () => {
      const res = await request(app)
        .post('/api/v1/workflows')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          triggerType: 'ticket_created',
          triggerConfig: {},
          actions: [],
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject workflow with invalid trigger type', async () => {
      const res = await request(app)
        .post('/api/v1/workflows')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Workflow',
          triggerType: 'invalid_trigger',
          triggerConfig: {},
          actions: [{ type: 'send_notification', config: {} }],
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject workflow with empty actions array', async () => {
      const res = await request(app)
        .post('/api/v1/workflows')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Workflow',
          triggerType: 'ticket_created',
          triggerConfig: {},
          actions: [],
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject workflow toggle with missing isEnabled', async () => {
      // First create a workflow
      const createRes = await request(app)
        .post('/api/v1/workflows')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Workflow for Toggle',
          triggerType: 'ticket_created',
          triggerConfig: {},
          actions: [{ type: 'send_notification', config: { recipientRole: 'Tehničar' } }],
        });

      testWorkflowId = createRes.body.id;

      const res = await request(app)
        .patch(`/api/v1/workflows/${testWorkflowId}/toggle`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('User Management Endpoints Validation', () => {
    it('should reject role change with invalid role', async () => {
      const res = await request(app)
        .patch(`/api/v1/users/${testUserId}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          role: 'InvalidRole',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject password reset with short password', async () => {
      const res = await request(app)
        .patch(`/api/v1/users/${testUserId}/reset-password`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          newPassword: 'short',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject user operations with invalid UUID', async () => {
      const res = await request(app)
        .get('/api/v1/users/not-a-uuid')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('Query Parameter Validation', () => {
    it('should reject invalid page number', async () => {
      const res = await request(app)
        .get('/api/v1/tickets?page=0')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject invalid limit value', async () => {
      const res = await request(app)
        .get('/api/v1/tickets?limit=1000')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject invalid date format', async () => {
      const res = await request(app)
        .get('/api/v1/tickets?fromDate=not-a-date')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject invalid UUID in filters', async () => {
      const res = await request(app)
        .get('/api/v1/tickets?assigneeId=not-a-uuid')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('SQL Injection Prevention', () => {
    it('should prevent SQL injection in ticket title', async () => {
      const res = await request(app)
        .post('/api/v1/tickets')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: "'; DROP TABLE tickets; --",
          description: 'Test description',
        });

      // Should succeed (parameterized queries prevent injection)
      // but the data should be stored as-is
      expect([200, 201]).toContain(res.status);

      // Verify tickets table still exists
      const checkRes = await request(app)
        .get('/api/v1/tickets')
        .set('Authorization', `Bearer ${userToken}`);

      expect(checkRes.status).toBe(200);
    });

    it('should prevent SQL injection in filters', async () => {
      const res = await request(app)
        .get("/api/v1/tickets?status='; DROP TABLE tickets; --")
        .set('Authorization', `Bearer ${userToken}`);

      // Should return error or empty results, not crash
      expect([200, 400]).toContain(res.status);
    });
  });

  describe('XSS Prevention', () => {
    it('should handle XSS attempts in ticket description', async () => {
      const xssPayload = '<script>alert("XSS")</script>';
      const res = await request(app)
        .post('/api/v1/tickets')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'XSS Test',
          description: xssPayload,
        });

      expect([200, 201]).toContain(res.status);

      // Verify the script tag is stored as-is (frontend should escape it)
      const getRes = await request(app)
        .get(`/api/v1/tickets/${res.body.id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(getRes.body.description).toBe(xssPayload);
    });

    it('should handle XSS attempts in announcement content', async () => {
      const xssPayload = '<img src=x onerror="alert(\'XSS\')">';
      const res = await request(app)
        .post('/api/v1/announcements')
        .set('Authorization', `Bearer ${technicianToken}`)
        .send({
          title: 'XSS Test',
          content: xssPayload,
        });

      expect([200, 201]).toContain(res.status);

      // Verify the payload is stored as-is
      const getRes = await request(app).get(`/api/v1/announcements/${res.body.id}`);

      expect(getRes.body.content).toBe(xssPayload);
    });
  });

  describe('String Length Validation', () => {
    it('should reject ticket title exceeding max length', async () => {
      const longTitle = 'a'.repeat(256);
      const res = await request(app)
        .post('/api/v1/tickets')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: longTitle,
          description: 'Test',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });

    it('should reject workflow name exceeding max length', async () => {
      const longName = 'a'.repeat(256);
      const res = await request(app)
        .post('/api/v1/workflows')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: longName,
          triggerType: 'ticket_created',
          triggerConfig: {},
          actions: [{ type: 'send_notification', config: {} }],
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
    });
  });

  describe('Croatian Error Messages', () => {
    it('should return validation errors in Croatian', async () => {
      const res = await request(app)
        .post('/api/v1/tickets')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          description: 'Test description',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBeDefined();
      expect(res.body.error.message).toBeDefined();
      // Should be in Croatian
      expect(res.body.error.message).toMatch(/obavezan|nevažeć/i);
    });
  });
});
