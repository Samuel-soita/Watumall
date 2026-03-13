import { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowRight, Zap, Target, ShieldCheck, Loader2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Home = () => {
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const response = await axios.get('/api/cms/banners');
        setBanners(response.data);
      } catch (err) {
        console.error('Banners not found, using default');
      } finally {
        setLoading(false);
      }
    };
    fetchBanners();
  }, []);

  return (
    <div className="flex flex-col items-center">
      {/* Hero Section */}
      <section className="relative w-full min-h-[85vh] flex flex-col items-center justify-center overflow-hidden">
        {/* Dynamic Background */}
        <div className="absolute inset-0 -z-10">
          {banners.length > 0 ? (
            <img 
              src={banners[0].imageUrl} 
              className="w-full h-full object-cover opacity-30 blur-sm" 
              alt="Holographic Backdrop" 
            />
          ) : (
            <div className="absolute inset-0 bg-holographic-gradient opacity-10 blur-3xl animate-pulse" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-hologram-dark/50 to-hologram-dark" />
        </div>
        
        <div className="max-w-5xl px-4 text-center relative z-10">
          <div className="flex justify-center mb-6">
            <span className="px-4 py-1.5 rounded-full bg-hologram-cyan/10 border border-hologram-cyan/30 text-[10px] font-black text-hologram-cyan uppercase tracking-[0.3em] animate-bounce">
              Spring 2026 Collection Live
            </span>
          </div>

          <h1 className="text-7xl md:text-9xl font-black mb-8 leading-none tracking-tighter">
            {banners.length > 0 ? banners[0].title : <><span className="holographic-text">WATU</span>MALL</>}
          </h1>
          
          <p className="text-xl md:text-2xl text-cyan-300/60 mb-12 font-light tracking-[0.15em] uppercase max-w-2xl mx-auto leading-relaxed">
            Architecting the future of <span className="text-white font-bold italic underline decoration-hologram-pink">premium</span> hyperscale retail.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link to="/marketplace" className="btn-holographic flex items-center gap-3 px-10 py-5 text-lg group">
              Explore WatuMall <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </Link>
            <Link to="/vendor/apply" className="px-10 py-5 rounded-full border border-white/10 hover:bg-white/5 transition-all font-black uppercase text-sm tracking-widest flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-hologram-pink" /> Partner with Us
            </Link>
          </div>
        </div>

        {/* Floating Indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3">
          {[1, 2, 3].map(i => (
            <div key={i} className={`w-12 h-1 rounded-full ${i === 1 ? 'bg-hologram-cyan' : 'bg-white/10'}`} />
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 py-24 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card p-10 group">
            <div className="w-12 h-12 bg-hologram-cyan/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Zap className="w-6 h-6 text-hologram-cyan" />
            </div>
            <h3 className="text-xl font-bold mb-4">Hyper-Fast Checkout</h3>
            <p className="text-gray-400 leading-relaxed">Experience a seamless, one-click checkout process powered by M-Pesa & Stripe integration.</p>
          </div>

          <div className="glass-card p-10 group border-hologram-pink/30">
            <div className="w-12 h-12 bg-hologram-pink/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Target className="w-6 h-6 text-hologram-pink" />
            </div>
            <h3 className="text-xl font-bold mb-4">AI Smart Discovery</h3>
            <p className="text-gray-400 leading-relaxed">Our AI algorithms learn your style to suggest products you'll actually love.</p>
          </div>

          <div className="glass-card p-10 group border-hologram-purple/30">
            <div className="w-12 h-12 bg-hologram-purple/20 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ShieldCheck className="w-6 h-6 text-hologram-purple" />
            </div>
            <h3 className="text-xl font-bold mb-4">Secure Assurance</h3>
            <p className="text-gray-400 leading-relaxed">Every transaction is encrypted and protected by our state-of-the-art security layer.</p>
          </div>
        </div>
      </section>

      {/* Iridescent CTA Section */}
      <section className="w-full max-w-6xl mx-4 my-20 rounded-[3rem] bg-holographic-gradient p-[1px] group">
        <div className="bg-hologram-dark/90 rounded-[3rem] px-8 py-20 text-center backdrop-blur-3xl">
          <h2 className="text-4xl md:text-6xl font-black mb-8">Ready to evolve?</h2>
          <p className="text-gray-400 mb-12 max-w-2xl mx-auto">Join thousands of shoppers and sellers in the most advanced e-commerce ecosystem in East Africa.</p>
          <button className="px-10 py-4 bg-white text-black rounded-full font-black hover:scale-105 active:scale-95 transition-all uppercase tracking-widest shadow-2xl">
            Join the Waitlist
          </button>
        </div>
      </section>
    </div>
  );
};
