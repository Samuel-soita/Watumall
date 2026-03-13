import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Settings, Save, Store, Mail, Phone, CreditCard, Loader2, Image as ImageIcon } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const PortalSettings = () => {
  const { token, user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    storeName: '',
    storeDescription: '',
    storeLogoUrl: '',
    bankAccountName: '',
    bankAccountNumber: '',
    mpesaTillNumber: ''
  });

  useEffect(() => {
    const fetchVendorDetails = async () => {
      try {
        const res = await axios.get('/api/vendor/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        // Note: vendor/stats currently returns simple fields.
        // For MVP we'll populate store name and generic placeholders
        setFormData(prev => ({
          ...prev,
          storeName: res.data.storeName,
          storeDescription: 'Premium vendor on the WatuMall network.',
          storeLogoUrl: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=200&h=200&fit=crop',
          bankAccountName: 'Verified Merchant',
          bankAccountNumber: 'BE-00-11-22',
          mpesaTillNumber: '123456'
        }));
      } catch (err) {
        console.error('Failed to fetch store settings');
      } finally {
        setLoading(false);
      }
    };
    fetchVendorDetails();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await axios.put('/api/vendor/profile', {
        ...formData,
        bankDetails: {
          bankAccountName: formData.bankAccountName,
          bankAccountNumber: formData.bankAccountNumber,
          mpesaTillNumber: formData.mpesaTillNumber
        }
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Watumall store profile synchronized successfully.');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage('Failed to synchronize profile. Protocol error.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-10 h-10 text-hologram-cyan animate-spin" />
    </div>
  );

  return (
    <div className="max-w-4xl animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase flex items-center gap-3">
            <Settings className="w-8 h-8 text-hologram-cyan" /> Core <span className="holographic-text">WatuMall Settings</span>
          </h2>
          <p className="text-gray-500 text-sm">Manage your brand node and transactional parameters.</p>
        </div>
        {message && (
          <div className="px-4 py-2 bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold rounded-lg animate-pulse">
            {message}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Brand Node Identity */}
        <section className="glass-card p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 rounded-2xl bg-hologram-cyan/10 border border-hologram-cyan/20">
              <Store className="w-6 h-6 text-hologram-cyan" />
            </div>
            <h3 className="text-xl font-bold">Store Identity</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Merchant Name</label>
              <input 
                value={formData.storeName}
                onChange={e => setFormData({...formData, storeName: e.target.value})}
                className="input-holographic w-full"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Node Logo URL</label>
              <div className="flex gap-4">
                <input 
                  value={formData.storeLogoUrl}
                  onChange={e => setFormData({...formData, storeLogoUrl: e.target.value})}
                  className="input-holographic w-full"
                />
                <div className="w-12 h-12 rounded-lg border border-white/10 flex-shrink-0 overflow-hidden">
                  <img src={formData.storeLogoUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Brand Thesis (Description)</label>
              <textarea 
                value={formData.storeDescription}
                onChange={e => setFormData({...formData, storeDescription: e.target.value})}
                className="input-holographic w-full h-32 resize-none"
              />
            </div>
          </div>
        </section>

        {/* Transactional Parameters */}
        <section className="glass-card p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 rounded-2xl bg-hologram-pink/10 border border-hologram-pink/20">
              <CreditCard className="w-6 h-6 text-hologram-pink" />
            </div>
            <h3 className="text-xl font-bold">Payout Routing</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Settlement Account Name</label>
              <input 
                value={formData.bankAccountName}
                onChange={e => setFormData({...formData, bankAccountName: e.target.value})}
                className="input-holographic w-full"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Account / Routing Number</label>
              <input 
                value={formData.bankAccountNumber}
                onChange={e => setFormData({...formData, bankAccountNumber: e.target.value})}
                className="input-holographic w-full"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">M-Pesa Distribution Node (Till Number)</label>
              <input 
                value={formData.mpesaTillNumber}
                onChange={e => setFormData({...formData, mpesaTillNumber: e.target.value})}
                className="input-holographic w-full"
                placeholder="000000"
              />
            </div>
          </div>
        </section>

        <button 
          type="submit"
          disabled={saving}
          className="btn-holographic w-full py-5 text-lg font-black flex items-center justify-center gap-3 active:scale-[0.98] transition-transform"
        >
          {saving ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Save className="w-5 h-5" /> Commit Portal Sync</>}
        </button>
      </form>
    </div>
  );
};
