import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, Menu, X, LogOut, ArrowRight, Heart } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';

import { NotificationBell } from './NotificationBell';

export const Navbar = () => {
  const { user, logout } = useAuthStore();
  const cartCount = useCartStore((state) => state.items.reduce((a, i) => a + i.quantity, 0));
  const wishlistCount = useWishlistStore((state) => state.items.length);
  const navigate = useNavigate();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-hologram-dark/50 backdrop-blur-xl border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
        {/* Left: Logo + Nav */}
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-black holographic-text tracking-tighter">
            WatuMall
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-400">
            <Link to="/marketplace" className="hover:text-hologram-cyan transition-colors">Marketplace</Link>
            <Link to="/blog" className="hover:text-hologram-cyan transition-colors">Journal</Link>
            <Link to="/support" className="hover:text-hologram-cyan transition-colors">Support</Link>
            {(user?.role === 'admin' || user?.role === 'vendor') && (
              <Link to="/watumall" className="text-hologram-cyan font-black border-l border-white/10 pl-4 hover:opacity-80 transition-opacity flex items-center gap-1">
                {user.role === 'vendor' ? 'Dashboard' : 'Portal'} <ArrowRight className="w-3 h-3" />
              </Link>
            )}
          </div>
        </div>

        {/* Center: Search */}
        <div className="flex-1 max-w-md mx-8 hidden lg:block">
          <form onSubmit={(e) => { e.preventDefault(); const q = (e.currentTarget.querySelector('input') as HTMLInputElement).value; navigate(`/marketplace?search=${q}`); }}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search premium products..."
                className="w-full bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:border-hologram-cyan/50 text-sm"
              />
            </div>
          </form>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <NotificationBell />
          {/* Wishlist */}
          <Link to="/wishlist" className="p-2 hover:bg-white/5 rounded-full transition-colors relative">
            <Heart className="w-5 h-5 text-gray-300" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 text-[10px] font-black flex items-center justify-center rounded-full">
                {wishlistCount > 9 ? '9+' : wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link to="/cart" className="p-2 hover:bg-white/5 rounded-full transition-colors relative">
            <ShoppingCart className="w-5 h-5 text-gray-300" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-hologram-pink text-[10px] font-black flex items-center justify-center rounded-full animate-pulse">
                {cartCount > 9 ? '9+' : cartCount}
              </span>
            )}
          </Link>

          {/* User */}
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-full border border-white/10 hover:bg-white/5 transition-all">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-hologram-cyan to-hologram-pink flex items-center justify-center text-xs font-black text-black">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-bold">{user.name?.split(' ')[0]}</span>
              </Link>
              <button
                onClick={logout}
                className="p-2 hover:bg-red-500/10 rounded-full transition-colors group"
                title="Logout"
              >
                <LogOut className="w-5 h-5 text-gray-400 group-hover:text-red-400" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-5 py-2 rounded-full border border-white/10 hover:border-hologram-cyan/50 hover:bg-white/5 transition-all text-sm font-bold flex items-center gap-2"
            >
              <User className="w-4 h-4" />
              <span>Login</span>
            </Link>
          )}

          <button className="md:hidden p-2 hover:bg-white/5 rounded-full transition-colors">
            <Menu className="w-5 h-5 text-gray-300" />
          </button>
        </div>
      </div>
    </nav>
  );
};
