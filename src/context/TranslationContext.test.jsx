import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TranslationProvider, useTranslation } from './TranslationContext';

// Test component that uses the translation hook
function TestComponent({ translationKey }) {
  const { t } = useTranslation();
  return <div data-testid="translation">{t(translationKey)}</div>;
}

describe('TranslationContext', () => {
  describe('TranslationProvider', () => {
    it('should render children without errors', () => {
      const { container } = render(
        <TranslationProvider>
          <div>Test Child</div>
        </TranslationProvider>
      );
      
      expect(container.textContent).toBe('Test Child');
    });

    it('should provide translation context to children', () => {
      render(
        <TranslationProvider>
          <TestComponent translationKey="common.save" />
        </TranslationProvider>
      );
      
      expect(screen.getByTestId('translation').textContent).toBe('Spremi');
    });
  });

  describe('useTranslation hook', () => {
    it('should throw error when used outside TranslationProvider', () => {
      // Suppress console.error for this test
      const originalError = console.error;
      console.error = () => {};
      
      expect(() => {
        render(<TestComponent translationKey="common.save" />);
      }).toThrow('useTranslation must be used within TranslationProvider');
      
      // Restore console.error
      console.error = originalError;
    });

    it('should return translation function', () => {
      let translationFunction;
      
      function TestWrapper() {
        const context = useTranslation();
        translationFunction = context.t;
        return null;
      }
      
      render(
        <TranslationProvider>
          <TestWrapper />
        </TranslationProvider>
      );
      
      expect(typeof translationFunction).toBe('function');
    });
  });

  describe('Translation function (t)', () => {
    describe('Basic translation lookup', () => {
      it('should translate simple top-level keys', () => {
        render(
          <TranslationProvider>
            <TestComponent translationKey="common.save" />
          </TranslationProvider>
        );
        
        expect(screen.getByTestId('translation').textContent).toBe('Spremi');
      });

      it('should translate nested keys with dot notation', () => {
        render(
          <TranslationProvider>
            <TestComponent translationKey="auth.login" />
          </TranslationProvider>
        );
        
        expect(screen.getByTestId('translation').textContent).toBe('Prijava');
      });

      it('should translate deeply nested keys', () => {
        render(
          <TranslationProvider>
            <TestComponent translationKey="tickets.statuses.nova" />
          </TranslationProvider>
        );
        
        expect(screen.getByTestId('translation').textContent).toBe('Nova');
      });
    });

    describe('Edge cases', () => {
      it('should return the key if translation not found', () => {
        render(
          <TranslationProvider>
            <TestComponent translationKey="nonexistent.key" />
          </TranslationProvider>
        );
        
        expect(screen.getByTestId('translation').textContent).toBe('nonexistent.key');
      });

      it('should return the key if nested path does not exist', () => {
        render(
          <TranslationProvider>
            <TestComponent translationKey="common.nonexistent.path" />
          </TranslationProvider>
        );
        
        expect(screen.getByTestId('translation').textContent).toBe('common.nonexistent.path');
      });

      it('should handle empty string key', () => {
        render(
          <TranslationProvider>
            <TestComponent translationKey="" />
          </TranslationProvider>
        );
        
        expect(screen.getByTestId('translation').textContent).toBe('');
      });

      it('should handle null key', () => {
        render(
          <TranslationProvider>
            <TestComponent translationKey={null} />
          </TranslationProvider>
        );
        
        expect(screen.getByTestId('translation').textContent).toBe('');
      });

      it('should handle undefined key', () => {
        render(
          <TranslationProvider>
            <TestComponent translationKey={undefined} />
          </TranslationProvider>
        );
        
        expect(screen.getByTestId('translation').textContent).toBe('');
      });

      it('should handle non-string key', () => {
        render(
          <TranslationProvider>
            <TestComponent translationKey={123} />
          </TranslationProvider>
        );
        
        // Should return the original value for non-strings
        expect(screen.getByTestId('translation').textContent).toBe('123');
      });
    });

    describe('Croatian translations', () => {
      it('should translate common actions', () => {
        const translations = [
          ['common.save', 'Spremi'],
          ['common.cancel', 'Odustani'],
          ['common.delete', 'Obriši'],
          ['common.edit', 'Uredi'],
          ['common.create', 'Kreiraj'],
        ];

        translations.forEach(([key, expected]) => {
          const { rerender } = render(
            <TranslationProvider>
              <TestComponent translationKey={key} />
            </TranslationProvider>
          );
          
          expect(screen.getByTestId('translation').textContent).toBe(expected);
          
          // Cleanup for next iteration
          rerender(<div />);
        });
      });

      it('should translate auth section', () => {
        const translations = [
          ['auth.login', 'Prijava'],
          ['auth.logout', 'Odjava'],
          ['auth.register', 'Registracija'],
          ['auth.email', 'Email adresa'],
          ['auth.password', 'Lozinka'],
        ];

        translations.forEach(([key, expected]) => {
          const { rerender } = render(
            <TranslationProvider>
              <TestComponent translationKey={key} />
            </TranslationProvider>
          );
          
          expect(screen.getByTestId('translation').textContent).toBe(expected);
          rerender(<div />);
        });
      });

      it('should translate navigation section', () => {
        const translations = [
          ['navigation.dashboard', 'Nadzorna ploča'],
          ['navigation.tickets', 'Tiketi'],
          ['navigation.announcements', 'Objave'],
          ['navigation.assets', 'Imovina'],
          ['navigation.workflows', 'Workflow pravila'],
        ];

        translations.forEach(([key, expected]) => {
          const { rerender } = render(
            <TranslationProvider>
              <TestComponent translationKey={key} />
            </TranslationProvider>
          );
          
          expect(screen.getByTestId('translation').textContent).toBe(expected);
          rerender(<div />);
        });
      });

      it('should translate ticket statuses', () => {
        const translations = [
          ['tickets.statuses.nova', 'Nova'],
          ['tickets.statuses.u_radu', 'U radu'],
          ['tickets.statuses.na_cekanju', 'Na čekanju'],
          ['tickets.statuses.rijesena', 'Riješena'],
          ['tickets.statuses.zatvorena', 'Zatvorena'],
        ];

        translations.forEach(([key, expected]) => {
          const { rerender } = render(
            <TranslationProvider>
              <TestComponent translationKey={key} />
            </TranslationProvider>
          );
          
          expect(screen.getByTestId('translation').textContent).toBe(expected);
          rerender(<div />);
        });
      });

      it('should translate ticket priorities', () => {
        const translations = [
          ['tickets.priorities.niska', 'Niska'],
          ['tickets.priorities.srednja', 'Srednja'],
          ['tickets.priorities.visoka', 'Visoka'],
          ['tickets.priorities.hitna', 'Hitna'],
        ];

        translations.forEach(([key, expected]) => {
          const { rerender } = render(
            <TranslationProvider>
              <TestComponent translationKey={key} />
            </TranslationProvider>
          );
          
          expect(screen.getByTestId('translation').textContent).toBe(expected);
          rerender(<div />);
        });
      });

      it('should translate validation messages', () => {
        const translations = [
          ['validation.required', 'Ovo polje je obavezno'],
          ['validation.email', 'Unesite ispravnu email adresu'],
          ['validation.passwordMismatch', 'Lozinke se ne podudaraju'],
        ];

        translations.forEach(([key, expected]) => {
          const { rerender } = render(
            <TranslationProvider>
              <TestComponent translationKey={key} />
            </TranslationProvider>
          );
          
          expect(screen.getByTestId('translation').textContent).toBe(expected);
          rerender(<div />);
        });
      });

      it('should translate error messages', () => {
        const translations = [
          ['errors.generic', 'Došlo je do greške'],
          ['errors.network', 'Greška u mreži. Provjerite vezu.'],
          ['errors.notFound', 'Traženi resurs nije pronađen'],
          ['errors.unauthorized', 'Niste autorizirani za ovu akciju'],
        ];

        translations.forEach(([key, expected]) => {
          const { rerender } = render(
            <TranslationProvider>
              <TestComponent translationKey={key} />
            </TranslationProvider>
          );
          
          expect(screen.getByTestId('translation').textContent).toBe(expected);
          rerender(<div />);
        });
      });
    });

    describe('Real-world usage scenarios', () => {
      it('should work in form labels', () => {
        function LoginForm() {
          const { t } = useTranslation();
          
          return (
            <form>
              <label htmlFor="email">{t('auth.email')}</label>
              <input id="email" type="email" />
              <label htmlFor="password">{t('auth.password')}</label>
              <input id="password" type="password" />
              <button type="submit">{t('auth.loginButton')}</button>
            </form>
          );
        }

        render(
          <TranslationProvider>
            <LoginForm />
          </TranslationProvider>
        );

        expect(screen.getByText('Email adresa')).toBeInTheDocument();
        expect(screen.getByText('Lozinka')).toBeInTheDocument();
        expect(screen.getByText('Prijavi se')).toBeInTheDocument();
      });

      it('should work in button text', () => {
        function ActionButtons() {
          const { t } = useTranslation();
          
          return (
            <div>
              <button>{t('common.save')}</button>
              <button>{t('common.cancel')}</button>
              <button>{t('common.delete')}</button>
            </div>
          );
        }

        render(
          <TranslationProvider>
            <ActionButtons />
          </TranslationProvider>
        );

        expect(screen.getByText('Spremi')).toBeInTheDocument();
        expect(screen.getByText('Odustani')).toBeInTheDocument();
        expect(screen.getByText('Obriši')).toBeInTheDocument();
      });

      it('should work with dynamic status badges', () => {
        function StatusBadge({ status }) {
          const { t } = useTranslation();
          return <span>{t(`tickets.statuses.${status}`)}</span>;
        }

        const { rerender } = render(
          <TranslationProvider>
            <StatusBadge status="nova" />
          </TranslationProvider>
        );

        expect(screen.getByText('Nova')).toBeInTheDocument();

        rerender(
          <TranslationProvider>
            <StatusBadge status="u_radu" />
          </TranslationProvider>
        );

        expect(screen.getByText('U radu')).toBeInTheDocument();
      });

      it('should work in navigation menus', () => {
        function Navigation() {
          const { t } = useTranslation();
          
          return (
            <nav>
              <a href="/dashboard">{t('navigation.dashboard')}</a>
              <a href="/tickets">{t('navigation.tickets')}</a>
              <a href="/announcements">{t('navigation.announcements')}</a>
            </nav>
          );
        }

        render(
          <TranslationProvider>
            <Navigation />
          </TranslationProvider>
        );

        expect(screen.getByText('Nadzorna ploča')).toBeInTheDocument();
        expect(screen.getByText('Tiketi')).toBeInTheDocument();
        expect(screen.getByText('Objave')).toBeInTheDocument();
      });
    });
  });
});
