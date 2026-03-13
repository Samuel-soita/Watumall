import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  Package, 
  ChevronLeft, 
  Clock, 
  CheckCircle, 
  Truck, 
  CheckCircle2, 
  MapPin, 
  CreditCard, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

interface OrderItem {
  id: number;
  name: string;
  price: string;
  quantity: number;
  imageUrl: string;
}

interface Order {
  id: number;
  status: string;
  total: string;
  paymentMethod: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  createdAt: string;
  items: OrderItem[];
}

const STEPS = [
  { id: 'pending', label: 'Order Placed', icon: Clock },
  { id: 'paid', label: 'Payment Verified', icon: CheckCircle },
  { id: 'shipped', label: 'Shipped', icon: Truck },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export const OrderDetails = () => {
  const { id } = useParams();
  const { token } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await axios.get(`/api/orders/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOrder(res.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch order details');
      } finally {
        setLoading(false);
      }
    };
    if (token && id) fetchOrder();
  }, [id, token]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-12 h-12 animate-spin text-hologram-cyan" />
    </div>
  );

  if (error || !order) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <AlertCircle className="w-16 h-16 text-rose-500 mx-auto mb-6" />
      <h2 className="text-3xl font-black mb-4">Error</h2>
      <p className="text-gray-500 mb-8">{error || 'Order not found'}</p>
      <Link to="/profile" className="btn-holographic px-8 py-3 inline-flex items-center gap-2">
        <ChevronLeft className="w-4 h-4" /> Back to Profile
      </Link>
    </div>
  );

  const currentStepIndex = STEPS.findIndex(s => s.id === order.status);
  const activeStepIndex = currentStepIndex === -1 ? 0 : currentStepIndex;

  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <Link to="/profile" className="flex items-center gap-2 text-gray-400 hover:text-hologram-cyan mb-8 transition-colors group">
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Orders
      </Link>

      <div className="flex flex-wrap justify-between items-end gap-4 mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">Order <span className="holographic-text">#{order.id}</span></h1>
          <div className="flex items-center gap-4 text-gray-500 font-bold uppercase text-[10px] tracking-widest">
            <span>Placed on {new Date(order.createdAt).toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <button className="hover:text-hologram-cyan transition-colors flex items-center gap-1">
              Download Invoice PDF
            </button>
            <span className="w-1 h-1 rounded-full bg-white/20" />
            <Link to="/support" className="hover:text-hologram-pink transition-colors">
              Order Inquiry
            </Link>
          </div>
        </div>
        <div className="text-right">
          <p className="text-gray-500 text-sm mb-1 uppercase font-black">Total Amount</p>
          <p className="text-3xl font-black text-white holographic-text">${order.total}</p>
        </div>
      </div>

      {/* Tracking Timeline */}
      <div className="glass-card p-10 mb-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-hologram-cyan to-hologram-pink opacity-20" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden md:block absolute top-[21px] left-[10%] right-[10%] h-[2px] bg-white/10 z-0">
             <div 
              className="h-full bg-hologram-cyan transition-all duration-1000" 
              style={{ width: `${(activeStepIndex / (STEPS.length - 1)) * 100}%` }}
             />
          </div>

          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isCompleted = idx <= activeStepIndex;
            const isCurrent = idx === activeStepIndex;

            return (
              <div key={step.id} className="flex md:flex-col items-center gap-4 md:gap-3 z-10 relative mb-6 md:mb-0">
                <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
                  isCompleted 
                    ? 'bg-hologram-cyan border-hologram-cyan text-black shadow-[0_0_20px_rgba(0,243,255,0.3)]' 
                    : 'bg-black border-white/10 text-gray-600'
                }`}>
                  <Icon className={`w-5 h-5 ${isCurrent ? 'animate-pulse' : ''}`} />
                </div>
                <div className="text-left md:text-center">
                  <p className={`text-xs font-black uppercase tracking-widest ${isCompleted ? 'text-hologram-cyan' : 'text-gray-600'}`}>
                    {step.label}
                  </p>
                  {isCurrent && <p className="text-[10px] text-gray-500 font-bold mt-0.5">Current Status</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        {/* Shipping Details */}
        <div className="glass-card p-8">
          <h2 className="text-xl font-black mb-6 flex items-center gap-3">
            <MapPin className="w-5 h-5 text-hologram-pink" /> Shipping Details
          </h2>
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">Recipient</p>
              <p className="font-bold text-lg">{order.shippingName}</p>
            </div>
            <div>
              <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">Contact</p>
              <p className="font-bold">{order.shippingPhone}</p>
            </div>
            <div>
              <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mb-1">Address</p>
              <p className="text-gray-300 leading-relaxed font-medium">
                {order.shippingAddress}<br />
                {order.shippingCity}
              </p>
            </div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="glass-card p-8">
          <h2 className="text-xl font-black mb-6 flex items-center gap-3">
            <CreditCard className="w-5 h-5 text-hologram-cyan" /> Payment Method
          </h2>
          <div className="p-6 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-hologram-cyan/20 to-hologram-pink/20 flex items-center justify-center border border-white/10">
                <CreditCard className="w-6 h-6 text-hologram-cyan" />
              </div>
              <div>
                <p className="font-black uppercase tracking-tighter text-lg">{order.paymentMethod}</p>
                <p className="text-xs text-gray-500 font-bold uppercase">Transaction ID: TXN-{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
              </div>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-white/5 space-y-3">
             <div className="flex justify-between text-sm">
                <span className="text-gray-500">Subtotal</span>
                <span className="font-bold text-gray-300">${(parseFloat(order.total) / 1.16).toFixed(2)}</span>
             </div>
             <div className="flex justify-between text-sm">
                <span className="text-gray-500">Tax (16% VAT Incl.)</span>
                <span className="font-bold text-gray-300">${(parseFloat(order.total) - parseFloat(order.total) / 1.16).toFixed(2)}</span>
             </div>
             <div className="flex justify-between text-lg font-black pt-2 border-t border-white/5">
                <span>Total</span>
                <span className="text-hologram-cyan">${order.total}</span>
             </div>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="glass-card p-8">
        <h2 className="text-xl font-black mb-8 flex items-center gap-3">
          <Package className="w-5 h-5 text-gray-400" /> Order Items
        </h2>
        <div className="space-y-6">
          {order.items.map((item) => (
            <div key={item.id} className="flex items-center gap-6 group">
              <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border border-white/10 group-hover:border-hologram-cyan/30 transition-colors">
                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg mb-1 truncate group-hover:text-hologram-cyan transition-colors">{item.name}</h3>
                <p className="text-gray-500 text-sm font-bold uppercase">Quantity: {item.quantity}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 font-black uppercase mb-1">Unit Price</p>
                <p className="font-black text-white">${item.price}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
