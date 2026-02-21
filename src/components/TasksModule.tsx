import React from 'react';
import { motion } from 'motion/react';
import { 
  CheckSquare, 
  Clock, 
  AlertCircle, 
  User, 
  MoreHorizontal,
  Calendar,
  MessageSquare,
  Paperclip,
  ChevronRight
} from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string;
  assignedBy: {
    name: string;
    role: string;
    avatar: string;
  };
  dueDate: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  tags: string[];
}

export default function TasksModule() {
  const myTasks: Task[] = [
    {
      id: 'task-1',
      title: 'Implement OAuth2 Authentication Flow',
      description: 'Set up secure authentication using OAuth2 for the enterprise collaboration suite. Ensure all redirect URIs are correctly configured for the staging environment.',
      assignedBy: {
        name: 'Admin',
        role: 'System Administrator',
        avatar: 'https://i.pravatar.cc/150?u=admin'
      },
      dueDate: 'Feb 25, 2026',
      priority: 'HIGH',
      status: 'TODO',
      tags: ['Security', 'Backend', 'Auth']
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-zinc-900">My Tasks</h1>
          <p className="text-zinc-500 mt-1">Manage and track tasks assigned to you by the team leads.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-zinc-100 overflow-hidden">
                <img src={`https://i.pravatar.cc/150?u=${i + 60}`} alt="Team" referrerPolicy="no-referrer" />
              </div>
            ))}
          </div>
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Team Tasks</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {myTasks.map((task) => (
          <motion.div 
            key={task.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow group"
          >
            <div className="p-8">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                      task.priority === 'HIGH' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                    }`}>
                      {task.priority} Priority
                    </span>
                    <div className="flex gap-2">
                      {task.tags.map(tag => (
                        <span key={tag} className="text-[10px] font-bold text-zinc-400 bg-zinc-100 px-2 py-1 rounded-lg">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <h2 className="text-2xl font-display font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors">
                    {task.title}
                  </h2>
                  
                  <p className="text-zinc-500 leading-relaxed max-w-3xl">
                    {task.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-6 pt-4">
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Calendar size={16} />
                      <span className="text-xs font-bold uppercase tracking-wider">Due {task.dueDate}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400">
                      <MessageSquare size={16} />
                      <span className="text-xs font-bold uppercase tracking-wider">12 Comments</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Paperclip size={16} />
                      <span className="text-xs font-bold uppercase tracking-wider">4 Attachments</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-6">
                  <div className="flex items-center gap-3 bg-zinc-50 p-3 rounded-2xl border border-zinc-100">
                    <div className="text-right">
                      <div className="text-xs font-bold text-zinc-900">Assigned by {task.assignedBy.name}</div>
                      <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{task.assignedBy.role}</div>
                    </div>
                    <div className="w-10 h-10 rounded-xl overflow-hidden border-2 border-white shadow-sm">
                      <img src={task.assignedBy.avatar} alt={task.assignedBy.name} />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
                      Mark as Done
                    </button>
                    <button className="p-2.5 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50 rounded-xl transition-all">
                      <MoreHorizontal size={20} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="px-8 py-4 bg-zinc-50/50 border-t border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Status: In Review</span>
              </div>
              <button className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group/btn">
                View Task Details
                <ChevronRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Empty State Suggestion */}
      <div className="p-12 border-2 border-dashed border-zinc-200 rounded-[2.5rem] flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-zinc-100 rounded-2xl flex items-center justify-center text-zinc-400 mb-4">
          <CheckSquare size={32} />
        </div>
        <h3 className="text-lg font-bold text-zinc-900">No other tasks assigned</h3>
        <p className="text-sm text-zinc-500 max-w-xs mt-1">You're all caught up! New tasks assigned by the Admin will appear here.</p>
      </div>
    </div>
  );
}
