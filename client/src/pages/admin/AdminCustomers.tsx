import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, Search, Mail, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

export const AdminCustomers = () => {
  const { token } = useAuthStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Note: We use the existing orders endpoint to extract unique customers for this dashboard MVP 
  // since a dedicated /admin/customers endpoint wasn't defined in the roadmap, 
  // but in a production app this would query the users table directly.
  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const res = await axios.get('/api/admin/orders', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // Extract unique customers from orders
        const uniqueCustomersMap = new Map();
        res.data.forEach((order: any) => {
          if (order.customerEmail && !uniqueCustomersMap.has(order.customerEmail)) {
            uniqueCustomersMap.set(order.customerEmail, {
              id: order.id, // using order id as placeholder salt
              name: order.customerName,
              email: order.customerEmail,
              createdAt: order.createdAt
            });
          }
        });
        
        setCustomers(Array.from(uniqueCustomersMap.values()));
      } catch (err) {
        console.error('Failed to fetch admin customers');
      } finally {
        setLoading(false);
      }
    };
    fetchCustomers();
  }, [token]);

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-black flex items-center gap-3">
          <Users className="w-6 h-6 text-purple-400" />
          Customers
        </h2>
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full sm:w-80 bg-black/20 border border-white/10 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:border-hologram-cyan/50 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-hologram-cyan animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.length === 0 ? (
            <div className="col-span-full p-8 text-center text-gray-500 italic glass-card">
              No customers found. Include some orders first.
            </div>
          ) : (
            filteredCustomers.map((customer, i) => (
              <div key={i} className="glass-card p-6 flex items-start gap-4 hover:border-white/20 transition-colors">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-hologram-pink flex items-center justify-center text-lg font-black text-black flex-shrink-0">
                  {customer.name?.charAt(0).toUpperCase() || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg truncate">{customer.name}</h3>
                  <div className="flex items-center gap-2 mt-1 text-gray-400 text-sm truncate">
                    <Mail className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{customer.email}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-3 inline-block px-2 py-1 bg-white/5 rounded-md border border-white/10">
                    Active Customer
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
