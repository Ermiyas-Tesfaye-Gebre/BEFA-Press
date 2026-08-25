import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Check, Clock, AlertCircle, MessageSquare } from 'lucide-react';
import dashboardApi from '../../api/dashboardApi';
import { chatApi } from '../../api/chatApi';

const NotificationDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatUnreadCount, setChatUnreadCount] = useState(0);
  const [chatRooms, setChatRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const [notifs, countData] = await Promise.all([
        dashboardApi.getNotifications(),
        dashboardApi.getUnreadCount()
      ]);
      setNotifications(notifs);
      setUnreadCount(countData.count);
    } catch (error) {
      console.error('Failed to fetch notifications', error);
    }
  };

  const fetchChatUnread = async () => {
    try {
      const [countData, roomsData] = await Promise.all([
        chatApi.getUnreadCount(),
        chatApi.getMyChats()
      ]);
      setChatUnreadCount(countData.unreadCount || 0);
      // Filter rooms with unread messages
      const unreadRooms = (roomsData.content || []).filter(r => r.unreadCount > 0);
      setChatRooms(unreadRooms);
    } catch (error) {
      console.error('Failed to fetch chat unread', error);
    }
  };

  // Initial fetch and polling
  useEffect(() => {
    fetchNotifications();
    fetchChatUnread();
    
    // Poll every 30 seconds
    const interval = setInterval(() => {
      fetchNotifications();
      fetchChatUnread();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleToggle = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      fetchNotifications();
      fetchChatUnread();
    }
  };

  // Get the navigation path for a notification based on its type and relatedId
  const getNotifPath = (notif) => {
    if (!notif.relatedId) return null;
    switch (notif.type) {
      case 'NEWS':    return `/admin/news`;
      case 'USER':    return `/admin/users`;
      case 'COMMENT': return `/admin/comments`;
      case 'AD':      return `/admin/ads`;
      default:        return null;
    }
  };

  const handleNotifClick = async (notif) => {
    // Mark as read if not already
    if (!notif.read) {
      try {
        await dashboardApi.markAsRead(notif.id);
        setNotifications(prev => prev.map(n =>
          n.id === notif.id ? { ...n, read: true } : n
        ));
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (error) {
        console.error('Failed to mark as read', error);
      }
    }
    // Close dropdown and navigate to related entity
    setIsOpen(false);
    const path = getNotifPath(notif);
    if (path) navigate(path);
  };

  const handleMarkAllRead = async () => {
    try {
      setLoading(true);
      await dashboardApi.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
      window.dispatchEvent(new Event('notifications-updated'));
    } catch (error) {
      console.error('Failed to mark all read', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChatRoomClick = async (room) => {
    // Optimistically remove this room from the unread list and decrement count
    setChatRooms(prev => prev.filter(r => r.id !== room.id));
    setChatUnreadCount(prev => Math.max(0, prev - (room.unreadCount || 1)));
    setIsOpen(false);
    // Mark messages as read in the background
    try {
      await chatApi.markAsRead(room.id);
    } catch (e) {
      console.error('Failed to mark chat as read', e);
      // Re-fetch to restore accurate state on error
      fetchChatUnread();
    }
    // Navigate to opinions page with chat open for this opinion
    navigate(`/admin/opinions?openChat=${room.referenceId}`);
  };

  // Listen for external 'notifications-updated' events (e.g. from ChatSidebar, ChatPage, Notifications page)
  useEffect(() => {
    const handler = () => {
      fetchNotifications();
      fetchChatUnread();
    };
    window.addEventListener('notifications-updated', handler);
    return () => window.removeEventListener('notifications-updated', handler);
  }, []);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  const totalUnread = unreadCount + chatUnreadCount;

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={handleToggle}
        className="relative p-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors"
      >
        <Bell className="w-6 h-6" />
        {totalUnread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-sm">
            {totalUnread > 9 ? '9+' : totalUnread}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-xl border border-neutral-200 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="p-4 border-b border-neutral-100 flex items-center justify-between">
            <h3 className="font-semibold text-neutral-900">Notifications</h3>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllRead}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                disabled={loading}
              >
                <Check className="w-3 h-3" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[24rem] overflow-y-auto">
            {/* Chat Notifications Section */}
            {chatRooms.length > 0 && (
              <div className="border-b border-neutral-100">
                <div className="px-4 py-2 bg-amber-50 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-600" />
                  <span className="text-xs font-semibold text-amber-700">New Messages</span>
                </div>
                {chatRooms.map((room) => (
                  <div 
                    key={`chat-${room.id}`}
                    onClick={() => handleChatRoomClick(room)}
                    className="p-4 border-b border-neutral-50 hover:bg-amber-50/50 transition-colors cursor-pointer flex gap-3 bg-amber-50/30"
                  >
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center flex-shrink-0">
                      <MessageSquare className="w-5 h-5 text-white" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-neutral-900 font-medium truncate">
                          {room.referenceTitle || `Opinion #${room.referenceId}`}
                        </p>
                        <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold flex items-center justify-center">
                          {room.unreadCount > 9 ? '9+' : room.unreadCount}
                        </span>
                      </div>
                      {room.lastMessagePreview && (
                        <p className="text-xs text-neutral-500 truncate mt-0.5">
                          <span className="font-medium">{room.lastMessageSender}:</span> {room.lastMessagePreview}
                        </p>
                      )}
                      <span className="text-xs text-neutral-400 mt-1 block">
                        {formatTime(room.lastMessageAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Regular Notifications */}
            {notifications.length > 0 ? (
              notifications.map((notif) => (
                <div 
                  key={notif.id}
                  onClick={() => handleNotifClick(notif)}
                  className={`p-4 border-b border-neutral-50 hover:bg-neutral-50 transition-colors cursor-pointer flex gap-3 ${
                    !notif.read ? 'bg-blue-50/30' : ''
                  }`}
                >
                  <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${
                    !notif.read ? 'bg-blue-500' : 'bg-transparent'
                  }`}></div>
                  
                  <div className="flex-1">
                    <p className={`text-sm ${!notif.read ? 'text-neutral-900 font-medium' : 'text-neutral-600'}`}>
                      {notif.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium border ${
                        notif.type === 'NEWS' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                        notif.type === 'USER' ? 'bg-green-50 text-green-600 border-green-100' :
                        notif.type === 'COMMENT' ? 'bg-red-50 text-red-600 border-red-100' :
                        'bg-gray-50 text-gray-600 border-gray-100'
                      }`}>
                        {notif.type}
                      </span>
                      <span className="text-xs text-neutral-400 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {formatTime(notif.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : chatRooms.length === 0 && (
              <div className="p-8 text-center text-neutral-400">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-20" />
                <p className="text-sm">No notifications yet</p>
              </div>
            )}
          </div>
          
          <div className="p-2 bg-neutral-50 border-t border-neutral-100 text-center">
            <Link 
              to="/admin/notifications" 
              onClick={() => setIsOpen(false)}
              className="text-xs text-neutral-500 hover:text-neutral-900 font-medium block w-full py-1"
            >
              View All History
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;

