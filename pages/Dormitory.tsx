
import React from 'react';
import { MOCK_DORMS, Icons } from '../constants';

const Dormitory: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Boarding & Hostels</h1>
          <p className="text-slate-500 text-sm">Dormitory allocation, room tracking, and student welfare.</p>
        </div>
        <button className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">
          <Icons.Plus />
          Allocate New Resident
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {MOCK_DORMS.map(dorm => {
          const occupancyRate = (dorm.occupied / dorm.capacity) * 100;
          return (
            <div key={dorm.id} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all duration-500 group">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">{dorm.name}</h3>
                  <p className="text-xs font-black text-indigo-500 uppercase tracking-widest mt-1">{dorm.gender}'s Wing • Warden: {dorm.warden}</p>
                </div>
                <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-600">
                  <Icons.Dorm />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-end">
                   <p className="text-[10px] font-black text-slate-400 uppercase">Occupancy Rate</p>
                   <p className="text-lg font-black text-slate-800">{Math.round(occupancyRate)}%</p>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                   <div 
                    className={`h-full transition-all duration-1000 ${occupancyRate > 90 ? 'bg-rose-500' : 'bg-indigo-600'}`} 
                    style={{ width: `${occupancyRate}%` }}
                   ></div>
                </div>
                <div className="flex justify-between text-[10px] font-black uppercase text-slate-400 tracking-widest">
                   <span>{dorm.occupied} Beds Occupied</span>
                   <span>{dorm.capacity - dorm.occupied} Available</span>
                </div>
              </div>

              <button className="w-full mt-8 py-3 bg-slate-50 hover:bg-indigo-50 border border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-600 rounded-2xl transition-all">Manage Room Grid</button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Dormitory;
