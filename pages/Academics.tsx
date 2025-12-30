
import React from 'react';
import { MOCK_SUBJECTS, MOCK_STREAMS, MOCK_TEACHERS, Icons } from '../constants';

const Academics: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Academic Structure</h1>
          <p className="text-slate-500">Configure Streams, Subjects, and Faculty Assignments.</p>
        </div>
        <button className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all">
          <Icons.Plus />
          Add Subject
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center justify-between">
              Streams & Sections
              <span className="text-[10px] text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded uppercase">Active</span>
            </h3>
            <div className="space-y-3">
              {MOCK_STREAMS.map(stream => (
                <div key={stream.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 transition-all cursor-pointer group">
                  <div className="flex justify-between items-start">
                    <p className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{stream.name}</p>
                    <span className="text-[10px] font-bold text-slate-400">{stream.grade}th</span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <div className="w-24 bg-slate-200 h-1 rounded-full overflow-hidden">
                      <div className="bg-indigo-500 h-full" style={{width: '70%'}}></div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">28 / {stream.capacity} Seats</span>
                  </div>
                </div>
              ))}
              <button className="w-full py-3 rounded-xl border-2 border-dashed border-slate-200 text-slate-400 font-bold text-xs hover:border-slate-300 hover:text-slate-500 transition-all">
                + Add New Stream
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-slate-800">Subject Repository</h3>
              <div className="flex gap-2">
                {['Core', 'Science', 'Arts'].map(cat => (
                  <button key={cat} className="px-3 py-1 bg-slate-50 border border-slate-100 rounded-lg text-[10px] font-bold text-slate-500 uppercase hover:bg-white hover:shadow-sm transition-all">{cat}</button>
                ))}
              </div>
            </div>
            <div className="divide-y divide-slate-50">
              {MOCK_SUBJECTS.map(subject => (
                <div key={subject.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50/50 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                      subject.category === 'Core' ? 'bg-indigo-50 text-indigo-600' : 
                      subject.category === 'Science' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                    }`}>
                      {subject.code.substring(0, 1)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-sm">{subject.name}</p>
                      <p className="text-[10px] font-bold text-slate-400 tracking-widest">{subject.code} • {subject.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Assigned Faculty</p>
                      <p className="text-xs font-bold text-slate-700">{MOCK_TEACHERS[0].firstName} {MOCK_TEACHERS[0].lastName}</p>
                    </div>
                    <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-300 transition-all">
                       <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-indigo-600 p-6 rounded-3xl text-white relative overflow-hidden group shadow-xl shadow-indigo-100">
               <div className="relative z-10">
                 <h4 className="text-xl font-bold mb-1">Academic Year 2024/25</h4>
                 <p className="text-indigo-100 text-xs mb-6 font-medium">Auto-rollout scheduled for Jan 15th</p>
                 <button className="bg-white text-indigo-600 px-4 py-2 rounded-xl font-bold text-xs hover:bg-indigo-50 transition-all active:scale-95 shadow-lg">Manage Rollout</button>
               </div>
               <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-all duration-700"></div>
             </div>
             <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-center items-center text-center space-y-2">
                <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                   <Icons.AI />
                </div>
                <h4 className="font-bold text-slate-800">Smart Stream Optimizer</h4>
                <p className="text-xs text-slate-400">Use AI to balance class capacities based on student elective choices.</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Academics;
