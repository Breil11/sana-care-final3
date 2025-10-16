import React from 'react';
import { useAuth } from '../App';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from './ui/button';
import { Bell, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Layout({ children, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = user?.role === 'admin' ? [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/users', label: 'Utilisateurs' },
    { path: '/institutions', label: 'Établissements' },
    { path: '/schedules', label: 'Horaires' },
    { path: '/teams', label: 'Équipes' },
    { path: '/payslips', label: 'Fiches de paie' },
    { path: '/messages', label: 'Messages' },
    { path: '/notifications', label: 'Notifications' },
  ] : [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/schedules', label: 'Horaires' },
    { path: '/messages', label: 'Messages' },
    { path: '/exchanges', label: 'Échanges' },
    { path: '/payslips', label: 'Fiches de paie' },
    { path: '/teams', label: 'Équipes' },
    { path: '/notifications', label: 'Notifications' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50">
      {/* Navbar */}
      <nav className="navbar" data-testid="navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/dashboard" className="flex items-center" data-testid="logo-link">
              <h1 className="text-2xl font-bold text-amber-700" style={{ fontFamily: 'Playfair Display, serif' }}>
                Sana-Care
              </h1>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex space-x-4">
              {navItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-amber-100 hover:text-amber-900 transition"
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* User Menu */}
            <div className="hidden md:flex items-center space-x-4">
              <Link to="/notifications" data-testid="notifications-bell">
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="text-amber-700" />
                </Button>
              </Link>
              
              <div className="flex items-center space-x-2">
                <div className="text-right">
                  <p className="text-sm font-semibold text-amber-900" data-testid="user-name">
                    {user?.first_name} {user?.last_name}
                  </p>
                  <p className="text-xs text-gray-600">{user?.role}</p>
                </div>
                {user?.profile_photo && (
                  <img 
                    src={`${process.env.REACT_APP_BACKEND_URL}${user.profile_photo}`} 
                    alt="Profile" 
                    className="w-10 h-10 rounded-full border-2 border-amber-400"
                  />
                )}
              </div>

              <Button 
                onClick={handleLogout} 
                variant="outline" 
                size="sm"
                className="border-amber-600 text-amber-700 hover:bg-amber-100"
                data-testid="logout-button"
              >
                <LogOut size={16} className="mr-1" />
                Déconnexion
              </Button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="mobile-menu-button"
              >
                {mobileMenuOpen ? <X /> : <Menu />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-amber-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  className="block px-3 py-2 rounded-lg text-base font-medium text-gray-700 hover:bg-amber-100"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
              <Button 
                onClick={handleLogout} 
                variant="outline"
                className="w-full mt-2 border-amber-600 text-amber-700"
              >
                Déconnexion
              </Button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {title && (
          <h1 className="text-4xl font-bold text-amber-800 mb-8" style={{ fontFamily: 'Playfair Display, serif' }} data-testid="page-title">
            {title}
          </h1>
        )}
        {children}
      </main>
    </div>
  );
}