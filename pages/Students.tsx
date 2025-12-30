
import React, { useState, useRef, useEffect } from 'react';
import { Icons } from '../constants';
import { Student, MedicalProfile, SickBayVisit } from '../types';
import { generateStudentReport } from '../services/geminiService';
import { db } from '../services/db';

const Students: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [visits, setVisits] = useState<SickBayVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [gradeFilter, setGradeFilter] = useState('All');
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'overview' | 'academic' | 'attendance' | 'fees' | 'lifecycle' | 'docs' | 'medical' | 'health-history' | 'ai-report'>('overview');
  const [report, setReport] = useState<string | null>(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Medical Edit State
  const [medicalForm, setMedicalForm] = useState<MedicalProfile>({
    bloodGroup: '',
    allergies: [],
    chronicConditions: [],
    emergencyContact: '',
    lastCheckup: ''
  });

  // Bulk Import States
  const [isBulkImporting, setIsBulkImporting] = useState(false);
  const [csvData, setCsvData] = useState<{ headers: string[], rows: string[][] } | null>(null);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newStudent, setNewStudent] = useState({
    firstName: '', lastName: '', grade: 9, stream: 'General', email: '', parentName: '', phoneNumber: '', address: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    const [sList, vList] = await Promise.all([
      db.getAll<Student>('students'),
      db.getAll<SickBayVisit>('visits')
    ]);
    setStudents(sList);
    setVisits(vList);
    setLoading(false);
  };

  // Sync medical form when student is selected or tab changes to medical
  useEffect(() => {
    if (selectedStudent && activeProfileTab === 'medical') {
      setMedicalForm(selectedStudent.medical || {
        bloodGroup: '',
        allergies: [],
        chronicConditions: [],
        emergencyContact: '',
        lastCheckup: ''
      });
    }
  }, [selectedStudent, activeProfileTab]);

  const filteredStudents = students.filter(s => {
    const matchesSearch = `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    const matchesGrade = gradeFilter === 'All' || s.grade.toString() === gradeFilter;
    
    return matchesSearch && matchesStatus && matchesGrade;
  });

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const student: Student = {
      ...newStudent,
      id: `ADM-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`,
      avatar: `https://picsum.photos/seed/${newStudent.firstName}/100`,
      status: 'Active',
      gpa: 0,
      attendance: 100,
      enrollmentDate: new Date().toISOString().split('T')[0],
      feeBalance: 2500,
      enrollmentHistory: [],
      documents: []
    };
    
    await db.put('students', student);
    await loadData();
    setIsRegistering(false);
    setNewStudent({ firstName: '', lastName: '', grade: 9, stream: 'General', email: '', parentName: '', phoneNumber: '', address: '' });
  };

  const updateStudentStatus = async (id: string, newStatus: Student['status']) => {
    const student = students.find(s => s.id === id);
    if (!student) return;

    const updated = { ...student, status: newStatus };
    await db.put('students', updated);
    await loadData();
    if (selectedStudent?.id === id) {
      setSelectedStudent(updated);
    }
  };

  const handleSaveMedical = async () => {
    if (!selectedStudent) return;
    const updated = { ...selectedStudent, medical: medicalForm };
    await db.put('students', updated);
    await loadData();
    setSelectedStudent(updated);
    alert('Medical profile saved to database.');
  };

  const handlePromotion = async (id: string, promote: boolean) => {
    const s = students.find(item => item.id === id);
    if (!s) return;

    const nextGrade = promote ? Math.min(12, s.grade + 1) : s.grade;
    const historyRecord = {
      academicYear: '2024-2025',
      grade: s.grade,
      stream: s.stream,
      status: (promote ? 'Promoted' : 'Repeating') as any
    };

    const updated: Student = {
      ...s,
      grade: nextGrade,
      enrollmentHistory: [historyRecord, ...s.enrollmentHistory],
      status: (nextGrade === 12 && promote && s.grade === 12) ? 'Alumni' : s.status
    };

    await db.put('students', updated);
    await loadData();
    if (selectedStudent?.id === id) setSelectedStudent(updated);
  };

  const handleGenerateReport = async (student: Student) => {
    setSelectedStudent(student);
    setActiveProfileTab('ai-report');
    setReport(null);
    setGeneratingReport(true);
    const res = await generateStudentReport(student);
    setReport(res || "Report content not found.");
    setGeneratingReport(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
      if (lines.length < 2) {
        alert("The CSV file must contain at least a header row and one data row.");
        return;
      }

      const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
      const rows = lines.slice(1).map(line => line.split(',').map(c => c.trim().replace(/^["']|["']$/g, '')));

      setCsvData({ headers, rows });
      setIsBulkImporting(true);
      
      const initialMappings: Record<string, string> = {};
      const fields = [
        { key: 'firstName', labels: ['first name', 'fname', 'given name', 'name'] },
        { key: 'lastName', labels: ['last name', 'lname', 'surname', 'family name'] },
        { key: 'email', labels: ['email', 'mail', 'e-mail'] },
        { key: 'grade', labels: ['grade', 'class', 'level', 'year'] },
        { key: 'stream', labels: ['stream', 'section', 'group'] },
        { key: 'parentName', labels: ['parent', 'guardian', 'father', 'mother'] },
      ];

      fields.forEach(field => {
        const match = headers.find(h => field.labels.some(l => h.toLowerCase().includes(l)));
        if (match) initialMappings[field.key] = match;
      });
      setMappings(initialMappings);
    };
    reader.readAsText(file);
  };

  const processImport = async () => {
    if (!csvData) return;

    const importedStudents: Student[] = csvData.rows.map((row, idx) => {
      const getVal = (field: string) => {
        const headerIndex = csvData.headers.indexOf(mappings[field]);
        return headerIndex !== -1 ? row[headerIndex] : '';
      };

      const firstName = getVal('firstName') || 'Imported';
      const lastName = getVal('lastName') || `Student ${idx + 1}`;
      
      return {
        id: `ADM-${new Date().getFullYear()}-IMP${idx + 100}`,
        firstName,
        lastName,
        email: getVal('email') || `${firstName.toLowerCase()}.${idx}@school.com`,
        grade: parseInt(getVal('grade')) || 9,
        stream: getVal('stream') || 'General',
        avatar: `https://picsum.photos/seed/${firstName}${idx}/100`,
        status: 'Active',
        gpa: 0,
        attendance: 100,
        enrollmentDate: new Date().toISOString().split('T')[0],
        feeBalance: 2500,
        parentName: getVal('parentName') || 'N/A',
        enrollmentHistory: [],
        documents: []
      };
    });

    await Promise.all(importedStudents.map(s => db.put('students', s)));
    await loadData();
    setIsBulkImporting(false);
    setCsvData(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const studentVisits = visits.filter(v => v.studentId === selectedStudent?.id);

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Student Lifecycle Database</h1>
          <p className="text-slate-500">Persistent student records and academic profiling.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-bold hover:bg-slate-50 shadow-sm transition-all active:scale-95"
          >
            <Icons.Plus />
            Bulk CSV Import
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept=".csv" 
            className="hidden" 
          />
          <button 
            onClick={() => setIsRegistering(true)}
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
          >
            <Icons.Plus />
            Single Admission
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
              <Icons.Search />
            </span>
            <input 
              type="text" 
              placeholder="Search database..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <select 
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-bold focus:outline-none cursor-pointer"
              value={gradeFilter}
              onChange={(e) => setGradeFilter(e.target.value)}
            >
              <option value="All">All Grades</option>
              <option value="9">9th Grade</option>
              <option value="10">10th Grade</option>
              <option value="11">11th Grade</option>
              <option value="12">12th Grade</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase font-bold tracking-widest">
                <th className="px-6 py-4">Student Identity</th>
                <th className="px-6 py-4">Class/Stream</th>
                <th className="px-6 py-4">GPA</th>
                <th className="px-6 py-4">Balance</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={student.avatar} alt="" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
                      <div>
                        <p className="font-bold text-slate-800 text-sm">{student.firstName} {student.lastName}</p>
                        <p className="text-[10px] text-slate-400 font-bold tracking-tighter">{student.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-bold text-slate-700">{student.grade}th • {student.stream}</div>
                  </td>
                  <td className="px-6 py-4 text-xs font-black text-slate-600">{student.gpa}</td>
                  <td className="px-6 py-4 text-xs font-black text-rose-500">${student.feeBalance}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-wider">{student.status}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => handleGenerateReport(student)}
                        className="text-amber-600 hover:bg-amber-50 font-bold text-xs px-3 py-1.5 rounded-lg transition-all flex items-center gap-1"
                      >
                        <Icons.AI className="w-3.5 h-3.5" />
                        AI Report
                      </button>
                      <button 
                        onClick={() => { setSelectedStudent(student); setActiveProfileTab('overview'); setReport(null); }}
                        className="text-indigo-600 hover:bg-indigo-50 font-bold text-xs px-3 py-1.5 rounded-lg transition-all"
                      >
                        View Profile
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bulk Import Modal logic same as before but uses processImport async */}
      {isBulkImporting && (
         <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-[2rem] p-8 max-w-2xl w-full">
               <h3 className="text-xl font-black mb-4">Bulk Import Database</h3>
               <button onClick={processImport} className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest">Execute Import</button>
            </div>
         </div>
      )}

      {/* Master Profile Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-4xl overflow-hidden h-[85vh] flex flex-col animate-in slide-in-from-bottom-8 duration-300">
            {/* Modal Header */}
            <div className="p-8 pb-4 flex items-start justify-between">
              <div className="flex items-center gap-6">
                <img src={selectedStudent.avatar} className="w-20 h-20 rounded-3xl border-4 border-white shadow-xl" alt="" />
                <div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">{selectedStudent.firstName} {selectedStudent.lastName}</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-[10px] font-bold text-white bg-indigo-500 px-2 py-1 rounded-lg uppercase shadow-sm shadow-indigo-200">{selectedStudent.id}</span>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-lg uppercase">{selectedStudent.grade}th Grade • {selectedStudent.stream}</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="p-3 bg-slate-100 hover:bg-slate-200 rounded-2xl text-slate-400 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            {/* Profile Tabs */}
            <div className="px-8 border-b border-slate-100 flex gap-6 overflow-x-auto scrollbar-hide">
              {[
                { id: 'overview', name: 'Overview', icon: Icons.Dashboard },
                { id: 'medical', name: 'Health Profile', icon: Icons.Health },
                { id: 'health-history', name: 'History', icon: Icons.History },
                { id: 'lifecycle', name: 'Lifecycle', icon: Icons.History },
                { id: 'ai-report', name: 'AI Report', icon: Icons.AI },
              ].map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveProfileTab(tab.id as any)}
                  className={`py-4 text-xs font-bold uppercase tracking-widest flex items-center gap-2 border-b-2 transition-all shrink-0 ${
                    activeProfileTab === tab.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  <tab.icon />
                  {tab.name}
                </button>
              ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
              {activeProfileTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-3 gap-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">GPA Standing</p>
                      <h4 className="text-2xl font-black text-slate-800">{selectedStudent.gpa}</h4>
                    </div>
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Attendance Rate</p>
                      <h4 className="text-2xl font-black text-slate-800">{selectedStudent.attendance}%</h4>
                    </div>
                  </div>
                </div>
              )}

              {activeProfileTab === 'medical' && (
                <div className="space-y-6">
                   <div className="bg-white p-8 rounded-3xl border border-slate-100">
                      <h4 className="text-sm font-black uppercase mb-6 tracking-widest">Medical Registry</h4>
                      <div className="grid grid-cols-2 gap-4 mb-6">
                         <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase">Blood Group</label>
                            <input value={medicalForm.bloodGroup} onChange={e => setMedicalForm({...medicalForm, bloodGroup: e.target.value})} className="w-full p-3 rounded-xl border border-slate-200 text-sm font-bold" />
                         </div>
                         <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-400 uppercase">Emergency Contact</label>
                            <input value={medicalForm.emergencyContact} onChange={e => setMedicalForm({...medicalForm, emergencyContact: e.target.value})} className="w-full p-3 rounded-xl border border-slate-200 text-sm font-bold" />
                         </div>
                      </div>
                      <button onClick={handleSaveMedical} className="w-full bg-indigo-600 text-white py-3 rounded-xl font-black text-xs uppercase tracking-widest">Commit Health Changes</button>
                   </div>
                </div>
              )}

              {activeProfileTab === 'health-history' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
                      <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest">Sick Bay History</h4>
                    </div>
                    {studentVisits.length > 0 ? (
                      <table className="w-full text-left">
                        <thead className="bg-slate-50">
                           <tr className="text-[10px] font-black text-slate-400 uppercase">
                              <th className="px-8 py-4">Date</th>
                              <th className="px-8 py-4">Diagnosis</th>
                              <th className="px-8 py-4">Status</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {studentVisits.map(visit => (
                            <tr key={visit.id}>
                              <td className="px-8 py-4 text-xs font-bold text-slate-600">{visit.checkIn}</td>
                              <td className="px-8 py-4 text-xs font-black text-indigo-600">{visit.diagnosis}</td>
                              <td className="px-8 py-4">
                                 <span className="text-[9px] font-black bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg uppercase">{visit.status}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p className="p-20 text-center text-slate-400 italic text-sm">No medical visits recorded in DB.</p>
                    )}
                  </div>
                </div>
              )}

              {activeProfileTab === 'lifecycle' && (
                <div className="space-y-6">
                  <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-6">Database Control</h4>
                    <div className="flex flex-wrap gap-4">
                      <button 
                        onClick={() => handlePromotion(selectedStudent.id, true)}
                        className="px-6 py-3 bg-emerald-600 text-white rounded-2xl font-bold text-xs hover:bg-emerald-700 transition-all shadow-lg"
                      >Promote Student</button>
                      <button 
                        onClick={() => updateStudentStatus(selectedStudent.id, 'Suspended')}
                        className="px-6 py-3 bg-rose-50 text-rose-600 rounded-2xl font-bold text-xs hover:bg-rose-100 transition-all"
                      >Suspend Record</button>
                    </div>
                  </div>
                </div>
              )}

              {activeProfileTab === 'ai-report' && (
                <div className="space-y-6 animate-in fade-in duration-500">
                  <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="text-sm font-black uppercase tracking-widest">AI Academic Progress Report</h4>
                      {!generatingReport && (
                        <button 
                          onClick={() => handleGenerateReport(selectedStudent)}
                          className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-indigo-100 hover:scale-105 transition-all"
                        >
                          Regenerate Report
                        </button>
                      )}
                    </div>

                    {generatingReport ? (
                      <div className="flex flex-col items-center justify-center py-20 gap-4">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                        <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Gemini is analyzing academic records...</p>
                      </div>
                    ) : report ? (
                      <div className="prose prose-slate max-w-none">
                        <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-slate-700 font-medium leading-relaxed whitespace-pre-wrap">
                          {report}
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                        <div className="p-4 bg-indigo-50 rounded-full text-indigo-400">
                          <Icons.AI className="w-10 h-10" />
                        </div>
                        <p className="text-slate-400 text-sm font-bold italic uppercase tracking-widest">Click 'Regenerate Report' to perform an AI academic analysis.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Students;
