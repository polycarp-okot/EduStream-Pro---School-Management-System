
import React, { useEffect, useState } from 'react';
import { CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, XAxis, YAxis, BarChart, Bar, Cell } from 'recharts';
import { Icons, MOCK_CLASSES } from '../constants';
import { analyzeSchoolStats } from '../services/geminiService';
import { UserRole, Student, Teacher, Transaction, Book } from '../types';
import { db } from '../services/db';

interface DashboardProps {
  role: UserRole;
  currentUserId?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ role, currentUserId = 'ADM-2023-001' }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    students: Student[],
    teachers: Teacher[],
    transactions: Transaction[],
    books: Book[],
    insights: string[]
  }>({
    students: [],
    teachers: [],
    transactions: [],
    books: [],
    insights: []
  });

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      const [students, teachers, transactions, books] = await Promise.all([
        db.getAll<Student>('students'),
        db.getAll<Teacher>('teachers'),
        db.getAll<Transaction>('transactions'),
        db.getAll<Book>('books')
      ]);

      const calculatedStats = {
        totalStudents: students.length,
        totalTeachers: teachers.length,
        avgGPA: students.length > 0 
          ? (students.reduce((acc, s) => acc + s.gpa, 0) / students.length).toFixed(2)
          : "0.00",
        avgAttendance: students.length > 0
          ? (students.reduce((acc, s) => acc + s.attendance, 0) / students.length).toFixed(1)
          : "0.0",
      };

      const aiRes = await analyzeSchoolStats(calculatedStats);
      
      setData({
        students,
        teachers,
        transactions,
        books,
        insights: aiRes.insights || []
      });
      setLoading(false);
    };

    loadDashboardData();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Hydrating Dashboard...</p>
      </div>
    </div>
  );

  // --- ROLE VIEWS ---

  const AdminView = () => (
    <div className="space-y-6 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-800 tracking-tight">Institutional Dashboard</h1>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Live Environment
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Enrollment', value: data.students.length, trend: '98% capacity', color: 'indigo' },
          { label: 'Revenue Collected', value: `$${data.transactions.reduce((acc, t) => acc + t.amount, 0).toLocaleString()}`, trend: '+12.4%', color: 'emerald' },
          { label: 'Staff Strength', value: data.teachers.length, trend: '4 departments', color: 'amber' },
          { label: 'System GPA', value: data.students.length > 0 ? (data.students.reduce((acc, s) => acc + s.gpa, 0) / data.students.length).toFixed(2) : "0.00", trend: '+0.2 gain', color: 'rose' },
        ].map((item, i) => (
          <div key={i} className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
            <h3 className="text-3xl font-black mt-1 text-slate-800">{item.value}</h3>
            <p className="text-[10px] mt-2 text-indigo-500 font-bold uppercase">{item.trend}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100 min-h-[400px]">
          <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest mb-8">Weekly Attendance Trends</h3>
          <div className="h-[280px] w-full" style={{ minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={[
                { name: 'Mon', attendance: 92 }, { name: 'Tue', attendance: 95 }, 
                { name: 'Wed', attendance: 88 }, { name: 'Thu', attendance: 91 }, { name: 'Fri', attendance: 94 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} domain={[80, 100]} />
                <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Line type="monotone" dataKey="attendance" stroke="#4f46e5" strokeWidth={4} dot={{ r: 6, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 p-8 rounded-[2rem] text-white flex flex-col shadow-2xl relative overflow-hidden group">
          <div className="relative z-10">
            <h3 className="font-black uppercase text-xs tracking-widest text-indigo-400 mb-8">Principal's AI Insights</h3>
            <div className="space-y-6">
              {data.insights.map((insight, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="w-1 h-auto bg-indigo-500/30 rounded-full"></div>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">"{insight}"</p>
                </div>
              ))}
              <button className="w-full py-4 bg-indigo-600 rounded-2xl text-[10px] font-black uppercase tracking-widest mt-4">Run Diagnostic</button>
            </div>
          </div>
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl group-hover:scale-150 transition-all"></div>
        </div>
      </div>
    </div>
  );

  const StudentView = () => {
    const student = data.students.find(s => s.id === currentUserId);
    return (
      <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
        <div className="bg-indigo-600 p-10 rounded-[3rem] text-white flex justify-between items-center shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-3xl font-black tracking-tight">Welcome back, {student?.firstName}!</h1>
            <p className="text-indigo-100 font-medium mt-2">Term Progress: <span className="font-black">74% of Semester Complete</span></p>
            <div className="flex gap-4 mt-8">
               <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/20">
                  <p className="text-[10px] uppercase font-black opacity-60">My GPA</p>
                  <p className="text-xl font-black">{student?.gpa}</p>
               </div>
               <div className="bg-white/10 px-4 py-2 rounded-xl border border-white/20">
                  <p className="text-[10px] uppercase font-black opacity-60">Attendance</p>
                  <p className="text-xl font-black">{student?.attendance}%</p>
               </div>
            </div>
          </div>
          <img src={student?.avatar} className="w-32 h-32 rounded-[2.5rem] border-4 border-white/20 shadow-2xl hidden md:block" />
          <div className="absolute right-[-20px] bottom-[-20px] w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 space-y-8">
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                 <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest mb-6">Upcoming Assessments</h3>
                 <div className="space-y-4">
                    {[
                      { subject: 'Advanced Physics', type: 'Mid-Term Exam', date: 'Oct 28', priority: 'High' },
                      { subject: 'World History', type: 'Essay Submission', date: 'Nov 02', priority: 'Medium' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl group hover:bg-white hover:shadow-xl transition-all cursor-pointer border border-transparent hover:border-indigo-100">
                        <div className="flex gap-4 items-center">
                           <div className={`p-3 rounded-xl ${item.priority === 'High' ? 'bg-rose-50 text-rose-500' : 'bg-amber-50 text-amber-500'}`}>
                             <Icons.Exams className="w-5 h-5" />
                           </div>
                           <div>
                             <p className="text-sm font-black text-slate-800">{item.subject}</p>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.type}</p>
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-xs font-black text-slate-800">{item.date}</p>
                           <p className="text-[8px] font-black text-slate-400 uppercase">09:00 AM</p>
                        </div>
                      </div>
                    ))}
                 </div>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm min-h-[300px]">
                <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest mb-6">Attendance Performance</h3>
                <div className="h-[180px] w-full" style={{ minWidth: 0 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Sep', rate: 94 }, { name: 'Oct', rate: 95 }, { name: 'Nov', rate: 91 }
                    ]}>
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}} />
                      <Tooltip cursor={{fill: '#f1f5f9'}} />
                      <Bar dataKey="rate" radius={[8, 8, 0, 0]} fill="#4f46e5" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
           </div>

           <div className="space-y-8">
              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm text-center">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tuition Balance</p>
                 <h3 className="text-4xl font-black text-rose-500 tracking-tighter">${student?.feeBalance.toLocaleString()}</h3>
                 <button className="w-full mt-6 py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl">Pay Balance Online</button>
              </div>

              <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                 <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest mb-6">Library Loans</h3>
                 <div className="space-y-4">
                    {data.books.slice(0, 2).map((book, i) => (
                      <div key={i} className="flex gap-4 items-center border-b border-slate-50 pb-4 last:border-0">
                         <div className="p-3 bg-amber-50 text-amber-600 rounded-xl"><Icons.Library className="w-4 h-4" /></div>
                         <div>
                            <p className="text-xs font-black text-slate-800">{book.title}</p>
                            <p className="text-[9px] font-bold text-slate-400">Due in 4 days</p>
                         </div>
                      </div>
                    ))}
                 </div>
              </div>
           </div>
        </div>
      </div>
    );
  };

  const TeacherView = () => {
    const teacher = data.teachers.find(t => t.id === 'T001');
    return (
      <div className="space-y-8 animate-in slide-in-from-right-4 duration-700">
        <div className="flex items-center justify-between">
           <div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">Faculty Portal</h1>
              <p className="text-sm font-medium text-slate-400">Welcome, {teacher?.firstName}. You have 3 classes today.</p>
           </div>
           <button className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl">Start Virtual Session</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Workload Index</p>
              <h3 className="text-3xl font-black text-slate-800">18h <span className="text-xs text-slate-400">/ week</span></h3>
              <div className="mt-4 h-2 bg-slate-100 rounded-full overflow-hidden">
                 <div className="h-full bg-indigo-600" style={{width: '65%'}}></div>
              </div>
           </div>
           <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg Class GPA</p>
              <h3 className="text-3xl font-black text-emerald-500">3.42</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-2">Top performing: 10A Science</p>
           </div>
           <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pending Grading</p>
              <h3 className="text-3xl font-black text-rose-500">14 <span className="text-xs text-slate-400">Scripts</span></h3>
              <button className="mt-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest">Open Marking Tool</button>
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                 <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest">Today's Class Schedule</h3>
                 <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-3 py-1 rounded-xl">OCT 27, 2024</span>
              </div>
              <div className="divide-y divide-slate-50">
                 {MOCK_CLASSES.map((cls, i) => (
                   <div key={i} className="px-8 py-6 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                      <div className="flex gap-6 items-center">
                         <div className="text-center w-16">
                            <p className="text-xs font-black text-slate-800">{cls.startTime.split(' ')[0]}</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase">{cls.startTime.split(' ')[1]}</p>
                         </div>
                         <div>
                            <p className="text-sm font-black text-slate-800 group-hover:text-indigo-600 transition-colors">{cls.subject}</p>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Room {cls.room} • {cls.day}</p>
                         </div>
                      </div>
                      <button className="bg-indigo-50 text-indigo-600 px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all">Take Roll Call</button>
                   </div>
                 ))}
              </div>
           </div>

           <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
              <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest mb-8">Departmental Feed</h3>
              <div className="space-y-8">
                 {[
                   { msg: 'Science lab equipment arrived.', time: '2h ago' },
                   { msg: 'New grading policy effective Nov.', time: '5h ago' },
                   { msg: 'Staff meeting at 4 PM today.', time: '8h ago' },
                 ].map((note, i) => (
                   <div key={i} className="relative pl-6 before:absolute before:left-0 before:top-1 before:bottom-1 before:w-1 before:bg-indigo-200 before:rounded-full">
                      <p className="text-xs font-medium text-slate-600 leading-relaxed">{note.msg}</p>
                      <p className="text-[9px] font-black text-slate-400 uppercase mt-1 tracking-tighter">{note.time}</p>
                   </div>
                 ))}
              </div>
           </div>
        </div>
      </div>
    );
  };

  const ParentView = () => {
    const children = data.students.filter(s => s.id === 'ADM-2023-001'); // In reality, match by parent identity
    return (
      <div className="space-y-8 animate-in fade-in duration-700">
        <div className="flex items-center justify-between">
           <h1 className="text-2xl font-black text-slate-800 tracking-tight">Guardian Portal</h1>
           <div className="bg-white px-5 py-2.5 rounded-2xl shadow-sm border border-slate-100 text-[10px] font-black text-slate-400 uppercase">
              Parent ID: P-421-Johnson
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
           <div className="lg:col-span-3 space-y-8">
              {children.map(child => (
                <div key={child.id} className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                   <div className="p-10 flex flex-col md:flex-row items-center gap-8 border-b border-slate-50">
                      <img src={child.avatar} className="w-24 h-24 rounded-[2rem] border-4 border-slate-50 shadow-xl" />
                      <div className="flex-1 text-center md:text-left">
                         <h3 className="text-3xl font-black text-slate-800 tracking-tight">{child.firstName} {child.lastName}</h3>
                         <div className="flex justify-center md:justify-start gap-4 mt-3">
                            <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-3 py-1 rounded-xl uppercase">{child.grade}th Grade</span>
                            <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-3 py-1 rounded-xl uppercase">Status: Enrolled</span>
                         </div>
                      </div>
                      <div className="text-center md:text-right">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Academic Rank</p>
                         <h4 className="text-3xl font-black text-slate-800">Top 15%</h4>
                      </div>
                   </div>
                   <div className="grid grid-cols-3 divide-x divide-slate-50 bg-slate-50/30">
                      <div className="p-8 text-center">
                         <p className="text-[10px] font-black text-slate-400 uppercase mb-2">GPA</p>
                         <p className="text-xl font-black text-slate-800">{child.gpa}</p>
                      </div>
                      <div className="p-8 text-center">
                         <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Attendance</p>
                         <p className="text-xl font-black text-slate-800">{child.attendance}%</p>
                      </div>
                      <div className="p-8 text-center">
                         <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Balance</p>
                         <p className="text-xl font-black text-rose-500">${child.feeBalance.toLocaleString()}</p>
                      </div>
                   </div>
                </div>
              ))}
              
              <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
                 <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest mb-8">Recent Performance Update</h3>
                 <div className="space-y-6">
                    {[
                      { subject: 'Advanced Physics', score: '88%', date: 'Oct 24', status: 'Improved' },
                      { subject: 'Mathematics', score: '92%', date: 'Oct 20', status: 'Stable' },
                    ].map((grade, i) => (
                      <div key={i} className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl">
                        <div className="flex gap-4 items-center">
                           <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center font-black text-indigo-600 shadow-sm">{grade.subject.charAt(0)}</div>
                           <div>
                              <p className="text-sm font-black text-slate-800">{grade.subject}</p>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Released: {grade.date}</p>
                           </div>
                        </div>
                        <div className="text-right">
                           <p className="text-xl font-black text-slate-800">{grade.score}</p>
                           <p className="text-[9px] font-black text-emerald-500 uppercase">{grade.status}</p>
                        </div>
                      </div>
                    ))}
                 </div>
              </div>
           </div>

           <div className="space-y-8">
              <div className="bg-indigo-600 p-10 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
                 <h4 className="text-lg font-black mb-4">Quick Pay</h4>
                 <p className="text-indigo-100 text-xs font-medium opacity-80 mb-8 leading-relaxed">Securely settle term balances for your children via our gateway.</p>
                 <button className="w-full py-4 bg-white text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl">Launch SchoolPay</button>
                 <div className="absolute right-[-10%] bottom-[-10%] w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
              </div>

              <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm">
                 <h3 className="font-black text-slate-800 uppercase text-xs tracking-widest mb-6">Communicate</h3>
                 <div className="space-y-4">
                    <button className="w-full p-4 bg-slate-50 hover:bg-slate-100 text-left rounded-2xl transition-all flex items-center gap-4">
                       <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 shadow-sm"><Icons.Support className="w-4 h-4" /></div>
                       <span className="text-[10px] font-black uppercase text-slate-600">Contact Class Teacher</span>
                    </button>
                    <button className="w-full p-4 bg-slate-50 hover:bg-slate-100 text-left rounded-2xl transition-all flex items-center gap-4">
                       <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-slate-400 shadow-sm"><Icons.Plus className="w-4 h-4" /></div>
                       <span className="text-[10px] font-black uppercase text-slate-600">Schedule Meeting</span>
                    </button>
                 </div>
              </div>
           </div>
        </div>
      </div>
    );
  };

  switch (role) {
    case UserRole.ADMIN: return <AdminView />;
    case UserRole.STUDENT: return <StudentView />;
    case UserRole.TEACHER: return <TeacherView />;
    case UserRole.PARENT: return <ParentView />;
    default: return <AdminView />;
  }
};

export default Dashboard;
