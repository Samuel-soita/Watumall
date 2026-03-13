import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { BookOpen, User, Calendar, ArrowRight, Loader2 } from 'lucide-react';

interface Blog {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  author: string;
  imageUrl: string;
  createdAt: string;
}

const BlogPage = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get('/api/cms/blogs');
        setBlogs(response.data);
      } catch (error) {
        console.error('Failed to fetch blogs:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="w-12 h-12 animate-spin text-hologram-cyan" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-20 mt-10">
      <div className="mb-16">
        <h1 className="text-6xl font-black tracking-tighter mb-4">WatuMall <span className="holographic-text">Journal</span></h1>
        <p className="text-gray-400 text-xl max-w-2xl">Insights into the future of premium commerce, technology, and luxury lifestyle.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {blogs.map((post) => (
          <Link key={post.id} to={`/blog/${post.slug}`} className="glass-card group overflow-hidden flex flex-col relative border border-white/5 hover:border-hologram-cyan/30 transition-all duration-500">
            <div className="relative h-64 overflow-hidden">
              <img 
                src={post.imageUrl || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop'} 
                alt={post.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-hologram-dark to-transparent opacity-80" />
            </div>
            <div className="p-8 flex-1 flex flex-col">
              <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-hologram-cyan mb-4">
                <span className="flex items-center gap-1"><User className="w-3 h-3" /> {post.author}</span>
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
              <h2 className="text-2xl font-bold mb-4 group-hover:text-hologram-cyan transition-colors">{post.title}</h2>
              <p className="text-gray-500 text-sm leading-relaxed mb-6 line-clamp-3">{post.excerpt}</p>
              <div className="mt-auto flex items-center gap-2 text-xs font-black uppercase text-white group-hover:text-hologram-cyan transition-colors">
                Read Full Thesis <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {blogs.length === 0 && (
        <div className="p-20 text-center glass-card">
          <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p className="text-gray-500 font-bold uppercase tracking-widest">No articles published yet.</p>
        </div>
      )}
    </div>
  );
};

export default BlogPage;
export const Blog = BlogPage;
