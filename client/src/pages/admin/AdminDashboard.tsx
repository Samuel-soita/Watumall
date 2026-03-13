import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { DollarSign, ShoppingBag, Users, Store, TrendingUp, Loader2, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export const AdminDashboard = () => {
  const { token, user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();

  const isVendor = user?.role === 'vendor';

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const vendorId = searchParams.get('vendorId');
        const url = vendorId ? `/api/analytics/summary?vendorId=${vendorId}` : '/api/analytics/summary';
        
        const res = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (err) {
        console.error('Failed to fetch platform analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [token, searchParams]);

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-hologram-cyan animate-spin" />
      </div>
    );
  }

  const metrics = data?.metrics || { revenue: 0, orders: 0, customers: 0, vendors: 0 };
  const trend = data?.salesTrend || [];

  const STAT_CARDS = [
    { label: isVendor ? 'Store Revenue' : 'Total Revenue', value: `$${parseFloat(metrics.revenue).toLocaleString()}`, icon: DollarSign, color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/20' },
    { label: isVendor ? 'My Orders' : 'Total Orders', value: metrics.orders, icon: ShoppingBag, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20' },
    { label: isVendor ? 'Unique Customers' : 'Active Customers', value: metrics.customers, icon: Users, color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/20' },
    { 
      label: isVendor ? 'My Listing Reach' : 'Market Vendors', 
      value: isVendor ? `${Math.floor(metrics.revenue / 100)}%` : metrics.vendors, 
      icon: isVendor ? TrendingUp : Store, 
      color: 'text-hologram-cyan', 
      bg: 'bg-hologram-cyan/10 border-hologram-cyan/20' 
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase">
            {isVendor ? 'Merchant' : (searchParams.get('vendorId') ? 'Vendor Insights' : 'Platform')} <span className="holographic-text">Portal</span>
          </h2>
          <p className="text-gray-500 text-sm">
            {isVendor ? 'Strategic store performance metrics.' : (searchParams.get('vendorId') ? `Viewing scoped analytics for Vendor ID: ${searchParams.get('vendorId')}` : 'Real-time enterprise intelligence overview.')}
          </p>
          {(!isVendor && searchParams.get('vendorId')) && (
            <Link 
              to="/watumall"
              className="mt-2 text-xs text-hologram-cyan underline font-bold inline-block"
            >
              ← Back to Global Stats
            </Link>
          )}
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1 rounded bg-white/5 border border-white/10 text-[10px] font-black uppercase text-gray-500">Live Sync Active</span>
        </div>
      </div>

      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {STAT_CARDS.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="glass-card p-6 flex flex-col relative overflow-hidden group">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl border ${card.bg}`}>
                  <Icon className={`w-6 h-6 ${card.color}`} />
                </div>
                <div className="flex items-center gap-1 text-green-400 text-xs font-bold">
                  <ArrowUpRight className="w-3 h-3" />
                  +12%
                </div>
              </div>
              <h3 className="text-gray-400 text-sm font-medium uppercase tracking-widest text-[10px]">{card.label}</h3>
              <p className="text-3xl font-black mt-1 group-hover:scale-105 transition-transform origin-left">
                {card.value}
              </p>
              
              <div className={`absolute -bottom-10 -right-10 w-32 h-32 rounded-full blur-3xl opacity-10 ${card.bg.split(' ')[0]}`} />
            </div>
          );
        })}
      </div>

      {/* Visual Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-card p-8 lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-black text-xl flex items-center gap-3">
              <Activity className="w-6 h-6 text-hologram-cyan" /> Revenue Micro-Trend
            </h3>
            <span className="text-xs text-gray-500 font-bold uppercase">7 Day Pulse</span>
          </div>
          
          <div className="flex-1 flex items-end gap-2 h-64 border-b border-l border-white/5 p-4">
            {trend.map((day: any, i: number) => (
              <div key={i} className="flex-1 group relative">
                <div 
                  className="w-full bg-holographic-gradient rounded-t-lg transition-all duration-1000 group-hover:opacity-100 opacity-60"
                  style={{ height: `${Math.max(5, (parseFloat(day.revenue) / (parseFloat(metrics.revenue) || 1)) * 500)}%` }}
                />
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black border border-white/10 px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap z-10 shadow-2xl">
                  ${parseFloat(day.revenue).toLocaleString()}
                </div>
              </div>
            ))}
            {trend.length === 0 && (
              <div className="w-full h-full flex items-center justify-center text-gray-600 italic text-sm">
                Awaiting more transactional data...
              </div>
            )}
          </div>
          <div className="flex justify-between text-[10px] font-black uppercase text-gray-700 mt-4 px-2">
            <span>D-7 Data</span>
            <span>Current Epoch</span>
          </div>
        </div>

        <div className="glass-card p-8 flex flex-col">
          <h3 className="font-black text-xl mb-8">Strategic Nodes</h3>
          <div className="space-y-4 flex-1">
             {[
               { name: 'Inventory Engine', status: 'Stable', color: 'text-green-500' },
               { name: 'Marketing Pulse', status: 'Peaking', color: 'text-hologram-cyan' },
               { name: 'Secure Gateway', status: 'Locked', color: 'text-hologram-pink' },
               { name: 'AI Recommendations', status: 'Active', color: 'text-purple-500' }
             ].map((node, i) => (
               <div key={i} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex justify-between items-center hover:bg-white/10 hover:translate-x-1 transition-all">
                 <span className="font-bold text-sm">{node.name}</span>
                 <span className={`text-[10px] font-black uppercase ${node.color}`}>{node.status}</span>
               </div>
             ))}
          </div>
          <button className="mt-8 py-4 btn-holographic font-black uppercase text-xs tracking-widest">
            Detailed Audit Report
          </button>
        </div>
      </div>
    </div>
  );
};

