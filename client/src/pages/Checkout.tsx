import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axios from 'axios';
import { ShoppingBag, MapPin, Smartphone, CreditCard, ChevronRight, Loader2, CheckCircle2 } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';

const shippingSchema = z.object({
  name: z.string().min(2, 'Name required'),
  phone: z.string().min(9, 'Valid phone required'),
  address: z.string().min(5, 'Address required'),
  city: z.string().min(2, 'City required'),
});

type ShippingForm = z.infer<typeof shippingSchema>;

const PAYMENT_METHODS = [
  { id: 'mpesa', label: 'M-Pesa', icon: '📱', desc: 'Pay via Safaricom M-Pesa' },
  { id: 'stripe', label: 'Card', icon: '💳', desc: 'Visa, Mastercard, Amex' },
  { id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when you receive' },
];

export const Checkout = () => {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCartStore();
  const { token, user } = useAuthStore();
  const [paymentMethod, setPaymentMethod] = useState('mpesa');
  const [step, setStep] = useState<'shipping' | 'payment' | 'success'>('shipping');
  const [orderId, setOrderId] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Marketing Engine States
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string, type: string, value: number } | null>(null);
  const [promoError, setPromoError] = useState('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  const { register, handleSubmit, getValues, formState: { errors } } = useForm<ShippingForm>({
    resolver: zodResolver(shippingSchema),
    defaultValues: { name: user?.name || '', phone: '', address: '', city: 'Nairobi' }
  });

  const taxRate = 0.16;
  const subtotal = total;
  
  // Calculate discounts
  let discountAmount = 0;
  if (appliedPromo) {
    if (appliedPromo.type === 'percentage') {
      discountAmount = subtotal * (appliedPromo.value / 100);
    } else if (appliedPromo.type === 'fixed') {
      discountAmount = appliedPromo.value;
    }
  }
  
  // Ensure we don't discount past $0
  const postDiscountSubtotal = Math.max(0, subtotal - discountAmount);
  const tax = postDiscountSubtotal * taxRate;
  const grandTotal = postDiscountSubtotal + tax;

  if (items.length === 0 && step !== 'success') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6">
        <ShoppingBag className="w-16 h-16 text-gray-600" />
        <h2 className="text-2xl font-bold">Nothing to checkout</h2>
        <Link to="/marketplace" className="btn-holographic px-8 py-3">Browse Products</Link>
      </div>
    );
  }

  const handleApplyPromo = async () => {
    if (!promoCode) return;
    setIsApplyingPromo(true);
    setPromoError('');
    
    try {
      const res = await axios.post('/api/marketing/coupons/validate', {
        code: promoCode,
        cartTotal: subtotal
      });
      setAppliedPromo({
        code: res.data.code,
        type: res.data.discountType,
        value: res.data.discountValue
      });
    } catch (err: any) {
      setPromoError(err.response?.data?.message || 'Invalid promo code');
      setAppliedPromo(null);
    } finally {
      setIsApplyingPromo(false);
    }
  };

  const onConfirmShipping = () => setStep('payment');

  const onPlaceOrder = async () => {
    if (!token) { navigate('/login'); return; }
    setIsSubmitting(true);
    setError('');
    try {
      const shipping = getValues();
      const res = await axios.post('/api/orders', {
        items: items.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, imageUrl: i.imageUrl })),
        shipping,
        paymentMethod,
        total: grandTotal,
        promoCode: appliedPromo?.code // Pass promo code to backend order history
      }, { headers: { Authorization: `Bearer ${token}` } });
      setOrderId(res.data.orderId);
      clearCart();
      setStep('success');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="w-24 h-24 rounded-full bg-green-500/10 flex items-center justify-center mb-8 border border-green-500/30 animate-pulse">
          <CheckCircle2 className="w-12 h-12 text-green-400" />
        </div>
        <h1 className="text-4xl font-black mb-3 holographic-text">Order Placed! 🎉</h1>
        <p className="text-gray-400 mb-2">Order <span className="text-hologram-cyan font-bold">#{orderId}</span> is confirmed.</p>
        <p className="text-gray-500 mb-10 max-w-md">
          You'll receive a confirmation via your registered contact. Track your order from your profile.
        </p>
        <div className="flex gap-4 flex-wrap justify-center">
          <Link to="/profile" className="btn-holographic px-8 py-3">View Orders</Link>
          <Link to="/marketplace" className="px-8 py-3 border border-white/10 rounded-full hover:bg-white/5 transition-all">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-black mb-2">Checkout</h1>
      <div className="flex items-center gap-3 mb-10 text-sm">
        <span className={step === 'shipping' ? 'text-hologram-cyan font-bold' : 'text-gray-500'}>Shipping</span>
        <ChevronRight className="w-4 h-4 text-gray-600" />
        <span className={step === 'payment' ? 'text-hologram-cyan font-bold' : 'text-gray-500'}>Payment</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Left: Steps */}
        <div className="lg:col-span-2">
          {step === 'shipping' && (
            <form onSubmit={handleSubmit(onConfirmShipping)} className="glass-card p-8 space-y-6">
              <h2 className="text-2xl font-black flex items-center gap-3">
                <MapPin className="w-6 h-6 text-hologram-cyan" /> Shipping Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Full Name</label>
                  <input {...register('name')} className="input-holographic w-full" placeholder="John Doe" />
                  {errors.name && <p className="text-rose-400 text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Phone Number</label>
                  <input {...register('phone')} className="input-holographic w-full" placeholder="0712345678" />
                  {errors.phone && <p className="text-rose-400 text-xs mt-1">{errors.phone.message}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm text-gray-400 mb-2">Street Address</label>
                  <input {...register('address')} className="input-holographic w-full" placeholder="123 Kenyatta Ave, Apartment 4B" />
                  {errors.address && <p className="text-rose-400 text-xs mt-1">{errors.address.message}</p>}
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">City</label>
                  <input {...register('city')} className="input-holographic w-full" placeholder="Nairobi" />
                  {errors.city && <p className="text-rose-400 text-xs mt-1">{errors.city.message}</p>}
                </div>
              </div>
              <button type="submit" className="btn-holographic w-full py-4 text-lg">
                Continue to Payment →
              </button>
            </form>
          )}

          {step === 'payment' && (
            <div className="glass-card p-8 space-y-6">
              <h2 className="text-2xl font-black flex items-center gap-3">
                <CreditCard className="w-6 h-6 text-hologram-cyan" /> Payment Method
              </h2>
              <div className="space-y-4">
                {PAYMENT_METHODS.map((pm) => (
                  <button
                    key={pm.id}
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`w-full flex items-center gap-5 p-5 rounded-2xl border transition-all text-left ${
                      paymentMethod === pm.id
                        ? 'border-hologram-cyan/50 bg-hologram-cyan/5 shadow-hologram'
                        : 'border-white/10 bg-white/5 hover:border-white/20'
                    }`}
                  >
                    <span className="text-3xl">{pm.icon}</span>
                    <div>
                      <p className="font-bold text-lg">{pm.label}</p>
                      <p className="text-gray-500 text-sm">{pm.desc}</p>
                    </div>
                    <div className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      paymentMethod === pm.id ? 'border-hologram-cyan bg-hologram-cyan' : 'border-gray-600'
                    }`}>
                      {paymentMethod === pm.id && <div className="w-2 h-2 rounded-full bg-black" />}
                    </div>
                  </button>
                ))}
              </div>

              {paymentMethod === 'mpesa' && (
                <div className="bg-green-500/10 border border-green-500/20 rounded-2xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <Smartphone className="w-5 h-5 text-green-400" />
                    <p className="font-bold text-green-400">M-Pesa STK Push</p>
                  </div>
                  <p className="text-sm text-gray-400">
                    An M-Pesa payment prompt will be sent to your registered phone number after placing the order.
                    Enter your M-Pesa PIN to complete the payment.
                  </p>
                </div>
              )}

              {error && <p className="text-rose-400 text-sm text-center">{error}</p>}

              <div className="flex gap-4">
                <button onClick={() => setStep('shipping')} className="px-6 py-4 border border-white/10 rounded-2xl hover:bg-white/5 transition-all">
                  ← Back
                </button>
                <button
                  onClick={onPlaceOrder}
                  disabled={isSubmitting}
                  className="flex-1 btn-holographic py-4 text-lg flex items-center justify-center gap-3"
                >
                  {isSubmitting ? <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</> : `Place Order — $${grandTotal.toFixed(2)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Order Summary */}
        <div className="glass-card p-6 h-fit space-y-4">
          <h3 className="font-black text-xl">Order Summary</h3>
          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm line-clamp-1">{item.name}</p>
                  <p className="text-gray-500 text-xs">x{item.quantity}</p>
                </div>
                <p className="font-bold text-sm flex-shrink-0">${(parseFloat(item.price) * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>

          <div className="h-px bg-white/10" />

          {/* Marketing Engine - Promo Code Hook */}
          {step === 'payment' && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Gift Card or Discount Code</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  disabled={!!appliedPromo}
                  className="input-holographic flex-1 text-sm uppercase" 
                  placeholder="e.g. CYBER20" 
                />
                <button 
                  onClick={appliedPromo ? () => { setAppliedPromo(null); setPromoCode(''); } : handleApplyPromo}
                  disabled={isApplyingPromo || (!promoCode && !appliedPromo)}
                  className={`px-4 py-2 font-bold text-sm rounded-lg transition-colors ${
                    appliedPromo 
                      ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' 
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {isApplyingPromo ? <Loader2 className="w-4 h-4 animate-spin" /> : (appliedPromo ? 'Remove' : 'Apply')}
                </button>
              </div>
              {promoError && <p className="text-rose-400 text-xs">{promoError}</p>}
              {appliedPromo && <p className="text-hologram-cyan text-xs font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Offer unlocked</p>}
            </div>
          )}

          <div className="h-px bg-white/10" />

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-400">
              <span>Subtotal</span><span>${subtotal.toFixed(2)}</span>
            </div>
            
            {appliedPromo && (
              <div className="flex justify-between text-hologram-cyan font-bold">
                <span>Discount ({appliedPromo.code})</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between text-gray-400">
              <span>Tax (16%)</span><span>${tax.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between font-black text-xl pt-2 border-t border-white/5">
              <span>Total</span><span className="holographic-text">${grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
