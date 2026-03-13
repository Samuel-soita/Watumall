import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { ShoppingCart, ArrowLeft, ShieldCheck, Truck, RefreshCcw, Loader2, Sparkles, MessageSquare, Send } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { Stars } from '../components/Stars';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  category: string;
  imageUrl: string;
  stock: number;
}

interface Review {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  userName: string;
}

export const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);
  const { token, user } = useAuthStore();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  
  // Review States
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewStats, setReviewStats] = useState({ averageRating: 0, totalReviews: 0 });
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`/api/reviews/product/${id}`);
      setReviews(response.data.reviews);
      setReviewStats(response.data.stats);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    }
  };

  useEffect(() => {
    const fetchProductAndRecs = async () => {
      try {
        setIsLoading(true);
        const response = await axios.get(`/api/products/${id}`);
        const currentProduct = response.data;
        setProduct(currentProduct);

        // Fetch recommendations based on category (excluding self)
        const recsResponse = await axios.get(`/api/products`, {
          params: { category: currentProduct.category }
        });
        const filteredRecs = recsResponse.data.filter((p: Product) => p.id !== currentProduct.id).slice(0, 4);
        setRecommendations(filteredRecs);
        
        // Fetch reviews
        fetchReviews();
      } catch (error) {
        console.error('Failed to fetch product details:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProductAndRecs();
    setQuantity(1);
    window.scrollTo(0, 0);
  }, [id]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return navigate('/login');
    
    setIsSubmittingReview(true);
    try {
      await axios.post('/api/reviews', {
        productId: id,
        rating: newReview.rating,
        comment: newReview.comment
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNewReview({ rating: 5, comment: '' });
      fetchReviews();
    } catch (error) {
      console.error('Failed to submit review:', error);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-hologram-cyan animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-3xl font-bold mb-4">Product Not Found</h2>
        <button onClick={() => navigate('/marketplace')} className="btn-holographic px-8 py-3">
          Back to Marketplace
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-400 hover:text-hologram-cyan mb-8 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-20">
        {/* Image Section */}
        <div className="glass-card overflow-hidden h-[500px] lg:h-[600px] relative group">
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-hologram-dark/80 to-transparent" />
          <div className="absolute bottom-8 left-8">
            <span className="px-4 py-2 rounded-full bg-hologram-cyan/20 backdrop-blur-md border border-hologram-cyan/30 text-xs font-bold text-hologram-cyan uppercase tracking-widest">
              Premium Release
            </span>
          </div>
        </div>

        {/* Content Section */}
        <div className="flex flex-col">
          <div className="mb-8">
            <span className="text-hologram-cyan font-bold uppercase tracking-widest text-xs mb-3 block">
              {product.category}
            </span>
            <h1 className="text-5xl font-black mb-4 leading-tight">{product.name}</h1>
            <div className="flex items-center gap-4 mb-6">
              <Stars rating={parseFloat(reviewStats.averageRating as any) || 0} size={18} />
              <span className="text-gray-500 text-sm">({reviewStats.totalReviews} verified reviews)</span>
            </div>
            <p className="text-4xl font-black holographic-text">${product.price}</p>
          </div>

          <p className="text-gray-400 text-lg leading-relaxed mb-10">
            {product.description}
          </p>

          <div className="flex items-center gap-6 mb-12 flex-wrap sm:flex-nowrap">
            <div className="flex items-center bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-6 py-4 hover:bg-white/10 transition-colors"
              >-</button>
              <span className="px-6 py-4 font-bold text-xl w-16 text-center">{quantity}</span>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="px-6 py-4 hover:bg-white/10 transition-colors"
              >+</button>
            </div>
            <button 
              onClick={() => {
                for(let i=0; i<quantity; i++) addItem(product);
              }}
              className="flex-1 min-w-[200px] btn-holographic py-5 flex items-center justify-center gap-3 text-lg"
            >
              Add to Cart <ShoppingCart className="w-6 h-6" />
            </button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-10 border-t border-white/10 mt-auto">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500 flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="text-sm">
                <p className="font-bold border-b border-transparent">2 Year Warranty</p>
                <p className="text-gray-500">Global coverage</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 flex-shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div className="text-sm">
                <p className="font-bold border-b border-transparent">Free Shipping</p>
                <p className="text-gray-500">Order above $100</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 flex-shrink-0">
                <RefreshCcw className="w-5 h-5" />
              </div>
              <div className="text-sm">
                <p className="font-bold border-b border-transparent">Easy Returns</p>
                <p className="text-gray-500">30-day window</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Reviews List */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-black flex items-center gap-3">
              <MessageSquare className="w-8 h-8 text-hologram-cyan" /> Customer Feedback
            </h2>
            <div className="text-right">
              <p className="text-2xl font-black text-hologram-cyan">{(parseFloat(reviewStats.averageRating as any) || 0).toFixed(1)} / 5.0</p>
              <p className="text-xs text-gray-500 uppercase font-black">Average Rating</p>
            </div>
          </div>

          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review.id} className="glass-card p-6 border-l-4 border-hologram-cyan/30">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <Stars rating={review.rating} size={14} />
                    <h4 className="font-bold mt-2">{review.userName}</h4>
                  </div>
                  <span className="text-xs text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-gray-400 leading-relaxed italic">"{review.comment}"</p>
              </div>
            ))}
            {reviews.length === 0 && (
              <div className="p-12 text-center glass-card">
                <p className="text-gray-500 font-bold uppercase tracking-widest">No reviews yet. Be the first!</p>
              </div>
            )}
          </div>
        </div>

        {/* Submit Review Form */}
        <div>
          <div className="glass-card p-8 sticky top-24">
            <h3 className="text-2xl font-black mb-6">Leave a Review</h3>
            {user ? (
              <form onSubmit={handleReviewSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-400 mb-2 uppercase">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setNewReview({ ...newReview, rating: star })}
                        className="hover:scale-110 transition-transform"
                      >
                        <Stars rating={star <= newReview.rating ? 1 : 0} max={1} size={30} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-400 mb-2 uppercase">Your Comment</label>
                  <textarea
                    required
                    value={newReview.comment}
                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                    className="input-holographic w-full h-32 resize-none text-sm p-4"
                    placeholder="Share your thoughts on this premium product..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="w-full btn-holographic py-4 flex items-center justify-center gap-2 font-black"
                >
                  {isSubmittingReview ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-4 h-4" /> Post Review</>}
                </button>
              </form>
            ) : (
              <div className="text-center py-4">
                <p className="text-gray-400 mb-6">Please login to share your experience with this product.</p>
                <Link to="/login" className="btn-holographic px-8 py-3 block">Login Now</Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* AI Recommendations */}
      {recommendations.length > 0 && (
        <div className="pt-24 border-t border-white/10 mt-24">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-full bg-holographic-gradient p-[1px]">
              <div className="w-full h-full bg-black rounded-full flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-hologram-cyan" />
              </div>
            </div>
            <h2 className="text-2xl font-black holographic-text uppercase tracking-tighter">AI Curated Picks For You</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {recommendations.map((rec) => (
              <Link key={rec.id} to={`/product/${rec.id}`} className="glass-card group overflow-hidden flex flex-col relative block border border-transparent hover:border-hologram-cyan/30 transition-all duration-500">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={rec.imageUrl}
                    alt={rec.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-hologram-dark to-transparent opacity-80" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold truncate group-hover:text-hologram-cyan transition-colors text-lg mb-2">{rec.name}</h3>
                  <div className="mt-auto flex justify-between items-center">
                    <p className="text-hologram-pink font-black text-xl">${rec.price}</p>
                    <span className="text-[10px] uppercase font-black text-gray-600 tracking-widest bg-white/5 px-2 py-1 rounded">Match 98%</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

