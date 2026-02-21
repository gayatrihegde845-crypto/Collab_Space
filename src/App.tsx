import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Lock, 
  Mail, 
  User as UserIcon, 
  Shield, 
  ChevronRight, 
  LogOut, 
  LayoutDashboard, 
  UserCircle,
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageSquare,
  Bell,
  CheckSquare,
  Briefcase,
  Calendar,
  Settings,
  Menu,
  X,
  Plus,
  Clock as ClockIcon,
  Search,
  MoreHorizontal,
  Circle
} from "lucide-react";
import ChatModule from "./components/ChatModule";
import CalendarModule from "./components/CalendarModule";
import TasksModule from "./components/TasksModule";

type Role = "ADMIN" | "USER";

interface UserData {
  id: number;
  username: string;
  role: Role;
  name: string;
}

export default function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "chat" | "tasks" | "projects" | "calendar" | "settings">("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [authId, setAuthId] = useState("");
  const [role, setRole] = useState<Role>("USER");

  useEffect(() => {
    if (token) {
      fetchProfile();
    }
  }, [token]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/user/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        if (data.user.role === "ADMIN") {
          fetchAdminDashboard();
        }
      } else {
        handleLogout();
      }
    } catch (err) {
      handleLogout();
    }
  };

  const fetchAdminDashboard = async () => {
    try {
      const res = await fetch("/api/admin/dashboard", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setDashboardData(data);
    } catch (err) {
      console.error("Failed to fetch admin data");
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const body = isLogin 
      ? { email, authId } 
      : { name, email, authId, role };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Something went wrong");

      if (isLogin) {
        localStorage.setItem("token", data.token);
        setToken(data.token);
        setSuccess("Login successful!");
      } else {
        setSuccess("Registration successful! Please login.");
        setIsLogin(true);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setDashboardData(null);
    setActiveTab("dashboard");
  };

  if (token && user) {
    return (
      <div className="min-h-screen bg-zinc-50 flex overflow-hidden">
        {/* Sidebar */}
        <motion.aside 
          initial={false}
          animate={{ width: isSidebarOpen ? 280 : 80 }}
          className="bg-white border-r border-zinc-200 flex flex-col z-50 relative"
        >
          <div className="p-6 flex items-center justify-between">
            <div className={`flex items-center gap-3 overflow-hidden ${!isSidebarOpen && 'hidden'}`}>
              <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 flex-shrink-0">
                <Shield size={24} />
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-zinc-900 whitespace-nowrap">CollabSpace</span>
            </div>
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all"
            >
              {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <div className="flex-1 px-4 space-y-2 py-4">
            {[
              { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
              { id: 'tasks', icon: CheckSquare, label: 'My Tasks' },
              { id: 'chat', icon: MessageSquare, label: 'Team Chat' },
              { id: 'projects', icon: Briefcase, label: 'Projects' },
              { id: 'calendar', icon: Calendar, label: 'Calendar' },
              { id: 'settings', icon: Settings, label: 'Settings' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all group ${
                  activeTab === item.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' 
                    : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'
                }`}
              >
                <item.icon size={22} className={activeTab === item.id ? 'text-white' : 'group-hover:text-indigo-600'} />
                {isSidebarOpen && <span className="font-bold text-sm">{item.label}</span>}
              </button>
            ))}
          </div>

          <div className="p-4 border-t border-zinc-100">
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-2xl text-red-500 hover:bg-red-50 transition-all group"
            >
              <LogOut size={22} />
              {isSidebarOpen && <span className="font-bold text-sm">Logout</span>}
            </button>
          </div>
        </motion.aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Nav */}
          <header className="bg-white border-b border-zinc-200 px-8 py-4 flex justify-between items-center sticky top-0 z-40 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="relative hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search anything..."
                  className="bg-zinc-100 border-none rounded-xl py-2 pl-10 pr-4 text-sm w-64 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <button className="relative p-2 text-zinc-400 hover:text-indigo-600 transition-colors bg-zinc-50 rounded-xl">
                <Bell size={22} />
                <div className="absolute top-2 right-2 w-4 h-4 bg-red-500 rounded-full border-2 border-white flex items-center justify-center text-[10px] text-white font-bold">3</div>
              </button>
              
              <div className="flex items-center gap-3 pl-6 border-l border-zinc-100">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-bold text-zinc-900">{user.name || "Rahul"}</div>
                  <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{user.role}</div>
                </div>
                <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 border border-indigo-100 overflow-hidden shadow-sm">
                  <img src={`https://i.pravatar.cc/150?u=${user.id}`} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
              </div>
            </div>
          </header>

          {/* Scrollable Area */}
          <main className="flex-1 overflow-y-auto p-8 bg-zinc-50/50">
            <AnimatePresence mode="wait">
              {activeTab === "dashboard" ? (
                <motion.div 
                  key="dashboard"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-8"
                >
                  {/* Welcome Section */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-3xl font-display font-bold text-zinc-900">Welcome back, {user.name.split(' ')[0]} 👋</h1>
                      <p className="text-zinc-500 mt-1">Here's what's happening with your projects today.</p>
                    </div>
                    <div className="bg-white px-6 py-3 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-3">
                      <ClockIcon className="text-indigo-600" size={20} />
                      <div className="text-right">
                        <div className="text-sm font-bold text-zinc-900">
                          {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                          {currentTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { label: 'Total Projects', value: '3', icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50' },
                      { label: 'Pending Tasks', value: '5', icon: CheckSquare, color: 'text-amber-600', bg: 'bg-amber-50' },
                      { label: 'Completed Tasks', value: '8', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                      { label: 'Online Members', value: '4', icon: UserIcon, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    ].map((stat, i) => (
                      <div key={i} className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                          <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center`}>
                            <stat.icon size={24} />
                          </div>
                          <button className="text-zinc-400 hover:text-zinc-600">
                            <MoreHorizontal size={20} />
                          </button>
                        </div>
                        <div className="text-3xl font-bold text-zinc-900 mb-1">{stat.value}</div>
                        <div className="text-sm font-bold text-zinc-400 uppercase tracking-wider">{stat.label}</div>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Task Overview (Kanban Preview) */}
                    <div className="lg:col-span-2 space-y-6">
                      <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm">
                        <div className="flex items-center justify-between mb-8">
                          <h3 className="text-xl font-display font-bold text-zinc-900">Task Overview</h3>
                          <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
                            <Plus size={18} />
                            New Task
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {['To Do', 'In Progress', 'Done'].map((column) => (
                            <div key={column} className="space-y-4">
                              <div className="flex items-center justify-between px-2">
                                <div className="flex items-center gap-2">
                                  <div className={`w-2 h-2 rounded-full ${column === 'To Do' ? 'bg-zinc-400' : column === 'In Progress' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                                  <span className="text-sm font-bold text-zinc-600 uppercase tracking-wider">{column}</span>
                                </div>
                                <span className="text-xs font-bold text-zinc-400 bg-zinc-100 px-2 py-0.5 rounded-full">3</span>
                              </div>
                              <div className="space-y-3">
                                {[1, 2, 3].map((task) => (
                                  <div key={task} className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 hover:border-indigo-200 transition-all cursor-pointer group">
                                    <div className="text-sm font-bold text-zinc-900 mb-2 group-hover:text-indigo-600">Update API Documentation</div>
                                    <div className="flex items-center justify-between">
                                      <div className="flex -space-x-2">
                                        {[1, 2].map(i => (
                                          <div key={i} className="w-6 h-6 rounded-full border-2 border-white bg-zinc-200 overflow-hidden">
                                            <img src={`https://i.pravatar.cc/150?u=${i + task + 50}`} alt="User" referrerPolicy="no-referrer" />
                                          </div>
                                        ))}
                                      </div>
                                      <div className="text-[10px] font-bold text-zinc-400">Feb 24</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Right Side Panels */}
                    <div className="space-y-8">
                      {/* Team Members */}
                      <div className="bg-white p-8 rounded-3xl border border-zinc-200 shadow-sm">
                        <h3 className="text-lg font-display font-bold text-zinc-900 mb-6">Team Members</h3>
                        <div className="space-y-4">
                          {[
                            { name: 'Rahul', role: 'Lead Developer', online: true },
                            { name: 'Anjali', role: 'Backend Dev', online: true },
                            { name: 'Vikram', role: 'UI Designer', online: true },
                            { name: 'Sneha', role: 'QA Engineer', online: false },
                            { name: 'Amit', role: 'Project Manager', online: true },
                          ].map((member, i) => (
                            <div key={i} className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="relative">
                                  <div className="w-10 h-10 bg-zinc-100 rounded-xl overflow-hidden border border-zinc-100">
                                    <img src={`https://i.pravatar.cc/150?u=${member.name}`} alt={member.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                                  </div>
                                  {member.online && (
                                    <div className="absolute -right-1 -bottom-1 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full" />
                                  )}
                                </div>
                                <div>
                                  <div className="text-sm font-bold text-zinc-900">{member.name}</div>
                                  <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{member.role}</div>
                                </div>
                              </div>
                              <button className="p-2 text-zinc-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
                                <MessageSquare size={18} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : activeTab === "chat" ? (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <ChatModule currentUser={user} token={token!} />
                </motion.div>
              ) : activeTab === "calendar" ? (
                <motion.div
                  key="calendar"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <CalendarModule />
                </motion.div>
              ) : activeTab === "tasks" ? (
                <motion.div
                  key="tasks"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <TasksModule />
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center h-full text-center p-12"
                >
                  <div className="w-24 h-24 bg-indigo-50 rounded-[2rem] flex items-center justify-center text-indigo-600 mb-8">
                    <LayoutDashboard size={48} />
                  </div>
                  <h3 className="text-2xl font-display font-bold text-zinc-900 mb-2">{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h3>
                  <p className="text-zinc-500 max-w-sm">This section is currently under development. Please check back later for updates.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200 mb-4"
          >
            <Shield size={32} />
          </motion.div>
          <h1 className="font-display font-bold text-3xl tracking-tight text-zinc-900">CollabSpace</h1>
          <p className="text-zinc-500 mt-2">Enterprise Team Collaboration</p>
        </div>

        {/* Auth Card */}
        <motion.div 
          layout
          className="bg-white rounded-3xl border border-zinc-200 p-8 shadow-xl shadow-zinc-200/50 relative overflow-hidden"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={isLogin ? "login" : "register"}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="font-display font-bold text-2xl mb-2">
                {isLogin ? "Welcome Back" : "Create Account"}
              </h2>
              <p className="text-zinc-500 text-sm mb-8">
                {isLogin 
                  ? "Enter your credentials to access your account" 
                  : "Join our platform and start managing your team"}
              </p>

              <form onSubmit={handleAuth} className="space-y-4">
                {!isLogin && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider ml-1">Full Name</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                      <input 
                        type="text" 
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider ml-1">User ID</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input 
                      type="password" 
                      required
                      value={authId}
                      onChange={(e) => setAuthId(e.target.value)}
                      placeholder="Your Secret ID"
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-zinc-400 ml-1">This is your secret identifier used for login.</p>
                </div>

                {!isLogin && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider ml-1">Role</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setRole("USER")}
                        className={`py-2.5 rounded-xl border text-sm font-medium transition-all ${
                          role === "USER" 
                            ? "bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm" 
                            : "bg-zinc-50 border-zinc-200 text-zinc-500 hover:bg-zinc-100"
                        }`}
                      >
                        User
                      </button>
                      <button
                        type="button"
                        onClick={() => setRole("ADMIN")}
                        className={`py-2.5 rounded-xl border text-sm font-medium transition-all ${
                          role === "ADMIN" 
                            ? "bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm" 
                            : "bg-zinc-50 border-zinc-200 text-zinc-500 hover:bg-zinc-100"
                        }`}
                      >
                        Admin
                      </button>
                    </div>
                  </div>
                )}

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 group mt-4"
                >
                  {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <>
                      {isLogin ? "Sign In" : "Create Account"}
                      <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </AnimatePresence>

          {/* Messages */}
          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-6 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-600 text-sm"
              >
                <AlertCircle size={16} />
                {error}
              </motion.div>
            )}
            {success && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-6 p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-2 text-emerald-600 text-sm"
              >
                <CheckCircle2 size={16} />
                {success}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 pt-6 border-t border-zinc-100 text-center">
            <p className="text-sm text-zinc-500 mb-2">{isLogin ? "New to the platform?" : "Already have an account?"}</p>
            <button 
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
                setSuccess(null);
              }}
              className="w-full py-2.5 px-4 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 transition-all"
            >
              {isLogin ? "Create an Account" : "Back to Sign In"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}



