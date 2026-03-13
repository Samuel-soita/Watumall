import React from 'react';
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Users, 
  Settings, 
  BarChart3, 
  LogOut, 
  Bell,
  Search,
  Package,
  Megaphone,
  Store,
  Newspaper,
  LifeBuoy
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const AdminLayout = () => {
  const location = useLocation();
  const { logout, user } = useAuthStore();

  if (!user || (user.role !== 'admin' && user.role !== 'vendor')) {
    return <Navigate to="/login" replace />;
  }

  const isAdmin = user.role === 'admin';
  const isVendor = user.role === 'vendor';

  const menuItems = [
    { icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', path: '/watumall', show: true },
    { icon: <ShoppingBag className="w-5 h-5" />, label: 'Orders', path: '/watumall/orders', show: true },
    { icon: <Package className="w-5 h-5" />, label: 'Inventory', path: '/watumall/products', show: true },
    { icon: <Users className="w-5 h-5" />, label: 'Customers', path: '/watumall/customers', show: true },
    { icon: <Users className="w-5 h-5" />, label: 'Vendors', path: '/watumall/vendors', show: isAdmin },
    { icon: <Megaphone className="w-5 h-5" />, label: 'Marketing', path: '/watumall/marketing', show: isAdmin },
    { icon: <Newspaper className="w-5 h-5" />, label: 'CMS Manager', path: '/watumall/cms', show: isAdmin },
    { icon: <LifeBuoy className="w-5 h-5" />, label: 'Support Portal', path: '/watumall/support', show: isAdmin },
    { icon: <Store className="w-5 h-5" />, label: 'Store Settings', path: '/watumall/settings', show: isVendor },
  ];

  return (
    <div className="min-h-screen bg-[#050505] flex text-white font-sans">
      {/* Sidebar */}
      <aside className="w-72 border-r border-white/5 flex flex-col glass-card m-4 mr-0 rounded-3xl">
        <div className="p-8">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-hologram-cyan flex items-center justify-center group-hover:rotate-12 transition-transform duration-500">
              <BarChart3 className="w-6 h-6 text-black" />
            </div>
            <span className="text-xl font-black tracking-tighter uppercase italic">
              WATUMALL <span className="holographic-text">PORTAL</span>
            </span>
          </Link>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4">
          {menuItems.filter(item => item.show).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group ${
                location.pathname === item.path 
                  ? 'bg-white/10 text-hologram-cyan border border-white/5' 
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
              }`}
            >
              <div className={`transition-transform duration-300 ${location.pathname === item.path ? 'scale-110' : 'group-hover:scale-110'}`}>
                {item.icon}
              </div>
              <span className="font-bold uppercase tracking-widest text-[11px]">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="px-4 pb-2">
          <Link
            to="/marketplace"
            className="flex items-center gap-4 px-6 py-4 rounded-2xl text-gray-400 hover:text-hologram-cyan hover:bg-white/5 transition-all duration-300 w-full group"
          >
            <Store className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-bold uppercase tracking-widest text-[11px]">View Marketplace</span>
          </Link>
        </div>

        <div className="p-6 border-t border-white/5">
          <button 
            onClick={logout}
            className="flex items-center gap-4 px-6 py-4 rounded-2xl text-gray-500 hover:bg-rose-500/10 hover:text-rose-500 transition-all duration-300 w-full"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-bold uppercase tracking-widest text-[11px]">Disconnect</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-h-screen overflow-hidden">
        {/* Top Navbar */}
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 glass-card mx-8 mt-5 mb-5 rounded-2xl no-shrink">
          <div className="flex items-center gap-8 w-1/2">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input 
                placeholder="Search Watumall registry..."
                className="w-full bg-white/5 border border-white/5 rounded-xl py-2 pl-12 pr-4 text-sm focus:outline-none focus:border-hologram-cyan/50 transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2 text-gray-400 hover:text-white transition-colors group">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-hologram-pink rounded-full group-hover:animate-ping" />
            </button>
            <div className="h-8 w-px bg-white/10" />
            <div className="flex items-center gap-3">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold">{user?.name}</p>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{user?.role}</p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-black">
                {user?.name?.[0].toUpperCase()}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Area */}
        <div className="flex-1 overflow-y-auto px-8 pb-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
