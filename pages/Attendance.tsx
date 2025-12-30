
import React, { useState } from 'react';
import { MOCK_STUDENTS, Icons } from '../constants';

const Attendance: React.FC = () => {
  const [marked, setMarked] = useState<Record<string, 'P' | 'A' | 'L'>>({});
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

  const toggleStatus = (id: string, status: 'P' | 'A' | 'L') => {
    setMarked(prev => ({ ...prev, [id]: status }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Roll Call</h1>
          <p className="text-slate-500">Mark daily attendance for students and generate engagement reports.</p>
        </div>
        <div className="flex gap-3">
          <input 
            type="date" 
            className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 focus:outline-none shadow-sm"
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
          />
          <button className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95">
            Submit Record
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Present Today', value: '142', color: 'emerald' },
          { label: 'Absent', value: '8', color: 'rose' },
          { label: 'Late Arrival', value: '12', color: 'amber' },
          { label: 'Monthly Avg', value: '94.2%', color: 'indigo' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
            <p className={`text-2xl font-bold mt-1 text-slate-800`}>{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
           <h3 className="font-bold text-slate-800">Science A - Grade 10</h3>
           <div className="flex gap-4">
              <button className="text-[10px] font-bold text-emerald-600 hover:underline">Mark All Present</button>
              <button className="text-[10px] font-bold text-slate-400 hover:underline">Reset</button>
           </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                <th className="px-8 py-4">Student</th>
                <th className="px-8 py-4">ID</th>
                <th className="px-8 py-4 text-center">Status Toggle</th>
                <th className="px-8 py-4">Current Term Avg</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {MOCK_STUDENTS.map(student => (
                <tr key={student.id} className="hover:bg-slate-50/30 transition-all">
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-3">
                      <img src={student.avatar} alt="" className="w-8 h-8 rounded-full border shadow-sm" />
                      <p className="font-bold text-slate-700 text-sm">{student.firstName} {student.lastName}</p>
                    </div>
                  </td>
                  <td className="px-8 py-4 font-bold text-slate-400 text-xs">{student.id}</td>
                  <td className="px-8 py-4">
                    <div className="flex justify-center items-center gap-2">
                      <button 
                        onClick={() => toggleStatus(student.id, 'P')}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs transition-all ${marked[student.id] === 'P' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                      >P</button>
                      <button 
                        onClick={() => toggleStatus(student.id, 'A')}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs transition-all ${marked[student.id] === 'A' ? 'bg-rose-500 text-white shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                      >A</button>
                      <button 
                        onClick={() => toggleStatus(student.id, 'L')}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs transition-all ${marked[student.id] === 'L' ? 'bg-amber-500 text-white shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                      >L</button>
                    </div>
                  </td>
                  <td className="px-8 py-4">
                    <div className="flex items-center gap-2">
                       <div className="w-16 bg-slate-100 h-1 rounded-full overflow-hidden">
                         <div className={`h-full ${student.attendance > 90 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{width: `${student.attendance}%`}}></div>
                       </div>
                       <span className="text-[10px] font-bold text-slate-500">{student.attendance}%</span>
                    </div>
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

export default Attendance;
