/**
 * AppLayout Component
 * Main application layout with navbar, sidebar, and content area
 * Requirements: 12.1, 12.7, 13.5
 */

import React, { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import MobileMenu from './MobileMenu';

const AppLayout = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleMobileMenuClose = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-neutral-900">
      {/* Navbar */}
      <Navbar
        onMobileMenuToggle={handleMobileMenuToggle}
        isMobileMenuOpen={isMobileMenuOpen}
      />

      {/* Main content area with sidebar */}
      <div className="flex h-[calc(100vh-4rem)]">
        {/* Desktop Sidebar - hidden on mobile */}
        <Sidebar className="hidden lg:flex lg:w-64 lg:flex-shrink-0" />

        {/* Mobile Menu - shown as overlay on mobile */}
        <MobileMenu isOpen={isMobileMenuOpen} onClose={handleMobileMenuClose} />

        {/* Main content */}
        <main className="flex-1 overflow-y-auto bg-neutral-900">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
