
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Teachers from './pages/Teachers';
import Academics from './pages/Academics';
import Attendance from './pages/Attendance';
import Exams from './pages/Exams';
import Fees from './pages/Fees';
import Settings from './pages/Settings';
import Health from './pages/Health';
import Library from './pages/Library';
import Inventory from './pages/Inventory';
import Dormitory from './pages/Dormitory';
import Transport from './pages/Transport';
import Tickets from './pages/Tickets';
import Schedule from './pages/Schedule';
import LeaveManagement from './pages/LeaveManagement';
import { SchoolConfig, UserRole } from './types';
import { Icons, DEFAULT_GRADE_SCALES } from './constants';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [role, setRole] = useState<UserRole>(UserRole.ADMIN);
  const [config, setConfig] = useState<SchoolConfig>({
    schoolName: 'Evergreen International High',
    academicYear: '2024 - 2025',
    currentTerm: 'Fall Term',
    gradingSystem: '4.0 Scale',
    primaryColor: '#4f46e5',
    gradeScales: DEFAULT_GRADE_SCALES
  });

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard role={role} currentUserId="ADM-2023-001" />;
      case 'students': return <Students />;
      case 'teachers': return <Teachers />;
      case 'academics': return <Academics />;
      case 'schedule': return <Schedule role={role} />;
      case 'health': return <Health />;
      case 'library': return <Library role={role} />;
      case 'inventory': return <Inventory />;
      case 'transport': return <Transport />;
      case 'tickets': return <Tickets />;
      case 'dormitory': return <Dormitory />;
      case 'attendance': return <Attendance />;
      case 'exams': return <Exams />;
      case 'leave-management': return <LeaveManagement role={role} currentUserId={role === UserRole.TEACHER ? 'T001' : 'ADM-2023-001'} />;
      case 'fees': return <Fees role={role} currentUserId="ADM-2023-001" />;
      case 'settings': return <Settings config={config} setConfig={setConfig} />;
      case 'ai-assistant':
        return (
          <div className="max-w-5xl mx-auto space-y-8">
            <div className="bg-indigo-600 rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl shadow-indigo-100">
              <div className="relative z-10">
                <h2 className="text-4xl font-black tracking-tight mb-4">Gemini Principal AI</h2>
                <p className="text-indigo-100 max-w-lg mb-10 leading-relaxed font-medium opacity-80">
                  Your autonomous administrative brain. Optimization classroom schedules, predict student risks, and draft communications in seconds.
                </p>
                <button className="bg-white text-indigo-600 px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-all">Start Intelligence Sweep</button>
              </div>
            </div>
          </div>
        );
      default: return <Dashboard role={role} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50/50">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        schoolName={config.schoolName}
        role={role}
      />
      
      <main className="flex-1 ml-64 p-8 min-h-screen transition-all duration-500">
        <header className="flex items-center justify-between mb-8 sticky top-0 bg-slate-50/60 backdrop-blur-xl z-30 py-4 -mt-4 px-4 rounded-b-3xl">
          <div className="flex items-center gap-4">
            <div className="bg-white px-5 py-2.5 rounded-2xl shadow-sm border border-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-widest">
              Session: {config.academicYear} • {config.currentTerm}
            </div>
            
            <div className="flex bg-slate-200/50 p-1 rounded-xl">
               {[UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT].map(r => (
                 <button 
                  key={r}
                  onClick={() => { setRole(r); setActiveTab('dashboard'); }}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${role === r ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                 >
                   {r}
                 </button>
               ))}
            </div>
          </div>
          <div className="flex items-center gap-4">
             <div className="text-right hidden md:block">
               <p className="text-[10px] font-black text-slate-800 uppercase tracking-tighter">
                 {role === UserRole.ADMIN ? 'Administrator' : 
                  role === UserRole.TEACHER ? 'Educator Portal' :
                  role === UserRole.PARENT ? 'Guardian Portal' : 'Student Portal'}
               </p>
               <p className="text-[8px] font-bold text-slate-400 uppercase">SchoolManagementSystem DB Connected</p>
             </div>
             <div className="p-1 bg-white rounded-2xl shadow-sm border border-slate-100">
               <img src={`https://picsum.photos/seed/${role}/100`} className="w-10 h-10 rounded-xl" alt="Profile" />
             </div>
          </div>
        </header>

        <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
