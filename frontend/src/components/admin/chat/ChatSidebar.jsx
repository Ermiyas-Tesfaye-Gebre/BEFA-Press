import { useState, useEffect, useRef } from 'react';
import { X, Send, Loader2, MessageCircle, CheckCheck, Sparkles, Minimize2, Maximize2, Paperclip, FileText, Image, Download, Smile } from 'lucide-react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { chatApi } from '../../../api/chatApi';
import { useAuth } from '../../../context/AuthContext';

// Common emojis for the picker
const EMOJI_LIST = [
  '😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😍',
  '🥰', '😘', '😋', '😜', '🤔', '🤨', '😐', '😑', '😶', '🙄', '😏', '😣',
  '😥', '😮', '🤐', '😯', '😪', '😫', '🥱', '😴', '😌', '😛', '😝', '🤤',
  '😒', '😓', '😔', '😕', '🙃', '🤑', '😲', '☹️', '🙁', '😖', '😞', '😟',
  '👍', '👎', '👌', '✌️', '🤞', '🤟', '🤘', '👏', '🙌', '👐', '🤲', '🤝',
  '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '💔', '💕', '💖', '💗', '💘',
  '🎉', '🎊', '🎁', '🎈', '✨', '🌟', '⭐', '🔥', '💯', '✅', '❌', '⚡'
];

const ChatSidebar = ({ opinionId, isOpen, onClose, title }) => {
  const [room, setRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [pendingFile, setPendingFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const clientRef = useRef(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  
  const { user: currentUser } = useAuth();

  useEffect(() => {
    if (isOpen && opinionId) {
      loadChat();
    }
    return () => {
      disconnectWebSocket();
    };
  }, [isOpen, opinionId]);

  const loadChat = async () => {
    try {
      setLoading(true);
      const roomData = await chatApi.getOpinionChat(opinionId);
      setRoom(roomData);
      
      const history = await chatApi.getMessages(roomData.id);
      setMessages(history.content.reverse()); 
      
      // Mark messages as read when admin opens the chat
      try {
        await chatApi.markAsRead(roomData.id);
        window.dispatchEvent(new Event('notifications-updated'));
      } catch (e) {
        console.error("Failed to mark as read", e);
      }
      
      connectWebSocket(roomData.id);
    } catch (error) {
      console.error("Failed to load chat", error);
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  };

  const connectWebSocket = (roomId) => {
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '';
    const socket = new SockJS(`${apiBaseUrl}/ws`);
    const client = new Client({
      webSocketFactory: () => socket,
      debug: (str) => {},
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/chat.room.${roomId}`, (message) => {
          const receivedMsg = JSON.parse(message.body);
          setMessages((prev) => {
            if (prev.some(m => m.id === receivedMsg.id)) return prev;
            return [...prev, receivedMsg];
          });
          scrollToBottom();
        });
      },
      onStompError: (frame) => {
        console.error('Broker reported error: ' + frame.headers['message']);
      },
    });

    client.activate();
    clientRef.current = client;
  };

  const disconnectWebSocket = () => {
    if (clientRef.current) {
      clientRef.current.deactivate();
      setConnected(false);
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    
    if ((!newMessage.trim() && !pendingFile) || (!room && !opinionId)) {
        return;
    }

    try {
      setSending(true);
      const savedMsg = await chatApi.sendMessage(
        newMessage || (pendingFile ? `📎 ${pendingFile.fileName}` : ''), 
        room?.id, 
        opinionId,
        pendingFile
      );
      
      if (!room && savedMsg.roomId) {
          const newRoom = { id: savedMsg.roomId, type: 'OPINION_DISCUSSION', referenceId: opinionId };
          setRoom(newRoom);
          connectWebSocket(savedMsg.roomId);
      }
      
      setMessages((prev) => {
        if (prev.some(m => m.id === savedMsg.id)) return prev;
        return [...prev, savedMsg];
      });
      
      setNewMessage('');
      setPendingFile(null);
      scrollToBottom();
    } catch (error) {
       console.error("Send failed", error);
    } finally {
      setSending(false);
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      setUploading(true);
      const uploadResult = await chatApi.uploadFile(file);
      setPendingFile(uploadResult);
    } catch (error) {
      console.error('File upload failed:', error);
      alert('Failed to upload file. Please try again.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const renderFileAttachment = (msg) => {
    if (!msg.fileUrl) return null;
    
    const isImage = msg.fileMimeType?.startsWith('image/');
    const baseUrl = '';
    const fullUrl = msg.fileUrl.startsWith('http') ? msg.fileUrl : `${baseUrl}${msg.fileUrl}`;
    
    if (isImage) {
      return (
        <a href={fullUrl} target="_blank" rel="noopener noreferrer" className="block mt-2">
          <img 
            src={fullUrl} 
            alt={msg.fileName} 
            className="max-w-full rounded-lg max-h-48 object-cover hover:opacity-90 transition-opacity"
          />
        </a>
      );
    }
    
    return (
      <a 
        href={fullUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        className="flex items-center gap-2 mt-2 p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
      >
        <FileText className="w-5 h-5" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium truncate">{msg.fileName}</p>
          <p className="text-[10px] opacity-70">{(msg.fileSize / 1024).toFixed(1)} KB</p>
        </div>
        <Download className="w-4 h-4" />
      </a>
    );
  };

  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  };

  if (!isOpen) return null;

  return (
    <div 
      className={`fixed right-4 bottom-4 w-96 bg-white rounded-2xl shadow-2xl transform transition-all duration-300 z-50 flex flex-col border border-slate-200/50 overflow-hidden ${
        isMinimized ? 'h-16' : 'h-[600px] max-h-[80vh]'
      }`}
      style={{ 
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.05)'
      }}
    >
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-slate-800 to-slate-900 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <img 
            src="/befa-logo.png" 
            alt="BEFA Press" 
            className="h-8 w-auto object-contain"
          />
          <div className="min-w-0">
            <h3 className="font-bold text-white text-sm">Editorial Discussion</h3>
            <p className="text-xs text-slate-400 truncate max-w-[180px]" title={title}>{title}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <span 
            className={`w-2.5 h-2.5 rounded-full ${connected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} 
            title={connected ? "Connected" : "Disconnected"}
          />
          <button 
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>
          <button 
            onClick={onClose} 
            className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-br from-slate-50 to-slate-100">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <Loader2 className="w-10 h-10 animate-spin text-slate-400 mx-auto" />
                  <p className="text-sm text-slate-500 mt-3">Loading messages...</p>
                </div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center py-16">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-white shadow-lg flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="font-medium text-slate-600">Start the discussion</p>
                  <p className="text-sm text-slate-400 mt-1">Send a message to begin</p>
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isMe = msg.senderId === currentUser?.id;
                const showAvatar = idx === 0 || messages[idx - 1]?.senderId !== msg.senderId;
                
                return (
                  <div 
                    key={msg.id} 
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${!showAvatar ? (isMe ? 'mr-10' : 'ml-10') : ''}`}
                  >
                    {!isMe && showAvatar && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white text-xs font-bold mr-2 shadow flex-shrink-0">
                        {getInitials(msg.senderName)}
                      </div>
                    )}
                    <div 
                      className={`max-w-[80%] rounded-2xl p-3 shadow-sm transition-all hover:shadow-md ${
                        isMe 
                          ? 'bg-gradient-to-br from-slate-700 to-slate-800 text-white rounded-br-md' 
                          : 'bg-white text-slate-800 rounded-bl-md border border-slate-100'
                      }`}
                    >
                      {!isMe && showAvatar && (
                        <p className="text-xs font-semibold text-amber-600 mb-1">{msg.senderName}</p>
                      )}
                      {msg.content && <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>}
                      {renderFileAttachment(msg)}
                      <div className={`flex items-center gap-1 mt-1.5 ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <span className={`text-[10px] ${isMe ? 'text-slate-400' : 'text-slate-400'}`}>
                          {formatTime(msg.createdAt)}
                        </span>
                        {isMe && (
                          <CheckCheck className={`w-3 h-3 ${msg.status === 'READ' ? 'text-emerald-400' : 'text-slate-400'}`} />
                        )}
                      </div>
                    </div>
                    {isMe && showAvatar && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white text-xs font-bold ml-2 shadow flex-shrink-0">
                        {getInitials(currentUser?.fullName)}
                      </div>
                    )}
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-slate-200 bg-white flex-shrink-0">
            {/* Pending file preview */}
            {pendingFile && (
              <div className="mb-2 flex items-center gap-2 p-2 bg-slate-100 rounded-lg">
                {pendingFile.isImage ? <Image className="w-4 h-4 text-blue-500" /> : <FileText className="w-4 h-4 text-blue-500" />}
                <span className="text-xs text-slate-600 flex-1 truncate">{pendingFile.fileName}</span>
                <button 
                  type="button" 
                  onClick={() => setPendingFile(null)}
                  className="text-slate-400 hover:text-red-500"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <form onSubmit={handleSend} className="flex items-end gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="p-3 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
                title="Attach file"
              >
                {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Paperclip className="w-5 h-5" />}
              </button>
              
              {/* Emoji Picker */}
              <div className="relative" ref={emojiPickerRef}>
                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-3 text-slate-500 hover:text-amber-500 hover:bg-amber-50 rounded-xl transition-colors"
                  title="Add emoji"
                >
                  <Smile className="w-5 h-5" />
                </button>
                {showEmojiPicker && (
                  <div className="absolute bottom-12 left-0 bg-white border border-slate-200 rounded-xl shadow-xl p-2 w-64 max-h-48 overflow-y-auto z-50">
                    <div className="grid grid-cols-8 gap-1">
                      {EMOJI_LIST.map((emoji, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setNewMessage(prev => prev + emoji);
                            setShowEmojiPicker(false);
                          }}
                          className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 rounded text-lg transition-colors"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if(e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(e);
                    }
                  }}
                  placeholder="Type your message..."
                  className="w-full resize-none border-2 border-slate-200 rounded-xl p-3 focus:outline-none focus:border-slate-400 max-h-24 text-sm transition-all"
                  rows={1}
                  style={{ minHeight: '44px' }}
                />
              </div>
              <button 
                type="submit" 
                disabled={(!newMessage.trim() && !pendingFile) || sending}
                className="p-3 bg-gradient-to-r from-slate-700 to-slate-800 text-white rounded-xl hover:from-slate-800 hover:to-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
              >
                {sending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
};

export default ChatSidebar;
