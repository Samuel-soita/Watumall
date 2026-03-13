import React from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { Store, Package, LogOut, LayoutDashboard } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const VendorLayout = () => {
  const { user, logout } = useAuthStore();
  const location = useLocation();

  if (!user || user.role !== 'vendor') {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  const navItems = [
    { name: 'Dashboard', path: '/vendor', icon: LayoutDashboard },
    { name: 'Products', path: '/vendor/products', icon: Package },
    { name: 'My Store', path: `/marketplace`, icon: Store },
  ];

  return (
    <div className="min-h-screen bg-black flex pt-16">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-black/50 backdrop-blur-md hidden md:flex flex-col h-[calc(100vh-64px)] fixed z-10">
        <div className="p-6">
          <h2 className="text-xl font-bold holographic-text flex items-center gap-2">
            <Store className="w-6 h-6 text-hologram-cyan" /> Vendor Panel
          </h2>
          <p className="text-sm text-gray-500 mt-1">Manage your empire</p>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-hologram-cyan/20 text-hologram-cyan border border-hologram-cyan/30 shadow-[0_0_15px_rgba(0,242,255,0.15)]' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-hologram-cyan' : ''}`} />
                <span className="font-bold">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-bold">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 min-h-[calc(100vh-64px)] overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
