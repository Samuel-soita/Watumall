import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ShoppingCart } from 'lucide-react';
import { useCartStore } from '../store/cartStore';

export const Cart = () => {
  const { items, removeItem, updateQuantity, total } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-8 border border-white/10">
          <ShoppingCart className="w-12 h-12 text-gray-500" />
        </div>
        <h2 className="text-3xl font-black mb-3">Your cart is empty</h2>
        <p className="text-gray-500 mb-8 max-w-sm">
          Looks like you haven't added anything yet. Explore our marketplace and find something you love.
        </p>
        <Link to="/marketplace" className="btn-holographic px-10 py-4 text-lg">
          Browse Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-2">Your Cart</h1>
      <p className="text-gray-500 mb-10">{items.length} item{items.length !== 1 ? 's' : ''} in your cart</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.id} className="glass-card p-6 flex gap-6 items-center group">
              {/* Image */}
              <Link to={`/product/${item.id}`} className="flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </Link>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.id}`}>
                  <h3 className="font-bold text-lg line-clamp-1 hover:text-hologram-cyan transition-colors">
                    {item.name}
                  </h3>
                </Link>
                <p className="text-hologram-pink font-black text-xl mt-1">${item.price}</p>
              </div>

              {/* Quantity */}
              <div className="flex items-center bg-white/5 border border-white/10 rounded-xl overflow-hidden flex-shrink-0">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="px-3 py-2 hover:bg-white/10 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-bold">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="px-3 py-2 hover:bg-white/10 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Subtotal */}
              <div className="text-right flex-shrink-0 w-24">
                <p className="text-sm text-gray-500">Subtotal</p>
                <p className="font-black">${(parseFloat(item.price) * item.quantity).toFixed(2)}</p>
              </div>

              {/* Remove */}
              <button
                onClick={() => removeItem(item.id)}
                className="text-gray-600 hover:text-rose-500 transition-colors flex-shrink-0"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="space-y-6 h-fit">
          <div className="glass-card p-8 bg-black/40">
            <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
              <ShoppingBag className="w-6 h-6 text-hologram-cyan" />
              Order Summary
            </h2>

            <div className="space-y-4 mb-8">
              <div className="flex justify-between text-gray-400 group cursor-default">
                <span>Subtotal ({items.reduce((a, i) => a + i.quantity, 0)} items)</span>
                <span className="font-bold text-white transition-colors group-hover:text-hologram-cyan">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Enterprise Shipping</span>
                <span className="text-green-400 font-black tracking-widest uppercase text-[10px] px-2 py-1 bg-green-500/10 rounded border border-green-500/20">Secured & Free</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Tax (16% VAT Incl.)</span>
                <span>${(total * 0.16).toFixed(2)}</span>
              </div>
              
              {/* Promo Code Modular Section */}
              <div className="pt-4 mt-4 border-t border-white/5">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-600 mb-3">Priority Promo Node</p>
                <div className="flex gap-2">
                  <input 
                    placeholder="ENTER PROTOCOL CODE" 
                    className="input-holographic flex-1 text-xs py-2 uppercase placeholder:text-gray-700"
                  />
                  <button className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-[10px] font-black uppercase transition-all active:scale-95">
                    Sync
                  </button>
                </div>
              </div>

              <div className="h-px bg-white/10 mt-6" />
              <div className="flex justify-between items-end pt-2">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-tighter text-hologram-cyan animate-pulse">Ready for Settlement</p>
                  <p className="text-2xl font-black">Total</p>
                </div>
                <span className="text-4xl font-black holographic-text">${(total * 1.16).toFixed(2)}</span>
              </div>
            </div>

            <Link to="/checkout" className="w-full btn-holographic py-5 text-lg flex items-center justify-center gap-3 mb-6 shadow-[0_0_30px_rgba(0,243,255,0.15)] hover:shadow-[0_0_40px_rgba(0,243,255,0.25)] transition-shadow">
              Proceed to Secure Checkout <ArrowRight className="w-5 h-5" />
            </Link>

            <Link to="/marketplace" className="block text-center text-sm text-gray-500 hover:text-hologram-cyan transition-colors">
              ← Explore more Hyperscale Retail
            </Link>
          </div>

          {/* Cart Actions Node */}
          <div className="glass-card p-6 border-dashed border-white/10 text-center">
            <button 
              onClick={() => { if(confirm('Sync deletion of all cart entities?')) items.forEach(i => removeItem(i.id)) }}
              className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-600 hover:text-rose-500 transition-colors flex items-center justify-center gap-2 mx-auto"
            >
              <Trash2 className="w-3 h-3" /> Purge Cart Registry
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
