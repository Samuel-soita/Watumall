import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Tags, Plus, Edit2, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { ProductModal } from '../../components/ProductModal';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  stock: number;
  imageUrl: string;
}

export const AdminProducts = () => {
  const { token, user } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const fetchInventory = async () => {
    try {
      const res = await axios.get('/api/admin/inventory', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(res.data);
    } catch (err) {
      console.error('Failed to fetch admin inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [token]);

  const handleSave = async (formData: any) => {
    try {
      const endpoint = editingProduct 
        ? `/api/vendor/products/${editingProduct.id}` 
        : '/api/vendor/products';
      const method = editingProduct ? 'put' : 'post';

      await axios[method](endpoint, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product? This action cannot be undone.')) return;
    
    try {
      await axios.delete(`/api/vendor/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchInventory();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete product');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-black flex items-center gap-3">
          <Tags className="w-6 h-6 text-hologram-pink" />
          Product Inventory
        </h2>
        <button 
          onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
          className="btn-holographic py-2 text-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-hologram-cyan animate-spin" />
        </div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/5 text-xs uppercase tracking-widest text-gray-400">
                  <th className="p-4 font-semibold">Product</th>
                  <th className="p-4 font-semibold">Category</th>
                  <th className="p-4 font-semibold">Price</th>
                  <th className="p-4 font-semibold">Stock Level</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-500 italic">No products found.</td>
                  </tr>
                ) : (
                  products.map(product => (
                    <tr key={product.id} className="hover:bg-white/5 transition-colors group">
                      <td className="p-4">
                        <div className="flex items-center gap-4">
                          <img src={product.imageUrl} alt={product.name} className="w-12 h-12 rounded-lg object-cover bg-white/5" />
                          <span className="font-bold text-sm max-w-[200px] truncate">{product.name}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-gray-400">
                        <span className="px-2 py-1 bg-white/5 rounded-md border border-white/10">{product.category}</span>
                      </td>
                      <td className="p-4 font-black holographic-text">
                        ${product.price}
                      </td>
                      <td className="p-4">
                        {product.stock <= 5 ? (
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-rose-400 bg-rose-400/10 px-3 py-1 rounded-full border border-rose-400/20 w-max">
                              <AlertTriangle className="w-3 h-3" />
                              <span className="text-[10px] font-black uppercase">Critical</span>
                            </div>
                            <span className="text-xs font-bold text-gray-500 ml-2">{product.stock} units remaining</span>
                          </div>
                        ) : product.stock <= 20 ? (
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-yellow-400 bg-yellow-400/10 px-3 py-1 rounded-full border border-yellow-400/20 w-max">
                              <span className="text-[10px] font-black uppercase">Low Stock</span>
                            </div>
                            <span className="text-xs font-bold text-gray-500 ml-2">{product.stock} in inventory</span>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-green-400 bg-green-400/10 px-3 py-1 rounded-full border border-green-400/20 w-max">
                              <span className="text-[10px] font-black uppercase">Healthy</span>
                            </div>
                            <span className="text-xs font-bold text-gray-500 ml-2">{product.stock} units secured</span>
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => { setEditingProduct(product); setIsModalOpen(true); }}
                            className="p-2 rounded-lg hover:bg-white/10 text-gray-500 hover:text-hologram-cyan transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(product.id)}
                            className="p-2 rounded-lg hover:bg-rose-500/10 text-gray-500 hover:text-rose-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ProductModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSave}
        initialData={editingProduct}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
      />
    </div>
  );
};
