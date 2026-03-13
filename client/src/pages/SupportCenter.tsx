import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { HelpCircle, Plus, Send, Loader2, MessageSquare, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const SupportCenterPage = () => {
  const { token, user } = useAuthStore();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    subject: '',
    message: '',
    priority: 'medium'
  });

  const fetchTickets = async () => {
    try {
      const response = await axios.get('/api/support/tickets', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTickets(response.data);
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTickets();
    } else {
      setLoading(false);
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post('/api/support/tickets', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowForm(false);
      setFormData({ subject: '', message: '', priority: 'medium' });
      fetchTickets();
    } catch (error) {
      console.error('Failed to create ticket:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <Clock className="w-4 h-4 text-blue-400" />;
      case 'in_progress': return <AlertCircle className="w-4 h-4 text-yellow-400" />;
      case 'resolved': return <CheckCircle className="w-4 h-4 text-green-400" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getPriorityClass = (priority: string) => {
    switch (priority) {
      case 'high':
      case 'urgent': return 'bg-red-500/10 text-red-500 border-red-500/20';
      case 'medium': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'low': return 'bg-green-500/10 text-green-500 border-green-500/20';
      default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    }
  };

  if (loading) return <Loader2 className="w-12 h-12 animate-spin text-hologram-cyan mx-auto mt-20" />;

  return (
    <div className="max-w-4xl mx-auto px-4 py-20">
      <div className="text-center mb-16">
        <HelpCircle className="w-16 h-16 text-hologram-cyan mx-auto mb-6 opacity-80" />
        <h1 className="text-5xl font-black mb-4 tracking-tighter">WatuMall <span className="holographic-text">Support</span></h1>
        <p className="text-gray-400 text-lg">Our elite agents and AI assistants are here to assist your commerce journey.</p>
      </div>

      <div className="flex justify-between items-center mb-10">
        <h2 className="text-2xl font-black flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-hologram-cyan" /> My Support Tickets
        </h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="btn-holographic flex items-center gap-2 px-6 py-2"
        >
          <Plus className="w-4 h-4" /> {showForm ? 'Cancel' : 'New Ticket'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="glass-card p-8 mb-12 space-y-6 animate-in slide-in-from-top-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Subject</label>
              <input 
                required
                value={formData.subject}
                onChange={e => setFormData({...formData, subject: e.target.value})}
                className="input-holographic w-full"
                placeholder="e.g. Delay in delivery, Refund request..."
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Priority</label>
              <select 
                value={formData.priority}
                onChange={e => setFormData({...formData, priority: e.target.value})}
                className="input-holographic w-full bg-black"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-bold text-gray-500 uppercase">Describe your issue</label>
              <textarea 
                required
                value={formData.message}
                onChange={e => setFormData({...formData, message: e.target.value})}
                className="input-holographic w-full h-40 resize-none p-4"
                placeholder="Details of the problem..."
              />
            </div>
          </div>
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="btn-holographic w-full py-4 font-black flex items-center justify-center gap-2"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-4 h-4" /> Launch Support Request</>}
          </button>
        </form>
      )}

      <div className="space-y-4">
        {!token ? (
          <div className="p-20 text-center glass-card border-dashed">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-hologram-pink" />
            <p className="text-gray-400 font-bold uppercase tracking-widest mb-6">Authentication Required</p>
            <Link to="/login" className="btn-holographic px-8 py-3">Login to Access Support</Link>
          </div>
        ) : (
          <>
            {tickets.map((ticket) => (
              <div key={ticket.id} className="glass-card p-6 border-l-4 border-hologram-cyan/20 hover:border-hologram-cyan transition-all">
                <div className="flex flex-wrap justify-between items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase border ${getPriorityClass(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                      <p className="text-lg font-bold">{ticket.subject}</p>
                    </div>
                    <p className="text-gray-500 text-sm line-clamp-1 mb-4">{ticket.message}</p>
                    <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">{new Date(ticket.createdAt).toLocaleString()}</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
                    {getStatusIcon(ticket.status)}
                    <span className="text-xs font-black uppercase text-gray-400">{ticket.status.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>
            ))}
            {tickets.length === 0 && !showForm && (
              <div className="p-20 text-center glass-card border-dashed">
                <HelpCircle className="w-12 h-12 mx-auto mb-4 text-gray-700" />
                <p className="text-gray-500 font-bold uppercase tracking-widest">No active tickets found.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SupportCenterPage;
export const SupportCenter = SupportCenterPage;
