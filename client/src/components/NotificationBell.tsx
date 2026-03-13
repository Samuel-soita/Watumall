import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Bell, Check, Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

export const NotificationBell = () => {
  const { token, user } = useAuthStore();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const response = await axios.get('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(response.data);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  useEffect(() => {
    if (token) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000); // Poll every 30s
      return () => clearInterval(interval);
    }
  }, [token]);

  const markAsRead = async (id: number) => {
    try {
      await axios.put(`/api/notifications/${id}/read`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  if (!user) return null;

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-400 hover:text-hologram-cyan transition-colors"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-hologram-pink text-[10px] font-black text-white rounded-full flex items-center justify-center animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-4 w-80 glass-card bg-black/95 backdrop-blur-2xl border border-white/10 shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h3 className="font-black text-xs uppercase tracking-widest text-hologram-cyan">Notifications</h3>
              <span className="text-[10px] font-bold text-gray-500">{unreadCount} Unread</span>
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              {notifications.length > 0 ? (
                notifications.map((n) => (
                  <div 
                    key={n.id} 
                    className={`p-4 border-b border-white/5 hover:bg-white/5 transition-colors relative group ${!n.isRead ? 'bg-hologram-cyan/5' : ''}`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <p className={`text-sm font-bold ${!n.isRead ? 'text-white' : 'text-gray-400'}`}>{n.title}</p>
                        <p className="text-xs text-gray-500 mt-1 leading-relaxed">{n.message}</p>
                        <p className="text-[10px] text-gray-600 mt-2 font-medium">{new Date(n.createdAt).toLocaleString()}</p>
                      </div>
                      {!n.isRead && (
                        <button 
                          onClick={() => markAsRead(n.id)}
                          className="p-1 rounded-full bg-hologram-cyan/10 text-hologram-cyan opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Mark as read"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-12 text-center text-gray-600">
                  <Bell className="w-8 h-8 mx-auto mb-3 opacity-20" />
                  <p className="text-sm font-bold uppercase tracking-widest">All caught up!</p>
                </div>
              )}
            </div>
            
            <div className="p-3 text-center bg-white/5 border-t border-white/10">
              <button className="text-[10px] font-black uppercase text-gray-500 hover:text-hologram-cyan transition-colors">
                View All Notifications
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
