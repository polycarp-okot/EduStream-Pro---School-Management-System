
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { TimetableSlot, UserRole, Teacher, Stream } from '../types';
import { db } from '../services/db';

interface ScheduleProps {
  role: UserRole;
  currentUserId?: string;
}

const Schedule: React.FC<ScheduleProps> = ({ role, currentUserId = 'ADM-2023-001' }) => {
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [streams, setStreams] = useState<Stream[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering states
  const [selectedGrade, setSelectedGrade] = useState<string>('All');
  const [selectedStream, setSelectedStream] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'Master' | 'Class'>('Master');

  // Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSlot, setNewSlot] = useState<Partial<TimetableSlot>>({
    day: 'Monday',
    startTime: '08:00',
    endTime: '09:00',
    room: '101',
    grade: 10,
    stream: 'Science A',
    color: 'bg-indigo-500'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [tSlots, tList, sList] = await Promise.all([
      db.getAll<TimetableSlot>('timetable'),
      db.getAll<Teacher>('teachers'),
      db.getAll<Stream>('streams')
    ]);
    setSlots(tSlots);
    setTeachers(tList);
    setStreams(sList);
    setLoading(false);
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    const teacher = teachers.find(t => t.id === newSlot.teacherId);
    const slot: TimetableSlot = {
      ...newSlot,
      id: `SLOT-${Date.now()}`,
      teacherName: teacher ? `${teacher.firstName} ${teacher.lastName}` : 'Unassigned',
      subject: teacher?.subject || 'Free Period'
    } as TimetableSlot;

    await db.put('timetable', slot);
    await loadData();
    setIsAddModalOpen(false);
  };

  const deleteSlot = async (id: string) => {
    if (!window.confirm('Delete this session?')) return;
    await db.delete('timetable', id);
    await loadData();
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const timeSlots = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];

  const filteredSlots = slots.filter(s => {
    if (role === UserRole.STUDENT || role === UserRole.PARENT) {
      // In a real app, match student.grade/stream
      return s.grade === 10 && s.stream === 'Science A';
    }
    if (role === UserRole.TEACHER) {
      return s.teacherId === 'T001';
    }
    const matchesGrade = selectedGrade === 'All' || s.grade.toString() === selectedGrade;
    const matchesStream = selectedStream === 'All' || s.stream === selectedStream;
    return matchesGrade && matchesStream;
  });

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  const isAdmin = role === UserRole.ADMIN;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Academic Timetable</h1>
          <p className="text-slate-500 text-sm font-medium">
            {isAdmin ? 'Master school schedule and session orchestration.' : 'Your personalized academic calendar.'}
          </p>
        </div>
        <div className="flex gap-3">
          {isAdmin && (
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-105 transition-all active:scale-95 flex items-center gap-2"
            >
              <Icons.Plus className="w-4 h-4" />
              Schedule Session
            </button>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Grade</span>
            <select 
              value={selectedGrade} 
              onChange={e => setSelectedGrade(e.target.value)}
              className="bg-slate-50 px-4 py-2 rounded-xl text-xs font-bold border-transparent focus:ring-2 focus:ring-indigo-500/10 outline-none"
            >
              <option value="All">All Grades</option>
              <option value="9">Grade 9</option>
              <option value="10">Grade 10</option>
              <option value="11">Grade 11</option>
              <option value="12">Grade 12</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Stream</span>
            <select 
              value={selectedStream} 
              onChange={e => setSelectedStream(e.target.value)}
              className="bg-slate-50 px-4 py-2 rounded-xl text-xs font-bold border-transparent focus:ring-2 focus:ring-indigo-500/10 outline-none"
            >
              <option value="All">All Streams</option>
              <option value="Science A">Science A</option>
              <option value="Arts B">Arts B</option>
            </select>
          </div>
          <div className="h-8 w-px bg-slate-100 hidden md:block"></div>
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">
            Showing {filteredSlots.length} sessions
          </p>
        </div>
      )}

      <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="grid grid-cols-6 bg-slate-50/50 border-b border-slate-100">
          <div className="p-6 text-[10px] font-black text-slate-400 uppercase tracking-widest border-r border-slate-100">Time / Period</div>
          {days.map(day => (
            <div key={day} className="p-6 text-center text-xs font-black text-slate-800 uppercase tracking-widest border-r border-slate-100 last:border-0">{day}</div>
          ))}
        </div>

        <div className="divide-y divide-slate-100">
          {timeSlots.map((time) => (
            <div key={time} className="grid grid-cols-6 group">
              <div className="p-6 border-r border-slate-100 bg-slate-50/20 text-xs font-black text-slate-400 flex items-center justify-center">
                {time}
              </div>
              {days.map(day => {
                const daySlots = filteredSlots.filter(s => s.day === day && s.startTime === time);
                return (
                  <div key={`${day}-${time}`} className="p-3 border-r border-slate-100 last:border-0 min-h-[140px] relative">
                    {daySlots.map(slot => (
                      <div 
                        key={slot.id} 
                        className={`h-full w-full rounded-[1.5rem] p-4 text-white shadow-lg relative group/slot transition-all hover:scale-[1.02] ${slot.color || 'bg-indigo-600'}`}
                      >
                        <p className="text-[10px] font-black uppercase opacity-60 mb-1">{slot.grade}th • {slot.stream}</p>
                        <h4 className="text-sm font-black leading-tight mb-2">{slot.subject}</h4>
                        <div className="flex items-center gap-2 opacity-90">
                           <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center"><Icons.Teachers className="w-3 h-3" /></div>
                           <p className="text-[9px] font-bold">{slot.teacherName}</p>
                        </div>
                        <div className="mt-2 flex items-center gap-2 opacity-70">
                           <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center"><Icons.Search className="w-2.5 h-2.5" /></div>
                           <p className="text-[8px] font-black uppercase">Room {slot.room}</p>
                        </div>
                        
                        {isAdmin && (
                          <button 
                            onClick={() => deleteSlot(slot.id)}
                            className="absolute top-2 right-2 p-1.5 bg-white/10 rounded-lg opacity-0 group-hover/slot:opacity-100 hover:bg-rose-500 transition-all"
                          >
                            <Icons.Plus className="w-3 h-3 rotate-45" />
                          </button>
                        )}
                      </div>
                    ))}
                    {!daySlots.length && isAdmin && (
                      <div className="h-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <button 
                          onClick={() => {
                            setNewSlot({ ...newSlot, day, startTime: time });
                            setIsAddModalOpen(true);
                          }}
                          className="w-8 h-8 rounded-full bg-slate-50 text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-center transition-all border border-dashed border-slate-200"
                         >
                           <Icons.Plus className="w-4 h-4" />
                         </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Add Session Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
          <div className="bg-white rounded-[3.5rem] w-full max-w-xl p-12 shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-start mb-10">
              <div>
                <h3 className="text-3xl font-black text-slate-800 tracking-tight">Schedule Session</h3>
                <p className="text-slate-400 text-sm font-medium mt-1">Add a new academic period to the master calendar.</p>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="p-4 bg-slate-50 rounded-2xl text-slate-400 hover:text-rose-500 transition-colors">
                <Icons.Plus className="w-6 h-6 rotate-45" />
              </button>
            </div>

            <form onSubmit={handleAddSlot} className="space-y-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Grade</label>
                  <select 
                    value={newSlot.grade} 
                    onChange={e => setNewSlot({...newSlot, grade: parseInt(e.target.value)})}
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] text-sm font-black outline-none focus:border-indigo-500 transition-all"
                  >
                    {[9, 10, 11, 12].map(g => <option key={g} value={g}>Grade {g}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Stream</label>
                  <select 
                    value={newSlot.stream} 
                    onChange={e => setNewSlot({...newSlot, stream: e.target.value})}
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] text-sm font-black outline-none focus:border-indigo-500 transition-all"
                  >
                    <option value="Science A">Science A</option>
                    <option value="Arts B">Arts B</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assigned Teacher</label>
                <select 
                  value={newSlot.teacherId} 
                  onChange={e => setNewSlot({...newSlot, teacherId: e.target.value})}
                  className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] text-sm font-black outline-none focus:border-indigo-500 transition-all"
                  required
                >
                  <option value="">Select Faculty...</option>
                  {teachers.map(t => <option key={t.id} value={t.id}>{t.firstName} {t.lastName} ({t.subject})</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Location / Room</label>
                  <input 
                    value={newSlot.room} 
                    onChange={e => setNewSlot({...newSlot, room: e.target.value})}
                    placeholder="e.g., Lab 202"
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] text-sm font-black outline-none focus:border-indigo-500 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Visual Theme</label>
                  <select 
                    value={newSlot.color} 
                    onChange={e => setNewSlot({...newSlot, color: e.target.value})}
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-[1.5rem] text-sm font-black outline-none focus:border-indigo-500 transition-all"
                  >
                    <option value="bg-indigo-600">Indigo (Default)</option>
                    <option value="bg-emerald-600">Emerald (Science)</option>
                    <option value="bg-rose-600">Rose (Arts)</option>
                    <option value="bg-amber-600">Amber (General)</option>
                  </select>
                </div>
              </div>

              <button className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-200 transition-all active:scale-[0.98]">
                Finalize Session
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Schedule;
