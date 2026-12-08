/**
 * Sidebar Component
 * Side navigation with role-based menu items
 * Requirements: 12.1, 12.7
 */

import React from 'react';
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

const Sidebar = ({ className = '' }) => {
  const { user } = useAuth();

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

  return (
    <aside
      className={`bg-neutral-900 border-r border-neutral-700 flex flex-col ${className}`}
    >
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-300 hover:bg-neutral-800 hover:text-white'
                }`
              }
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Profile link at the bottom */}
      <div className="px-2 py-4 border-t border-neutral-700">
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              isActive
                ? 'bg-primary-600 text-white'
                : 'text-gray-300 hover:bg-neutral-800 hover:text-white'
            }`
          }
        >
          <User className="h-5 w-5 flex-shrink-0" />
          <span>Moj profil</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
