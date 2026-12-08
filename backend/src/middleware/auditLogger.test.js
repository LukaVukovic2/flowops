/**
 * Unit tests for Audit Logger Middleware
 * Tests Requirements: 16.1, 16.2, 16.3, 16.4, 16.5, 16.6
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  auditLog,
  auditAuthAttempt,
  auditUserRegistration,
  auditRoleChange,
  auditTicketCreation,
  auditTicketStatusChange,
  auditTicketUpdate,
  auditWorkflowCreation,
  auditWorkflowUpdate,
  auditWorkflowToggle,
  auditUserDeactivation,
  auditUserActivation,
  auditPasswordReset
} from './auditLogger.js';

// Mock the audit service
vi.mock('../services/audit.service.js', () => ({
  logAction: vi.fn()
}));

// Mock the logger
vi.mock('../utils/logger.js', () => ({
  default: {
    error: vi.fn(),
    debug: vi.fn(),
    info: vi.fn()
  }
}));

import { logAction } from '../services/audit.service.js';
import logger from '../utils/logger.js';

describe('Audit Logger Middleware', () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Setup mock request
    mockReq = {
      method: 'POST',
      path: '/api/v1/test',
      headers: {
        'user-agent': 'test-agent',
      },
      ip: '127.0.0.1',
      body: {},
      params: {},
      user: null
    };

    // Setup mock response
    mockRes = {
      statusCode: 200,
      json: vi.fn(function(body) {
        return body;
      }),
      locals: {}
    };

    // Setup mock next
    mockNext = vi.fn();
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  describe('auditLog - Generic audit logging', () => {
    it('should call next middleware immediately', () => {
      const middleware = auditLog({ actionType: 'test.action' });
      middleware(mockReq, mockRes, mockNext);
      expect(mockNext).toHaveBeenCalledOnce();
    });

    it('should override res.json and restore original method', () => {
      const middleware = auditLog({ actionType: 'test.action' });
      const originalJson = mockRes.json;
      
      middleware(mockReq, mockRes, mockNext);
      
      expect(mockRes.json).not.toBe(originalJson);
      
      mockRes.json({ success: true });
      
      expect(mockRes.json).toBe(originalJson);
    });

    it('should log action after response is sent', async () => {
      const middleware = auditLog({
        actionType: 'test.action',
        resourceType: 'test_resource'
      });
      
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      // Wait for setImmediate to execute
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledOnce();
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'test.action',
          resourceType: 'test_resource',
          ipAddress: '127.0.0.1',
          userAgent: 'test-agent'
        })
      );
    });

    it('should capture user ID when user is authenticated', async () => {
      mockReq.user = { userId: 'user-123', role: 'Administrator' };
      
      const middleware = auditLog({ actionType: 'test.action' });
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 'user-123'
        })
      );
    });

    it('should handle unauthenticated requests with null userId', async () => {
      const middleware = auditLog({ actionType: 'test.action' });
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: null
        })
      );
    });

    it('should extract IP from X-Forwarded-For header when present', async () => {
      mockReq.headers['x-forwarded-for'] = '192.168.1.1, 10.0.0.1';
      
      const middleware = auditLog({ actionType: 'test.action' });
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          ipAddress: '192.168.1.1'
        })
      );
    });

    it('should use getResourceId function to extract resource ID', async () => {
      const middleware = auditLog({
        actionType: 'test.action',
        resourceType: 'test_resource',
        getResourceId: (req, res, body) => body.resourceId
      });
      
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ resourceId: 'resource-456' });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          resourceId: 'resource-456'
        })
      );
    });

    it('should use getDetails function to extract additional details', async () => {
      const middleware = auditLog({
        actionType: 'test.action',
        getDetails: (req, res, body) => ({ customField: 'custom-value' })
      });
      
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          details: expect.objectContaining({
            customField: 'custom-value'
          })
        })
      );
    });

    it('should include status code and success flag in details', async () => {
      mockRes.statusCode = 201;
      
      const middleware = auditLog({ actionType: 'test.action' });
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          details: expect.objectContaining({
            statusCode: 201,
            method: 'POST',
            path: '/api/v1/test',
            success: true
          })
        })
      );
    });

    it('should mark as not successful for error status codes', async () => {
      mockRes.statusCode = 400;
      
      const middleware = auditLog({ actionType: 'test.action' });
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ error: 'Bad request' });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          details: expect.objectContaining({
            success: false
          })
        })
      );
    });

    it('should skip logging on non-success when logOnSuccess is true', async () => {
      mockRes.statusCode = 400;
      
      const middleware = auditLog({
        actionType: 'test.action',
        logOnSuccess: true
      });
      
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ error: 'Bad request' });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).not.toHaveBeenCalled();
    });

    it('should log on success when logOnSuccess is true and status is 2xx', async () => {
      mockRes.statusCode = 201;
      
      const middleware = auditLog({
        actionType: 'test.action',
        logOnSuccess: true
      });
      
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledOnce();
    });

    it('should not throw error if logAction fails', async () => {
      logAction.mockRejectedValueOnce(new Error('Database error'));
      
      const middleware = auditLog({ actionType: 'test.action' });
      middleware(mockReq, mockRes, mockNext);
      
      // Should not throw
      expect(() => mockRes.json({ success: true })).not.toThrow();
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logger.error).toHaveBeenCalled();
    });
  });

  describe('auditAuthAttempt - Requirement 16.3', () => {
    it('should log authentication attempt with user email', async () => {
      mockReq.body = { email: 'test@example.com', password: 'password' };
      mockRes.statusCode = 200;
      
      const middleware = auditAuthAttempt();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ user: { id: 'user-123' }, token: 'jwt-token' });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'auth.login_attempt',
          resourceType: 'user',
          resourceId: 'user-123',
          details: expect.objectContaining({
            email: 'test@example.com',
            success: true
          })
        })
      );
    });

    it('should log failed authentication attempt', async () => {
      mockReq.body = { email: 'test@example.com', password: 'wrong' };
      mockRes.statusCode = 401;
      
      const middleware = auditAuthAttempt();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ error: 'Invalid credentials' });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'auth.login_attempt',
          details: expect.objectContaining({
            email: 'test@example.com',
            success: false
          })
        })
      );
    });
  });

  describe('auditUserRegistration', () => {
    it('should log user registration only on success', async () => {
      mockReq.body = { email: 'newuser@example.com', password: 'password123' };
      mockRes.statusCode = 201;
      
      const middleware = auditUserRegistration();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ user: { id: 'user-456' } });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'auth.user_registered',
          resourceType: 'user',
          resourceId: 'user-456',
          details: expect.objectContaining({
            email: 'newuser@example.com'
          })
        })
      );
    });

    it('should not log failed registration', async () => {
      mockReq.body = { email: 'newuser@example.com' };
      mockRes.statusCode = 400;
      
      const middleware = auditUserRegistration();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ error: 'Validation error' });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).not.toHaveBeenCalled();
    });
  });

  describe('auditRoleChange - Requirement 16.4', () => {
    it('should log role change with old and new role', async () => {
      mockReq.params = { userId: 'user-789' };
      mockReq.body = { role: 'Administrator' };
      mockReq.user = { userId: 'admin-123', role: 'Administrator' };
      mockRes.locals.oldRole = 'Registrirani_Korisnik';
      mockRes.statusCode = 200;
      
      const middleware = auditRoleChange();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'user.role_changed',
          resourceType: 'user',
          resourceId: 'user-789',
          userId: 'admin-123',
          details: expect.objectContaining({
            targetUserId: 'user-789',
            newRole: 'Administrator',
            oldRole: 'Registrirani_Korisnik'
          })
        })
      );
    });
  });

  describe('auditTicketCreation', () => {
    it('should log ticket creation with details', async () => {
      mockReq.body = {
        title: 'Server issue',
        description: 'Server is down',
        priority: 'Visoka'
      };
      mockReq.user = { userId: 'user-123' };
      mockRes.statusCode = 201;
      
      const middleware = auditTicketCreation();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ id: 'ticket-123', title: 'Server issue' });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'ticket.created',
          resourceType: 'ticket',
          resourceId: 'ticket-123',
          userId: 'user-123',
          details: expect.objectContaining({
            title: 'Server issue',
            priority: 'Visoka',
            status: 'Nova'
          })
        })
      );
    });
  });

  describe('auditTicketStatusChange - Requirement 16.5', () => {
    it('should log ticket status change with old and new status', async () => {
      mockReq.params = { id: 'ticket-456' };
      mockReq.body = { status: 'Riješena' };
      mockReq.user = { userId: 'tech-123', role: 'Tehničar' };
      mockRes.locals.oldStatus = 'U radu';
      mockRes.statusCode = 200;
      
      const middleware = auditTicketStatusChange();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'ticket.status_changed',
          resourceType: 'ticket',
          resourceId: 'ticket-456',
          userId: 'tech-123',
          details: expect.objectContaining({
            ticketId: 'ticket-456',
            newStatus: 'Riješena',
            oldStatus: 'U radu'
          })
        })
      );
    });
  });

  describe('auditTicketUpdate', () => {
    it('should log ticket update with changed fields', async () => {
      mockReq.params = { id: 'ticket-789' };
      mockReq.body = { title: 'Updated title', priority: 'Hitna' };
      mockReq.user = { userId: 'user-123' };
      mockRes.statusCode = 200;
      
      const middleware = auditTicketUpdate();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'ticket.updated',
          resourceType: 'ticket',
          resourceId: 'ticket-789',
          details: expect.objectContaining({
            updatedFields: ['title', 'priority']
          })
        })
      );
    });
  });

  describe('auditWorkflowCreation', () => {
    it('should log workflow creation with details', async () => {
      mockReq.body = {
        name: 'Auto-assign workflow',
        triggerType: 'ticket_created',
        isEnabled: true
      };
      mockReq.user = { userId: 'admin-123', role: 'Administrator' };
      mockRes.statusCode = 201;
      
      const middleware = auditWorkflowCreation();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ id: 'workflow-123' });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'workflow.created',
          resourceType: 'workflow_rule',
          resourceId: 'workflow-123',
          userId: 'admin-123',
          details: expect.objectContaining({
            workflowName: 'Auto-assign workflow',
            triggerType: 'ticket_created',
            isEnabled: true
          })
        })
      );
    });
  });

  describe('auditWorkflowUpdate', () => {
    it('should log workflow update with changed fields', async () => {
      mockReq.params = { id: 'workflow-456' };
      mockReq.body = { name: 'Updated workflow', triggerType: 'ticket_status_changed' };
      mockReq.user = { userId: 'admin-123' };
      mockRes.statusCode = 200;
      
      const middleware = auditWorkflowUpdate();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'workflow.updated',
          resourceType: 'workflow_rule',
          resourceId: 'workflow-456',
          details: expect.objectContaining({
            updatedFields: ['name', 'triggerType']
          })
        })
      );
    });
  });

  describe('auditWorkflowToggle', () => {
    it('should log workflow enable/disable', async () => {
      mockReq.params = { id: 'workflow-789' };
      mockReq.user = { userId: 'admin-123' };
      mockRes.statusCode = 200;
      
      const middleware = auditWorkflowToggle();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ isEnabled: false });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'workflow.toggled',
          resourceType: 'workflow_rule',
          resourceId: 'workflow-789',
          details: expect.objectContaining({
            isEnabled: false
          })
        })
      );
    });
  });

  describe('auditUserDeactivation', () => {
    it('should log user deactivation', async () => {
      mockReq.params = { userId: 'user-999' };
      mockReq.user = { userId: 'admin-123', role: 'Administrator' };
      mockRes.statusCode = 200;
      
      const middleware = auditUserDeactivation();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'user.deactivated',
          resourceType: 'user',
          resourceId: 'user-999',
          userId: 'admin-123',
          details: expect.objectContaining({
            targetUserId: 'user-999'
          })
        })
      );
    });
  });

  describe('auditUserActivation', () => {
    it('should log user activation', async () => {
      mockReq.params = { userId: 'user-888' };
      mockReq.user = { userId: 'admin-123', role: 'Administrator' };
      mockRes.statusCode = 200;
      
      const middleware = auditUserActivation();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'user.activated',
          resourceType: 'user',
          resourceId: 'user-888',
          userId: 'admin-123',
          details: expect.objectContaining({
            targetUserId: 'user-888'
          })
        })
      );
    });
  });

  describe('auditPasswordReset', () => {
    it('should log password reset by administrator', async () => {
      mockReq.params = { userId: 'user-777' };
      mockReq.user = { userId: 'admin-123', role: 'Administrator' };
      mockRes.statusCode = 200;
      
      const middleware = auditPasswordReset();
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          actionType: 'user.password_reset',
          resourceType: 'user',
          resourceId: 'user-777',
          userId: 'admin-123',
          details: expect.objectContaining({
            targetUserId: 'user-777',
            resetBy: 'administrator'
          })
        })
      );
    });
  });

  describe('IP address extraction', () => {
    it('should handle missing IP gracefully', async () => {
      delete mockReq.ip;
      delete mockReq.connection;
      
      const middleware = auditLog({ actionType: 'test.action' });
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          ipAddress: 'unknown'
        })
      );
    });

    it('should handle missing user agent gracefully', async () => {
      delete mockReq.headers['user-agent'];
      
      const middleware = auditLog({ actionType: 'test.action' });
      middleware(mockReq, mockRes, mockNext);
      mockRes.json({ success: true });
      
      await new Promise(resolve => setImmediate(resolve));
      
      expect(logAction).toHaveBeenCalledWith(
        expect.objectContaining({
          userAgent: 'unknown'
        })
      );
    });
  });
});
