/**
 * Navbar Component Tests
 * Requirements: 12.1, 12.7
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import Navbar from './Navbar';
import { AuthContext } from '../../context/AuthContext';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

// Helper to render with auth context and router
const renderWithAuthAndRouter = (ui, authValue) => {
  return render(
    <BrowserRouter>
      <AuthContext.Provider value={authValue}>{ui}</AuthContext.Provider>
    </BrowserRouter>
  );
};

describe('Navbar', () => {
  const mockUser = {
    id: '1',
    email: 'test@example.com',
    firstName: 'Ivan',
    lastName: 'Horvat',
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

  const mockOnMobileMenuToggle = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders FlowOps logo', () => {
    renderWithAuthAndRouter(
      <Navbar onMobileMenuToggle={mockOnMobileMenuToggle} isMobileMenuOpen={false} />,
      defaultAuthValue
    );

    expect(screen.getByText('FlowOps')).toBeInTheDocument();
  });

  it('displays user first name when available', () => {
    renderWithAuthAndRouter(
      <Navbar onMobileMenuToggle={mockOnMobileMenuToggle} isMobileMenuOpen={false} />,
      defaultAuthValue
    );

    expect(screen.getByText('Ivan')).toBeInTheDocument();
  });

  it('opens user menu on click', async () => {
    renderWithAuthAndRouter(
      <Navbar onMobileMenuToggle={mockOnMobileMenuToggle} isMobileMenuOpen={false} />,
      defaultAuthValue
    );

    const userButton = screen.getByText('Ivan').closest('button');
    fireEvent.click(userButton);

    await waitFor(() => {
      expect(screen.getByText('Odjava')).toBeInTheDocument();
    });
  });

  it('displays Croatian role label in user menu', async () => {
    renderWithAuthAndRouter(
      <Navbar onMobileMenuToggle={mockOnMobileMenuToggle} isMobileMenuOpen={false} />,
      defaultAuthValue
    );

    const userButton = screen.getByText('Ivan').closest('button');
    fireEvent.click(userButton);

    await waitFor(() => {
      expect(screen.getByText('Administrator')).toBeInTheDocument();
    });
  });

  it('displays correct role label for Tehničar', async () => {
    const technicianAuth = {
      ...defaultAuthValue,
      user: { ...mockUser, role: 'Tehničar' },
      role: 'Tehničar',
    };

    renderWithAuthAndRouter(
      <Navbar onMobileMenuToggle={mockOnMobileMenuToggle} isMobileMenuOpen={false} />,
      technicianAuth
    );

    const userButton = screen.getByText('Ivan').closest('button');
    fireEvent.click(userButton);

    await waitFor(() => {
      expect(screen.getByText('Tehničar')).toBeInTheDocument();
    });
  });

  it('displays correct role label for Registrirani_Korisnik', async () => {
    const userAuth = {
      ...defaultAuthValue,
      user: { ...mockUser, role: 'Registrirani_Korisnik' },
      role: 'Registrirani_Korisnik',
    };

    renderWithAuthAndRouter(
      <Navbar onMobileMenuToggle={mockOnMobileMenuToggle} isMobileMenuOpen={false} />,
      userAuth
    );

    const userButton = screen.getByText('Ivan').closest('button');
    fireEvent.click(userButton);

    await waitFor(() => {
      expect(screen.getByText('Registrirani korisnik')).toBeInTheDocument();
    });
  });

  it('calls logout and navigates on Odjava button click', async () => {
    renderWithAuthAndRouter(
      <Navbar onMobileMenuToggle={mockOnMobileMenuToggle} isMobileMenuOpen={false} />,
      defaultAuthValue
    );

    const userButton = screen.getByText('Ivan').closest('button');
    fireEvent.click(userButton);

    await waitFor(() => {
      expect(screen.getByText('Odjava')).toBeInTheDocument();
    });

    const logoutButton = screen.getByText('Odjava');
    fireEvent.click(logoutButton);

    await waitFor(() => {
      expect(defaultAuthValue.logout).toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
  });

  it('calls mobile menu toggle when menu button clicked', () => {
    renderWithAuthAndRouter(
      <Navbar onMobileMenuToggle={mockOnMobileMenuToggle} isMobileMenuOpen={false} />,
      defaultAuthValue
    );

    const menuButton = screen.getByLabelText('Otvori izbornik');
    fireEvent.click(menuButton);

    expect(mockOnMobileMenuToggle).toHaveBeenCalled();
  });

  it('shows correct aria-label when mobile menu is open', () => {
    renderWithAuthAndRouter(
      <Navbar onMobileMenuToggle={mockOnMobileMenuToggle} isMobileMenuOpen={true} />,
      defaultAuthValue
    );

    expect(screen.getByLabelText('Zatvori izbornik')).toBeInTheDocument();
  });

  it('displays user email when no name is available', () => {
    const noNameAuth = {
      ...defaultAuthValue,
      user: { ...mockUser, firstName: null, lastName: null },
    };

    renderWithAuthAndRouter(
      <Navbar onMobileMenuToggle={mockOnMobileMenuToggle} isMobileMenuOpen={false} />,
      noNameAuth
    );

    expect(screen.getByText('test@example.com')).toBeInTheDocument();
  });
});
