import { useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "react-query";
import { MessageSquare, Send, Loader2, ArrowLeft, Search, Clock, CheckCheck, Sparkles, Paperclip, FileText, Image, Download, X, Smile } from "lucide-react";
import { chatApi } from "../../api/chatApi";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { useAuth } from "../../context/AuthContext";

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

const ChatPage = () => {
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [connected, setConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingFile, setPendingFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const clientRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const queryClient = useQueryClient();

  const { user: currentUser, isLoading: authLoading } = useAuth();

  // Fetch Rooms
  const {
    data: roomsData,
    isLoading: roomsLoading,
    refetch,
  } = useQuery("my-chats", chatApi.getMyChats, {
    enabled: !authLoading && !!currentUser,
    retry: 1,
  });

  useEffect(() => {
    if (currentUser && !authLoading) {
      refetch();
    }
  }, [currentUser, authLoading, refetch]);

  const rooms = roomsData?.content || [];
  const filteredRooms = rooms.filter(room => {
    const title = room.referenceTitle || `Opinion #${room.referenceId}`;
    return title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  useEffect(() => {
    if (selectedRoom) {
      loadMessages(selectedRoom.id);
      connectWebSocket(selectedRoom.id);
      chatApi.markAsRead(selectedRoom.id).then(() => {
        // Update the selected room's unread count immediately in local state
        setSelectedRoom(prev => prev ? { ...prev, unreadCount: 0 } : null);
        // Invalidate and refetch rooms to update unread counts across the list
        queryClient.invalidateQueries('my-chats');
        window.dispatchEvent(new Event('notifications-updated'));
      }).catch(err => {
        console.error('Failed to mark as read:', err);
      });
    }
    return () => disconnectWebSocket();
  }, [selectedRoom?.id]); // Use selectedRoom.id to avoid re-running when object reference changes

  const loadMessages = async (roomId) => {
    try {
      const history = await chatApi.getMessages(roomId);
      setMessages(history.content.reverse());
      scrollToBottom();
    } catch (error) {
      console.error("Failed to load messages", error);
    }
  };

  const connectWebSocket = (roomId) => {
    disconnectWebSocket();
    const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '';
    const socket = new SockJS(`${apiBaseUrl}/ws`);
    const client = new Client({
      webSocketFactory: () => socket,
      onConnect: () => {
        setConnected(true);
        client.subscribe(`/topic/chat.room.${roomId}`, (message) => {
          const receivedMsg = JSON.parse(message.body);
          setMessages((prev) => {
            if (prev.some((m) => m.id === receivedMsg.id)) return prev;
            return [...prev, receivedMsg];
          });
          scrollToBottom();
        });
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
      if (messagesContainerRef.current) {
        messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
      }
    }, 100);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if ((!newMessage.trim() && !pendingFile) || !selectedRoom) return;

    try {
      setSending(true);
      const savedMsg = await chatApi.sendMessage(
        newMessage || (pendingFile ? `📎 ${pendingFile.fileName}` : ''),
        selectedRoom.id,
        selectedRoom.referenceId,
        pendingFile
      );
      setMessages((prev) => {
        if (prev.some((m) => m.id === savedMsg.id)) return prev;
        return [...prev, savedMsg];
      });
      setNewMessage("");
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
    const isMe = msg.senderId === currentUser?.id;
    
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
        className={`flex items-center gap-2 mt-2 p-2 rounded-lg transition-colors ${isMe ? 'bg-white/20 hover:bg-white/30' : 'bg-slate-100 hover:bg-slate-200'}`}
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

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '??';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 h-[calc(100vh-80px)]">
      <div className="bg-gradient-to-br from-white to-slate-50 rounded-2xl shadow-xl border border-slate-200/50 h-full flex overflow-hidden backdrop-blur-sm">
        
        {/* Sidebar */}
        <div className={`${selectedRoom ? "hidden md:flex" : "flex"} w-full md:w-96 flex-col border-r border-slate-200/50 bg-white/80`}>
          
          {/* Sidebar Header */}
          <div className="p-6 bg-gradient-to-r from-blue-900 to-indigo-900">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-white">My Discussions</h2>
                <p className="text-xs text-blue-200">{rooms.length} active chats</p>
              </div>
            </div>
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300" />
              <input
                type="text"
                placeholder="Search discussions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white/10 border border-white/20 rounded-xl text-white placeholder-blue-300 focus:outline-none focus:bg-white/20 focus:border-white/40 transition-all text-sm"
              />
            </div>
          </div>

          {/* Rooms List */}
          <div className="flex-1 overflow-y-auto">
            {roomsLoading ? (
              <div className="p-8 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto" />
                <p className="text-sm text-slate-500 mt-2">Loading discussions...</p>
              </div>
            ) : filteredRooms.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-slate-400" />
                </div>
                <p className="font-medium text-slate-600">No discussions yet</p>
                <p className="text-sm text-slate-400 mt-1">
                  Start by submitting an opinion
                </p>
              </div>
            ) : (
              <div className="p-2">
                {filteredRooms.map((room) => (
                  <button
                    key={room.id}
                    onClick={() => setSelectedRoom(room)}
                    className={`w-full text-left p-4 rounded-xl mb-1 transition-all duration-200 group hover:bg-blue-50 ${
                      selectedRoom?.id === room.id 
                        ? "bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-l-blue-600 shadow-sm" 
                        : "hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold transition-all ${
                        selectedRoom?.id === room.id 
                          ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white" 
                          : "bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-600"
                      }`}>
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="font-semibold text-slate-800 truncate" title={room.referenceTitle || `Opinion #${room.referenceId}`}>
                            {room.referenceTitle || `Opinion #${room.referenceId}`}
                          </div>
                          {room.unreadCount > 0 && (
                            <span className="flex-shrink-0 w-5 h-5 rounded-full bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold flex items-center justify-center ml-2 shadow-sm">
                              {room.unreadCount > 9 ? '9+' : room.unreadCount}
                            </span>
                          )}
                        </div>
                        {room.lastMessagePreview ? (
                          <p className="text-xs text-slate-500 mt-0.5 truncate">
                            <span className="font-medium">{room.lastMessageSender}:</span> {room.lastMessagePreview}
                          </p>
                        ) : (
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                            <Clock className="w-3 h-3" />
                            {formatDate(room.createdAt)}
                          </div>
                        )}
                      </div>
                      {room.unreadCount > 0 && selectedRoom?.id !== room.id && (
                        <div className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`${!selectedRoom ? "hidden md:flex" : "flex"} flex-1 flex-col bg-gradient-to-br from-slate-50 to-slate-100`}>
          {selectedRoom ? (
            <>
              {/* Chat Header */}
              <div className="p-4 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedRoom(null)}
                    className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 truncate max-w-[300px]" title={selectedRoom.referenceTitle || `Opinion #${selectedRoom.referenceId}`}>
                      {selectedRoom.referenceTitle || `Discussion: Opinion #${selectedRoom.referenceId}`}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-500 animate-pulse" : "bg-slate-300"}`} />
                      <span className={`text-xs ${connected ? "text-emerald-600" : "text-slate-400"}`}>
                        {connected ? "Connected" : "Connecting..."}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center mx-auto mb-4">
                        <MessageSquare className="w-10 h-10 text-slate-300" />
                      </div>
                      <p className="text-slate-500">No messages yet</p>
                      <p className="text-sm text-slate-400">Start the conversation!</p>
                    </div>
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const isMe = msg.senderId === currentUser?.id;
                    const showAvatar = idx === 0 || messages[idx - 1]?.senderId !== msg.senderId;
                    
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isMe ? "justify-end" : "justify-start"} ${!showAvatar ? (isMe ? "mr-11" : "ml-11") : ""}`}
                      >
                        {!isMe && showAvatar && (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white text-xs font-bold mr-2 shadow-md flex-shrink-0">
                            {getInitials(msg.senderName)}
                          </div>
                        )}
                        <div
                          className={`max-w-[70%] rounded-2xl p-4 shadow-sm ${
                            isMe 
                              ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-br-md" 
                              : "bg-white text-slate-800 rounded-bl-md border border-slate-100"
                          }`}
                        >
                          {!isMe && showAvatar && (
                            <p className="text-xs font-semibold text-blue-600 mb-1">
                              {msg.senderName}
                            </p>
                          )}
                          {msg.content && (
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">
                              {msg.content}
                            </p>
                          )}
                          {renderFileAttachment(msg)}
                          <div className={`flex items-center gap-1 mt-2 ${isMe ? "justify-end" : "justify-start"}`}>
                            <span className={`text-[10px] ${isMe ? "text-blue-200" : "text-slate-400"}`}>
                              {formatTime(msg.createdAt)}
                            </span>
                            {isMe && (
                              <CheckCheck className={`w-3 h-3 ${msg.status === 'READ' ? "text-blue-200" : "text-blue-300"}`} />
                            )}
                          </div>
                        </div>
                        {isMe && showAvatar && (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs font-bold ml-2 shadow-md flex-shrink-0">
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
              <div className="p-4 bg-white border-t border-slate-200">
                {/* Pending file preview */}
                {pendingFile && (
                  <div className="mb-3 flex items-center gap-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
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
                <form onSubmit={handleSend} className="flex items-end gap-3">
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
                    className="p-3 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors disabled:opacity-50"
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
                  
                  <div className="flex-1 relative">
                    <textarea
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSend(e);
                        }
                      }}
                      placeholder="Type your message..."
                      rows={1}
                      className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 pr-4 focus:outline-none focus:border-blue-500 resize-none transition-all text-sm max-h-32"
                      style={{ minHeight: "48px" }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={(!newMessage.trim() && !pendingFile) || sending}
                    className="p-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:translate-y-0"
                  >
                    {sending ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <Send className="w-5 h-5" />
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center mx-auto mb-6">
                  <MessageSquare className="w-12 h-12 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-700 mb-2">Select a Discussion</h3>
                <p className="text-slate-500 max-w-xs mx-auto">
                  Choose a discussion from the sidebar to start chatting with the editorial team
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
