
import React, { useState } from 'react';
import { MOCK_TEACHERS, Icons } from '../constants';
import { Teacher } from '../types';

const Teachers: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>(MOCK_TEACHERS);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTeachers = teachers.filter(t => 
    `${t.firstName} ${t.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Faculty & Staff</h1>
          <p className="text-slate-500 text-sm">Manage teaching assignments, workload, and staff records.</p>
        </div>
        <button className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">
          <Icons.Plus />
          Add Staff Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total Faculty', value: teachers.length, trend: '+2 new', color: 'indigo' },
          { label: 'Avg Load', value: '18h', trend: 'per week', color: 'emerald' },
          { label: 'On Leave', value: '1', trend: 'Sick leave', color: 'rose' },
          { label: 'Retention', value: '98%', trend: 'Annual', color: 'amber' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-2xl font-black mt-1 text-slate-800">{stat.value}</h3>
            <p className="text-[10px] mt-2 font-bold text-slate-400">{stat.trend}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex gap-4">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Icons.Search />
            </span>
            <input 
              type="text" 
              placeholder="Search faculty by name or subject expertise..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 outline-none cursor-pointer">
            <option>All Departments</option>
            <option>Science</option>
            <option>Humanities</option>
            <option>Mathematics</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                <th className="px-8 py-4">Educator Identity</th>
                <th className="px-8 py-4">Main Subject</th>
                <th className="px-8 py-4">Assigned Classes</th>
                <th className="px-8 py-4">Status</th>
                <th className="px-8 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredTeachers.map(teacher => (
                <tr key={teacher.id} className="hover:bg-slate-50/30 transition-all">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <img src={teacher.avatar} className="w-10 h-10 rounded-2xl border-2 border-white shadow-sm" alt="" />
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{teacher.firstName} {teacher.lastName}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{teacher.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg border border-slate-200">{teacher.subject}</span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex gap-1.5">
                      {teacher.classes.map((cls, i) => (
                        <span key={i} className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100 uppercase">{cls}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-wider ${
                      teacher.employmentStatus === 'Full-time' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                    }`}>{teacher.employmentStatus}</span>
                  </td>
                  <td className="px-8 py-5">
                    <button className="text-indigo-600 font-black text-xs hover:underline">Allocation</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Teachers;
