import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Newspaper, Image as ImageIcon, Plus, Edit2, CheckCircle, XCircle, Loader2, Save } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const AdminCMS = () => {
  const { token } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'blogs' | 'banners'>('blogs');
  const [blogs, setBlogs] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'blogs') {
        const res = await axios.get('/api/cms/admin/blogs', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBlogs(res.data);
      } else {
        const res = await axios.get('/api/cms/banners', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setBanners(res.data);
      }
    } catch (err) {
      console.error('Failed to fetch CMS data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab, token]);

  const handleToggleStatus = async (item: any) => {
    try {
      const endpoint = activeTab === 'blogs' ? `/api/cms/blogs/${item.id}` : `/api/cms/banners/${item.id}`;
      const payload = activeTab === 'blogs' 
        ? { ...item, isPublished: !item.isPublished } 
        : { ...item, isActive: !item.isActive };

      await axios.put(endpoint, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchData();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tighter holographic-text">Content Management</h2>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1">Control your brand narrative and storefront visuals</p>
        </div>
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
          <button 
            onClick={() => setActiveTab('blogs')}
            className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'blogs' ? 'bg-hologram-cyan text-black' : 'text-gray-500 hover:text-white'}`}
          >
            Journals
          </button>
          <button 
            onClick={() => setActiveTab('banners')}
            className={`px-4 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'banners' ? 'bg-hologram-cyan text-black' : 'text-gray-500 hover:text-white'}`}
          >
            Banners
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={() => { setEditingItem(null); setIsModalOpen(true); }}
          className="btn-holographic py-2 text-xs flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> New {activeTab === 'blogs' ? 'Journal' : 'Banner'}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-hologram-cyan animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeTab === 'blogs' ? (
            blogs.length === 0 ? <p className="col-span-full text-center py-20 text-gray-500 italic uppercase text-xs tracking-widest">No journal entries found</p> :
            blogs.map(blog => (
              <div key={blog.id} className="glass-card group overflow-hidden flex flex-col">
                <div className="h-40 relative">
                  <img src={blog.imageUrl} className="w-full h-full object-cover opacity-60 group-hover:scale-110 transition-transform duration-500" alt="" />
                  <div className="absolute inset-0 bg-gradient-to-t from-hologram-dark to-transparent" />
                  <div className="absolute top-4 right-4">
                    {blog.isPublished ? 
                      <span className="px-2 py-1 bg-green-500/20 text-green-400 text-[10px] font-black rounded uppercase border border-green-500/30">Published</span> :
                      <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-[10px] font-black rounded uppercase border border-yellow-500/30">Draft</span>
                    }
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-black text-lg line-clamp-1 mb-2 uppercase tracking-tighter">{blog.title}</h3>
                  <p className="text-gray-500 text-xs line-clamp-2 mb-4 flex-1 font-medium">{blog.excerpt}</p>
                  <div className="flex justify-between items-center pt-4 border-t border-white/5">
                    <button 
                      onClick={() => { setEditingItem(blog); setIsModalOpen(true); }}
                      className="p-2 hover:bg-white/10 rounded-lg text-gray-500 hover:text-hologram-cyan transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleToggleStatus(blog)}
                      className={`text-[10px] font-black uppercase tracking-widest ${blog.isPublished ? 'text-rose-400' : 'text-hologram-cyan'}`}
                    >
                      {blog.isPublished ? 'Unpublish' : 'Publish Now'}
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            banners.length === 0 ? <p className="col-span-full text-center py-20 text-gray-500 italic uppercase text-xs tracking-widest">No active banners found</p> :
            banners.map(banner => (
              <div key={banner.id} className="glass-card group overflow-hidden flex flex-col">
                <div className="h-40 relative">
                  <img src={banner.imageUrl} className="w-full h-full object-cover opacity-60" alt="" />
                  <div className="absolute inset-0 bg-gradient-to-t from-hologram-dark to-transparent" />
                  <div className="absolute top-4 right-4">
                    {banner.isActive ? 
                      <CheckCircle className="w-5 h-5 text-green-400" /> :
                      <XCircle className="w-5 h-5 text-gray-500" />
                    }
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-black text-sm uppercase tracking-widest">{banner.title}</h3>
                    <span className="text-[10px] font-black px-2 py-0.5 bg-white/5 rounded border border-white/10 text-gray-400">POS: {banner.order}</span>
                  </div>
                  <div className="flex justify-end gap-2 mt-4">
                     <button className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-rose-400 transition-colors">Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Simplified Modal implementation for brevity in the one-shot creation */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl">
           <div className="glass-card w-full max-w-xl p-8 space-y-6">
              <h2 className="text-xl font-black uppercase">{editingItem ? 'Edit' : 'Create'} {activeTab === 'blogs' ? 'Journal Entry' : 'Banner'}</h2>
              <p className="text-gray-500 text-xs italic">Experimental UI: Full Form functionality coming in next sync.</p>
              <button onClick={() => setIsModalOpen(false)} className="btn-holographic w-full py-4">Close Preview</button>
           </div>
        </div>
      )}
    </div>
  );
};
