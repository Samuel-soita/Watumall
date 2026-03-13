import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { LifeBuoy, MessageSquare, Clock, AlertCircle, CheckCircle2, MoreVertical, Loader2, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const AdminSupport = () => {
  const { token } = useAuthStore();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);

  const fetchTickets = async () => {
    try {
      const res = await axios.get('/api/support/admin/tickets', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTickets(res.data);
    } catch (err) {
      console.error('Failed to fetch admin tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [token]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      case 'high': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      default: return 'text-hologram-cyan bg-hologram-cyan/10 border-hologram-cyan/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <CheckCircle2 className="w-4 h-4 text-green-400" />;
      case 'open': return <Clock className="w-4 h-4 text-hologram-cyan" />;
      default: return <AlertCircle className="w-4 h-4 text-yellow-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black flex items-center gap-3 uppercase tracking-tighter">
            <LifeBuoy className="w-6 h-6 text-hologram-cyan" />
            Support Nexus
          </h2>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-widest mt-1">Global customer resolution center</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-10 h-10 text-hologram-cyan animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Ticket List */}
          <div className="lg:col-span-2 space-y-4">
            {tickets.length === 0 ? (
              <div className="glass-card p-20 text-center">
                <p className="text-gray-500 italic uppercase text-xs tracking-widest font-black">All queues clear</p>
              </div>
            ) : (
              tickets.map(ticket => (
                <div 
                  key={ticket.id} 
                  onClick={() => setSelectedTicket(ticket)}
                  className={`glass-card p-6 flex items-center justify-between cursor-pointer transition-all hover:bg-white/5 border-l-2 ${selectedTicket?.id === ticket.id ? 'border-l-hologram-cyan bg-white/5' : 'border-l-transparent'}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                      {getStatusIcon(ticket.status)}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm uppercase tracking-tight line-clamp-1">{ticket.subject}</h3>
                      <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">{ticket.userName} • {new Date(ticket.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority}
                    </span>
                    <MoreVertical className="w-4 h-4 text-gray-600" />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Ticket Detail Preview */}
          <div className="lg:col-span-1">
            <div className="glass-card p-8 sticky top-6">
              {!selectedTicket ? (
                <div className="text-center py-20">
                  <MessageSquare className="w-12 h-12 text-white/5 mx-auto mb-4" />
                  <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Select a case to inspect</p>
                </div>
              ) : (
                <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-hologram-cyan">Case ID: #{selectedTicket.id}</span>
                    <h3 className="text-xl font-black uppercase tracking-tighter leading-tight">{selectedTicket.subject}</h3>
                  </div>

                  <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
                    <p className="text-xs text-gray-400 font-medium leading-relaxed italic">"{selectedTicket.message}"</p>
                  </div>

                  <div className="space-y-4 pt-4">
                     <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Respond to {selectedTicket.userName.split(' ')[0]}</p>
                     <textarea 
                        className="w-full bg-hologram-dark/50 border border-white/5 rounded-2xl p-4 text-xs h-32 focus:outline-none focus:border-hologram-cyan/30"
                        placeholder="Nexus automated response terminal..."
                     />
                     <button className="btn-holographic w-full py-4 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2">
                        Transmit Reply <ArrowRight className="w-3 h-3" />
                     </button>
                  </div>

                  <div className="flex gap-2 pt-4 border-t border-white/5">
                     <button className="flex-1 py-3 bg-green-500/10 text-green-400 border border-green-500/20 text-[9px] font-black uppercase rounded-xl hover:bg-green-500/20 transition-all">Resolve Case</button>
                     <button className="flex-1 py-3 bg-white/5 text-gray-500 border border-white/10 text-[9px] font-black uppercase rounded-xl hover:bg-white/10 transition-all">Close</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
