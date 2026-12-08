/**
 * Unit Tests for Password Utilities
 * Tests password hashing, verification, and complexity validation
 * Validates Requirements 1.3, 11.5
 */

import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, validatePasswordComplexity, PASSWORD_CONFIG } from './password.js';

describe('Password Hashing and Verification', () => {
  describe('hashPassword', () => {
    it('should hash a password successfully', async () => {
      const password = 'TestPassword123';
      const hash = await hashPassword(password);
      
      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash).toMatch(/^\$2[ab]\$/); // bcrypt hash format
    });

    it('should use SALT_ROUNDS=12 (Requirement 11.5)', () => {
      expect(PASSWORD_CONFIG.SALT_ROUNDS).toBe(12);
    });

    it('should generate different hashes for same password', async () => {
      const password = 'TestPassword123';
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);
      
      expect(hash1).not.toBe(hash2); // bcrypt generates unique salts
    });

    it('should reject password shorter than minimum length', async () => {
      const shortPassword = 'Short1A';
      await expect(hashPassword(shortPassword)).rejects.toThrow(/najmanje.*znakova/);
    });

    it('should reject empty password', async () => {
      await expect(hashPassword('')).rejects.toThrow(/Lozinka mora biti tekst/);
    });

    it('should reject null password', async () => {
      await expect(hashPassword(null)).rejects.toThrow(/Lozinka mora biti tekst/);
    });

    it('should reject undefined password', async () => {
      await expect(hashPassword(undefined)).rejects.toThrow(/Lozinka mora biti tekst/);
    });

    it('should reject password longer than maximum length', async () => {
      const longPassword = 'A'.repeat(129) + '1a'; // 131 characters
      await expect(hashPassword(longPassword)).rejects.toThrow(/dulja od.*znakova/);
    });
  });

  describe('verifyPassword', () => {
    it('should verify correct password', async () => {
      const password = 'TestPassword123';
      const hash = await hashPassword(password);
      
      const isValid = await verifyPassword(password, hash);
      expect(isValid).toBe(true);
    });

    it('should reject incorrect password', async () => {
      const password = 'TestPassword123';
      const wrongPassword = 'WrongPassword456';
      const hash = await hashPassword(password);
      
      const isValid = await verifyPassword(wrongPassword, hash);
      expect(isValid).toBe(false);
    });

    it('should reject empty password', async () => {
      const hash = await hashPassword('TestPassword123');
      await expect(verifyPassword('', hash)).rejects.toThrow(/Lozinka mora biti tekst/);
    });

    it('should reject null hash', async () => {
      await expect(verifyPassword('TestPassword123', null)).rejects.toThrow(/Hash mora biti tekst/);
    });

    it('should handle case-sensitive passwords', async () => {
      const password = 'TestPassword123';
      const hash = await hashPassword(password);
      
      const isValid = await verifyPassword('testpassword123', hash);
      expect(isValid).toBe(false);
    });
  });
});

describe('Password Complexity Validation (Requirement 1.3)', () => {
  describe('validatePasswordComplexity', () => {
    it('should accept valid password meeting all requirements', () => {
      const validPasswords = [
        'Password123',
        'MySecure1Pass',
        'Admin2024User',
        'Test1234Pass',
        'ValidPass1'
      ];

      validPasswords.forEach(password => {
        const result = validatePasswordComplexity(password);
        expect(result.isValid).toBe(true);
        expect(result.errors).toHaveLength(0);
      });
    });

    it('should reject password without uppercase letter', () => {
      const password = 'password123';
      const result = validatePasswordComplexity(password);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Lozinka mora sadržavati najmanje jedno veliko slovo');
    });

    it('should reject password without lowercase letter', () => {
      const password = 'PASSWORD123';
      const result = validatePasswordComplexity(password);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Lozinka mora sadržavati najmanje jedno malo slovo');
    });

    it('should reject password without digit', () => {
      const password = 'PasswordTest';
      const result = validatePasswordComplexity(password);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Lozinka mora sadržavati najmanje jednu znamenku');
    });

    it('should reject password shorter than 8 characters', () => {
      const password = 'Pass1A';
      const result = validatePasswordComplexity(password);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(err => err.includes('najmanje'))).toBe(true);
    });

    it('should reject password longer than 128 characters', () => {
      const password = 'A'.repeat(129) + '1a';
      const result = validatePasswordComplexity(password);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.some(err => err.includes('dulja'))).toBe(true);
    });

    it('should handle empty password', () => {
      const result = validatePasswordComplexity('');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Lozinka mora biti tekst');
    });

    it('should handle null password', () => {
      const result = validatePasswordComplexity(null);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Lozinka mora biti tekst');
    });

    it('should handle undefined password', () => {
      const result = validatePasswordComplexity(undefined);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Lozinka mora biti tekst');
    });

    it('should return multiple errors for invalid password', () => {
      const password = 'short'; // too short, no uppercase, no digit
      const result = validatePasswordComplexity(password);
      
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(1);
    });

    it('should validate exact minimum length (8 characters)', () => {
      const password = 'Pass1234';
      const result = validatePasswordComplexity(password);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate exact maximum length (128 characters)', () => {
      // Create 128-char password with uppercase, lowercase, and digit
      const password = 'A' + 'a'.repeat(118) + '123456789'; // A + 118 lowercase + 9 digits = 128 chars
      const result = validatePasswordComplexity(password);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('Password Configuration', () => {
    it('should have correct configuration values', () => {
      expect(PASSWORD_CONFIG.SALT_ROUNDS).toBe(12);
      expect(PASSWORD_CONFIG.MIN_LENGTH).toBe(8);
      expect(PASSWORD_CONFIG.MAX_LENGTH).toBe(128);
      expect(PASSWORD_CONFIG.REQUIRE_UPPERCASE).toBe(true);
      expect(PASSWORD_CONFIG.REQUIRE_LOWERCASE).toBe(true);
      expect(PASSWORD_CONFIG.REQUIRE_DIGIT).toBe(true);
    });
  });
});

describe('Password Security Requirements', () => {
  it('should reject common weak passwords', () => {
    const weakPasswords = [
      'password123',
      'Password',
      '12345678',
      'qwerty123',
      'admin123'
    ];

    weakPasswords.forEach(password => {
      const result = validatePasswordComplexity(password);
      expect(result.isValid).toBe(false);
    });
  });

  it('should accept strong passwords', () => {
    const strongPasswords = [
      'MyStr0ngP@ssw0rd',
      'Secure2024Pass',
      'C0mpl3xP4ssw0rd',
      'Admin123Secure',
      'FlowOps2024User'
    ];

    strongPasswords.forEach(password => {
      const result = validatePasswordComplexity(password);
      expect(result.isValid).toBe(true);
    });
  });

  it('should handle Unicode characters in password', async () => {
    const password = 'Tëst1234Pässwörd';
    const hash = await hashPassword(password);
    
    expect(hash).toBeDefined();
    
    const isValid = await verifyPassword(password, hash);
    expect(isValid).toBe(true);
  });
});

describe('Error Messages in Croatian', () => {
  it('should return Croatian error messages', () => {
    const testCases = [
      { password: 'short', expectedError: /najmanje.*znakova/ },
      { password: 'password123', expectedError: /veliko slovo/ },
      { password: 'PASSWORD123', expectedError: /malo slovo/ },
      { password: 'PasswordTest', expectedError: /znamenku/ },
    ];

    testCases.forEach(({ password, expectedError }) => {
      const result = validatePasswordComplexity(password);
      expect(result.isValid).toBe(false);
      expect(result.errors.some(err => expectedError.test(err))).toBe(true);
    });
  });
});
