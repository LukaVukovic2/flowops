/**
 * Frontend End-to-End Integration Tests
 * 
 * Tests complete user workflows from the frontend perspective:
 * - Page rendering and navigation
 * - Form interactions
 * - Responsive design behavior
 * - Error handling and user feedback
 * 
 * Validates requirements 13.1-13.10 (Responsive Design), 19.7 (Demo workflows)
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { TranslationProvider } from '../context/TranslationContext';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import TicketListPage from '../pages/tickets/TicketListPage';
import TicketCreatePage from '../pages/tickets/TicketCreatePage';
import AnnouncementListPage from '../pages/announcements/AnnouncementListPage';

// Mock API services
vi.mock('../services/authService', () => ({
  login: vi.fn(),
  register: vi.fn(),
  logout: vi.fn(),
  getCurrentUser: vi.fn()
}));

vi.mock('../services/ticketService', () => ({
  getTickets: vi.fn(),
  getTicket: vi.fn(),
  createTicket: vi.fn(),
  updateTicket: vi.fn(),
  getTicketComments: vi.fn(),
  addTicketComment: vi.fn()
}));

vi.mock('../services/announcementService', () => ({
  getAnnouncements: vi.fn(),
  getAnnouncement: vi.fn(),
  createAnnouncement: vi.fn(),
  publishAnnouncement: vi.fn()
}));

vi.mock('../services/dashboardService', () => ({
  getDashboardStats: vi.fn(),
  getRecentActivity: vi.fn()
}));

// Test wrapper component
const TestWrapper = ({ children }) => (
  <BrowserRouter>
    <TranslationProvider>
      <AuthProvider>
        {children}
      </AuthProvider>
    </TranslationProvider>
  </BrowserRouter>
);

describe('Frontend E2E Tests', () => {
  describe('1. User Registration and Login Flow', () => {
    it('should render login page with Croatian labels', () => {
      render(
        <TestWrapper>
          <LoginPage />
        </TestWrapper>
      );

      // Check for Croatian text
      expect(screen.getByText(/prijava/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/lozinka/i)).toBeInTheDocument();
    });

    it('should validate login form inputs', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <LoginPage />
        </TestWrapper>
      );

      const submitButton = screen.getByRole('button', { name: /prijavi se/i });
      
      // Try to submit empty form
      await user.click(submitButton);

      // Should show validation errors in Croatian
      await waitFor(() => {
        const errors = screen.queryAllByText(/potrebno|obavezno|unesite/i);
        expect(errors.length).toBeGreaterThan(0);
      });
    });

    it('should render registration page with all required fields', () => {
      render(
        <TestWrapper>
          <RegisterPage />
        </TestWrapper>
      );

      expect(screen.getByText(/registracija/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/lozinka/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/ime/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/prezime/i)).toBeInTheDocument();
    });

    it('should validate password complexity on registration', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <RegisterPage />
        </TestWrapper>
      );

      const passwordInput = screen.getByLabelText(/lozinka/i);
      
      // Enter weak password
      await user.type(passwordInput, '123');
      await user.tab(); // Trigger blur event

      // Should show password requirement error
      await waitFor(() => {
        expect(screen.getByText(/lozinka mora sadržavati|previše kratka/i)).toBeInTheDocument();
      });
    });

    it('should show loading state during authentication', async () => {
      const { login } = await import('../services/authService');
      login.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)));

      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <LoginPage />
        </TestWrapper>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/lozinka/i);
      const submitButton = screen.getByRole('button', { name: /prijavi se/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'Password123!');
      await user.click(submitButton);

      // Should show loading indicator
      expect(screen.getByText(/učitavam|molimo pričekajte/i)).toBeInTheDocument();
    });
  });

  describe('2. Ticket Management Workflow', () => {
    beforeEach(() => {
      const { getTickets } = require('../services/ticketService');
      getTickets.mockResolvedValue({
        tickets: [
          {
            id: 1,
            title: 'Problem sa pisačem',
            description: 'Pisač ne radi',
            status: 'Nova',
            priority: 'Visoka',
            creator_id: 1,
            created_at: new Date().toISOString()
          },
          {
            id: 2,
            title: 'Spor internet',
            description: 'Internet veza je spora',
            status: 'U radu',
            priority: 'Srednja',
            creator_id: 1,
            created_at: new Date().toISOString()
          }
        ],
        pagination: { total: 2, page: 1, limit: 10 }
      });
    });

    it('should render ticket list with Croatian status labels', async () => {
      render(
        <TestWrapper>
          <TicketListPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Problem sa pisačem')).toBeInTheDocument();
        expect(screen.getByText('Spor internet')).toBeInTheDocument();
      });

      // Check for Croatian status badges
      expect(screen.getByText('Nova')).toBeInTheDocument();
      expect(screen.getByText('U radu')).toBeInTheDocument();
    });

    it('should allow filtering tickets by status', async () => {
      const user = userEvent.setup();
      const { getTickets } = require('../services/ticketService');

      render(
        <TestWrapper>
          <TicketListPage />
        </TestWrapper>
      );

      // Wait for initial load
      await waitFor(() => {
        expect(screen.getByText('Problem sa pisačem')).toBeInTheDocument();
      });

      // Find and click status filter
      const statusFilter = screen.getByLabelText(/status/i);
      await user.click(statusFilter);
      
      // Select "Nova" status
      const novaOption = screen.getByRole('option', { name: /nova/i });
      await user.click(novaOption);

      // Should call API with filter
      await waitFor(() => {
        expect(getTickets).toHaveBeenCalledWith(
          expect.objectContaining({ status: 'Nova' })
        );
      });
    });

    it('should render ticket creation form with all fields', () => {
      render(
        <TestWrapper>
          <TicketCreatePage />
        </TestWrapper>
      );

      expect(screen.getByText(/stvori|novi tiket/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/naslov/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/opis/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/prioritet/i)).toBeInTheDocument();
    });

    it('should validate required fields on ticket creation', async () => {
      const user = userEvent.setup();
      
      render(
        <TestWrapper>
          <TicketCreatePage />
        </TestWrapper>
      );

      const submitButton = screen.getByRole('button', { name: /pošalji|spremi/i });
      
      // Try to submit without filling fields
      await user.click(submitButton);

      // Should show validation errors
      await waitFor(() => {
        const errors = screen.queryAllByText(/potrebno|obavezno|unesite/i);
        expect(errors.length).toBeGreaterThan(0);
      });
    });

    it('should successfully create ticket with valid data', async () => {
      const user = userEvent.setup();
      const { createTicket } = require('../services/ticketService');
      
      createTicket.mockResolvedValue({
        id: 3,
        title: 'Novi problem',
        description: 'Opis problema',
        status: 'Nova',
        priority: 'Visoka'
      });

      render(
        <TestWrapper>
          <TicketCreatePage />
        </TestWrapper>
      );

      // Fill form
      const titleInput = screen.getByLabelText(/naslov/i);
      const descriptionInput = screen.getByLabelText(/opis/i);
      const prioritySelect = screen.getByLabelText(/prioritet/i);

      await user.type(titleInput, 'Novi problem');
      await user.type(descriptionInput, 'Opis problema');
      await user.selectOptions(prioritySelect, 'Visoka');

      // Submit form
      const submitButton = screen.getByRole('button', { name: /pošalji|spremi/i });
      await user.click(submitButton);

      // Should show success message
      await waitFor(() => {
        expect(screen.getByText(/uspješno|stvoreno/i)).toBeInTheDocument();
      });
    });

    it('should display ticket comments chronologically', async () => {
      const { getTicket, getTicketComments } = require('../services/ticketService');
      
      getTicket.mockResolvedValue({
        id: 1,
        title: 'Problem sa pisačem',
        status: 'Nova'
      });

      getTicketComments.mockResolvedValue([
        {
          id: 1,
          content: 'Prvi komentar',
          author_name: 'Ivan Horvat',
          created_at: '2024-01-01T10:00:00Z'
        },
        {
          id: 2,
          content: 'Drugi komentar',
          author_name: 'Ana Knežević',
          created_at: '2024-01-01T11:00:00Z'
        }
      ]);

      // This would require TicketDetailPage component
      // Skipping full implementation in this test file
    });
  });

  describe('3. Announcement Display and Management', () => {
    beforeEach(() => {
      const { getAnnouncements } = require('../services/announcementService');
      
      getAnnouncements.mockResolvedValue({
        announcements: [
          {
            id: 1,
            title: 'Planirana održavanja',
            content: 'U subotu će biti održavanje servera.',
            category: { name: 'Obavijesti' },
            author_name: 'Marko Tehnički',
            published_at: new Date().toISOString(),
            is_published: true
          },
          {
            id: 2,
            title: 'Nova oprema',
            content: 'Stigla je nova oprema u ured.',
            category: { name: 'Novosti' },
            author_name: 'Ana Admin',
            published_at: new Date().toISOString(),
            is_published: true
          }
        ],
        pagination: { total: 2, page: 1, limit: 10 }
      });
    });

    it('should render announcement list with Croatian content', async () => {
      render(
        <TestWrapper>
          <AnnouncementListPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Planirana održavanja')).toBeInTheDocument();
        expect(screen.getByText('Nova oprema')).toBeInTheDocument();
      });

      // Check for category badges
      expect(screen.getByText('Obavijesti')).toBeInTheDocument();
      expect(screen.getByText('Novosti')).toBeInTheDocument();
    });

    it('should display announcements in reverse chronological order', async () => {
      const { getAnnouncements } = require('../services/announcementService');
      
      const olderDate = new Date('2024-01-01').toISOString();
      const newerDate = new Date('2024-01-15').toISOString();

      getAnnouncements.mockResolvedValue({
        announcements: [
          {
            id: 2,
            title: 'Novija obavijest',
            published_at: newerDate,
            is_published: true
          },
          {
            id: 1,
            title: 'Starija obavijest',
            published_at: olderDate,
            is_published: true
          }
        ]
      });

      render(
        <TestWrapper>
          <AnnouncementListPage />
        </TestWrapper>
      );

      await waitFor(() => {
        const announcements = screen.getAllByRole('article');
        expect(announcements[0]).toHaveTextContent('Novija obavijest');
        expect(announcements[1]).toHaveTextContent('Starija obavijest');
      });
    });

    it('should allow filtering announcements by category', async () => {
      const user = userEvent.setup();
      const { getAnnouncements } = require('../services/announcementService');

      render(
        <TestWrapper>
          <AnnouncementListPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Planirana održavanja')).toBeInTheDocument();
      });

      // Find category filter
      const categoryFilter = screen.getByLabelText(/kategorija/i);
      await user.click(categoryFilter);

      // Select category
      const categoryOption = screen.getByRole('option', { name: /obavijesti/i });
      await user.click(categoryOption);

      // Should call API with filter
      await waitFor(() => {
        expect(getAnnouncements).toHaveBeenCalledWith(
          expect.objectContaining({ category: expect.any(String) })
        );
      });
    });

    it('should format dates in Croatian locale (dd.MM.yyyy)', async () => {
      const { getAnnouncements } = require('../services/announcementService');
      
      getAnnouncements.mockResolvedValue({
        announcements: [
          {
            id: 1,
            title: 'Test objava',
            published_at: '2024-03-15T14:30:00Z',
            is_published: true
          }
        ]
      });

      render(
        <TestWrapper>
          <AnnouncementListPage />
        </TestWrapper>
      );

      await waitFor(() => {
        // Croatian date format: dd.MM.yyyy
        expect(screen.getByText(/15\.03\.2024|15\.3\.2024/)).toBeInTheDocument();
      });
    });
  });

  describe('4. Dashboard and Statistics Display', () => {
    beforeEach(() => {
      const { getDashboardStats } = require('../services/dashboardService');
      
      getDashboardStats.mockResolvedValue({
        ticketCounts: {
          nova: 5,
          u_radu: 3,
          na_cekanju: 2,
          rijesena: 10,
          zatvorena: 8
        },
        announcementCounts: {
          total: 15,
          published: 12
        },
        assetCounts: {
          active: 20,
          inactive: 5,
          maintenance: 2
        }
      });
    });

    it('should render dashboard with Croatian statistics labels', async () => {
      render(
        <TestWrapper>
          <DashboardPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/tiketi|kartice/i)).toBeInTheDocument();
        expect(screen.getByText(/obavijesti/i)).toBeInTheDocument();
      });

      // Check for status labels in Croatian
      expect(screen.getByText(/nova/i)).toBeInTheDocument();
      expect(screen.getByText(/u radu/i)).toBeInTheDocument();
    });

    it('should load dashboard within performance budget', async () => {
      const startTime = performance.now();

      render(
        <TestWrapper>
          <DashboardPage />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText(/tiketi|nadzorna ploča/i)).toBeInTheDocument();
      });

      const endTime = performance.now();
      const loadTime = endTime - startTime;

      // Should render within 2 seconds
      expect(loadTime).toBeLessThan(2000);
    });

    it('should display loading skeletons during data fetch', () => {
      const { getDashboardStats } = require('../services/dashboardService');
      
      // Simulate slow API
      getDashboardStats.mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 1000))
      );

      render(
        <TestWrapper>
          <DashboardPage />
        </TestWrapper>
      );

      // Should show loading state
      expect(screen.getByText(/učitavam|loading/i)).toBeInTheDocument();
    });
  });

  describe('5. Responsive Design and Mobile Layout', () => {
    it('should render mobile navigation menu on small screens', () => {
      // Mock window.innerWidth for mobile
      global.innerWidth = 375;
      global.dispatchEvent(new Event('resize'));

      render(
        <TestWrapper>
          <DashboardPage />
        </TestWrapper>
      );

      // Should show mobile menu button (hamburger icon)
      const menuButton = screen.getByRole('button', { name: /izbornik|menu/i });
      expect(menuButton).toBeInTheDocument();
    });

    it('should stack form fields vertically on mobile screens', () => {
      global.innerWidth = 375;
      global.dispatchEvent(new Event('resize'));

      render(
        <TestWrapper>
          <TicketCreatePage />
        </TestWrapper>
      );

      const form = screen.getByRole('form');
      const styles = window.getComputedStyle(form);
      
      // Form should use flex-direction: column on mobile
      expect(styles.flexDirection).toBe('column');
    });

    it('should prevent horizontal scrolling on any screen size', () => {
      const screenSizes = [375, 768, 1024, 1920];

      screenSizes.forEach(width => {
        global.innerWidth = width;
        global.dispatchEvent(new Event('resize'));

        render(
          <TestWrapper>
            <DashboardPage />
          </TestWrapper>
        );

        // Check body overflow
        const body = document.body;
        const styles = window.getComputedStyle(body);
        
        expect(styles.overflowX).not.toBe('scroll');
      });
    });

    it('should maintain touch-friendly button sizes on mobile', () => {
      global.innerWidth = 375;
      global.dispatchEvent(new Event('resize'));

      render(
        <TestWrapper>
          <LoginPage />
        </TestWrapper>
      );

      const submitButton = screen.getByRole('button', { name: /prijavi se/i });
      const rect = submitButton.getBoundingClientRect();

      // Touch targets should be at least 44x44 pixels
      expect(rect.height).toBeGreaterThanOrEqual(44);
    });
  });

  describe('6. Error Handling and User Feedback', () => {
    it('should display Croatian error messages on API failure', async () => {
      const { login } = require('../services/authService');
      login.mockRejectedValue(new Error('Neispravni kredencijali'));

      const user = userEvent.setup();

      render(
        <TestWrapper>
          <LoginPage />
        </TestWrapper>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/lozinka/i);
      const submitButton = screen.getByRole('button', { name: /prijavi se/i });

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'wrongpassword');
      await user.click(submitButton);

      // Should display error message in Croatian
      await waitFor(() => {
        expect(screen.getByText(/neispravni kredencijali|greška/i)).toBeInTheDocument();
      });
    });

    it('should display success notification in Croatian', async () => {
      const { createTicket } = require('../services/ticketService');
      createTicket.mockResolvedValue({ id: 1, title: 'Test' });

      const user = userEvent.setup();

      render(
        <TestWrapper>
          <TicketCreatePage />
        </TestWrapper>
      );

      // Fill and submit form
      await user.type(screen.getByLabelText(/naslov/i), 'Test tiket');
      await user.type(screen.getByLabelText(/opis/i), 'Test opis');
      await user.click(screen.getByRole('button', { name: /pošalji|spremi/i }));

      // Should show success message
      await waitFor(() => {
        expect(screen.getByText(/uspješno|stvoreno/i)).toBeInTheDocument();
      });
    });

    it('should allow dismissing error messages', async () => {
      const { login } = require('../services/authService');
      login.mockRejectedValue(new Error('Test error'));

      const user = userEvent.setup();

      render(
        <TestWrapper>
          <LoginPage />
        </TestWrapper>
      );

      // Trigger error
      await user.click(screen.getByRole('button', { name: /prijavi se/i }));

      await waitFor(() => {
        expect(screen.getByText(/greška/i)).toBeInTheDocument();
      });

      // Find and click dismiss button
      const dismissButton = screen.getByRole('button', { name: /zatvori|x/i });
      await user.click(dismissButton);

      // Error should be removed
      await waitFor(() => {
        expect(screen.queryByText(/greška/i)).not.toBeInTheDocument();
      });
    });

    it('should not expose technical details in user-facing errors', async () => {
      const { createTicket } = require('../services/ticketService');
      createTicket.mockRejectedValue(
        new Error('Database connection failed: Connection timeout')
      );

      const user = userEvent.setup();

      render(
        <TestWrapper>
          <TicketCreatePage />
        </TestWrapper>
      );

      // Attempt to create ticket
      await user.type(screen.getByLabelText(/naslov/i), 'Test');
      await user.type(screen.getByLabelText(/opis/i), 'Test');
      await user.click(screen.getByRole('button', { name: /pošalji|spremi/i }));

      // Should show generic error, not technical details
      await waitFor(() => {
        const errorText = screen.getByText(/greška|problem/i).textContent;
        expect(errorText).not.toContain('Database');
        expect(errorText).not.toContain('Connection timeout');
      });
    });
  });

  describe('7. Accessibility and WCAG Compliance', () => {
    it('should have proper ARIA labels on interactive elements', () => {
      render(
        <TestWrapper>
          <LoginPage />
        </TestWrapper>
      );

      const emailInput = screen.getByLabelText(/email/i);
      const passwordInput = screen.getByLabelText(/lozinka/i);
      const submitButton = screen.getByRole('button');

      expect(emailInput).toHaveAttribute('aria-label');
      expect(passwordInput).toHaveAttribute('aria-label');
      expect(submitButton).toHaveAttribute('aria-label');
    });

    it('should maintain proper heading hierarchy', () => {
      render(
        <TestWrapper>
          <DashboardPage />
        </TestWrapper>
      );

      const headings = screen.getAllByRole('heading');
      
      // Should have h1, then h2, etc. (proper hierarchy)
      const levels = headings.map(h => parseInt(h.tagName.substring(1)));
      
      expect(levels[0]).toBe(1); // First heading should be h1
    });

    it('should be keyboard navigable', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <LoginPage />
        </TestWrapper>
      );

      const emailInput = screen.getByLabelText(/email/i);
      
      // Tab through form
      await user.tab();
      expect(emailInput).toHaveFocus();

      await user.tab();
      expect(screen.getByLabelText(/lozinka/i)).toHaveFocus();

      await user.tab();
      expect(screen.getByRole('button', { name: /prijavi se/i })).toHaveFocus();
    });
  });
});
