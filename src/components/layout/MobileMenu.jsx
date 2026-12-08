/**
 * MobileMenu Component
 * Mobile navigation menu overlay
 * Requirements: 13.4, 13.5
 */

import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Ticket,
  Megaphone,
  Package,
  Workflow,
  Users,
  FileText,
  User,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const MobileMenu = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  // Close menu on route change
  useEffect(() => {
    if (isOpen) {
      // Prevent body scroll when menu is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Define navigation items with role-based visibility
  const navigationItems = [
    {
      name: 'Nadzorna ploča',
      path: '/dashboard',
      icon: LayoutDashboard,
      roles: ['Administrator', 'Tehničar', 'Registrirani_Korisnik'],
    },
    {
      name: 'Tiketi',
      path: '/tickets',
      icon: Ticket,
      roles: ['Administrator', 'Tehničar', 'Registrirani_Korisnik'],
    },
    {
      name: 'Objave',
      path: '/internal/announcements',
      icon: Megaphone,
      roles: ['Administrator', 'Tehničar', 'Registrirani_Korisnik', 'Posjetitelj'],
    },
    {
      name: 'Imovina',
      path: '/assets',
      icon: Package,
      roles: ['Administrator', 'Tehničar'],
    },
    {
      name: 'Moja oprema',
      path: '/my-equipment',
      icon: Package,
      roles: ['Registrirani_Korisnik'],
    },
    {
      name: 'Tijekovi rada',
      path: '/workflows',
      icon: Workflow,
      roles: ['Administrator'],
    },
    {
      name: 'Korisnici',
      path: '/admin/users',
      icon: Users,
      roles: ['Administrator'],
    },
    {
      name: 'Zapisnik aktivnosti',
      path: '/admin/audit-logs',
      icon: FileText,
      roles: ['Administrator'],
    },
  ];

  // Filter navigation items based on user role
  const visibleItems = navigationItems.filter((item) =>
    item.roles.includes(user?.role)
  );

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Mobile menu panel */}
      <div className="fixed inset-y-0 left-0 w-64 bg-neutral-900 z-50 lg:hidden flex flex-col animate-slide-in-right">
        {/* Menu header */}
        <div className="px-4 py-4 border-b border-neutral-700">
          <h2 className="text-lg font-semibold text-white">Izbornik</h2>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 rounded-md text-base font-medium transition-colors touch-manipulation ${
                    isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-300 hover:bg-neutral-800 hover:text-white active:bg-neutral-700'
                  }`
                }
              >
                <Icon className="h-6 w-6 flex-shrink-0" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Profile link at the bottom */}
        <div className="px-2 py-4 border-t border-neutral-700">
          <NavLink
            to="/profile"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-md text-base font-medium transition-colors touch-manipulation ${
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-300 hover:bg-neutral-800 hover:text-white active:bg-neutral-700'
              }`
            }
          >
            <User className="h-6 w-6 flex-shrink-0" />
            <span>Moj profil</span>
          </NavLink>
        </div>
      </div>
    </>
  );
};

export default MobileMenu;
