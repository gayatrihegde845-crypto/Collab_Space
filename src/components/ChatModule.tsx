import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  User as UserIcon, 
  Users, 
  Circle, 
  MoreVertical, 
  Search,
  Hash,
  Clock,
  Check,
  CheckCheck,
  Smile,
  Phone,
  Video,
  Paperclip,
  Image as ImageIcon,
  ShieldAlert,
  Trash2,
  Ban,
  Bell,
  ChevronRight
} from "lucide-react";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface Message {
  id?: number;
  sender_id: number;
  sender_name?: string;
  receiver_id?: number;
  group_id?: string;
  content: string;
  type: 'PRIVATE' | 'GROUP';
  status: 'SENT' | 'DELIVERED' | 'READ';
  timestamp?: string;
}

interface ChatModuleProps {
  currentUser: { id: number; username: string; role: string; name: string };
  token: string;
}

export default function ChatModule({ currentUser, token }: ChatModuleProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<number[]>([]);
  const [selectedChat, setSelectedChat] = useState<{ id: number | string, type: 'PRIVATE' | 'GROUP', name: string, about?: string } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});
  const [showRightPanel, setShowRightPanel] = useState(true);
  const socketRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Dummy messages for initial state if no history
  const dummyMessages: Message[] = [
    { sender_id: 999, sender_name: "Rahul", content: "Hi there, how are you?", type: 'PRIVATE', status: 'READ', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { sender_id: currentUser.id, content: "I'm working on the Spring Boot project.", type: 'PRIVATE', status: 'READ', timestamp: new Date(Date.now() - 3000000).toISOString() },
    { sender_id: 999, sender_name: "Rahul", content: "Did you complete the WebSocket integration?", type: 'PRIVATE', status: 'READ', timestamp: new Date(Date.now() - 2400000).toISOString() },
    { sender_id: currentUser.id, content: "Yes, real-time messaging is working!", type: 'PRIVATE', status: 'READ', timestamp: new Date(Date.now() - 1800000).toISOString() },
    { sender_id: 999, sender_name: "Rahul", content: "Great, let's test the typing indicator.", type: 'PRIVATE', status: 'READ', timestamp: new Date(Date.now() - 1200000).toISOString() },
  ];

  const generalDummyMessages: Message[] = [
    { sender_id: 999, sender_name: "Rahul", content: "Hi team, is the Spring Boot API deployment completed?", type: 'GROUP', group_id: 'general', status: 'READ', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { sender_id: 888, sender_name: "Anjali", content: "Yes, backend is deployed on staging server.", type: 'GROUP', group_id: 'general', status: 'READ', timestamp: new Date(Date.now() - 3540000).toISOString() },
    { sender_id: 999, sender_name: "Rahul", content: "Great 👍 Did you integrate WebSocket for real-time chat?", type: 'GROUP', group_id: 'general', status: 'READ', timestamp: new Date(Date.now() - 3480000).toISOString() },
    { sender_id: 888, sender_name: "Anjali", content: "Yes, STOMP messaging is working perfectly.", type: 'GROUP', group_id: 'general', status: 'READ', timestamp: new Date(Date.now() - 3420000).toISOString() },
    { sender_id: 777, sender_name: "Vikram", content: "I’ll test the typing indicator feature now.", type: 'GROUP', group_id: 'general', status: 'READ', timestamp: new Date(Date.now() - 3360000).toISOString() },
  ];

  const getUserColor = (name: string) => {
    const colors = [
      'text-blue-500',
      'text-emerald-500',
      'text-amber-500',
      'text-rose-500',
      'text-indigo-500',
      'text-violet-500',
      'text-cyan-500'
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  useEffect(() => {
    fetchUsers();
    connectSocket();
    // Set General as default
    setSelectedChat({ id: 'general', type: 'GROUP', name: 'General', about: 'Main team collaboration channel.' });
    return () => socketRef.current?.close();
  }, []);

  useEffect(() => {
    if (selectedChat) {
      fetchHistory();
    }
  }, [selectedChat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/chat/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users");
    }
  };

  const fetchHistory = async () => {
    if (!selectedChat) return;
    const url = selectedChat.type === 'PRIVATE' 
      ? `/api/chat/history/private/${selectedChat.id}`
      : `/api/chat/history/group/${selectedChat.id}`;
    
    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.length === 0) {
        if (selectedChat.id === 999) {
          setMessages(dummyMessages);
        } else if (selectedChat.id === 'general') {
          setMessages(generalDummyMessages);
        } else {
          setMessages([]);
        }
      } else {
        setMessages(data);
      }
    } catch (err) {
      console.error("Failed to fetch history");
    }
  };

  const connectSocket = () => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(`${protocol}//${window.location.host}/ws?token=${token}`);
    
    socket.onmessage = (event) => {
      const { type, payload } = JSON.parse(event.data);
      
      switch (type) {
        case "ONLINE_USERS":
          setOnlineUsers(payload.map((u: any) => u.id));
          break;
        case "CHAT":
          handleIncomingMessage(payload);
          break;
        case "TYPING":
          handleIncomingTyping(payload);
          break;
        case "READ_RECEIPT":
          handleIncomingReadReceipt(payload);
          break;
        case "STATUS_UPDATE":
          handleIncomingStatusUpdate(payload);
          break;
      }
    };

    socket.onclose = () => {
      setTimeout(connectSocket, 3000);
    };

    socketRef.current = socket;
  };

  const handleIncomingMessage = (msg: Message) => {
    const isForCurrentChat = selectedChat && (
      (msg.type === 'PRIVATE' && (msg.sender_id === selectedChat.id || msg.sender_id === currentUser.id)) ||
      (msg.type === 'GROUP' && msg.group_id === selectedChat.id)
    );

    if (isForCurrentChat) {
      setMessages(prev => [...prev, msg]);
      if (msg.type === 'PRIVATE' && msg.sender_id !== currentUser.id) {
        socketRef.current?.send(JSON.stringify({
          type: "READ_RECEIPT",
          payload: { senderId: msg.sender_id }
        }));
      }
    }
  };

  const handleIncomingStatusUpdate = (payload: any) => {
    setMessages(prev => prev.map(m => 
      m.id === payload.id ? { ...m, status: payload.status } : m
    ));
  };

  const handleIncomingTyping = (payload: any) => {
    const key = payload.groupId || payload.userId;
    setTypingUsers(prev => ({ ...prev, [key]: payload.isTyping }));
    if (payload.isTyping) {
      setTimeout(() => {
        setTypingUsers(prev => ({ ...prev, [key]: false }));
      }, 3000);
    }
  };

  const handleIncomingReadReceipt = (payload: any) => {
    setMessages(prev => prev.map(m => 
      m.sender_id === currentUser.id && m.receiver_id === payload.readerId 
        ? { ...m, status: 'READ' } 
        : m
    ));
  };

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedChat) return;

    const payload = {
      type: selectedChat.type,
      content: inputText,
      receiverId: selectedChat.type === 'PRIVATE' ? selectedChat.id : null,
      groupId: selectedChat.type === 'GROUP' ? selectedChat.id : null
    };

    socketRef.current?.send(JSON.stringify({
      type: "CHAT",
      payload
    }));

    setInputText("");
    sendTypingStatus(false);
  };

  const sendTypingStatus = (isTyping: boolean) => {
    if (!selectedChat) return;
    socketRef.current?.send(JSON.stringify({
      type: "TYPING",
      payload: {
        isTyping,
        receiverId: selectedChat.type === 'PRIVATE' ? selectedChat.id : null,
        groupId: selectedChat.type === 'GROUP' ? selectedChat.id : null
      }
    }));
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const formatTime = (timestamp?: string) => {
    if (!timestamp) return "";
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex h-[750px] bg-zinc-50 rounded-3xl border border-zinc-200 overflow-hidden shadow-2xl">
      {/* LEFT SIDEBAR (25%) */}
      <div className="w-[28%] border-r border-zinc-200 flex flex-col bg-white">
        {/* Active Users Horizontal */}
        <div className="p-4 border-b border-zinc-100">
          <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Active Users</h4>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {users.filter(u => onlineUsers.includes(u.id)).map(u => (
              <div key={u.id} className="flex-shrink-0 relative group cursor-pointer">
                <div className="w-12 h-12 bg-indigo-100 rounded-2xl overflow-hidden border-2 border-white shadow-sm group-hover:scale-105 transition-transform">
                  <img src={`https://i.pravatar.cc/150?u=${u.id}`} alt={u.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="absolute -right-0.5 -bottom-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" />
              </div>
            ))}
            {onlineUsers.length === 0 && <p className="text-xs text-zinc-400 italic">No users online</p>}
          </div>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <input 
              type="text" 
              placeholder="Search or start new chat"
              className="w-full bg-zinc-100 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          <div className="px-3 py-2 text-xs font-bold text-zinc-400 uppercase tracking-wider">Channels</div>
          <button 
            onClick={() => setSelectedChat({ id: 'general', type: 'GROUP', name: 'General', about: 'Main team collaboration channel.' })}
            className={`w-full flex items-center justify-between px-3 py-3 rounded-2xl transition-all ${selectedChat?.id === 'general' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'hover:bg-zinc-50 text-zinc-600'}`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${selectedChat?.id === 'general' ? 'bg-white/20' : 'bg-zinc-100 text-zinc-400'}`}>
                <Hash size={20} />
              </div>
              <div className="text-left">
                <div className="font-bold text-sm">general</div>
                <div className={`text-[11px] truncate w-32 ${selectedChat?.id === 'general' ? 'text-white/70' : 'text-zinc-400'}`}>Main team discussion...</div>
              </div>
            </div>
            <span className={`text-[10px] ${selectedChat?.id === 'general' ? 'text-white/50' : 'text-zinc-400'}`}>12:45</span>
          </button>

          <div className="px-3 py-2 mt-4 text-xs font-bold text-zinc-400 uppercase tracking-wider">Direct Messages</div>
          {/* Dummy User Rahul */}
          <button 
            onClick={() => setSelectedChat({ id: 999, type: 'PRIVATE', name: 'Rahul', about: 'Senior Developer | Spring Boot Enthusiast' })}
            className={`w-full flex items-center justify-between px-3 py-3 rounded-2xl transition-all ${selectedChat?.id === 999 ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'hover:bg-zinc-50 text-zinc-600'}`}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className={`w-10 h-10 rounded-xl overflow-hidden ${selectedChat?.id === 999 ? 'ring-2 ring-white/50' : ''}`}>
                  <img src="https://i.pravatar.cc/150?u=rahul" alt="Rahul" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div className="absolute -right-1 -bottom-1 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
              </div>
              <div className="text-left">
                <div className="font-bold text-sm">Rahul</div>
                <div className={`text-[11px] truncate w-32 ${selectedChat?.id === 999 ? 'text-white/70' : 'text-zinc-400'}`}>Great, let's test the...</div>
              </div>
            </div>
            <span className={`text-[10px] ${selectedChat?.id === 999 ? 'text-white/50' : 'text-zinc-400'}`}>Now</span>
          </button>

          {users.map(u => (
            <button 
              key={u.id}
              onClick={() => setSelectedChat({ id: u.id, type: 'PRIVATE', name: u.name, about: `Role: ${u.role} | Member since 2024` })}
              className={`w-full flex items-center justify-between px-3 py-3 rounded-2xl transition-all ${selectedChat?.id === u.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'hover:bg-zinc-50 text-zinc-600'}`}
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className={`w-10 h-10 rounded-xl overflow-hidden ${selectedChat?.id === u.id ? 'ring-2 ring-white/50' : ''}`}>
                    <img src={`https://i.pravatar.cc/150?u=${u.id}`} alt={u.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  {onlineUsers.includes(u.id) && (
                    <div className="absolute -right-1 -bottom-1 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                  )}
                </div>
                <div className="text-left">
                  <div className="font-bold text-sm">{u.name}</div>
                  <div className={`text-[11px] truncate w-32 ${selectedChat?.id === u.id ? 'text-white/70' : 'text-zinc-400'}`}>Click to start chat</div>
                </div>
              </div>
              <span className={`text-[10px] ${selectedChat?.id === u.id ? 'text-white/50' : 'text-zinc-400'}`}>2h</span>
            </button>
          ))}
        </div>
      </div>

      {/* CENTER CHAT PANEL (50% or more) */}
      <div className="flex-1 flex flex-col bg-white relative">
        {selectedChat ? (
          <>
            {/* Header */}
            <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-4 cursor-pointer" onClick={() => setShowRightPanel(!showRightPanel)}>
                <div className="relative">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl overflow-hidden border border-zinc-100">
                    <img 
                      src={selectedChat.id === 'general' 
                        ? "https://i.pravatar.cc/150?u=general" 
                        : `https://i.pravatar.cc/150?u=${selectedChat.id}`} 
                      alt={selectedChat.name} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  {selectedChat.type === 'PRIVATE' && (onlineUsers.includes(selectedChat.id as number) || selectedChat.id === 999) && (
                    <div className="absolute -right-0.5 -bottom-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                  )}
                </div>
                <div>
                  <h3 className="font-bold text-zinc-900 leading-none mb-1">{selectedChat.name}</h3>
                  <span className="text-[11px] text-emerald-500 font-medium">Online</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2.5 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                  <Phone size={20} />
                </button>
                <button className="p-2.5 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                  <Video size={20} />
                </button>
                <button 
                  onClick={() => setShowRightPanel(!showRightPanel)}
                  className={`p-2.5 rounded-xl transition-all ${showRightPanel ? 'text-indigo-600 bg-indigo-50' : 'text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50'}`}
                >
                  <MoreVertical size={20} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-zinc-50/30">
              {messages.map((msg, i) => {
                const isMe = msg.sender_id === currentUser.id;
                return (
                  <div key={i} className={`flex ${isMe ? 'justify-end' : 'justify-start'} gap-3`}>
                    {!isMe && msg.type === 'GROUP' && (
                      <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 mt-1">
                        <img 
                          src={`https://i.pravatar.cc/150?u=${msg.sender_id}`} 
                          alt={msg.sender_name} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                      {!isMe && msg.type === 'GROUP' && (
                        <span className={`text-[11px] font-bold ml-1 mb-1 ${getUserColor(msg.sender_name || 'User')}`}>
                          {msg.sender_name}
                        </span>
                      )}
                      <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                        isMe 
                          ? 'bg-indigo-600 text-white rounded-tr-none' 
                          : 'bg-white text-zinc-800 rounded-tl-none border border-zinc-100'
                      }`}>
                        {msg.content}
                      </div>
                      <div className="flex items-center gap-1.5 px-2 mt-1">
                        <span className="text-[10px] text-zinc-400 font-medium">{formatTime(msg.timestamp)}</span>
                        {isMe && (
                          msg.status === 'READ' 
                            ? <CheckCheck size={12} className="text-indigo-500" /> 
                            : <Check size={12} className="text-zinc-300" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Typing Indicator */}
            <AnimatePresence>
              {typingUsers[selectedChat.id] && (
                <motion.div 
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="px-6 py-3 text-xs text-zinc-400 italic flex items-center gap-2"
                >
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce" />
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                  {selectedChat.name} is typing...
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-zinc-100">
              <form onSubmit={sendMessage} className="flex items-center gap-3 bg-zinc-50 p-2 rounded-2xl border border-zinc-100">
                <div className="flex items-center gap-1 px-1">
                  <button type="button" className="p-2 text-zinc-400 hover:text-indigo-600 transition-colors">
                    <Smile size={22} />
                  </button>
                  <button type="button" className="p-2 text-zinc-400 hover:text-indigo-600 transition-colors">
                    <Paperclip size={20} />
                  </button>
                </div>
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    sendTypingStatus(e.target.value.length > 0);
                  }}
                  placeholder={`Type a message...`}
                  className="flex-1 bg-transparent border-none py-2 px-1 text-sm focus:ring-0 placeholder:text-zinc-400"
                />
                <button 
                  type="submit"
                  disabled={!inputText.trim()}
                  className="w-11 h-11 bg-indigo-600 text-white rounded-xl flex items-center justify-center hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-100 flex-shrink-0"
                >
                  <Send size={20} />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12 bg-zinc-50/30">
            <div className="w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center text-indigo-600 mb-8 shadow-xl shadow-indigo-100/50">
              <Users size={48} />
            </div>
            <h3 className="font-display font-bold text-3xl text-zinc-900 mb-3">CollabChat</h3>
            <p className="text-zinc-500 max-w-sm leading-relaxed">Select a conversation or teammate from the sidebar to start collaborating in real-time with your team.</p>
          </div>
        )}
      </div>

      {/* RIGHT PANEL (25%) */}
      <AnimatePresence>
        {showRightPanel && selectedChat && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "25%", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-l border-zinc-200 bg-white flex flex-col overflow-hidden"
          >
            <div className="p-6 flex flex-col items-center text-center border-b border-zinc-100">
              <div className="w-24 h-24 bg-indigo-50 rounded-[2rem] overflow-hidden shadow-inner border-4 border-white mb-4">
                <img 
                  src={selectedChat.id === 'general' 
                    ? "https://i.pravatar.cc/150?u=general" 
                    : `https://i.pravatar.cc/150?u=${selectedChat.id}`} 
                  alt={selectedChat.name} 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <h3 className="font-bold text-xl text-zinc-900 mb-1">{selectedChat.name}</h3>
              <div className="flex items-center gap-1.5 text-emerald-500 text-xs font-bold uppercase tracking-wider">
                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                Active Now
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* About */}
              <div>
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">About</h4>
                <p className="text-sm text-zinc-600 leading-relaxed">
                  {selectedChat.about || "No status set yet. This user is part of the SecureAuth team."}
                </p>
              </div>

              {/* Media */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Media & Files</h4>
                  <button className="text-[11px] font-bold text-indigo-600 hover:underline">View All</button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    "https://picsum.photos/seed/chat1/200/200",
                    "https://picsum.photos/seed/chat2/200/200",
                    "https://picsum.photos/seed/chat3/200/200",
                    "https://picsum.photos/seed/chat4/200/200"
                  ].map((url, i) => (
                    <div key={i} className="aspect-square bg-zinc-100 rounded-xl overflow-hidden hover:opacity-80 transition-opacity cursor-pointer">
                      <img src={url} alt="Shared media" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Settings/Actions */}
              <div className="space-y-2">
                <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-zinc-50 transition-colors text-sm font-medium text-zinc-700">
                  <div className="flex items-center gap-3">
                    <Bell size={18} className="text-zinc-400" />
                    Mute Notifications
                  </div>
                  <ChevronRight size={16} className="text-zinc-300" />
                </button>
                <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 transition-colors text-sm font-medium text-red-500">
                  <Ban size={18} />
                  Block Contact
                </button>
                <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 transition-colors text-sm font-medium text-red-500">
                  <ShieldAlert size={18} />
                  Report User
                </button>
                <button className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-red-50 transition-colors text-sm font-medium text-red-500">
                  <Trash2 size={18} />
                  Delete Chat
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

