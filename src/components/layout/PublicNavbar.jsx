import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Settings } from 'lucide-react';

/**
 * PublicNavbar - Shared navigation for public/guest pages
 * Used on: HomePage, PublicAnnouncementsPage, LoginPage, RegisterPage
 */
function PublicNavbar() {
  const location = useLocation();

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <Settings className="w-8 h-8 text-blue-500" />
            <span className="text-2xl font-bold text-white">FlowOps</span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-4">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/')
                  ? 'text-white bg-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              Početna
            </Link>
            <Link
              to="/announcements"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/announcements')
                  ? 'text-white bg-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              Objave
            </Link>
            <Link
              to="/login"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/login')
                  ? 'text-white bg-slate-700'
                  : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              Prijava
            </Link>
            <Link
              to="/register"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Registracija
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default PublicNavbar;
