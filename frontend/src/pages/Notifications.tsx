import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, ShoppingBag, Heart, Star, User } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { notificationsAPI } from '../services/api';
import { EmptyState, Skeleton, Button } from '../components/ui';

const Notifications: React.FC = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await notificationsAPI.get();
      setNotifications(res.data.data);
    } catch (error) {
      console.error("Failed to load notifications");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationsAPI.markRead(id);
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: 1 } : n));
    } catch (e) { }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setNotifications(notifications.map(n => ({ ...n, is_read: 1 })));
    } catch (e) { }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return <ShoppingBag className="w-5 h-5 text-blue-600" />;
      case 'system': return <Bell className="w-5 h-5 text-green-600" />;
      case 'promo': return <Star className="w-5 h-5 text-orange-600" />;
      default: return <Bell className="w-5 h-5 text-slate-600" />;
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 py-24 w-full">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-black text-slate-900 mb-2 flex items-center gap-3">
              <Bell className="w-8 h-8 text-slate-700" /> Notifications
            </h1>
            <p className="text-slate-500">You have {unreadCount} unread messages</p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} leftIcon={<CheckCircle2 className="w-4 h-4" />}>
              Mark all as read
            </Button>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-4">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
            </div>
          ) : notifications.length === 0 ? (
            <div className="p-12">
              <EmptyState
                icon={<Bell className="w-16 h-16 text-slate-200 mx-auto" />}
                title="All caught up!"
                description="You have no notifications at the moment. We'll let you know when there's an update."
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {notifications.map((notif) => (
                <div 
                  key={notif.id} 
                  className={`p-6 transition-colors flex gap-4 ${!notif.is_read ? 'bg-green-50/30' : 'hover:bg-slate-50'}`}
                  onClick={() => !notif.is_read && handleMarkAsRead(notif.id)}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${!notif.is_read ? 'bg-white shadow-sm' : 'bg-slate-100'}`}>
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className={`text-base mb-1 ${!notif.is_read ? 'font-bold text-slate-900' : 'font-semibold text-slate-700'}`}>
                        {notif.title}
                      </h3>
                      <span className="text-xs text-slate-400 whitespace-nowrap">
                        {new Date(notif.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className={`text-sm ${!notif.is_read ? 'text-slate-700' : 'text-slate-500'}`}>
                      {notif.message}
                    </p>
                  </div>
                  {!notif.is_read && (
                    <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0"></div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Notifications;
