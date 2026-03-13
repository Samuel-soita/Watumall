import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import axios from 'axios';
import { User, Package, Heart, ShoppingCart, LogOut, ChevronRight, Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';

interface Order {
  id: number;
  status: string;
  total: string;
  paymentMethod: string;
  createdAt: string;
  shippingCity: string;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  paid: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  shipped: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  delivered: 'text-green-400 bg-green-400/10 border-green-400/20',
  cancelled: 'text-red-400 bg-red-400/10 border-red-400/20',
};

export const Profile = () => {
  const { user, token, logout } = useAuthStore();
  const cartCount = useCartStore((s) => s.items.reduce((a, i) => a + i.quantity, 0));
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    const fetchOrders = async () => {
      try {
        const res = await axios.get('/api/orders', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders(res.data);
      } catch (err) {
        console.error('Failed to load orders');
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, [token]);

  if (!user || !token) return <Navigate to="/login" replace />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Profile Header */}
      <div className="glass-card p-8 mb-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-hologram-cyan to-hologram-pink flex items-center justify-center text-4xl font-black text-black flex-shrink-0">
          {user.name?.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 text-center sm:text-left">
          <h1 className="text-3xl font-black">{user.name}</h1>
          <p className="text-gray-500">{user.email}</p>
          <span className="inline-block mt-2 px-3 py-1 rounded-full bg-hologram-cyan/10 border border-hologram-cyan/20 text-hologram-cyan text-xs font-bold uppercase tracking-widest">
            {user.role || 'Customer'}
          </span>
          {(user.role === 'admin' || user.role === 'vendor') && (
            <Link 
              to="/watumall" 
              className="ml-4 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-hologram-pink/10 border border-hologram-pink/20 text-hologram-pink text-xs font-black uppercase tracking-widest hover:bg-hologram-pink/20 transition-all"
            >
              {user.role === 'vendor' ? 'Vendor Dashboard' : 'Admin Portal'} <ChevronRight className="w-3 h-3" />
            </Link>
          )}
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-5 py-3 border border-red-500/20 text-red-400 rounded-full hover:bg-red-500/10 transition-all text-sm font-bold"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: 'Orders', value: orders.length, icon: Package, color: 'text-blue-400', href: '#orders' },
          { label: 'Wishlist', value: wishlistCount, icon: Heart, color: 'text-rose-400', href: '/wishlist' },
          { label: 'Cart Items', value: cartCount, icon: ShoppingCart, color: 'text-hologram-cyan', href: '/cart' },
        ].map(({ label, value, icon: Icon, color, href }) => (
          <Link key={label} to={href} className="glass-card p-6 text-center hover:border-white/20 transition-all group">
            <Icon className={`w-8 h-8 mx-auto mb-3 ${color} group-hover:scale-110 transition-transform`} />
            <p className="text-3xl font-black">{value}</p>
            <p className="text-gray-500 text-sm mt-1">{label}</p>
          </Link>
        ))}
      </div>

      {/* Order History */}
      <div id="orders">
        <h2 className="text-2xl font-black mb-6 flex items-center gap-3">
          <Package className="w-6 h-6 text-hologram-cyan" />
          Order History
        </h2>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 text-hologram-cyan animate-spin" />
          </div>
        ) : orders.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Package className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-500 mb-6">You haven't placed any orders yet.</p>
            <Link to="/marketplace" className="btn-holographic px-8 py-3">Start Shopping</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <Link 
                key={order.id} 
                to={`/order/${order.id}`}
                className="glass-card p-6 flex items-center gap-6 hover:border-hologram-cyan/30 active:scale-[0.98] transition-all group"
              >
                <div className="w-12 h-12 rounded-2xl bg-hologram-cyan/10 flex items-center justify-center flex-shrink-0 group-hover:bg-hologram-cyan text-hologram-cyan group-hover:text-black transition-all">
                  <Package className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <p className="font-bold">Order #{order.id}</p>
                    <span className={`px-2 py-0.5 rounded-full border text-xs font-bold capitalize ${STATUS_COLORS[order.status] || STATUS_COLORS['pending']}`}>
                      {order.status}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm mt-1">
                    {new Date(order.createdAt).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {order.shippingCity && ` · ${order.shippingCity}`}
                    {order.paymentMethod && ` · ${order.paymentMethod.toUpperCase()}`}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-black text-lg holographic-text flex-shrink-0">${order.total}</p>
                  <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-hologram-cyan transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
