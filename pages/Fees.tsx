
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { Transaction, FeeCategory, Student, UserRole } from '../types';
import { db } from '../services/db';

interface FeesProps {
  role?: UserRole;
  currentUserId?: string; 
}

const Fees: React.FC<FeesProps> = ({ role = UserRole.ADMIN, currentUserId = 'ADM-2023-001' }) => {
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [feeCategories, setFeeCategories] = useState<FeeCategory[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'statement' | 'categories'>('overview');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(currentUserId);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  const [paymentForm, setPaymentForm] = useState({
    studentId: '',
    amount: '',
    category: 'Tuition Fee',
    method: 'Bank' as Transaction['method'],
    reference: ''
  });

  const [checkoutProcessing, setCheckoutProcessing] = useState(false);

  useEffect(() => {
    loadFinanceData();
    if (role === UserRole.STUDENT) {
      setActiveTab('statement');
      setSelectedStudentId(currentUserId);
    }
  }, [role, currentUserId]);

  const loadFinanceData = async () => {
    setLoading(true);
    const [txList, catList, sList] = await Promise.all([
      db.getAll<Transaction>('transactions'),
      db.getAll<FeeCategory>('fee_categories'),
      db.getAll<Student>('students')
    ]);
    setTransactions(txList.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    setFeeCategories(catList);
    setStudents(sList);
    setLoading(false);
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentForm.studentId || !paymentForm.amount) return;

    const amount = parseFloat(paymentForm.amount);
    const newTx: Transaction = {
      id: `TX-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      studentId: paymentForm.studentId,
      amount: amount,
      date: new Date().toISOString().split('T')[0],
      method: paymentForm.method,
      status: 'Completed',
      category: paymentForm.category
    };

    const student = students.find(s => s.id === paymentForm.studentId);
    if (student) {
      const updatedStudent = {
        ...student,
        feeBalance: Math.max(0, student.feeBalance - amount)
      };
      await db.put('students', updatedStudent);
    }

    await db.put('transactions', newTx);
    await loadFinanceData();
    setIsPaymentModalOpen(false);
    setPaymentForm({ studentId: '', amount: '', category: 'Tuition Fee', method: 'Bank', reference: '' });
  };

  const handleOnlineCheckout = async () => {
    const student = students.find(s => s.id === currentUserId);
    if (!student || student.feeBalance <= 0) return;

    setCheckoutProcessing(true);
    await new Promise(r => setTimeout(r, 2000)); // Simulate gateway delay

    const amountPaid = student.feeBalance;
    const tx: Transaction = {
      id: `PAY-${Date.now()}`,
      studentId: currentUserId,
      amount: amountPaid,
      date: new Date().toISOString().split('T')[0],
      method: 'Online',
      status: 'Completed',
      category: 'Fee Settlement'
    };

    const updatedStudent = { ...student, feeBalance: 0 };
    await db.put('students', updatedStudent);
    await db.put('transactions', tx);
    
    await loadFinanceData();
    setCheckoutProcessing(false);
    setIsCheckoutOpen(false);
    alert('Payment successful! Your student account is now clear.');
  };

  const getStudentStatement = (studentId: string) => {
    return transactions.filter(tx => tx.studentId === studentId);
  };

  const currentStudent = students.find(s => s.id === selectedStudentId);
  const totalCollected = transactions.reduce((acc, tx) => acc + tx.amount, 0);
  const totalArrears = students.reduce((acc, s) => acc + s.feeBalance, 0);

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  const isAdmin = role === UserRole.ADMIN;

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">
            {isAdmin ? 'Finance & Revenue' : 'Financial Statement'}
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            {isAdmin 
              ? 'Institutional billing ledger and student debt management.' 
              : 'Detailed breakdown of your academic investment and payment history.'}
          </p>
        </div>
        <div className="flex gap-3">
          {!isAdmin && currentStudent && currentStudent.feeBalance > 0 && (
            <button 
              onClick={() => setIsCheckoutOpen(true)}
              className="bg-indigo-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-105 transition-all active:scale-95"
            >
              Clear Outstanding Balance
            </button>
          )}
          {isAdmin && (
            <>
              <button 
                onClick={() => setIsPaymentModalOpen(true)}
                className="bg-emerald-600 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-xl shadow-emerald-100 active:scale-95 text-xs uppercase tracking-widest"
              >
                <Icons.Plus className="w-4 h-4" />
                Record Manual Receipt
              </button>
            </>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="flex gap-4 p-1 bg-slate-200/50 rounded-2xl w-fit">
          {[
            { id: 'overview', name: 'Global Ledger' },
            { id: 'statement', name: 'Student Records' },
            { id: 'categories', name: 'Billing Tiers' },
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >{tab.name}</button>
          ))}
        </div>
      )}

      {activeTab === 'overview' && isAdmin && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Collection YTD</p>
              <h3 className="text-4xl font-black text-slate-800 tracking-tight">${totalCollected.toLocaleString()}</h3>
              <div className="mt-4 flex items-center gap-2 text-[10px] font-bold text-emerald-500 bg-emerald-50 px-3 py-1.5 rounded-xl w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                LIVE SETTLEMENTS
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Outstanding</p>
              <h3 className="text-4xl font-black text-rose-500 tracking-tight">${totalArrears.toLocaleString()}</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase">Pending from {students.filter(s => s.feeBalance > 0).length} accounts</p>
            </div>

            <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-indigo-100 relative overflow-hidden group">
               <div className="relative z-10 h-full flex flex-col justify-between">
                  <h4 className="text-lg font-black tracking-tight leading-tight">Fiscal Health Intelligence</h4>
                  <p className="text-indigo-100 text-xs font-medium opacity-80 mt-2">Revenue is at 94% of projection. Next billing cycle: Summer 2025.</p>
                  <button className="mt-6 w-full py-3 bg-white text-indigo-600 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50 transition-all">Audit Report</button>
               </div>
               <div className="absolute right-[-20%] bottom-[-20%] w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-125 transition-all duration-700"></div>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-10 py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">Master Transaction Stream</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase border-b border-slate-100">
                    <th className="px-10 py-5">Receipt Ref</th>
                    <th className="px-10 py-5">Student Identity</th>
                    <th className="px-10 py-5">Purpose</th>
                    <th className="px-10 py-5">Method</th>
                    <th className="px-10 py-5 text-right">Credit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.slice(0, 10).map(tx => (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-10 py-5 font-black text-slate-400 text-[10px] group-hover:text-indigo-600">{tx.id.split('-')[1] || tx.id.substring(0,6)}</td>
                      <td className="px-10 py-5 text-xs font-bold text-slate-700">
                        {students.find(s => s.id === tx.studentId)?.firstName} {students.find(s => s.id === tx.studentId)?.lastName}
                      </td>
                      <td className="px-10 py-5"><span className="text-[10px] font-black text-slate-500 bg-slate-100 px-3 py-1 rounded-lg uppercase">{tx.category}</span></td>
                      <td className="px-10 py-5"><span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded uppercase">{tx.method}</span></td>
                      <td className="px-10 py-5 text-right font-black text-emerald-600">${tx.amount.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'statement' && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in slide-in-from-bottom-4 duration-500">
          {isAdmin && (
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm sticky top-32">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 ml-2">Ledger Registry</h4>
                <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2 scrollbar-hide">
                  {students.map(s => (
                    <button 
                      key={s.id}
                      onClick={() => setSelectedStudentId(s.id)}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all border ${
                        selectedStudentId === s.id ? 'bg-indigo-600 text-white border-indigo-600 shadow-xl shadow-indigo-100' : 'bg-slate-50 text-slate-700 border-transparent hover:bg-slate-100'
                      }`}
                    >
                      <img src={s.avatar} className="w-10 h-10 rounded-xl shadow-sm" />
                      <div className="text-left overflow-hidden">
                        <p className="text-sm font-black truncate leading-tight">{s.firstName} {s.lastName}</p>
                        <p className={`text-[9px] font-bold uppercase mt-0.5 ${selectedStudentId === s.id ? 'text-indigo-200' : 'text-slate-400'}`}>{s.id}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className={isAdmin ? "lg:col-span-3 space-y-6" : "lg:col-span-4 space-y-6"}>
            {selectedStudentId ? (
              <>
                <div className="bg-white p-12 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center relative overflow-hidden group">
                  <div className="flex items-center gap-8 relative z-10">
                    <img src={currentStudent?.avatar} className="w-24 h-24 rounded-[2.5rem] border-4 border-slate-50 shadow-2xl transition-transform group-hover:scale-105" />
                    <div>
                      <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">{currentStudent?.firstName} {currentStudent?.lastName}</h2>
                      <div className="flex gap-2 mt-2">
                        <span className="text-[10px] font-black text-white bg-indigo-500 px-3 py-1 rounded-xl uppercase tracking-widest">{currentStudent?.id}</span>
                        <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-3 py-1 rounded-xl uppercase tracking-widest">Year {currentStudent?.grade} • Term Fall</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-center md:text-right mt-8 md:mt-0 relative z-10">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Current Balance Due</p>
                    <h3 className={`text-5xl font-black tracking-tighter ${currentStudent?.feeBalance && currentStudent.feeBalance > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
                      ${currentStudent?.feeBalance.toLocaleString()}
                    </h3>
                  </div>
                  <div className="absolute right-[-10%] top-[-10%] w-64 h-64 bg-slate-50 rounded-full blur-3xl opacity-50 group-hover:bg-indigo-50 transition-colors"></div>
                </div>

                <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                   <div className="px-10 py-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/30">
                      <h4 className="font-black text-slate-800 uppercase text-[10px] tracking-widest">Official Activity Log</h4>
                      <div className="flex gap-2">
                        <button className="text-[9px] font-black text-slate-600 bg-white border border-slate-200 px-5 py-2.5 rounded-xl hover:bg-slate-50 transition-all uppercase tracking-widest">Download Statement</button>
                        <button className="text-[9px] font-black text-indigo-600 bg-white border border-indigo-100 px-5 py-2.5 rounded-xl hover:bg-indigo-50 transition-all uppercase tracking-widest">Invoicing FAQ</button>
                      </div>
                   </div>
                   <div className="overflow-x-auto">
                      <table className="w-full text-left">
                         <thead>
                           <tr className="bg-slate-50/30 text-[9px] font-black text-slate-400 uppercase border-b border-slate-100">
                             <th className="px-10 py-5">Date</th>
                             <th className="px-10 py-5">Narration / Category</th>
                             <th className="px-10 py-5 text-right">Debit ($)</th>
                             <th className="px-10 py-5 text-right">Credit ($)</th>
                             <th className="px-10 py-5 text-right">Running Balance</th>
                           </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100 text-sm">
                            <tr className="bg-slate-50/50 italic">
                               <td className="px-10 py-5 text-[10px] font-bold text-slate-400">2024-09-01</td>
                               <td className="px-10 py-5">
                                  <p className="font-bold text-slate-800">Opening Invoice - Consolidated Fees</p>
                                  <p className="text-[8px] text-slate-400 uppercase font-black">Term 1 Allocation</p>
                               </td>
                               <td className="px-10 py-5 text-right font-black text-rose-500">$2,500.00</td>
                               <td className="px-10 py-5 text-right text-slate-300">--</td>
                               <td className="px-10 py-5 text-right font-black text-slate-800">$2,500.00</td>
                            </tr>
                            {getStudentStatement(selectedStudentId).map((tx) => (
                               <tr key={tx.id} className="hover:bg-indigo-50/20 transition-colors">
                                  <td className="px-10 py-5 text-[10px] font-bold text-slate-400">{tx.date}</td>
                                  <td className="px-10 py-5">
                                     <p className="font-bold text-slate-800">{tx.category} Settlement</p>
                                     <p className="text-[8px] text-indigo-500 font-black uppercase">Ref: {tx.id.split('-')[1] || tx.id.substring(0,6)} • {tx.method}</p>
                                  </td>
                                  <td className="px-10 py-5 text-right text-slate-300">--</td>
                                  <td className="px-10 py-5 text-right font-black text-emerald-600">${tx.amount.toLocaleString()}</td>
                                  <td className="px-10 py-5 text-right font-black text-slate-800">Calculating...</td>
                               </tr>
                            ))}
                         </tbody>
                      </table>
                      {getStudentStatement(selectedStudentId).length === 0 && (
                        <div className="p-24 text-center">
                           <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-300"><Icons.History className="w-8 h-8" /></div>
                           <p className="text-slate-400 text-xs font-bold uppercase tracking-widest italic opacity-60">No payment credits recorded against this account yet.</p>
                        </div>
                      )}
                   </div>
                   <div className="p-10 bg-slate-50 border-t border-slate-100 flex justify-end">
                      <div className="text-right">
                         <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Final Verified Balance</p>
                         <p className="text-3xl font-black text-slate-800">${currentStudent?.feeBalance.toLocaleString()}</p>
                      </div>
                   </div>
                </div>
              </>
            ) : (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center p-20 bg-slate-50 rounded-[4rem] border-4 border-dashed border-slate-200">
                 <p className="text-lg font-black text-slate-400 uppercase tracking-widest opacity-40">Select account for audit</p>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'categories' && isAdmin && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-4 duration-500">
           {feeCategories.map(cat => (
             <div key={cat.id} className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm group relative overflow-hidden transition-all hover:shadow-2xl">
                <div className="flex justify-between items-start mb-8">
                   <div className="p-4 bg-slate-50 rounded-2xl text-slate-600 group-hover:bg-indigo-600 group-hover:text-white transition-all"><Icons.Fees className="w-6 h-6" /></div>
                   <span className="text-[9px] font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-xl uppercase tracking-widest border border-indigo-100">{cat.id}</span>
                </div>
                <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-tight mb-2">{cat.name}</h3>
                <p className="text-xs text-slate-400 font-medium mb-8">Standard mandatory billing for students in {cat.grade || 'all grades'} for the {cat.term || 'current term'}.</p>
                <div className="flex justify-between items-end border-t border-slate-50 pt-8">
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Terminal Rate</p>
                      <p className="text-3xl font-black text-slate-800">${cat.amount.toLocaleString()}</p>
                   </div>
                   <button className="text-[10px] font-black text-indigo-600 hover:underline uppercase tracking-widest">Adjust Tier</button>
                </div>
                <div className="absolute right-[-10%] top-[-10%] w-32 h-32 bg-indigo-50 rounded-full blur-3xl opacity-0 group-hover:opacity-60 transition-opacity"></div>
             </div>
           ))}
           <button className="rounded-[3rem] border-4 border-dashed border-slate-200 p-10 flex flex-col items-center justify-center gap-4 hover:border-indigo-400 hover:bg-indigo-50 transition-all group min-h-[300px]">
              <div className="p-4 bg-white rounded-3xl shadow-sm text-slate-300 group-hover:text-indigo-500 transition-colors"><Icons.Plus className="w-8 h-8" /></div>
              <p className="text-xs font-black uppercase text-slate-400 group-hover:text-indigo-600 tracking-widest">New Fee Structure</p>
           </button>
        </div>
      )}

      {/* MODALS */}

      {/* Manual Receipt Recording */}
      {isPaymentModalOpen && isAdmin && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[70] flex items-center justify-center p-6">
           <div className="bg-white rounded-[3.5rem] w-full max-w-xl p-12 shadow-2xl animate-in zoom-in-95 duration-300">
              <div className="flex justify-between items-start mb-10">
                 <div>
                    <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">Post Manual Receipt</h3>
                    <p className="text-slate-400 text-sm font-medium mt-1">Audit-logged entry for bank transfers and cash deposits.</p>
                 </div>
                 <button onClick={() => setIsPaymentModalOpen(false)} className="p-4 bg-slate-50 rounded-2xl text-slate-400 hover:text-rose-500 transition-colors">
                    <Icons.Plus className="w-6 h-6 rotate-45" />
                 </button>
              </div>

              <form onSubmit={handleRecordPayment} className="space-y-8">
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Assign Student Ledger</label>
                    <select 
                      value={paymentForm.studentId} 
                      onChange={e => setPaymentForm({...paymentForm, studentId: e.target.value})} 
                      className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 focus:bg-white transition-all cursor-pointer" 
                      required
                    >
                       <option value="">Search Account Registry...</option>
                       {students.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} ({s.id})</option>)}
                    </select>
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Amount ($)</label>
                       <input type="number" value={paymentForm.amount} onChange={e => setPaymentForm({...paymentForm, amount: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 focus:bg-white transition-all" placeholder="0.00" required />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Payment Method</label>
                       <select value={paymentForm.method} onChange={e => setPaymentForm({...paymentForm, method: e.target.value as any})} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 focus:bg-white transition-all cursor-pointer">
                          <option value="Bank">Bank Wire</option>
                          <option value="Cash">Cashier Deposit</option>
                       </select>
                    </div>
                 </div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Fee Purpose / Category</label>
                    <select value={paymentForm.category} onChange={e => setPaymentForm({...paymentForm, category: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 focus:bg-white transition-all cursor-pointer">
                       {feeCategories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                       <option value="Arrears Clearance">Arrears Clearance</option>
                    </select>
                 </div>
                 <button className="w-full py-5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-200 transition-all active:scale-[0.98] mt-4">Commit to Fiscal Ledger</button>
              </form>
           </div>
        </div>
      )}

      {/* Online Gateway Simulation */}
      {isCheckoutOpen && !isAdmin && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-3xl z-[80] flex items-center justify-center p-6">
          <div className="bg-white rounded-[4rem] w-full max-w-2xl overflow-hidden shadow-[0_0_100px_rgba(79,70,229,0.3)] animate-in zoom-in-95 duration-500">
             <div className="p-14 bg-indigo-600 text-white relative overflow-hidden">
                <div className="relative z-10 flex justify-between items-center">
                   <div>
                      <h3 className="text-4xl font-black tracking-tight leading-tight">SchoolPay Secure</h3>
                      <p className="text-indigo-200 text-xs font-bold uppercase tracking-widest mt-2 flex items-center gap-2">
                         <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                         Safe Transaction Gateway
                      </p>
                   </div>
                   <button onClick={() => setIsCheckoutOpen(false)} className="p-4 bg-white/10 rounded-2xl text-white hover:bg-white/20 transition-all backdrop-blur-md">
                      <Icons.Plus className="w-8 h-8 rotate-45" />
                   </button>
                </div>
                <div className="absolute right-[-10%] top-[-30%] w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
             </div>

             <div className="p-14 space-y-12 bg-white">
                <div className="bg-slate-50 p-10 rounded-[2.5rem] border-2 border-slate-100 flex justify-between items-center group hover:border-indigo-100 transition-colors">
                   <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Amount Payable</p>
                      <p className="text-4xl font-black text-slate-800 tracking-tighter">${currentStudent?.feeBalance.toLocaleString()}</p>
                   </div>
                   <div className="p-5 bg-white rounded-3xl shadow-sm border border-slate-100 text-indigo-600"><Icons.Fees className="w-8 h-8" /></div>
                </div>

                <div className="space-y-6">
                   <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest ml-2 border-l-4 border-indigo-600 pl-4">Secure Payment Method</h4>
                   <div className="space-y-4">
                      <div className="relative">
                         <input type="text" placeholder="Card Number" className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] text-sm font-black outline-none focus:border-indigo-500 focus:bg-white transition-all shadow-sm" />
                         <div className="absolute right-6 top-1/2 -translate-y-1/2 flex gap-2 grayscale opacity-40">
                            <div className="w-10 h-6 bg-slate-400 rounded"></div>
                            <div className="w-10 h-6 bg-slate-300 rounded"></div>
                         </div>
                      </div>
                      <div className="grid grid-cols-2 gap-6">
                         <input type="text" placeholder="MM / YY" className="px-8 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] text-sm font-black outline-none focus:border-indigo-500 focus:bg-white transition-all text-center shadow-sm" />
                         <input type="text" placeholder="CVC" className="px-8 py-5 bg-slate-50 border-2 border-slate-100 rounded-[2rem] text-sm font-black outline-none focus:border-indigo-500 focus:bg-white transition-all text-center shadow-sm" />
                      </div>
                   </div>
                </div>

                <div className="pt-6">
                   <button 
                     onClick={handleOnlineCheckout}
                     disabled={checkoutProcessing}
                     className={`w-full py-6 rounded-[2.5rem] font-black text-xs uppercase tracking-widest shadow-[0_20px_40px_-10px_rgba(79,70,229,0.3)] transition-all active:scale-[0.98] flex items-center justify-center gap-3 ${
                        checkoutProcessing ? 'bg-indigo-400 cursor-not-allowed text-white/50' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                     }`}
                   >
                     {checkoutProcessing ? (
                       <>
                         <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                         VERIFYING GATEWAY...
                       </>
                     ) : (
                       `AUTHORIZE PAYMENT: $${currentStudent?.feeBalance.toLocaleString()}`
                     )}
                   </button>
                   <p className="text-center text-[9px] text-slate-400 font-bold uppercase mt-8 tracking-[0.2em] opacity-50 flex items-center justify-center gap-2">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>
                      AES-256 BANK-GRADE ENCRYPTION ACTIVE
                   </p>
                </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fees;
