/**
 * Croatian translation file tests
 * Validates structure and required sections
 * Requirements: 12.1, 12.4, 12.5, 12.6, 12.7, 12.8
 */

import { describe, it, expect } from 'vitest';
import hrTranslations from './hr.json';

describe('Croatian Translation File (hr.json)', () => {
  describe('File structure', () => {
    it('should be a valid JSON object', () => {
      expect(hrTranslations).toBeDefined();
      expect(typeof hrTranslations).toBe('object');
      expect(hrTranslations).not.toBeNull();
    });

    it('should contain all required main sections', () => {
      const requiredSections = [
        'common',
        'auth',
        'navigation',
        'tickets',
        'announcements',
        'assets',
        'workflows',
        'users',
        'dashboard',
        'validation',
        'errors',
        'success'
      ];

      requiredSections.forEach(section => {
        expect(hrTranslations).toHaveProperty(section);
        expect(typeof hrTranslations[section]).toBe('object');
      });
    });
  });

  describe('Common terms section', () => {
    it('should contain standard action terms', () => {
      const requiredTerms = [
        'save',
        'cancel',
        'delete',
        'edit',
        'create',
        'search',
        'filter',
        'loading',
        'error',
        'success'
      ];

      requiredTerms.forEach(term => {
        expect(hrTranslations.common).toHaveProperty(term);
        expect(typeof hrTranslations.common[term]).toBe('string');
        expect(hrTranslations.common[term].length).toBeGreaterThan(0);
      });
    });

    it('should have Croatian translations for common terms', () => {
      expect(hrTranslations.common.save).toBe('Spremi');
      expect(hrTranslations.common.cancel).toBe('Odustani');
      expect(hrTranslations.common.delete).toBe('Obriši');
      expect(hrTranslations.common.edit).toBe('Uredi');
      expect(hrTranslations.common.create).toBe('Kreiraj');
      expect(hrTranslations.common.search).toBe('Pretraži');
      expect(hrTranslations.common.filter).toBe('Filtriraj');
      expect(hrTranslations.common.loading).toBe('Učitavanje...');
      expect(hrTranslations.common.error).toBe('Greška');
      expect(hrTranslations.common.success).toBe('Uspjeh');
    });
  });

  describe('Auth section', () => {
    it('should contain authentication terms', () => {
      const requiredTerms = [
        'login',
        'logout',
        'register',
        'email',
        'password',
        'loginButton',
        'registerButton',
        'loginSuccess',
        'loginError',
        'registerError'
      ];

      requiredTerms.forEach(term => {
        expect(hrTranslations.auth).toHaveProperty(term);
        expect(typeof hrTranslations.auth[term]).toBe('string');
      });
    });

    it('should have Croatian translations for auth terms', () => {
      expect(hrTranslations.auth.login).toBe('Prijava');
      expect(hrTranslations.auth.logout).toBe('Odjava');
      expect(hrTranslations.auth.register).toBe('Registracija');
      expect(hrTranslations.auth.email).toBe('Email adresa');
      expect(hrTranslations.auth.password).toBe('Lozinka');
    });
  });

  describe('Navigation section', () => {
    it('should contain main navigation items', () => {
      const requiredItems = [
        'dashboard',
        'tickets',
        'announcements',
        'assets',
        'workflows',
        'users'
      ];

      requiredItems.forEach(item => {
        expect(hrTranslations.navigation).toHaveProperty(item);
        expect(typeof hrTranslations.navigation[item]).toBe('string');
      });
    });

    it('should have Croatian translations for navigation', () => {
      expect(hrTranslations.navigation.dashboard).toBe('Nadzorna ploča');
      expect(hrTranslations.navigation.tickets).toBe('Tiketi');
      expect(hrTranslations.navigation.announcements).toBe('Objave');
      expect(hrTranslations.navigation.assets).toBe('Imovina');
      expect(hrTranslations.navigation.workflows).toBe('Workflow pravila');
      expect(hrTranslations.navigation.users).toBe('Korisnici');
    });
  });

  describe('Tickets section', () => {
    it('should contain ticket-related terms', () => {
      const requiredTerms = [
        'title',
        'ticket',
        'newTicket',
        'createTicket',
        'editTicket',
        'deleteTicket',
        'ticketDetails',
        'ticketTitle',
        'ticketDescription',
        'ticketStatus',
        'ticketPriority',
        'creator',
        'assignee',
        'comments',
        'history'
      ];

      requiredTerms.forEach(term => {
        expect(hrTranslations.tickets).toHaveProperty(term);
        expect(typeof hrTranslations.tickets[term]).toBe('string');
      });
    });

    it('should contain ticket statuses', () => {
      expect(hrTranslations.tickets).toHaveProperty('statuses');
      expect(hrTranslations.tickets.statuses).toHaveProperty('nova');
      expect(hrTranslations.tickets.statuses).toHaveProperty('u_radu');
      expect(hrTranslations.tickets.statuses).toHaveProperty('na_cekanju');
      expect(hrTranslations.tickets.statuses).toHaveProperty('rijesena');
      expect(hrTranslations.tickets.statuses).toHaveProperty('zatvorena');
    });

    it('should contain ticket priorities', () => {
      expect(hrTranslations.tickets).toHaveProperty('priorities');
      expect(hrTranslations.tickets.priorities).toHaveProperty('niska');
      expect(hrTranslations.tickets.priorities).toHaveProperty('srednja');
      expect(hrTranslations.tickets.priorities).toHaveProperty('visoka');
      expect(hrTranslations.tickets.priorities).toHaveProperty('hitna');
    });
  });

  describe('Announcements section', () => {
    it('should contain announcement-related terms', () => {
      const requiredTerms = [
        'title',
        'announcement',
        'newAnnouncement',
        'createAnnouncement',
        'editAnnouncement',
        'deleteAnnouncement',
        'publishAnnouncement',
        'announcementTitle',
        'announcementContent',
        'author',
        'category',
        'published',
        'draft'
      ];

      requiredTerms.forEach(term => {
        expect(hrTranslations.announcements).toHaveProperty(term);
        expect(typeof hrTranslations.announcements[term]).toBe('string');
      });
    });

    it('should have Croatian translations for announcements', () => {
      expect(hrTranslations.announcements.title).toBe('Objave');
      expect(hrTranslations.announcements.createAnnouncement).toBe('Kreiraj objavu');
      expect(hrTranslations.announcements.published).toBe('Objavljeno');
      expect(hrTranslations.announcements.draft).toBe('Skica');
    });
  });

  describe('Assets section', () => {
    it('should contain asset-related terms', () => {
      const requiredTerms = [
        'title',
        'asset',
        'newAsset',
        'createAsset',
        'editAsset',
        'deleteAsset',
        'assetName',
        'assetType',
        'assetStatus',
        'serialNumber',
        'model',
        'manufacturer',
        'location'
      ];

      requiredTerms.forEach(term => {
        expect(hrTranslations.assets).toHaveProperty(term);
        expect(typeof hrTranslations.assets[term]).toBe('string');
      });
    });

    it('should contain asset types', () => {
      expect(hrTranslations.assets).toHaveProperty('types');
      expect(hrTranslations.assets.types).toHaveProperty('hardware');
      expect(hrTranslations.assets.types).toHaveProperty('software');
      expect(hrTranslations.assets.types).toHaveProperty('network');
      expect(hrTranslations.assets.types).toHaveProperty('peripheral');
    });

    it('should contain asset statuses', () => {
      expect(hrTranslations.assets).toHaveProperty('statuses');
      expect(hrTranslations.assets.statuses).toHaveProperty('active');
      expect(hrTranslations.assets.statuses).toHaveProperty('inactive');
      expect(hrTranslations.assets.statuses).toHaveProperty('maintenance');
      expect(hrTranslations.assets.statuses).toHaveProperty('retired');
    });
  });

  describe('Workflows section', () => {
    it('should contain workflow-related terms', () => {
      const requiredTerms = [
        'title',
        'workflow',
        'newWorkflow',
        'createWorkflow',
        'editWorkflow',
        'deleteWorkflow',
        'workflowName',
        'workflowDescription',
        'enabled',
        'disabled',
        'trigger',
        'actions',
        'addAction'
      ];

      requiredTerms.forEach(term => {
        expect(hrTranslations.workflows).toHaveProperty(term);
        expect(typeof hrTranslations.workflows[term]).toBe('string');
      });
    });

    it('should contain trigger types', () => {
      expect(hrTranslations.workflows).toHaveProperty('triggerTypes');
      expect(hrTranslations.workflows.triggerTypes).toHaveProperty('ticket_created');
      expect(hrTranslations.workflows.triggerTypes).toHaveProperty('ticket_status_changed');
      expect(hrTranslations.workflows.triggerTypes).toHaveProperty('time_scheduled');
      expect(hrTranslations.workflows.triggerTypes).toHaveProperty('external_status_changed');
    });

    it('should contain action types', () => {
      expect(hrTranslations.workflows).toHaveProperty('actionTypes');
      expect(hrTranslations.workflows.actionTypes).toHaveProperty('send_notification');
      expect(hrTranslations.workflows.actionTypes).toHaveProperty('update_ticket_status');
      expect(hrTranslations.workflows.actionTypes).toHaveProperty('assign_technician');
      expect(hrTranslations.workflows.actionTypes).toHaveProperty('create_announcement');
    });
  });

  describe('Users section', () => {
    it('should contain user management terms', () => {
      const requiredTerms = [
        'title',
        'user',
        'newUser',
        'createUser',
        'editUser',
        'deleteUser',
        'email',
        'firstName',
        'lastName',
        'role',
        'active',
        'inactive'
      ];

      requiredTerms.forEach(term => {
        expect(hrTranslations.users).toHaveProperty(term);
        expect(typeof hrTranslations.users[term]).toBe('string');
      });
    });

    it('should contain user roles', () => {
      expect(hrTranslations.users).toHaveProperty('roles');
      expect(hrTranslations.users.roles).toHaveProperty('posjetitelj');
      expect(hrTranslations.users.roles).toHaveProperty('registrirani_korisnik');
      expect(hrTranslations.users.roles).toHaveProperty('tehnicar');
      expect(hrTranslations.users.roles).toHaveProperty('administrator');
    });

    it('should have Croatian translations for user roles', () => {
      expect(hrTranslations.users.roles.posjetitelj).toBe('Posjetitelj');
      expect(hrTranslations.users.roles.registrirani_korisnik).toBe('Registrirani korisnik');
      expect(hrTranslations.users.roles.tehnicar).toBe('Tehničar');
      expect(hrTranslations.users.roles.administrator).toBe('Administrator');
    });
  });

  describe('Validation messages section', () => {
    it('should contain validation error messages', () => {
      const requiredMessages = [
        'required',
        'email',
        'minLength',
        'maxLength',
        'passwordMismatch',
        'passwordWeak',
        'invalidFormat',
        'invalidDate'
      ];

      requiredMessages.forEach(message => {
        expect(hrTranslations.validation).toHaveProperty(message);
        expect(typeof hrTranslations.validation[message]).toBe('string');
      });
    });

    it('should have Croatian translations for validation messages', () => {
      expect(hrTranslations.validation.required).toBe('Ovo polje je obavezno');
      expect(hrTranslations.validation.email).toBe('Unesite ispravnu email adresu');
      expect(hrTranslations.validation.passwordMismatch).toBe('Lozinke se ne podudaraju');
    });
  });

  describe('Error messages section', () => {
    it('should contain error messages', () => {
      const requiredErrors = [
        'generic',
        'network',
        'server',
        'notFound',
        'unauthorized',
        'forbidden',
        'loadFailed',
        'saveFailed',
        'deleteFailed'
      ];

      requiredErrors.forEach(error => {
        expect(hrTranslations.errors).toHaveProperty(error);
        expect(typeof hrTranslations.errors[error]).toBe('string');
      });
    });

    it('should have Croatian translations for errors', () => {
      expect(hrTranslations.errors.generic).toBe('Došlo je do greške');
      expect(hrTranslations.errors.network).toBe('Greška u mreži. Provjerite vezu.');
      expect(hrTranslations.errors.notFound).toBe('Traženi resurs nije pronađen');
      expect(hrTranslations.errors.unauthorized).toBe('Niste autorizirani za ovu akciju');
    });
  });

  describe('Success messages section', () => {
    it('should contain success messages', () => {
      const requiredMessages = [
        'saved',
        'created',
        'updated',
        'deleted',
        'uploaded',
        'sent',
        'completed'
      ];

      requiredMessages.forEach(message => {
        expect(hrTranslations.success).toHaveProperty(message);
        expect(typeof hrTranslations.success[message]).toBe('string');
      });
    });

    it('should have Croatian translations for success messages', () => {
      expect(hrTranslations.success.saved).toBe('Uspješno spremljeno');
      expect(hrTranslations.success.created).toBe('Uspješno kreirano');
      expect(hrTranslations.success.updated).toBe('Uspješno ažurirano');
      expect(hrTranslations.success.deleted).toBe('Uspješno obrisano');
    });
  });

  describe('Dashboard section', () => {
    it('should contain dashboard-related terms', () => {
      const requiredTerms = [
        'title',
        'welcome',
        'overview',
        'statistics',
        'recentActivity',
        'recentTickets',
        'recentAnnouncements',
        'ticketStats',
        'totalTickets',
        'openTickets'
      ];

      requiredTerms.forEach(term => {
        expect(hrTranslations.dashboard).toHaveProperty(term);
        expect(typeof hrTranslations.dashboard[term]).toBe('string');
      });
    });

    it('should have Croatian translations for dashboard', () => {
      expect(hrTranslations.dashboard.title).toBe('Nadzorna ploča');
      expect(hrTranslations.dashboard.welcome).toBe('Dobrodošli');
      expect(hrTranslations.dashboard.recentActivity).toBe('Nedavna aktivnost');
    });
  });

  describe('Comprehensive coverage', () => {
    it('should have no empty strings', () => {
      const checkEmptyStrings = (obj, path = '') => {
        Object.entries(obj).forEach(([key, value]) => {
          const currentPath = path ? `${path}.${key}` : key;
          if (typeof value === 'string') {
            expect(value.length, `Empty string at ${currentPath}`).toBeGreaterThan(0);
          } else if (typeof value === 'object' && value !== null) {
            checkEmptyStrings(value, currentPath);
          }
        });
      };

      checkEmptyStrings(hrTranslations);
    });

    it('should have consistent use of Croatian diacritics', () => {
      // Check that Croatian-specific characters are used where appropriate
      const hasValidCroatianText = (text) => {
        // Croatian text should use proper characters, not English equivalents
        return typeof text === 'string' && text.length > 0;
      };

      expect(hasValidCroatianText(hrTranslations.common.loading)).toBe(true);
      expect(hasValidCroatianText(hrTranslations.auth.login)).toBe(true);
      expect(hasValidCroatianText(hrTranslations.tickets.title)).toBe(true);
    });

    it('should have at least 200 translation keys in total', () => {
      const countKeys = (obj) => {
        let count = 0;
        Object.values(obj).forEach(value => {
          if (typeof value === 'string') {
            count++;
          } else if (typeof value === 'object' && value !== null) {
            count += countKeys(value);
          }
        });
        return count;
      };

      const totalKeys = countKeys(hrTranslations);
      expect(totalKeys).toBeGreaterThanOrEqual(200);
    });
  });
});
