'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Smile,
  CreditCard,
  LogOut,
  Shield,
  Menu,
  X,
} from 'lucide-react';
import { useState, useEffect } from 'react';

type User = {
  name: string;
  role: string;
};

const allNavItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'DENTIST', 'RECEPTIONIST'] },
  { href: '/patients', label: 'Patients', icon: Users, roles: ['ADMIN', 'DENTIST', 'RECEPTIONIST'] },
  { href: '/appointments', label: 'Appointments', icon: CalendarDays, roles: ['ADMIN', 'DENTIST', 'RECEPTIONIST'] },
  { href: '/dental-chart', label: 'Dental Chart', icon: Smile, roles: ['ADMIN', 'DENTIST'] },
  { href: '/billing', label: 'Billing', icon: CreditCard, roles: ['ADMIN', 'RECEPTIONIST'] },
  { href: '/staff', label: 'Staff', icon: Shield, roles: ['ADMIN'] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      });
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  const navItems = user
    ? allNavItems.filter((item) => item.roles.includes(user.role))
    : [];

  const renderNavLinks = (onNavigate?: () => void) =>
    navItems.map((item) => {
      const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
      const Icon = item.icon;
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            isActive
              ? 'bg-primary text-white'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Icon className="w-5 h-5" />
          <span className="font-medium">{item.label}</span>
        </Link>
      );
    });

  return (
    <>
      {/* Mobile Top Navbar + Top-Down Dropdown (non-obstructing) */}
      <div className="lg:hidden bg-slate-900 text-white w-full border-b border-slate-800">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="Raphadent"
              className="w-9 h-9 object-contain rounded-lg bg-white"
            />
            <div>
              <h1 className="text-lg font-bold leading-tight">Raphadent</h1>
              <p className="text-xs text-slate-400">Dental Clinic</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isOpen}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Top-down collapsible dropdown menu in normal document flow */}
        {isOpen && (
          <div className="border-t border-slate-800 bg-slate-900 px-4 py-3 space-y-1">
            <nav className="space-y-1">{renderNavLinks(() => setIsOpen(false))}</nav>
            <div className="pt-3 mt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              {user && (
                <div className="px-2">
                  <p className="text-sm font-medium text-white">{user.name}</p>
                  <p className="text-xs text-slate-400 capitalize">{user.role}</p>
                </div>
              )}
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors ml-auto"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 bg-slate-900 text-white shrink-0">
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-slate-700">
            <div className="flex items-center gap-3">
              <img
                src="/images/logo.png"
                alt="Raphadent"
                className="w-10 h-10 object-contain rounded-lg bg-white"
              />
              <div>
                <h1 className="text-xl font-bold">Raphadent</h1>
                <p className="text-xs text-slate-400">Dental Clinic</p>
              </div>
            </div>
          </div>

          <nav className="flex-1 p-4 space-y-1">{renderNavLinks()}</nav>

          <div className="p-4 border-t border-slate-700">
            {user && (
              <div className="mb-4 px-4">
                <p className="font-medium text-white">{user.name}</p>
                <p className="text-xs text-slate-400 capitalize">{user.role}</p>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 w-full text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
