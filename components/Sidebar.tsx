
import React from 'react';
import { Icons } from '../constants';
import { UserRole } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  schoolName: string;
  role: UserRole;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, schoolName, role }) => {
  const allNavItems = [
    { id: 'dashboard', name: 'Dashboard', icon: Icons.Dashboard, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT] },
    { id: 'students', name: 'Students', icon: Icons.Students, roles: [UserRole.ADMIN] },
    { id: 'teachers', name: 'Faculty', icon: Icons.Teachers, roles: [UserRole.ADMIN] },
    { id: 'academics', name: 'Academics', icon: Icons.Academics, roles: [UserRole.ADMIN] },
    { id: 'schedule', name: 'Timetable', icon: Icons.History, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT] },
    { id: 'leave-management', name: 'Absences', icon: Icons.Attendance, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT] },
    { id: 'health', name: 'Sick Bay', icon: Icons.Health, roles: [UserRole.ADMIN, UserRole.STUDENT] },
    { id: 'library', name: 'Library', icon: Icons.Library, roles: [UserRole.ADMIN, UserRole.STUDENT, UserRole.TEACHER] },
    { id: 'inventory', name: 'Inventory', icon: Icons.Inventory, roles: [UserRole.ADMIN] },
    { id: 'transport', name: 'Transport', icon: Icons.Transport, roles: [UserRole.ADMIN, UserRole.STUDENT, UserRole.PARENT] },
    { id: 'tickets', name: 'Support', icon: Icons.Support, roles: [UserRole.ADMIN, UserRole.STUDENT, UserRole.TEACHER, UserRole.PARENT] },
    { id: 'dormitory', name: 'Hostels', icon: Icons.Dorm, roles: [UserRole.ADMIN, UserRole.STUDENT] },
    { id: 'exams', name: 'Exams', icon: Icons.Exams, roles: [UserRole.ADMIN, UserRole.TEACHER, UserRole.STUDENT, UserRole.PARENT] },
    { id: 'fees', name: 'Fees', icon: Icons.Fees, roles: [UserRole.ADMIN, UserRole.STUDENT, UserRole.PARENT] },
    { id: 'ai-assistant', name: 'AI Principal', icon: Icons.AI, roles: [UserRole.ADMIN] },
    { id: 'settings', name: 'Settings', icon: Icons.Settings, roles: [UserRole.ADMIN] },
  ];

  const navItems = allNavItems.filter(item => item.roles.includes(role));

  return (
    <div className="w-64 bg-white border-r border-slate-200 h-screen flex flex-col fixed left-0 top-0 z-40">
      <div className="p-6 overflow-y-auto flex-1 scrollbar-hide">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl">
            {schoolName.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <span className="text-sm font-black text-slate-800 truncate block">{schoolName}</span>
            <span className="text-[9px] font-bold text-indigo-500 uppercase mt-1 block tracking-widest">{role} ACCESS</span>
          </div>
        </div>
        
        <nav className="space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-indigo-50 text-indigo-600 font-bold shadow-sm'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="text-[10px] uppercase font-black tracking-widest">{item.name}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="p-6 border-t border-slate-100 bg-slate-50/50">
         <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-200 animate-pulse"></div>
            <div>
               <p className="text-[10px] font-black text-slate-800 uppercase tracking-tighter">System Version</p>
               <p className="text-[9px] font-bold text-slate-400">v4.2.0-PRO</p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default Sidebar;
