
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { UserRole, LeaveRequest, GatePass, StaffLeaveBalance, Student, Teacher, LeaveStatus, LeaveCategory } from '../types';
import { db } from '../services/db';

interface LeaveManagementProps {
  role: UserRole;
  currentUserId: string;
}

const LeaveManagement: React.FC<LeaveManagementProps> = ({ role, currentUserId }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'my-requests' | 'approvals' | 'gate-passes'>('overview');
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [gatePasses, setGatePasses] = useState<GatePass[]>([]);
  const [staffBalance, setStaffBalance] = useState<StaffLeaveBalance | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  // Form States
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [isGatePassModalOpen, setIsGatePassModalOpen] = useState(false);
  const [leaveForm, setLeaveForm] = useState<Partial<LeaveRequest>>({
    type: role === UserRole.TEACHER || role === UserRole.ADMIN ? 'Staff' : 'Student',
    category: 'Casual',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [gatePassForm, setGatePassForm] = useState<Partial<GatePass>>({
    studentId: '',
    authorizedPerson: '',
    pickupTime: '',
    reason: ''
  });

  useEffect(() => {
    loadLeaveData();
  }, [currentUserId]);

  const loadLeaveData = async () => {
    setLoading(true);
    const [lReqs, gPasses, balance, sList] = await Promise.all([
      db.getAll<LeaveRequest>('leave_requests'),
      db.getAll<GatePass>('gate_passes'),
      db.getById<StaffLeaveBalance>('staff_balances', currentUserId),
      db.getAll<Student>('students')
    ]);
    setRequests(lReqs.sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()));
    setGatePasses(gPasses.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    setStaffBalance(balance || null);
    setStudents(sList);
    setLoading(false);
  };

  const handleSubmitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentUser = students.find(s => s.id === currentUserId) || 
                        (await db.getById<Teacher>('teachers', currentUserId));
    
    if (!currentUser) return;

    const newRequest: LeaveRequest = {
      id: `LR-${Date.now()}`,
      requesterId: currentUserId,
      requesterName: `${currentUser.firstName} ${currentUser.lastName}`,
      requesterRole: role,
      type: leaveForm.type as any,
      category: leaveForm.category as any,
      startDate: leaveForm.startDate!,
      endDate: leaveForm.endDate!,
      reason: leaveForm.reason!,
      status: 'Pending',
      appliedDate: new Date().toISOString()
    };

    await db.put('leave_requests', newRequest);
    await loadLeaveData();
    setIsLeaveModalOpen(false);
    alert('Leave request submitted for approval.');
  };

  const handleSubmitGatePass = async (e: React.FormEvent) => {
    e.preventDefault();
    const student = students.find(s => s.id === gatePassForm.studentId);
    if (!student) return;

    const newPass: GatePass = {
      id: `GP-${Date.now()}`,
      studentId: student.id,
      studentName: `${student.firstName} ${student.lastName}`,
      parentName: student.parentName || 'N/A',
      pickupTime: gatePassForm.pickupTime!,
      authorizedPerson: gatePassForm.authorizedPerson!,
      reason: gatePassForm.reason!,
      status: 'Requested',
      otp: Math.floor(100000 + Math.random() * 899999).toString(),
      createdAt: new Date().toISOString()
    };

    await db.put('gate_passes', newPass);
    await loadLeaveData();
    setIsGatePassModalOpen(false);
    alert('Early departure request submitted.');
  };

  const handleApproveLeave = async (req: LeaveRequest, status: LeaveStatus) => {
    const updated = { ...req, status, approvedBy: currentUserId, approverComments: 'Verified against roster.' };
    await db.put('leave_requests', updated);
    
    // If it's a student leave and approved, we would theoretically trigger attendance sync
    if (req.type === 'Student' && status === 'Approved') {
      console.log('Auto-marking student as L (Leave) in attendance module...');
    }
    
    await loadLeaveData();
  };

  const handleApproveGatePass = async (pass: GatePass) => {
    const updated = { ...pass, status: 'Approved' as any, approvedBy: currentUserId };
    await db.put('gate_passes', updated);
    await loadLeaveData();
    alert('Gate pass approved. Digital pass issued to parent.');
  };

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
    </div>
  );

  const isAdminOrTeacher = role === UserRole.ADMIN || role === UserRole.TEACHER;
  const isParent = role === UserRole.PARENT;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Leave & Absence Control</h1>
          <p className="text-slate-500 text-sm font-medium">Integrated management for staff, students, and early departures.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setIsGatePassModalOpen(true)}
            className="bg-amber-100 text-amber-700 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-amber-200 transition-all flex items-center gap-2"
          >
            Request Early Exit
          </button>
          <button 
            onClick={() => setIsLeaveModalOpen(true)}
            className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-105 transition-all flex items-center gap-2"
          >
            <Icons.Plus className="w-4 h-4" />
            New Leave Application
          </button>
        </div>
      </div>

      <div className="flex gap-4 p-1 bg-slate-200/50 rounded-2xl w-fit overflow-x-auto">
        <button 
          onClick={() => setActiveTab('overview')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === 'overview' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >Master Calendar</button>
        <button 
          onClick={() => setActiveTab('my-requests')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === 'my-requests' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >My Submissions</button>
        {isAdminOrTeacher && (
          <button 
            onClick={() => setActiveTab('approvals')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === 'approvals' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >Approvals Queue</button>
        )}
        <button 
          onClick={() => setActiveTab('gate-passes')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === 'gate-passes' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >Security Passes</button>
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in fade-in duration-500">
           {role === UserRole.TEACHER && staffBalance && (
             <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: 'Casual Balance', value: staffBalance.casual, color: 'indigo' },
                  { label: 'Sick Leave', value: staffBalance.sick, color: 'rose' },
                  { label: 'Earned Days', value: staffBalance.earned, color: 'emerald' },
                  { label: 'Total Entitlement', value: staffBalance.totalEntitlement, color: 'slate' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 group hover:shadow-xl transition-all">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                    <h3 className={`text-3xl font-black text-${stat.color}-600 tracking-tight`}>{stat.value}</h3>
                    <p className="text-[9px] font-bold text-slate-400 mt-2 uppercase">Days Available</p>
                  </div>
                ))}
             </div>
           )}

           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
                 <div className="flex justify-between items-center mb-10">
                    <h3 className="text-xl font-black text-slate-800 tracking-tight">Institutional Availability Calendar</h3>
                    <div className="flex gap-2">
                       <span className="flex items-center gap-1.5 text-[9px] font-black uppercase text-indigo-500"><div className="w-2 h-2 rounded-full bg-indigo-500"></div> Staff</span>
                       <span className="flex items-center gap-1.5 text-[9px] font-black uppercase text-amber-500"><div className="w-2 h-2 rounded-full bg-amber-500"></div> Student</span>
                    </div>
                 </div>
                 {/* Calendar Grid Representation */}
                 <div className="grid grid-cols-7 gap-4">
                    {Array.from({ length: 31 }).map((_, i) => (
                      <div key={i} className="aspect-square bg-slate-50 rounded-2xl flex flex-col items-center justify-center border border-slate-100 group hover:bg-white hover:shadow-lg transition-all cursor-pointer relative">
                         <span className="text-xs font-black text-slate-400">{i + 1}</span>
                         {i === 14 && <div className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full"></div>}
                         {i === 22 && <div className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full"></div>}
                      </div>
                    ))}
                 </div>
              </div>

              <div className="space-y-8">
                 <div className="bg-slate-900 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                    <div className="relative z-10">
                       <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Absence Analytics</h4>
                       <div className="space-y-6">
                          <div>
                             <p className="text-2xl font-black">94.2%</p>
                             <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">Overall Daily Attendance</p>
                          </div>
                          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                             <div className="h-full bg-indigo-500" style={{ width: '94.2%' }}></div>
                          </div>
                       </div>
                    </div>
                    <div className="absolute right-[-10%] bottom-[-10%] w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl group-hover:scale-150 transition-all duration-700"></div>
                 </div>

                 <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 border-l-4 border-indigo-600 pl-4">Today's Off-Duty Staff</h4>
                    <div className="space-y-4">
                       {requests.filter(r => r.status === 'Approved' && r.type === 'Staff').slice(0,3).map(r => (
                         <div key={r.id} className="flex gap-4 items-center">
                            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400"><Icons.Teachers className="w-5 h-5" /></div>
                            <div>
                               <p className="text-xs font-black text-slate-800">{r.requesterName}</p>
                               <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">{r.category} Leave</p>
                            </div>
                         </div>
                       ))}
                       {requests.filter(r => r.status === 'Approved' && r.type === 'Staff').length === 0 && (
                         <p className="text-[10px] font-bold text-slate-400 uppercase italic">All staff currently present.</p>
                       )}
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'my-requests' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
             <div className="px-10 py-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <h3 className="text-lg font-black text-slate-800 tracking-tight">Your Leave Submissions</h3>
                <button onClick={() => setIsLeaveModalOpen(true)} className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Apply for Leave</button>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead className="bg-slate-50/30 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <tr className="border-b border-slate-100">
                        <th className="px-10 py-5">Type / Category</th>
                        <th className="px-10 py-5">Duration</th>
                        <th className="px-10 py-5">Applied Date</th>
                        <th className="px-10 py-5">Status</th>
                        <th className="px-10 py-5 text-right">Reference</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {requests.filter(r => r.requesterId === currentUserId).map(record => (
                        <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                           <td className="px-10 py-5">
                              <p className="text-sm font-black text-slate-800">{record.category}</p>
                              <p className="text-[9px] font-black text-slate-400 uppercase">{record.type} Request</p>
                           </td>
                           <td className="px-10 py-5">
                              <p className="text-xs font-bold text-slate-700">{record.startDate} → {record.endDate}</p>
                           </td>
                           <td className="px-10 py-5">
                              <p className="text-xs font-black text-slate-400 uppercase tracking-tighter">{new Date(record.appliedDate).toLocaleDateString()}</p>
                           </td>
                           <td className="px-10 py-5">
                              <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase ${
                                record.status === 'Approved' ? 'bg-emerald-50 text-emerald-600' : 
                                record.status === 'Rejected' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'
                              }`}>{record.status}</span>
                           </td>
                           <td className="px-10 py-5 text-right font-black text-slate-400 text-[10px]">{record.id}</td>
                        </tr>
                      ))}
                      {requests.filter(r => r.requesterId === currentUserId).length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-20 text-center">
                            <p className="text-slate-400 text-xs font-bold italic uppercase">No leave requests submitted yet.</p>
                          </td>
                        </tr>
                      )}
                   </tbody>
                </table>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'approvals' && isAdminOrTeacher && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
             <div className="px-10 py-8 border-b border-slate-100 bg-slate-50/50">
                <h3 className="text-lg font-black text-slate-800 tracking-tight">Active Approvals Queue</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Verify eligibility and academic impact before approval</p>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead className="bg-slate-50/30 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <tr className="border-b border-slate-100">
                        <th className="px-10 py-5">Requester Details</th>
                        <th className="px-10 py-5">Leave Category</th>
                        <th className="px-10 py-5">Duration</th>
                        <th className="px-10 py-5 text-right">Actions</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {requests.filter(r => r.status === 'Pending').map(record => (
                        <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                           <td className="px-10 py-5">
                              <p className="text-sm font-black text-slate-800">{record.requesterName}</p>
                              <p className="text-[9px] font-black text-indigo-500 uppercase">{record.requesterRole} • {record.requesterId}</p>
                           </td>
                           <td className="px-10 py-5">
                              <p className="text-xs font-bold text-slate-700">{record.category}</p>
                              <p className="text-[9px] font-bold text-slate-400 italic">"{record.reason}"</p>
                           </td>
                           <td className="px-10 py-5 text-xs font-black text-slate-800">{record.startDate} → {record.endDate}</td>
                           <td className="px-10 py-5 text-right flex justify-end gap-2">
                              <button 
                                onClick={() => handleApproveLeave(record, 'Approved')}
                                className="bg-emerald-600 text-white px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all"
                              >Approve</button>
                              <button 
                                onClick={() => handleApproveLeave(record, 'Rejected')}
                                className="bg-rose-50 text-rose-600 px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-rose-100 transition-all"
                              >Decline</button>
                           </td>
                        </tr>
                      ))}
                      {requests.filter(r => r.status === 'Pending').length === 0 && (
                        <tr>
                          <td colSpan={4} className="p-20 text-center">
                            <p className="text-slate-400 text-xs font-bold italic uppercase">All clear! No pending approvals.</p>
                          </td>
                        </tr>
                      )}
                   </tbody>
                </table>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'gate-passes' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {gatePasses.map(pass => (
                <div key={pass.id} className="bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-sm relative overflow-hidden group">
                   <div className="relative z-10">
                      <div className="flex justify-between items-start mb-8">
                         <span className={`px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest border ${
                           pass.status === 'Approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                         }`}>{pass.status}</span>
                         <Icons.Transport className="w-6 h-6 text-slate-300" />
                      </div>
                      <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-tight">{pass.studentName}</h3>
                      <p className="text-xs font-bold text-slate-400 mt-2">Authorized Pick-up: {pass.authorizedPerson}</p>
                      
                      <div className="mt-8 p-6 bg-slate-50 rounded-3xl border border-slate-100 flex justify-between items-center">
                         <div>
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Scheduled Exit</p>
                            <p className="text-lg font-black text-slate-800">{pass.pickupTime}</p>
                         </div>
                         {pass.status === 'Approved' ? (
                           <div className="text-right">
                              <p className="text-[8px] font-black text-indigo-500 uppercase tracking-widest">Gate OTP</p>
                              <p className="text-xl font-black text-indigo-600 tracking-widest">{pass.otp}</p>
                           </div>
                         ) : (
                           isAdminOrTeacher && (
                              <button 
                                onClick={() => handleApproveGatePass(pass)}
                                className="bg-indigo-600 text-white px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-xl shadow-indigo-100"
                              >Approve Exit</button>
                           )
                         )}
                      </div>

                      <div className="mt-8 flex justify-between items-center border-t border-slate-50 pt-6">
                         <p className="text-[10px] font-black text-slate-400 uppercase">Parent: {pass.parentName}</p>
                         <p className="text-[10px] font-black text-slate-400 uppercase">{pass.id.split('-')[1]}</p>
                      </div>
                   </div>
                   <div className="absolute right-[-10%] bottom-[-10%] w-32 h-32 bg-indigo-50 rounded-full blur-3xl opacity-0 group-hover:opacity-60 transition-opacity"></div>
                </div>
              ))}
              {gatePasses.length === 0 && (
                <div className="col-span-full py-20 text-center">
                   <p className="text-slate-400 text-xs font-black uppercase italic tracking-widest">No gate passes issued for the current session.</p>
                </div>
              )}
           </div>
        </div>
      )}

      {/* MODALS */}
      {isLeaveModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
           <div className="bg-white rounded-[3.5rem] w-full max-w-xl p-12 shadow-2xl animate-in zoom-in-95 duration-300">
              <div className="flex justify-between items-start mb-10">
                 <div>
                    <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">Apply for Absence</h3>
                    <p className="text-slate-400 text-sm font-medium mt-1">Formal request through institutional policy chain.</p>
                 </div>
                 <button onClick={() => setIsLeaveModalOpen(false)} className="p-4 bg-slate-50 rounded-2xl text-slate-400 hover:text-rose-500 transition-colors">
                    <Icons.Plus className="w-6 h-6 rotate-45" />
                 </button>
              </div>

              <form onSubmit={handleSubmitLeave} className="space-y-8">
                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Leave Category</label>
                       <select 
                        value={leaveForm.category} 
                        onChange={e => setLeaveForm({...leaveForm, category: e.target.value as any})}
                        className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 transition-all cursor-pointer"
                       >
                          <option value="Casual">Casual</option>
                          <option value="Sick">Sick / Medical</option>
                          <option value="Maternity">Maternity</option>
                          <option value="Earned">Earned</option>
                          <option value="Family">Family / Personal</option>
                       </select>
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Request Type</label>
                       <select 
                        value={leaveForm.type} 
                        onChange={e => setLeaveForm({...leaveForm, type: e.target.value as any})}
                        className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 transition-all cursor-pointer"
                       >
                          <option value="Staff">Staff Leave</option>
                          <option value="Student">Student Leave</option>
                       </select>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Start Date</label>
                       <input type="date" value={leaveForm.startDate} onChange={e => setLeaveForm({...leaveForm, startDate: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 transition-all" required />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">End Date</label>
                       <input type="date" value={leaveForm.endDate} onChange={e => setLeaveForm({...leaveForm, endDate: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 transition-all" required />
                    </div>
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Justification / Reason</label>
                    <textarea 
                      value={leaveForm.reason} 
                      onChange={e => setLeaveForm({...leaveForm, reason: e.target.value})}
                      placeholder="Explain your absence clearly..." 
                      className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-medium outline-none focus:border-indigo-500 transition-all h-32 resize-none" 
                      required
                    />
                 </div>

                 <button className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-200 transition-all active:scale-[0.98]">Submit for Review</button>
              </form>
           </div>
        </div>
      )}

      {isGatePassModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
           <div className="bg-white rounded-[3.5rem] w-full max-w-xl p-12 shadow-2xl animate-in zoom-in-95 duration-300">
              <div className="flex justify-between items-start mb-10">
                 <div>
                    <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">Early Exit Request</h3>
                    <p className="text-slate-400 text-sm font-medium mt-1">Permission for students to leave campus before regular hours.</p>
                 </div>
                 <button onClick={() => setIsGatePassModalOpen(false)} className="p-4 bg-slate-50 rounded-2xl text-slate-400 hover:text-rose-500 transition-colors">
                    <Icons.Plus className="w-6 h-6 rotate-45" />
                 </button>
              </div>

              <form onSubmit={handleSubmitGatePass} className="space-y-8">
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Student Selection</label>
                    <select 
                      value={gatePassForm.studentId} 
                      onChange={e => setGatePassForm({...gatePassForm, studentId: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 transition-all cursor-pointer"
                      required
                    >
                       <option value="">Select Ward...</option>
                       {students.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} (Year {s.grade})</option>)}
                    </select>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Departure Time</label>
                       <input type="time" value={gatePassForm.pickupTime} onChange={e => setGatePassForm({...gatePassForm, pickupTime: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 transition-all" required />
                    </div>
                    <div className="space-y-3">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Authorized Person</label>
                       <input type="text" value={gatePassForm.authorizedPerson} onChange={e => setGatePassForm({...gatePassForm, authorizedPerson: e.target.value})} placeholder="e.g., Parent, Guardian" className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 transition-all" required />
                    </div>
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Reason for Early Exit</label>
                    <textarea 
                      value={gatePassForm.reason} 
                      onChange={e => setGatePassForm({...gatePassForm, reason: e.target.value})}
                      placeholder="Specify reason (appointment, emergency, etc.)..." 
                      className="w-full p-6 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-medium outline-none focus:border-indigo-500 transition-all h-32 resize-none" 
                      required
                    />
                 </div>

                 <button className="w-full py-5 bg-amber-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-amber-200 transition-all active:scale-[0.98]">Generate Exit Request</button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default LeaveManagement;
