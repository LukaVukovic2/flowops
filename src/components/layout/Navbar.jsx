/**
 * Navbar Component
 * Top navigation bar with user menu and logout button
 * Requirements: 12.1, 12.7, 13.5
 */

import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const Navbar = ({ onMobileMenuToggle, isMobileMenuOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  // Close user menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };

    if (isUserMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isUserMenuOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/'); // Redirect to home page (public)
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const getRoleLabel = (role) => {
    const roleLabels = {
      Administrator: 'Administrator',
      Tehničar: 'Tehničar',
      Registrirani_Korisnik: 'Registrirani korisnik',
      Posjetitelj: 'Posjetitelj',
    };
    return roleLabels[role] || role;
  };

  return (
    <nav className="bg-neutral-800 border-b border-neutral-700 sticky top-0 z-40">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left section - Logo and mobile menu button */}
          <div className="flex items-center">
            {/* Mobile menu button */}
            <button
              onClick={onMobileMenuToggle}
              className="lg:hidden p-2 rounded-md text-gray-300 hover:text-white hover:bg-neutral-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 mr-2"
              aria-label={isMobileMenuOpen ? 'Zatvori izbornik' : 'Otvori izbornik'}
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>

            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <h1 className="text-xl font-bold text-white">FlowOps</h1>
            </div>
          </div>

          {/* Right section - User menu */}
          {user && (
            <div className="flex items-center">
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 p-2 rounded-md text-gray-300 hover:text-white hover:bg-neutral-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  aria-expanded={isUserMenuOpen}
                  aria-haspopup="true"
                >
                  <User className="h-5 w-5" />
                  <span className="hidden sm:block text-sm font-medium">
                    {user.firstName || user.email}
                  </span>
                </button>

                {/* User dropdown menu */}
                {isUserMenuOpen && (
                  <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-neutral-800 border border-neutral-700 ring-1 ring-black ring-opacity-5 focus:outline-none">
                    <div className="py-1" role="menu">
                      {/* User info */}
                      <div className="px-4 py-3 border-b border-neutral-700">
                        <p className="text-sm text-gray-200 font-medium">
                          {user.firstName && user.lastName
                            ? `${user.firstName} ${user.lastName}`
                            : user.email}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">{user.email}</p>
                        <p className="text-xs text-primary-400 mt-1">
                          {getRoleLabel(user.role)}
                        </p>
                      </div>

                      {/* Logout button */}
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-gray-300 hover:bg-neutral-700 hover:text-white flex items-center gap-2"
                        role="menuitem"
                      >
                        <LogOut className="h-4 w-4" />
                        Odjava
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
