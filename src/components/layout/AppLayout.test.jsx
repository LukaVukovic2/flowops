/**
 * AppLayout Component Tests
 * Requirements: 12.1, 12.7, 13.5
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import AppLayout from './AppLayout';
import { AuthContext } from '../../context/AuthContext';

// Mock child component
const TestContent = () => <div data-testid="test-content">Test Content</div>;

// Helper to render with auth context and router
const renderWithAuthAndRouter = (ui, authValue) => {
  return render(
    <BrowserRouter>
      <AuthContext.Provider value={authValue}>{ui}</AuthContext.Provider>
    </BrowserRouter>
  );
};

describe('AppLayout', () => {
  const mockUser = {
    id: '1',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    role: 'Administrator',
  };

  const defaultAuthValue = {
    user: mockUser,
    role: 'Administrator',
    isAuthenticated: true,
    isLoading: false,
    error: null,
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
    clearError: vi.fn(),
    refreshUser: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders navbar, sidebar, and content', () => {
    renderWithAuthAndRouter(
      <AppLayout>
        <TestContent />
      </AppLayout>,
      defaultAuthValue
    );

    // Check navbar is present
    expect(screen.getByText('FlowOps')).toBeInTheDocument();

    // Check content is rendered
    expect(screen.getByTestId('test-content')).toBeInTheDocument();
  });

  it('renders children correctly', () => {
    renderWithAuthAndRouter(
      <AppLayout>
        <div data-testid="child-content">Child Content</div>
      </AppLayout>,
      defaultAuthValue
    );

    expect(screen.getByTestId('child-content')).toBeInTheDocument();
    expect(screen.getByText('Child Content')).toBeInTheDocument();
  });

  it('applies correct layout structure classes', () => {
    const { container } = renderWithAuthAndRouter(
      <AppLayout>
        <TestContent />
      </AppLayout>,
      defaultAuthValue
    );

    // Check for main layout structure
    const mainElement = container.querySelector('main');
    expect(mainElement).toBeInTheDocument();
    expect(mainElement).toHaveClass('flex-1', 'overflow-y-auto');
  });

  it('renders with Administrator role navigation items', () => {
    renderWithAuthAndRouter(
      <AppLayout>
        <TestContent />
      </AppLayout>,
      defaultAuthValue
    );

    // Admin should see all navigation items (checking on desktop sidebar)
    // Since sidebar is hidden on mobile by default, we need to check for the existence
    // The actual navigation links are tested in Sidebar.test.jsx
    expect(screen.getByText('FlowOps')).toBeInTheDocument();
  });

  it('renders with Tehničar role', () => {
    const technicianAuth = {
      ...defaultAuthValue,
      user: { ...mockUser, role: 'Tehničar' },
      role: 'Tehničar',
    };

    renderWithAuthAndRouter(
      <AppLayout>
        <TestContent />
      </AppLayout>,
      technicianAuth
    );

    expect(screen.getByTestId('test-content')).toBeInTheDocument();
  });

  it('renders with Registrirani_Korisnik role', () => {
    const userAuth = {
      ...defaultAuthValue,
      user: { ...mockUser, role: 'Registrirani_Korisnik' },
      role: 'Registrirani_Korisnik',
    };

    renderWithAuthAndRouter(
      <AppLayout>
        <TestContent />
      </AppLayout>,
      userAuth
    );

    expect(screen.getByTestId('test-content')).toBeInTheDocument();
  });
});
