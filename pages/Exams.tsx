
import React from 'react';
import { MOCK_EXAMS, MOCK_SUBJECTS, MOCK_STUDENTS, Icons } from '../constants';

const Exams: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Examination Bureau</h1>
          <p className="text-slate-500">Configure exam windows, enter subject marks, and auto-generate grades.</p>
        </div>
        <button className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100">
          <Icons.Plus />
          Setup Assessment
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
           <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
             <h3 className="font-bold text-slate-800 mb-6 uppercase text-[10px] tracking-widest text-slate-400">Upcoming Windows</h3>
             <div className="space-y-4">
               {MOCK_EXAMS.map(exam => (
                 <div key={exam.id} className="relative pl-6 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-1 before:bg-indigo-500 before:rounded-full">
                   <p className="font-bold text-slate-800 text-sm">{exam.title}</p>
                   <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-tighter">{exam.date} • Term {exam.term}</p>
                   <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest ${
                     exam.status === 'Completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                   }`}>
                     {exam.status}
                   </span>
                 </div>
               ))}
             </div>
           </div>

           <div className="bg-slate-900 p-6 rounded-3xl text-white">
              <div className="flex items-center gap-3 mb-4">
                 <div className="p-2 bg-white/10 rounded-xl text-indigo-400">
                    <Icons.AI />
                 </div>
                 <h4 className="font-bold text-sm">Grading Policy</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Currently using 4.0 GPA scale. AI auto-grading is enabled for subjective assessments based on rubrics.
              </p>
              <button className="w-full mt-4 py-2 bg-indigo-500 hover:bg-indigo-400 rounded-xl font-bold text-[10px] uppercase transition-all">Configure Rubrics</button>
           </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
           <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                <div>
                   <h3 className="font-bold text-slate-800">Marks Entry Console</h3>
                   <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Select: End Term • Physics • Science A</p>
                </div>
                <div className="flex gap-2">
                   <button className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-600 shadow-sm">Bulk Upload</button>
                   <button className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-[10px] font-bold shadow-lg shadow-indigo-100">Save Progress</button>
                </div>
             </div>
             <div className="overflow-x-auto">
               <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">
                       <th className="px-8 py-4">Student</th>
                       <th className="px-8 py-4">Theory (70)</th>
                       <th className="px-8 py-4">Practical (30)</th>
                       <th className="px-8 py-4">Total</th>
                       <th className="px-8 py-4 text-center">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {MOCK_STUDENTS.map(student => (
                      <tr key={student.id} className="hover:bg-slate-50/30 transition-all group">
                         <td className="px-8 py-4">
                            <div className="flex items-center gap-3">
                               <img src={student.avatar} className="w-8 h-8 rounded-full border shadow-sm" alt="" />
                               <span className="font-bold text-slate-700 text-sm">{student.firstName} {student.lastName}</span>
                            </div>
                         </td>
                         <td className="px-8 py-4">
                            <input className="w-16 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all" defaultValue={Math.floor(Math.random() * 20 + 45)} />
                         </td>
                         <td className="px-8 py-4">
                            <input className="w-16 bg-slate-50 border border-slate-100 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500 focus:bg-white transition-all" defaultValue={Math.floor(Math.random() * 5 + 20)} />
                         </td>
                         <td className="px-8 py-4">
                            <span className="text-sm font-bold text-slate-800">84%</span>
                         </td>
                         <td className="px-8 py-4 text-center">
                            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg border border-indigo-100">A-</span>
                         </td>
                      </tr>
                    ))}
                  </tbody>
               </table>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Exams;
