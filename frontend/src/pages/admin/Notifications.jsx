import { useState, useEffect } from 'react';
import { Bell, Check, Clock, AlertCircle, Trash2 } from 'lucide-react';
import dashboardApi from '../../api/dashboardApi';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await dashboardApi.getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await dashboardApi.markAsRead(id);
      setNotifications(prev => prev.map(n => 
        n.id === id ? { ...n, read: true } : n
      ));
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (error) {
      console.error('Failed to mark as read', error);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await dashboardApi.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (error) {
      console.error('Failed to mark all read', error);
    }
  };

  const handleDeleteNotification = async (e, id) => {
    e.stopPropagation();
    try {
      await dashboardApi.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (error) {
      console.error('Failed to delete notification', error);
    }
  };

  const handleClearAll = async () => {
    try {
      await dashboardApi.clearAllNotifications();
      setNotifications([]);
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (error) {
      console.error('Failed to clear notifications', error);
    }
  };

  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 font-serif">Notifications</h1>
          <p className="text-neutral-500">View and manage all your system alerts.</p>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={handleMarkAllRead}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 text-neutral-700 rounded-lg hover:bg-neutral-50 transition-colors text-sm font-medium"
          >
            <Check className="w-4 h-4" />
            Mark all as read
          </button>
          {notifications.length > 0 && (
            <button
              onClick={handleClearAll}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : notifications.length > 0 ? (
          <div className="divide-y divide-neutral-100">
            {notifications.map((notif) => (
              <div 
                key={notif.id}
                onClick={() => !notif.read && handleMarkRead(notif.id)}
                className={`p-6 flex gap-4 transition-colors cursor-pointer group ${
                  !notif.read ? 'bg-blue-50/40 hover:bg-blue-50/70' : 'hover:bg-neutral-50'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  notif.type === 'NEWS' ? 'bg-blue-100 text-blue-600' :
                  notif.type === 'USER' ? 'bg-green-100 text-green-600' :
                  notif.type === 'COMMENT' ? 'bg-red-100 text-red-600' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  <Bell className="w-5 h-5" />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                       notif.type === 'NEWS' ? 'bg-blue-100 text-blue-700' :
                       notif.type === 'USER' ? 'bg-green-100 text-green-700' :
                       notif.type === 'COMMENT' ? 'bg-red-100 text-red-700' :
                       'bg-gray-100 text-gray-700'
                    }`}>
                      {notif.type}
                    </span>
                    <span className="text-sm text-neutral-400 flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      {formatTime(notif.createdAt)}
                    </span>
                  </div>
                  <p className={`text-base ${!notif.read ? 'font-semibold text-neutral-900' : 'text-neutral-600'}`}>
                    {notif.message}
                  </p>
                </div>
                
                <div className="flex items-center gap-3 self-center">
                  {!notif.read && (
                    <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>
                  )}
                  <button
                    type="button"
                    onClick={(e) => handleDeleteNotification(e, notif.id)}
                    title="Delete notification"
                    className="p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center text-neutral-400">
            <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <h3 className="text-lg font-medium text-neutral-900 mb-1">No notifications</h3>
            <p>You're all caught up!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
