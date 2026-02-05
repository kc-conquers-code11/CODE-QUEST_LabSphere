'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  X,
  LayoutGrid,
  Users,
  UserCog,
  Warehouse,
  BarChart3,
  CreditCard,
  Settings,
  LogOut,
  Flame,
  HelpCircle,
  ChevronRight,
  ClipboardPlus,
  FileText,
  Cpu,
  ScrollText,
  Wrench,
} from 'lucide-react';
import { supabase } from '@/utils/supabase/client';
import type { User } from '@supabase/supabase-js';
import Link from 'next/link';
import Image from 'next/image';

interface AsideNavbarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const AsideNavbar = ({ isOpen, onToggle }: AsideNavbarProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data: profile } = await supabase
          .from('users')
          .select('role')
          .eq('id', user.id)
          .single();
        setRole(profile?.role);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
    });
    router.push('/');
  };

  const handleNavigation = (href: string) => {
    router.push(href);
    if (window.innerWidth < 768) {
      onToggle();
    }
  };

  return (
    <>
      {/* Mobile Header */}
      <div className="md:hidden bg-gray-50 p-4 flex justify-between items-center shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <Link href="/" className="block">
            <Image
              src="/logo3.svg"
              alt="Labsphere Logo"
              width={100}
              height={100}
              className="cursor-pointer"
            />
          </Link>
        </div>
        <button
          onClick={onToggle}
          className="p-2 rounded-md hover:bg-gray-200 transition-colors"
        >
          {isOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <ChevronRight className="h-6 w-6" />
          )}
        </button>
      </div>

      <aside
        className={`
          bg-white text-black w-64 p-4 fixed h-full
          transition-transform duration-300 ease-in-out z-40
          overflow-y-auto
          md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="flex flex-col min-h-full">
          {/* Logo Section */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3 px-2">
              <Link href="/" className="block">
                <Image
                  src="/logo3.svg"
                  alt="Labsphere Logo"
                  width={150}
                  height={150}
                />
              </Link>
            </div>
            <button
              onClick={onToggle}
              className="md:hidden p-2 rounded-md hover:bg-gray-100"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5 text-gray-600" />
            </button>
          </div>

          {/* Main Navigation */}
          <nav className="flex-1">
            <ul className="space-y-1">
              <li>
                <Link
                  href="/dashboard"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <LayoutGrid className="h-5 w-5" />
                    <span>Dashboard</span>
                  </div>
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard/lab/patient_list"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard/lab/patient_list');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard/lab/patient_list'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5" />
                    <span>Patients List</span>
                  </div>
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard/lab/employee"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard/lab/employee');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard/lab/employee'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <UserCog className="h-5 w-5" />
                    <span>Employee</span>
                  </div>
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard/lab/inventory"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard/lab/inventory');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard/lab/inventory'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <Warehouse className="h-5 w-5" />
                    <span>Inventory</span>
                  </div>
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard/lab/ai_advisor"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard/lab/ai_advisor');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard/lab/ai_advisor'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <BarChart3 className="h-5 w-5" />
                    <span>AI Ad Advisor</span>
                  </div>
                  <span className="flex items-center gap-1 text-xs bg-gray-200 text-black py-0.5 px-2 rounded-full">
                    Hot
                    <Flame className="h-3 w-3 text-orange-400" />
                  </span>
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard/lab/sales"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard/lab/sales');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard/lab/sales'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5" />
                    <span>Revenue</span>
                  </div>
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard/lab/lab_report"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard/lab/lab_report');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard/lab/lab_report'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5" />
                    <span>Lab Report</span>
                  </div>
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/lab/customization"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard/lab/customization');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard/lab/customization'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <ClipboardPlus className="h-5 w-5" />
                    <span>Report Customization</span>
                  </div>
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard/lab/simulator-hub"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard/lab/simulator-hub');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard/lab/simulator-hub'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <Cpu className="h-5 w-5" />
                    <span>Simulator Hub</span>
                  </div>
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard/lab/pipeline-logs"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard/lab/pipeline-logs');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard/lab/pipeline-logs'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <ScrollText className="h-5 w-5" />
                    <span>Pipeline Logs</span>
                  </div>
                </Link>
              </li>

              <li>
                <Link
                  href="/dashboard/lab/config"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigation('/dashboard/lab/config');
                  }}
                  className={`flex items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors duration-200 ${pathname === '/dashboard/lab/config'
                    ? 'bg-[#e0f5f5] text-[#006A6A]'
                    : 'text-black hover:bg-gray-100'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <Wrench className="h-5 w-5" />
                    <span>Configuration</span>
                  </div>
                </Link>
              </li>
            </ul>
          </nav>

          {/* Footer Section - Reorganized for Professional Look */}
          <div className="mt-auto pt-6">

            {/* Help Center Card - Moved UP (Before settings) */}
            <div className="bg-gray-100 p-4 rounded-lg text-center mb-4">
              <HelpCircle className="h-8 w-8 mx-auto text-[#006A6A] mb-2" />
              <h4 className="font-semibold text-black mb-1">Help center</h4>
              <p className="text-xs text-gray-600 mb-3">
                Need help with the dashboard?
              </p>
              <button className="w-full bg-[#006A6A] text-white text-sm font-semibold py-2 rounded-lg hover:bg-teal-700 transition-colors">
                Go to help center
              </button>
            </div>

            {/* User Actions - Moved DOWN (Bottom anchor) */}
            <nav className="border-t border-gray-200 pt-4 pb-2">
              <ul className="space-y-1">
                <li>
                  <Link
                    href="/dashboard/lab/profile"
                    className="flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-medium text-black hover:bg-gray-100 transition-colors"
                  >
                    <Settings className="h-5 w-5" />
                    <span>Settings</span>
                  </Link>
                </li>
                <li>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="h-5 w-5" />
                    <span>Log Out</span>
                  </button>
                </li>
              </ul>
            </nav>

          </div>
        </div>
      </aside>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-opacity-50 z-30 md:hidden"
          onClick={onToggle}
        />
      )}
    </>
  );
};

export default AsideNavbar;
