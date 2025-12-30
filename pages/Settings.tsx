
import React, { useState } from 'react';
import { SchoolConfig, GradeScale } from '../types';
import { DEFAULT_GRADE_SCALES, Icons } from '../constants';

interface SettingsProps {
  config: SchoolConfig;
  setConfig: (config: SchoolConfig) => void;
}

const Settings: React.FC<SettingsProps> = ({ config, setConfig }) => {
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'academic' | 'finance' | 'branding'>('general');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setConfig({ ...config, [name]: value });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">System Control Panel</h1>
        <p className="text-slate-500 text-sm">Configure school structures, grading scales, and billing rules.</p>
      </div>

      <div className="flex gap-4 p-1 bg-slate-100 rounded-2xl w-fit">
        {[
          { id: 'general', name: 'Identity' },
          { id: 'academic', name: 'Grading' },
          { id: 'finance', name: 'Fee Rules' },
          { id: 'branding', name: 'Branding' },
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeSubTab === tab.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >{tab.name}</button>
        ))}
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-8">
        {activeSubTab === 'general' && (
          <div className="space-y-8 animate-in fade-in duration-300">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">School Identity</h4>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Institutional Name</span>
                    <input name="schoolName" value={config.schoolName} onChange={handleInputChange} className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 outline-none font-bold text-slate-700" />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Current Academic Year</span>
                    <input name="academicYear" value={config.academicYear} onChange={handleInputChange} className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 outline-none font-bold text-slate-700" />
                  </label>
                </div>
                <div className="space-y-4">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Timeframe</h4>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Active Academic Term</span>
                    <select name="currentTerm" value={config.currentTerm} onChange={handleInputChange} className="w-full px-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 outline-none font-bold text-slate-700 cursor-pointer">
                      <option>Fall Term</option>
                      <option>Winter Term</option>
                      <option>Spring Term</option>
                    </select>
                  </label>
                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 text-amber-700 text-[10px] font-bold leading-relaxed italic">
                    Note: Changing the active term will update all attendance registers and invoice generation cycles system-wide.
                  </div>
                </div>
             </div>
          </div>
        )}

        {activeSubTab === 'academic' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex justify-between items-center">
               <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Grading Scale (Point Allocation)</h4>
               <button className="text-indigo-600 font-bold text-[10px] uppercase underline">Add Grade Level</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {config.gradeScales?.map((scale, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-200 group">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-indigo-600 shadow-sm">{scale.grade}</div>
                      <div>
                        <p className="text-xs font-bold text-slate-800">{scale.comment}</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Min Mark: {scale.minMark}%</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] font-black text-slate-800 uppercase">{scale.points} PTS</p>
                      <button className="text-[10px] text-slate-400 hover:text-indigo-600 font-bold">Edit</button>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeSubTab === 'finance' && (
          <div className="space-y-8 animate-in fade-in duration-300">
             <div className="p-12 text-center text-slate-400 border-2 border-dashed border-slate-100 rounded-[2rem]">
                <Icons.Fees />
                <p className="mt-4 font-bold text-sm">Finance rules engine is being updated.</p>
                <p className="text-[10px] uppercase font-black tracking-tighter mt-1">Configure automated late-payment reminders and multi-currency support here.</p>
             </div>
          </div>
        )}

        {activeSubTab === 'branding' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Visual Identity</h4>
            <div className="flex gap-4">
               {['#4f46e5', '#0ea5e9', '#10b981', '#f43f5e', '#f59e0b', '#8b5cf6'].map(color => (
                 <button 
                  key={color}
                  onClick={() => setConfig({...config, primaryColor: color})}
                  className={`w-12 h-12 rounded-2xl border-4 transition-transform active:scale-90 ${config.primaryColor === color ? 'border-slate-800' : 'border-white shadow-sm'}`}
                  style={{ backgroundColor: color }}
                 />
               ))}
            </div>
            <p className="text-[10px] text-slate-400 font-bold">Select a primary color to theme all portals and generated PDF report cards.</p>
          </div>
        )}
      </div>

      <div className="flex justify-end pt-8 border-t border-slate-100">
        <button className="bg-slate-900 text-white px-10 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-2xl shadow-slate-200 active:scale-95 transition-all">Save Environment Config</button>
      </div>
    </div>
  );
};

export default Settings;
