import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { useWishlistStore } from '../store/wishlistStore';
import { useCartStore } from '../store/cartStore';

export const Wishlist = () => {
  const { items, removeItem } = useWishlistStore();
  const addToCart = useCartStore((s) => s.addItem);

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-8 border border-white/10">
          <Heart className="w-12 h-12 text-gray-500" />
        </div>
        <h2 className="text-3xl font-black mb-3">Your wishlist is empty</h2>
        <p className="text-gray-500 mb-8 max-w-sm">
          Click the ❤️ on any product to save it here for later.
        </p>
        <Link to="/marketplace" className="btn-holographic px-10 py-4 text-lg">
          Browse Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
        <Heart className="w-8 h-8 text-rose-400 fill-current" />
        Wishlist
      </h1>
      <p className="text-gray-500 mb-10">{items.length} saved item{items.length !== 1 ? 's' : ''}</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((item) => (
          <div key={item.id} className="glass-card group overflow-hidden flex flex-col">
            <Link to={`/product/${item.id}`} className="block relative h-52 overflow-hidden">
              <img
                src={item.imageUrl}
                alt={item.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-hologram-dark to-transparent opacity-60" />
              <span className="absolute bottom-3 left-3 px-2 py-1 rounded-full bg-hologram-cyan/20 backdrop-blur-md border border-hologram-cyan/30 text-[10px] font-bold text-hologram-cyan uppercase tracking-widest">
                {item.category}
              </span>
            </Link>

            <div className="p-4 flex-1 flex flex-col">
              <Link to={`/product/${item.id}`}>
                <h3 className="font-bold line-clamp-1 hover:text-hologram-cyan transition-colors">{item.name}</h3>
              </Link>
              <p className="text-hologram-pink font-black text-lg mt-1 mb-4">${item.price}</p>

              <div className="flex gap-2 mt-auto">
                <button
                  onClick={() => { addToCart(item); removeItem(item.id); }}
                  className="flex-1 btn-holographic py-2 text-sm flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" /> Add to Cart
                </button>
                <button
                  onClick={() => removeItem(item.id)}
                  className="p-2 rounded-full border border-white/10 text-gray-500 hover:text-rose-400 hover:border-rose-400/30 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
