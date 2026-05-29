import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../App';
import { Users, LayoutDashboard, Building2, ReceiptRussianRuble, FileText, LogOut, Menu, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navigation() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Employees', path: '/employees', icon: Users },
    { name: 'Departments', path: '/departments', icon: Building2 },
    { name: 'Salary', path: '/salaries', icon: ReceiptRussianRuble },
    { name: 'Reports', path: '/reports', icon: FileText },
  ];

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex justify-between h-16">
          <div className="flex items-center space-x-12">
            <div className="flex-shrink-0 flex items-center group">
              <div className="w-9 h-9 bg-slate-900 rounded-lg flex items-center justify-center mr-3 transition-all group-hover:scale-105">
                <span className="text-white font-bold text-lg text-center leading-none">P</span>
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-800">
                Payroll<span className="text-slate-400 font-medium">Core</span>
              </span>
            </div>
            <div className="hidden md:flex space-x-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all",
                      isActive 
                        ? "bg-slate-900 text-white" 
                        : "text-slate-500 hover:text-slate-900 hover:bg-white"
                    )}
                  >
                    <Icon className={cn("w-4 h-4 mr-2.5", isActive ? "text-white" : "text-slate-400 group-hover:text-slate-600")} />
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </div>
          
          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center">
            <div className="flex flex-col items-end mr-5 text-right">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.1em] leading-none mb-1">Administrator</span>
              <span className="text-sm font-semibold text-slate-700 leading-none">{user?.username}</span>
            </div>
            <button
              onClick={logout}
              className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all border border-transparent hover:border-red-100"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-slate-100 bg-white overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMenuOpen(false)}
                    className={cn(
                      "flex items-center px-4 py-3 text-base font-medium rounded-lg transition-all",
                      isActive 
                        ? "bg-slate-900 text-white" 
                        : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <Icon className={cn("w-5 h-5 mr-3", isActive ? "text-white" : "text-slate-400")} />
                    {item.name}
                  </Link>
                );
              })}
              <div className="pt-4 mt-4 border-t border-slate-100 pb-2">
                <div className="flex items-center px-4 mb-4">
                  <div className="bg-slate-100 text-slate-700 w-8 h-8 rounded-full flex items-center justify-center font-bold mr-3">
                    {user?.username?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{user?.username}</div>
                    <div className="text-xs text-slate-500 uppercase tracking-wider">Administrator</div>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="w-full flex items-center px-4 py-3 text-base font-medium text-red-600 hover:bg-red-50 rounded-lg transition-all"
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  Logout
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
