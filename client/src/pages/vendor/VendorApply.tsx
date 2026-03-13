import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Store, CreditCard, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const VendorApply = () => {
  const { token, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    storeName: '',
    storeDescription: '',
    storeLogoUrl: '',
    bankAccountName: '',
    bankAccountNumber: '',
    mpesaTillNumber: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.storeName) {
      setError('Store Name is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const bankDetails = {
        bankAccountName: formData.bankAccountName,
        bankAccountNumber: formData.bankAccountNumber,
        mpesaTillNumber: formData.mpesaTillNumber
      };

      await axios.post('/api/vendor/apply', {
        storeName: formData.storeName,
        storeDescription: formData.storeDescription,
        storeLogoUrl: formData.storeLogoUrl || 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=200&h=200&fit=crop',
        bankDetails
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setSuccess(true);
      // Wait a moment then log out to force token refresh for the new role, or redirect
      setTimeout(() => {
        logout(); // Must log out because JWT role is hardcoded in the token payload
        navigate('/login?message=vendor_approved');
      }, 3000);

    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  if (user?.role === 'vendor' || user?.role === 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="text-3xl font-black mb-4">You already have portal access.</h1>
        <button onClick={() => navigate('/watumall')} className="btn-holographic px-8 py-3">
          Go to WatuMall Portal
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-20">
      <div className="text-center mb-12">
        <div className="w-16 h-16 rounded-full bg-hologram-cyan/20 border border-hologram-cyan/40 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(0,242,255,0.2)]">
          <Store className="w-8 h-8 text-hologram-cyan" />
        </div>
        <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tighter">
          Become a <span className="holographic-text">WatuMall Vendor</span>
        </h1>
        <p className="text-gray-400 text-lg">Reach thousands of customers and scale your premium brand globally.</p>
      </div>

      <div className="glass-card p-8 md:p-12 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-hologram-cyan/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-hologram-pink/10 rounded-full blur-3xl pointer-events-none" />

        {success ? (
          <div className="text-center py-10 relative z-10">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Store className="w-10 h-10 text-green-400" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Application Approved! 🎉</h2>
            <p className="text-gray-400 mb-8">
              Your store has been created successfully. For security reasons, your session needs to be refreshed to activate your new permissions.
            </p>
            <p className="text-hologram-cyan font-bold italic">Redirecting to login in 3 seconds...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-bold text-center">
                {error}
              </div>
            )}

            <div className="space-y-6">
              <h3 className="text-xl font-bold border-b border-white/10 pb-2">Store Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-gray-300">Store Name *</label>
                  <input
                    type="text"
                    name="storeName"
                    value={formData.storeName}
                    onChange={handleChange}
                    className="input-holographic w-full"
                    placeholder="E.g., Cybertronix Apparel"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-gray-300">Store Description</label>
                  <textarea
                    name="storeDescription"
                    value={formData.storeDescription}
                    onChange={handleChange}
                    rows={3}
                    className="input-holographic w-full resize-none"
                    placeholder="What does your store sell?"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-gray-300">Store Logo URL</label>
                  <input
                    type="text"
                    name="storeLogoUrl"
                    value={formData.storeLogoUrl}
                    onChange={handleChange}
                    className="input-holographic w-full"
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>

            <div className="space-y-6 pt-4">
              <h3 className="text-xl font-bold border-b border-white/10 pb-2 flex items-center gap-2">
                <CreditCard className="w-5 h-5" /> Payout Details
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-300">Bank Account Name</label>
                  <input
                    type="text"
                    name="bankAccountName"
                    value={formData.bankAccountName}
                    onChange={handleChange}
                    className="input-holographic w-full"
                    placeholder="Company or Individual Name"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-300">Bank Account Number</label>
                  <input
                    type="text"
                    name="bankAccountNumber"
                    value={formData.bankAccountNumber}
                    onChange={handleChange}
                    className="input-holographic w-full"
                    placeholder="Account / IBAN"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-bold text-gray-300">M-Pesa Till Number (Optional)</label>
                  <input
                    type="text"
                    name="mpesaTillNumber"
                    value={formData.mpesaTillNumber}
                    onChange={handleChange}
                    className="input-holographic w-full"
                    placeholder="E.g., 123456"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-holographic py-4 text-lg font-bold flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : 'Submit Application'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
