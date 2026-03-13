import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Store, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const AdminVendors = () => {
  const { token } = useAuthStore();
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVendors = async () => {
    try {
      const response = await axios.get('/api/admin/vendors', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVendors(response.data);
    } catch (error) {
      console.error('Failed to fetch vendors:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [token]);

  const toggleStatus = async (id: number, currentStatus: boolean | number) => {
    try {
      await axios.put(`/api/admin/vendors/${id}/status`, {
        isActive: !currentStatus
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchVendors(); // Refresh the list
    } catch (error) {
      console.error('Failed to toggle vendor status:', error);
    }
  };

  if (loading) return <Loader2 className="w-8 h-8 animate-spin text-hologram-cyan mx-auto mt-20" />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black flex items-center gap-3">
          <Store className="w-8 h-8 text-hologram-cyan" /> 
          Vendor Management
        </h1>
        <span className="px-4 py-2 bg-hologram-cyan/20 text-hologram-cyan rounded-xl font-bold border border-hologram-cyan/30">
          Total Vendors: {vendors.length}
        </span>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/5 border-b border-white/10 text-gray-400">
              <tr>
                <th className="p-4 font-bold rounded-tl-xl">Store Name</th>
                <th className="p-4 font-bold">Owner & Contact</th>
                <th className="p-4 font-bold">Commission Rate</th>
                <th className="p-4 font-bold text-center">Status</th>
                <th className="p-4 font-bold rounded-tr-xl text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {vendors.map((v) => (
                <tr key={v.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 font-bold flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-hologram-cyan/20 flex items-center justify-center">
                      <Store className="w-5 h-5 text-hologram-cyan" />
                    </div>
                    {v.storeName}
                  </td>
                  <td className="p-4">
                    <p className="font-bold">{v.ownerName}</p>
                    <p className="text-sm text-gray-400">{v.ownerEmail}</p>
                  </td>
                  <td className="p-4 font-bold text-hologram-pink">
                    {(parseFloat(v.commissionRate) * 100).toFixed(0)}%
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                      v.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {v.isActive ? 'ACTIVE' : 'SUSPENDED'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center gap-2 justify-end">
                      <Link
                        to={`/watumall?vendorId=${v.id}`}
                        className="px-3 py-2 rounded-lg font-bold text-xs bg-hologram-cyan/10 text-hologram-cyan hover:bg-hologram-cyan/20 border border-hologram-cyan/30 transition-all flex items-center gap-1"
                      >
                         View Portal
                      </Link>
                      <button
                        onClick={() => toggleStatus(v.id, v.isActive)}
                        className={`px-3 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-colors ${
                          v.isActive 
                            ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30' 
                            : 'bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/30'
                        }`}
                      >
                        {v.isActive ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                        {v.isActive ? 'Suspend' : 'Approve'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {vendors.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-gray-400 font-bold">
                    No vendors have registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
