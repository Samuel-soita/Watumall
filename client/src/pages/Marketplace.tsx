import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ShoppingCart, ArrowRight, Heart, Loader2 } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useWishlistStore } from '../store/wishlistStore';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  imageUrl: string;
  stock: number;
}

const CATEGORIES = ['All', 'Accessories', 'Smart Home', 'Wearables', 'Lifestyle', 'Hyper-Tech'];

export const Marketplace = () => {
  const addItem = useCartStore((state) => state.addItem);
  const { toggleItem, isWishlisted } = useWishlistStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const searchTerm = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || '';

  const setSearch = (val: string) => {
    const p = new URLSearchParams(searchParams);
    if (val) p.set('search', val); else p.delete('search');
    setSearchParams(p);
  };

  const setCategory = (cat: string) => {
    const p = new URLSearchParams(searchParams);
    if (cat && cat !== 'All') p.set('category', cat); else p.delete('category');
    setSearchParams(p);
  };

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await axios.get('/api/products', {
        params: {
          search: searchTerm,
          category: selectedCategory,
        },
      });
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, selectedCategory]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <p className="text-hologram-cyan font-bold uppercase tracking-widest text-xs mb-2">Explore</p>
          <h1 className="text-5xl font-black holographic-text mb-2">Marketplace</h1>
          <p className="text-gray-400">
            {isLoading ? 'Loading...' : `${products.length} premium product${products.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:border-hologram-cyan/50"
          />
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-10 scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap ${
              (selectedCategory === cat || (cat === 'All' && !selectedCategory))
                ? 'bg-hologram-cyan text-black shadow-hologram'
                : 'bg-white/5 border border-white/10 text-gray-400 hover:border-hologram-cyan/30'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass-card h-[450px] animate-pulse bg-white/5 rounded-3xl" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-gray-700" />
          <p className="text-gray-500 text-xl font-light italic">No products found.</p>
          <button onClick={() => { setSearch(''); setCategory(''); }} className="text-hologram-cyan underline text-sm">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => {
            const wishlisted = isWishlisted(product.id);
            return (
              <div key={product.id} className="glass-card group overflow-hidden flex flex-col relative">
                {/* Wishlist */}
                <button
                  onClick={() => toggleItem(product)}
                  className={`absolute top-4 right-4 z-10 p-2 rounded-full backdrop-blur-md border transition-all ${
                    wishlisted
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-400'
                      : 'bg-black/30 border-white/10 text-gray-400 hover:text-rose-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                </button>

                {/* Image */}
                <Link to={`/product/${product.id}`} className="block relative h-64 overflow-hidden">
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-hologram-dark to-transparent opacity-60" />
                  <div className="absolute bottom-4 left-4">
                    <span className="px-3 py-1 rounded-full bg-hologram-cyan/20 backdrop-blur-md border border-hologram-cyan/30 text-[10px] font-bold text-hologram-cyan uppercase tracking-widest">
                      {product.category}
                    </span>
                  </div>
                </Link>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-2">
                    <Link to={`/product/${product.id}`} className="block flex-1 min-w-0 mr-3">
                      <h3 className="text-xl font-bold group-hover:text-hologram-cyan transition-colors line-clamp-1">
                        {product.name}
                      </h3>
                    </Link>
                    <span className="text-xl font-black text-hologram-pink flex-shrink-0">${product.price}</span>
                  </div>
                  <p className="text-sm text-gray-400 line-clamp-2 mb-6 flex-1">
                    {product.description}
                  </p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => addItem(product)}
                      className="flex-1 btn-holographic py-3 text-sm flex items-center justify-center gap-2"
                    >
                      Add to Cart <ShoppingCart className="w-4 h-4" />
                    </button>
                    <Link
                      to={`/product/${product.id}`}
                      className="p-3 rounded-full border border-white/10 hover:bg-white/5 transition-all"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
