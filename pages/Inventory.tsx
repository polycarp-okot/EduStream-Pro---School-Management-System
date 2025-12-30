
import React, { useState } from 'react';
import { MOCK_INVENTORY, Icons } from '../constants';
import { InventoryItem } from '../types';

const Inventory: React.FC = () => {
  const [items] = useState<InventoryItem[]>(MOCK_INVENTORY);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Stores & Procurement</h1>
          <p className="text-slate-500 text-sm">Real-time stock tracking and departmental requisitions.</p>
        </div>
        <button className="bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">
          <Icons.Plus />
          Record New Stock-In
        </button>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 border-b border-slate-100">
            <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <th className="px-8 py-5">Item Details</th>
              <th className="px-8 py-5">Category</th>
              <th className="px-8 py-5">Current Stock</th>
              <th className="px-8 py-5">Location</th>
              <th className="px-8 py-5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {items.map(item => (
              <tr key={item.id} className="hover:bg-slate-50/30 transition-all">
                <td className="px-8 py-5 font-bold text-sm text-slate-800">{item.name}</td>
                <td className="px-8 py-5">
                  <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-2 py-1 rounded-lg uppercase">{item.category}</span>
                </td>
                <td className="px-8 py-5">
                   <p className="text-sm font-black text-slate-700">{item.stock} <span className="text-[10px] text-slate-400 font-bold uppercase">{item.unit}</span></p>
                </td>
                <td className="px-8 py-5 text-xs font-bold text-slate-500 uppercase">{item.location}</td>
                <td className="px-8 py-5">
                   {item.stock <= item.reorderLevel ? (
                     <span className="px-3 py-1 bg-rose-50 text-rose-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-rose-100 animate-pulse">Low Stock</span>
                   ) : (
                     <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-100">Healthy</span>
                   )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Inventory;
