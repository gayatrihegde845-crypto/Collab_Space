import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Tag,
  AlertCircle,
  CheckCircle2
} from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  time: string;
  type: 'EVENT' | 'DEADLINE';
  location?: string;
  description?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
}

export default function CalendarModule() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 1, 20)); // Feb 2026
  
  const events: CalendarEvent[] = [
    {
      id: '1',
      title: 'Spring Boot API Review',
      date: new Date(2026, 1, 22),
      time: '10:00 AM',
      type: 'EVENT',
      location: 'Meeting Room A',
      priority: 'HIGH'
    },
    {
      id: '2',
      title: 'Frontend Integration Deadline',
      date: new Date(2026, 1, 24),
      time: '05:00 PM',
      type: 'DEADLINE',
      priority: 'HIGH'
    },
    {
      id: '3',
      title: 'Team Sync',
      date: new Date(2026, 1, 21),
      time: '11:30 AM',
      type: 'EVENT',
      location: 'Virtual',
      priority: 'MEDIUM'
    },
    {
      id: '4',
      title: 'Database Migration',
      date: new Date(2026, 1, 26),
      time: '02:00 PM',
      type: 'DEADLINE',
      priority: 'MEDIUM'
    },
    {
      id: '5',
      title: 'Client Demo',
      date: new Date(2026, 1, 28),
      time: '03:00 PM',
      type: 'EVENT',
      location: 'Conference Hall',
      priority: 'HIGH'
    }
  ];

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const days = [];
  const totalDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  // Padding for start of month
  for (let i = 0; i < startDay; i++) {
    days.push(null);
  }

  for (let i = 1; i <= totalDays; i++) {
    days.push(i);
  }

  const getEventsForDay = (day: number) => {
    return events.filter(e => 
      e.date.getDate() === day && 
      e.date.getMonth() === month && 
      e.date.getFullYear() === year
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-zinc-900">Calendar</h1>
          <p className="text-zinc-500 mt-1">Manage your team events and project deadlines.</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
          <Plus size={20} />
          Add Event
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Calendar Grid */}
        <div className="lg:col-span-3 bg-white rounded-3xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
            <h2 className="text-xl font-display font-bold text-zinc-900">{monthName} {year}</h2>
            <div className="flex items-center gap-2">
              <button onClick={prevMonth} className="p-2 hover:bg-white rounded-xl border border-zinc-200 transition-all text-zinc-600">
                <ChevronLeft size={20} />
              </button>
              <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 text-sm font-bold text-zinc-600 hover:bg-white rounded-xl border border-zinc-200 transition-all">
                Today
              </button>
              <button onClick={nextMonth} className="p-2 hover:bg-white rounded-xl border border-zinc-200 transition-all text-zinc-600">
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-zinc-100">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="py-4 text-center text-xs font-bold text-zinc-400 uppercase tracking-widest">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {days.map((day, i) => {
              const dayEvents = day ? getEventsForDay(day) : [];
              const isToday = day === 20 && month === 1 && year === 2026;

              return (
                <div 
                  key={i} 
                  className={`min-h-[140px] p-2 border-r border-b border-zinc-100 last:border-r-0 relative group transition-colors ${day ? 'hover:bg-zinc-50/50' : 'bg-zinc-50/20'}`}
                >
                  {day && (
                    <>
                      <span className={`inline-flex items-center justify-center w-8 h-8 text-sm font-bold rounded-full mb-2 ${
                        isToday ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100' : 'text-zinc-600'
                      }`}>
                        {day}
                      </span>
                      
                      <div className="space-y-1">
                        {dayEvents.map(event => (
                          <div 
                            key={event.id}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold truncate border ${
                              event.type === 'DEADLINE' 
                                ? 'bg-rose-50 text-rose-600 border-rose-100' 
                                : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                            }`}
                          >
                            {event.time} {event.title}
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Events Sidebar */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-zinc-200 shadow-sm">
            <h3 className="text-lg font-display font-bold text-zinc-900 mb-6 flex items-center gap-2">
              <CalendarIcon className="text-indigo-600" size={20} />
              Upcoming
            </h3>
            <div className="space-y-6">
              {events.sort((a, b) => a.date.getTime() - b.date.getTime()).map(event => (
                <div key={event.id} className="relative pl-6 border-l-2 border-zinc-100 hover:border-indigo-200 transition-colors group">
                  <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-4 border-white shadow-sm ${
                    event.type === 'DEADLINE' ? 'bg-rose-500' : 'bg-indigo-500'
                  }`} />
                  <div className="mb-1">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      event.type === 'DEADLINE' ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-600'
                    }`}>
                      {event.type}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-zinc-900 group-hover:text-indigo-600 transition-colors">{event.title}</h4>
                  <div className="flex flex-col gap-1 mt-2">
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Clock size={12} />
                      <span className="text-[11px] font-medium">{event.date.toLocaleDateString([], { month: 'short', day: 'numeric' })} • {event.time}</span>
                    </div>
                    {event.location && (
                      <div className="flex items-center gap-2 text-zinc-400">
                        <MapPin size={12} />
                        <span className="text-[11px] font-medium">{event.location}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-indigo-600 p-6 rounded-3xl shadow-xl shadow-indigo-100 text-white relative overflow-hidden">
            <div className="relative z-10">
              <AlertCircle className="mb-4 opacity-80" size={24} />
              <h3 className="text-lg font-bold mb-2">Project Review</h3>
              <p className="text-indigo-100 text-xs leading-relaxed mb-4">
                Don't forget the final sprint review on Monday. All tasks must be marked as complete.
              </p>
              <button className="w-full py-2 bg-white/20 hover:bg-white/30 rounded-xl text-xs font-bold transition-all backdrop-blur-sm">
                Set Reminder
              </button>
            </div>
            <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
