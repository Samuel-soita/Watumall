import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Store, Package, Star, MessageSquare, Loader2, Search } from 'lucide-react';
import { Stars } from '../components/Stars';

interface VendorStore {
  id: number;
  storeName: string;
  storeDescription: string;
  storeLogoUrl: string;
}

interface Product {
  id: number;
  name: string;
  price: string;
  imageUrl: string;
  category: string;
}

export const Storefront = () => {
  const { id } = useParams<{ id: string }>();
  const [store, setStore] = useState<VendorStore | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchStoreData = async () => {
      try {
        // In a real app, you'd have a specific /api/vendors/:id endpoint
        // For MVP, we'll fetch products and extract vendor info or use a generic search
        const [storeRes, productsRes] = await Promise.all([
          axios.get(`/api/products?category=`), // This handles getting all for now, we'll filter
          axios.get(`/api/products`) // For finding products
        ]);
        
        // Mock finding the specific vendor store info from the products/vendor association
        // In production this would be a single optimized query
        const productsList = productsRes.data.filter((p: any) => p.vendorId === parseInt(id!));
        setProducts(productsList);
        
        // Set mock store info from the first product's vendor if available
        // Usually you'd fetch /api/vendors/:id
        setStore({
          id: parseInt(id!),
          storeName: productsList[0]?.vendorName || 'Elite Merchant',
          storeDescription: 'Global purveyor of premium commodities and precision-engineered artifacts.',
          storeLogoUrl: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=200&h=200&fit=crop'
        });

      } catch (err) {
        console.error('Failed to load store');
      } finally {
        setLoading(false);
      }
    };
    fetchStoreData();
  }, [id]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-12 h-12 animate-spin text-hologram-cyan" />
    </div>
  );

  if (!store) return (
    <div className="min-h-screen flex items-center justify-center text-center p-4">
      <h1 className="text-3xl font-black">Store Not Found</h1>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-20">
      {/* Brand Header */}
      <div className="glass-card p-12 mb-16 relative overflow-hidden flex flex-col md:flex-row gap-10 items-center">
        <div className="absolute top-0 right-0 w-96 h-96 bg-hologram-cyan/5 rounded-full blur-3xl -mr-48 -mt-48" />
        
        <img 
          src={store.storeLogoUrl} 
          alt={store.storeName} 
          className="w-40 h-40 rounded-3xl object-cover border border-white/10 shadow-2xl relative z-10"
        />
        
        <div className="relative z-10 text-center md:text-left">
          <h1 className="text-6xl font-black tracking-tighter mb-4">{store.storeName}</h1>
          <p className="text-gray-400 text-lg max-w-2xl leading-relaxed mb-6">
            {store.storeDescription}
          </p>
          <div className="flex flex-wrap gap-6 justify-center md:justify-start">
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-hologram-cyan">
              <Package className="w-4 h-4" /> {products.length} Products
            </div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-yellow-400">
              <Star className="w-4 h-4 fill-yellow-400" /> 4.9 Rating
            </div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-gray-400">
              <MessageSquare className="w-4 h-4" /> 98% Response
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Control */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
        <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-3">
          <Store className="w-8 h-8 text-hologram-cyan" /> Full Catalog
        </h2>
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text"
            placeholder="Search store inventory..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-holographic w-full pl-12"
          />
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {filteredProducts.map((product) => (
          <Link 
            key={product.id} 
            to={`/product/${product.id}`}
            className="glass-card group flex flex-col relative overflow-hidden border border-transparent hover:border-hologram-cyan/30 transition-all duration-500"
          >
            <div className="h-64 overflow-hidden relative">
              <img 
                src={product.imageUrl} 
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-hologram-dark to-transparent opacity-60" />
            </div>
            <div className="p-6">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2 block">{product.category}</span>
              <h3 className="text-xl font-bold truncate mb-4">{product.name}</h3>
              <div className="flex justify-between items-center mt-auto">
                <span className="text-2xl font-black holographic-text">${product.price}</span>
                <button className="text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded bg-white/5 border border-white/10 hover:bg-hologram-cyan hover:text-black transition-colors">
                  View Specs
                </button>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="p-20 text-center glass-card border-dashed">
          <Package className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p className="text-gray-500 font-bold uppercase tracking-widest">No products matching your search.</p>
        </div>
      )}
    </div>
  );
};
