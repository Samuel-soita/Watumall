import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Package, DollarSign, ShoppingCart, TrendingUp } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const VendorDashboard = () => {
  const { token } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get('/api/vendor/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching vendor stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token]);

  if (loading) {
    return <div className="animate-pulse flex space-x-4"><div className="flex-1 space-y-6 py-1"><div className="h-40 bg-white/5 rounded-2xl"></div></div></div>;
  }

  const commissionRate = parseFloat(stats?.commissionRate || 0);
  const totalRevenue = parseFloat(stats?.totalRevenue || 0);
  const estimatedEarnings = totalRevenue - (totalRevenue * commissionRate);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black mb-8">Welcome, <span className="holographic-text">{stats?.storeName}</span></h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="glass-card p-6 border-l-4 border-hologram-cyan">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm font-bold uppercase">Total Revenue</p>
              <h3 className="text-3xl font-black mt-2 text-hologram-cyan">${totalRevenue.toFixed(2)}</h3>
            </div>
            <div className="p-3 rounded-xl bg-hologram-cyan/10">
              <DollarSign className="w-6 h-6 text-hologram-cyan" />
            </div>
          </div>
        </div>

        <div className="glass-card p-6 border-l-4 border-hologram-pink">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm font-bold uppercase">Est. Payouts (After Com.)</p>
              <h3 className="text-3xl font-black mt-2 text-hologram-pink">${estimatedEarnings.toFixed(2)}</h3>
            </div>
            <div className="p-3 rounded-xl bg-hologram-pink/10">
              <TrendingUp className="w-6 h-6 text-hologram-pink" />
            </div>
          </div>
        </div>

        <div className="glass-card p-6 border-l-4 border-purple-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm font-bold uppercase">Active Products</p>
              <h3 className="text-3xl font-black mt-2 text-purple-400">{stats?.totalProducts}</h3>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/10">
              <Package className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </div>

        <div className="glass-card p-6 border-l-4 border-blue-500">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm font-bold uppercase">Total Sales Generated</p>
              <h3 className="text-3xl font-black mt-2 text-blue-400">{stats?.totalOrders}</h3>
            </div>
            <div className="p-3 rounded-xl bg-blue-500/10">
              <ShoppingCart className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
