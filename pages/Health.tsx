
import React, { useState } from 'react';
import { MOCK_STUDENTS, MOCK_VISITS, MOCK_INVENTORY, Icons } from '../constants';
import { SickBayVisit, InventoryItem } from '../types';

const Health: React.FC = () => {
  const [visits] = useState<SickBayVisit[]>(MOCK_VISITS);
  const [activeTab, setActiveTab] = useState<'log' | 'pharmacy'>('log');
  
  // Integrating with Stores: Filter only 'Medical' category items
  const [medicalStock, setMedicalStock] = useState<InventoryItem[]>(
    MOCK_INVENTORY.filter(item => item.category === 'Medical')
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Sick Bay Center</h1>
          <p className="text-slate-500 text-sm">Health monitoring, visit history, and clinical inventory.</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-white border border-slate-200 text-slate-600 px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
            Generate Health Report
          </button>
          <button className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100">
            <Icons.Plus />
            New Admission
          </button>
        </div>
      </div>

      <div className="flex gap-4 p-1 bg-slate-100 rounded-2xl w-fit">
        <button 
          onClick={() => setActiveTab('log')}
          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'log' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
          }`}
        >Visit Log</button>
        <button 
          onClick={() => setActiveTab('pharmacy')}
          className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
            activeTab === 'pharmacy' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
          }`}
        >Pharmacy / Stores</button>
      </div>

      {activeTab === 'log' ? (
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <th className="px-8 py-5">Patient Identity</th>
                <th className="px-8 py-5">Diagnosis</th>
                <th className="px-8 py-5">Treatment</th>
                <th className="px-8 py-5">Staff</th>
                <th className="px-8 py-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {visits.map(visit => {
                const student = MOCK_STUDENTS.find(s => s.id === visit.studentId);
                return (
                  <tr key={visit.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <img src={student?.avatar} className="w-10 h-10 rounded-xl shadow-sm" />
                        <div>
                          <p className="text-sm font-bold text-slate-800">{student?.firstName} {student?.lastName}</p>
                          <p className="text-[10px] text-slate-400 font-bold tracking-tight">{visit.checkIn}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 uppercase">{visit.diagnosis}</span>
                    </td>
                    <td className="px-8 py-5">
                      <p className="text-xs text-slate-600 font-medium leading-relaxed max-w-xs">{visit.treatment}</p>
                      {visit.medicationGiven && (
                        <p className="text-[9px] font-black text-indigo-500 uppercase mt-1">Dispensed: {visit.medicationGiven}</p>
                      )}
                    </td>
                    <td className="px-8 py-5 text-xs font-black text-slate-700">{visit.officer}</td>
                    <td className="px-8 py-5">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                        visit.status === 'Discharged' ? 'bg-emerald-50 text-emerald-600' : 
                        visit.status === 'Observation' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600'
                      }`}>{visit.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm col-span-2">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">Medical Stock Ledger</h3>
                <button className="text-[10px] font-black text-emerald-600 hover:underline">Requisition History</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                      <th className="pb-4">Medication / Item</th>
                      <th className="pb-4">Stock Level</th>
                      <th className="pb-4">Unit</th>
                      <th className="pb-4">Alert</th>
                      <th className="pb-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {medicalStock.map(item => (
                      <tr key={item.id} className="group hover:bg-slate-50/50">
                        <td className="py-4">
                          <p className="text-sm font-bold text-slate-800">{item.name}</p>
                          <p className="text-[9px] text-slate-400 font-black uppercase">{item.id}</p>
                        </td>
                        <td className="py-4 font-black text-slate-700">{item.stock}</td>
                        <td className="py-4 text-xs font-bold text-slate-400 uppercase">{item.unit}</td>
                        <td className="py-4">
                          {item.stock <= item.reorderLevel ? (
                            <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded text-[8px] font-black uppercase animate-pulse">Critical</span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded text-[8px] font-black uppercase">Available</span>
                          )}
                        </td>
                        <td className="py-4 text-right">
                          <button className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all opacity-0 group-hover:opacity-100">
                             <Icons.Plus />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-900 p-8 rounded-[2rem] text-white shadow-xl shadow-slate-200 overflow-hidden relative group">
                <div className="relative z-10">
                  <h3 className="text-lg font-black tracking-tight mb-2">Request Re-stock</h3>
                  <p className="text-slate-400 text-xs font-medium leading-relaxed mb-8 opacity-80">Send automated requisitions to the central procurement store for medical supplies.</p>
                  <button className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all">
                    Initiate Stores Order
                  </button>
                </div>
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
              </div>

              <div className="bg-emerald-50 p-8 rounded-[2rem] border border-emerald-100">
                 <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-4">Stock Insights</h4>
                 <div className="space-y-4">
                    <div className="flex justify-between items-center">
                       <p className="text-xs font-bold text-slate-600">Low stock alerts</p>
                       <span className="text-sm font-black text-rose-500">
                         {medicalStock.filter(i => i.stock <= i.reorderLevel).length}
                       </span>
                    </div>
                    <div className="flex justify-between items-center">
                       <p className="text-xs font-bold text-slate-600">Dispensed this week</p>
                       <span className="text-sm font-black text-emerald-600">84 units</span>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Health;
