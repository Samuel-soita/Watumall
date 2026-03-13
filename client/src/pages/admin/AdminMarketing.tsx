import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Tag, Plus, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const AdminMarketing = () => {
  const { token } = useAuthStore();
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    minOrderValue: '',
    usageLimit: ''
  });

  const fetchCoupons = async () => {
    try {
      const response = await axios.get('/api/marketing/coupons', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCoupons(response.data);
    } catch (error) {
      console.error('Failed to fetch coupons', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/marketing/coupons', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowForm(false);
      setFormData({ code: '', discountType: 'percentage', discountValue: '', minOrderValue: '', usageLimit: '' });
      fetchCoupons();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to create coupon');
    }
  };

  const toggleStatus = async (id: number, currentStatus: boolean | number) => {
    try {
      await axios.put(`/api/marketing/coupons/${id}/status`, {
        isActive: !currentStatus
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchCoupons();
    } catch (error) {
      console.error('Failed to toggle status:', error);
    }
  };

  if (loading) return <Loader2 className="w-8 h-8 animate-spin text-hologram-cyan mx-auto mt-20" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black flex items-center gap-3">
          <Tag className="w-8 h-8 text-hologram-cyan" /> 
          Coupons & Promotions
        </h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-holographic flex items-center gap-2 px-4 py-2">
          <Plus className="w-4 h-4" /> {showForm ? 'Cancel' : 'Create Coupon'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4 max-w-2xl">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-400">Coupon Code</label>
              <input required name="code" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} placeholder="e.g. CYBER20" className="input-holographic w-full uppercase" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-400">Discount Type</label>
              <select name="discountType" value={formData.discountType} onChange={e => setFormData({...formData, discountType: e.target.value})} className="input-holographic w-full bg-black">
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount ($)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-400">Discount Value</label>
              <input required type="number" step="0.01" name="discountValue" value={formData.discountValue} onChange={e => setFormData({...formData, discountValue: e.target.value})} placeholder="e.g. 20 or 5.00" className="input-holographic w-full" />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-bold text-gray-400">Min Order Value</label>
              <input type="number" step="0.01" name="minOrderValue" value={formData.minOrderValue} onChange={e => setFormData({...formData, minOrderValue: e.target.value})} placeholder="e.g. 50.00" className="input-holographic w-full" />
            </div>
            <div className="space-y-1 col-span-2">
              <label className="text-sm font-bold text-gray-400">Usage Limit (Leave blank for infinite)</label>
              <input type="number" name="usageLimit" value={formData.usageLimit} onChange={e => setFormData({...formData, usageLimit: e.target.value})} placeholder="e.g. 100" className="input-holographic w-full" />
            </div>
          </div>
          <button type="submit" className="btn-holographic w-full py-3 mt-4">Save Promo Code</button>
        </form>
      )}

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-white/10 text-gray-400">
              <tr>
                <th className="p-4 font-bold rounded-tl-xl">Code</th>
                <th className="p-4 font-bold">Offer</th>
                <th className="p-4 font-bold">Min Cart</th>
                <th className="p-4 font-bold">Usage</th>
                <th className="p-4 font-bold text-center">Status</th>
                <th className="p-4 font-bold rounded-tr-xl">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-black text-hologram-cyan tracking-wider">{c.code}</td>
                  <td className="p-4 font-bold">
                    {c.discountType === 'percentage' ? `${parseFloat(c.discountValue).toFixed(0)}% OFF` : `$${parseFloat(c.discountValue).toFixed(2)} OFF`}
                  </td>
                  <td className="p-4 text-gray-400">${parseFloat(c.minOrderValue).toFixed(2)}</td>
                  <td className="p-4">{c.usedCount} / {c.usageLimit || '∞'}</td>
                  <td className="p-4 text-center">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                      c.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {c.isActive ? 'ACTIVE' : 'EXPIRED'}
                    </span>
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => toggleStatus(c.id, c.isActive)}
                      className={`px-3 py-1 rounded-lg font-bold text-xs flex items-center gap-1 transition-colors ${
                        c.isActive ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20' : 'bg-green-500/10 text-green-400 hover:bg-green-500/20'
                      }`}
                    >
                      {c.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
