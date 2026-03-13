import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Package, Plus, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const VendorProducts = () => {
  const { token } = useAuthStore();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '', description: '', price: '', category: 'Electronics', imageUrl: '', stock: ''
  });

  const fetchProducts = async () => {
    try {
      const response = await axios.get('/api/vendor/products', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/vendor/products', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowAddForm(false);
      setFormData({ name: '', description: '', price: '', category: 'Electronics', imageUrl: '', stock: '' });
      fetchProducts();
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <Loader2 className="w-8 h-8 animate-spin text-hologram-cyan mx-auto mt-20" />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-black flex items-center gap-3">
          <Package className="w-8 h-8 text-hologram-cyan" /> My Inventory
        </h1>
        <button onClick={() => setShowAddForm(!showAddForm)} className="btn-holographic flex items-center gap-2 px-4 py-2 text-sm">
          <Plus className="w-4 h-4" /> {showAddForm ? 'Cancel' : 'Add Product'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Product Name" className="input-holographic w-full" required />
            <input name="price" type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} placeholder="Price" className="input-holographic w-full" required />
            <select name="category" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="input-holographic w-full bg-black">
              {['Electronics', 'Fashion', 'Accessories', 'Smart Home', 'Wearables'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <input name="stock" type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} placeholder="Stock Quantity" className="input-holographic w-full" required />
            <input name="imageUrl" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} placeholder="Image URL" className="input-holographic w-full md:col-span-2" />
            <textarea name="description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Description" rows={3} className="input-holographic w-full md:col-span-2 resize-none" />
          </div>
          <button type="submit" className="btn-holographic w-full py-3 mt-2">Save Product</button>
        </form>
      )}

      <div className="glass-card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5 border-b border-white/10 text-gray-400">
            <tr>
              <th className="p-4 font-bold rounded-tl-xl">Product</th>
              <th className="p-4 font-bold">Category</th>
              <th className="p-4 font-bold">Price</th>
              <th className="p-4 font-bold">Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-white/5 transition-colors">
                <td className="p-4 font-bold flex items-center gap-3">
                  <img src={product.imageUrl} alt={product.name} className="w-10 h-10 rounded bg-white/5 object-cover" />
                  {product.name}
                </td>
                <td className="p-4">
                  <span className="px-2 py-1 text-xs font-bold bg-white/10 rounded-full">{product.category}</span>
                </td>
                <td className="p-4 text-hologram-cyan font-bold">${parseFloat(product.price).toFixed(2)}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${product.stock > 10 ? 'bg-green-500/20 text-green-400' : 'bg-orange-500/20 text-orange-400'}`}>
                    {product.stock} in stock
                  </span>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan={4} className="p-8 text-center text-gray-500">No products found. Start adding inventory!</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
