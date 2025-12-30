
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { Book, BorrowRecord, DigitalResource, LibrarySettings, UserRole, Student, Teacher } from '../types';
import { db } from '../services/db';

const Library: React.FC<{ role?: UserRole }> = ({ role = UserRole.ADMIN }) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'catalog' | 'circulation' | 'digital' | 'opac' | 'settings'>('opac');
  const [books, setBooks] = useState<Book[]>([]);
  const [borrowRecords, setBorrowRecords] = useState<BorrowRecord[]>([]);
  const [digitalResources, setDigitalResources] = useState<DigitalResource[]>([]);
  const [settings, setSettings] = useState<LibrarySettings | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modal States
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  useEffect(() => {
    loadLibraryData();
  }, []);

  const loadLibraryData = async () => {
    setLoading(true);
    const [bList, brList, drList, sObj, studList, teachList] = await Promise.all([
      db.getAll<Book>('books'),
      db.getAll<BorrowRecord>('borrow_records'),
      db.getAll<DigitalResource>('digital_resources'),
      db.getById<LibrarySettings>('library_settings', 'default'),
      db.getAll<Student>('students'),
      db.getAll<Teacher>('teachers')
    ]);
    setBooks(bList);
    setBorrowRecords(brList);
    setDigitalResources(drList);
    setSettings(sObj || null);
    setStudents(studList);
    setTeachers(teachList);
    setLoading(false);
  };

  const handleIssueBook = async (bookId: string, userId: string) => {
    const book = books.find(b => b.id === bookId);
    const user = students.find(s => s.id === userId) || teachers.find(t => t.id === userId);

    if (!book || !user || book.availableCopies <= 0) return;

    const borrowPeriod = user.hasOwnProperty('grade') ? (settings?.studentBorrowPeriod || 14) : (settings?.teacherBorrowPeriod || 30);
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + borrowPeriod);

    const record: BorrowRecord = {
      id: `BR-${Date.now()}`,
      bookId: book.id,
      bookTitle: book.title,
      userId: user.id,
      userName: `${user.firstName} ${user.lastName}`,
      userRole: user.hasOwnProperty('grade') ? UserRole.STUDENT : UserRole.TEACHER,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: dueDate.toISOString().split('T')[0],
      status: 'Issued',
      fineAmount: 0,
      fineStatus: 'Unpaid'
    };

    const updatedBook = {
      ...book,
      availableCopies: book.availableCopies - 1,
      status: book.availableCopies - 1 === 0 ? 'Borrowed' : 'Available' as any
    };

    await Promise.all([
      db.put('borrow_records', record),
      db.put('books', updatedBook)
    ]);

    await loadLibraryData();
    setIsIssueModalOpen(false);
  };

  const handleReturnBook = async (recordId: string) => {
    const record = borrowRecords.find(r => r.id === recordId);
    if (!record) return;

    const book = books.find(b => b.id === record.bookId);
    if (!book) return;

    const updatedRecord: BorrowRecord = {
      ...record,
      returnDate: new Date().toISOString().split('T')[0],
      status: 'Returned'
    };

    const updatedBook = {
      ...book,
      availableCopies: Math.min(book.totalCopies, book.availableCopies + 1),
      status: 'Available' as any
    };

    await Promise.all([
      db.put('borrow_records', updatedRecord),
      db.put('books', updatedBook)
    ]);

    await loadLibraryData();
  };

  const filteredBooks = books.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          b.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          b.isbn.includes(searchTerm);
    const matchesCategory = selectedCategory === 'All' || b.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredDigital = digitalResources.filter(d => 
    d.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const categories = Array.from(new Set(books.map(b => b.category)));

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  const isAdminOrLibrarian = role === UserRole.ADMIN || role === UserRole.LIBRARIAN;

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Library Hub</h1>
          <p className="text-slate-500 text-sm font-medium">Modern educational resource management and OPAC portal.</p>
        </div>
        <div className="flex gap-3">
          {isAdminOrLibrarian && (
            <button 
              onClick={() => setIsBookModalOpen(true)}
              className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 hover:scale-105 transition-all flex items-center gap-2"
            >
              <Icons.Plus className="w-4 h-4" />
              Catalog Resource
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-4 p-1 bg-slate-200/50 rounded-2xl w-fit overflow-x-auto">
        {isAdminOrLibrarian && (
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === 'dashboard' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >Analytics</button>
        )}
        {isAdminOrLibrarian && (
          <button 
            onClick={() => setActiveTab('catalog')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === 'catalog' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >Catalog</button>
        )}
        <button 
          onClick={() => setActiveTab('opac')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === 'opac' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >OPAC Search</button>
        <button 
          onClick={() => setActiveTab('digital')}
          className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === 'digital' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >Digital Repository</button>
        {isAdminOrLibrarian && (
          <button 
            onClick={() => setActiveTab('circulation')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === 'circulation' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >Circulation</button>
        )}
        {isAdminOrLibrarian && (
          <button 
            onClick={() => setActiveTab('settings')}
            className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 ${activeTab === 'settings' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >Library Config</button>
        )}
      </div>

      {activeTab === 'dashboard' && isAdminOrLibrarian && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in slide-in-from-bottom-4 duration-500">
          {[
            { label: 'Total Volumes', value: books.reduce((acc, b) => acc + b.totalCopies, 0), trend: 'Across all categories', color: 'indigo' },
            { label: 'Books Issued', value: borrowRecords.filter(r => r.status === 'Issued').length, trend: 'Currently out', color: 'emerald' },
            { label: 'Overdue Books', value: borrowRecords.filter(r => r.status === 'Overdue').length, trend: 'Alerts sent', color: 'rose' },
            { label: 'E-Resources', value: digitalResources.length, trend: 'Digital downloads', color: 'amber' },
          ].map((stat, i) => (
            <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-3xl font-black text-slate-800 tracking-tight">{stat.value}</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase">{stat.trend}</p>
            </div>
          ))}
        </div>
      )}

      {(activeTab === 'opac' || activeTab === 'catalog') && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 scale-125">
                <Icons.Search />
              </span>
              <input 
                type="text" 
                placeholder="Search by Title, Author, or ISBN..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-14 pr-6 py-4 bg-slate-50 border-transparent rounded-2xl text-sm font-black focus:ring-2 focus:ring-indigo-500/10 transition-all outline-none"
              />
            </div>
            <select 
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="bg-slate-50 px-6 py-4 rounded-2xl text-xs font-black border-transparent focus:ring-2 focus:ring-indigo-500/10 outline-none cursor-pointer w-full md:w-auto"
            >
              <option value="All">All Categories</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBooks.map(book => (
              <div key={book.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group relative overflow-hidden flex flex-col h-full">
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-6">
                    <span className="text-[10px] font-black text-indigo-500 bg-indigo-50 px-3 py-1 rounded-xl uppercase tracking-widest">{book.category}</span>
                    <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase ${
                      book.status === 'Available' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                    }`}>{book.status}</span>
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-xl font-black text-slate-800 leading-tight group-hover:text-indigo-600 transition-colors">{book.title}</h3>
                    <p className="text-sm font-bold text-slate-400 mt-2">{book.author}</p>
                    <div className="mt-4 flex gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                       <div><p className="opacity-60">ISBN</p><p className="text-slate-600">{book.isbn}</p></div>
                       <div><p className="opacity-60">Location</p><p className="text-slate-600">{book.location}</p></div>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center justify-between pt-6 border-t border-slate-50">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Copies</p>
                      <p className="text-lg font-black text-slate-800">{book.availableCopies} <span className="text-xs text-slate-300">/ {book.totalCopies}</span></p>
                    </div>
                    {activeTab === 'opac' && book.availableCopies > 0 && (
                      <button 
                        onClick={() => { setSelectedBook(book); setIsIssueModalOpen(true); }}
                        className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
                      >Request</button>
                    )}
                    {activeTab === 'catalog' && (
                       <div className="flex gap-2">
                         <button className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:text-indigo-600 transition-all"><Icons.Settings className="w-4 h-4" /></button>
                         <button className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:text-rose-500 transition-all"><Icons.Plus className="w-4 h-4 rotate-45" /></button>
                       </div>
                    )}
                  </div>
                </div>
                <div className="absolute right-[-10%] bottom-[-10%] w-32 h-32 bg-indigo-50 rounded-full blur-3xl opacity-0 group-hover:opacity-60 transition-opacity"></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'digital' && (
        <div className="space-y-8 animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredDigital.map(resource => (
              <div key={resource.id} className="bg-slate-900 p-10 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-8">
                    <span className="text-[10px] font-black text-indigo-400 bg-indigo-400/10 px-4 py-1.5 rounded-2xl uppercase tracking-widest border border-indigo-400/20">{resource.type}</span>
                    <Icons.Library className="w-6 h-6 text-indigo-400" />
                  </div>
                  <h3 className="text-2xl font-black tracking-tight leading-tight">{resource.title}</h3>
                  <p className="text-sm font-medium text-slate-400 mt-2">{resource.author}</p>
                  <p className="text-xs text-slate-300 mt-6 leading-relaxed opacity-80">{resource.description}</p>
                  
                  <button className="w-full mt-10 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl transition-all active:scale-95">Download Resource</button>
                </div>
                <div className="absolute right-[-20%] bottom-[-20%] w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl group-hover:scale-150 transition-all duration-700"></div>
              </div>
            ))}
            {isAdminOrLibrarian && (
              <button className="h-full min-h-[300px] border-4 border-dashed border-slate-200 rounded-[3.5rem] flex flex-col items-center justify-center gap-4 hover:border-indigo-400 hover:bg-indigo-50 transition-all group">
                <div className="p-4 bg-white rounded-3xl shadow-sm text-slate-300 group-hover:text-indigo-600 transition-all"><Icons.Plus className="w-8 h-8" /></div>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Upload Digital Content</p>
              </button>
            )}
          </div>
        </div>
      )}

      {activeTab === 'circulation' && isAdminOrLibrarian && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
             <div className="px-10 py-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <div>
                   <h3 className="text-lg font-black text-slate-800 tracking-tight">Active Loans</h3>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Real-time circulation tracking</p>
                </div>
                <button 
                  onClick={() => setIsIssueModalOpen(true)}
                  className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
                >Issue New Volume</button>
             </div>
             <div className="overflow-x-auto">
                <table className="w-full text-left">
                   <thead className="bg-slate-50/30 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      <tr className="border-b border-slate-100">
                        <th className="px-10 py-5">Book Details</th>
                        <th className="px-10 py-5">Borrower</th>
                        <th className="px-10 py-5">Due Date</th>
                        <th className="px-10 py-5">Status</th>
                        <th className="px-10 py-5 text-right">Action</th>
                      </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-100">
                      {borrowRecords.map(record => (
                        <tr key={record.id} className="hover:bg-slate-50/50 transition-colors">
                           <td className="px-10 py-5">
                              <p className="text-sm font-black text-slate-800">{record.bookTitle}</p>
                              <p className="text-[9px] font-black text-slate-400 uppercase">{record.bookId}</p>
                           </td>
                           <td className="px-10 py-5">
                              <p className="text-xs font-bold text-slate-700">{record.userName}</p>
                              <p className="text-[9px] font-black text-indigo-500 uppercase">{record.userRole} • {record.userId}</p>
                           </td>
                           <td className="px-10 py-5">
                              <p className="text-xs font-black text-slate-800">{record.dueDate}</p>
                           </td>
                           <td className="px-10 py-5">
                              <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase ${
                                record.status === 'Overdue' ? 'bg-rose-50 text-rose-600' : 
                                record.status === 'Returned' ? 'bg-slate-100 text-slate-400' : 'bg-indigo-50 text-indigo-600'
                              }`}>{record.status}</span>
                           </td>
                           <td className="px-10 py-5 text-right">
                              {record.status === 'Issued' && (
                                <button 
                                  onClick={() => handleReturnBook(record.id)}
                                  className="text-indigo-600 font-black text-[10px] uppercase hover:underline"
                                >Mark Returned</button>
                              )}
                           </td>
                        </tr>
                      ))}
                      {borrowRecords.length === 0 && (
                        <tr>
                          <td colSpan={5} className="p-20 text-center">
                            <p className="text-slate-400 text-xs font-bold italic uppercase">No active loans in the database.</p>
                          </td>
                        </tr>
                      )}
                   </tbody>
                </table>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && isAdminOrLibrarian && (
        <div className="max-w-4xl mx-auto bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm animate-in zoom-in-95 duration-500">
           <h3 className="text-2xl font-black text-slate-800 tracking-tight mb-10">Library Configuration</h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-6">
                 <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest border-l-4 border-indigo-600 pl-4">Borrowing Limits</h4>
                 <div className="space-y-4">
                    <label className="block space-y-2">
                       <span className="text-[10px] font-bold text-slate-500 uppercase">Max Books (Students)</span>
                       <input 
                        type="number" 
                        value={settings?.maxBooksPerStudent} 
                        onChange={e => setSettings({...settings!, maxBooksPerStudent: parseInt(e.target.value)})}
                        className="w-full px-6 py-4 bg-slate-50 border-transparent rounded-2xl text-sm font-black focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                       />
                    </label>
                    <label className="block space-y-2">
                       <span className="text-[10px] font-bold text-slate-500 uppercase">Max Books (Teachers)</span>
                       <input 
                        type="number" 
                        value={settings?.maxBooksPerTeacher} 
                        onChange={e => setSettings({...settings!, maxBooksPerTeacher: parseInt(e.target.value)})}
                        className="w-full px-6 py-4 bg-slate-50 border-transparent rounded-2xl text-sm font-black focus:ring-2 focus:ring-indigo-500/10 outline-none" 
                       />
                    </label>
                 </div>
              </div>
              <div className="space-y-6">
                 <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest border-l-4 border-rose-600 pl-4">Fine Management</h4>
                 <div className="space-y-4">
                    <label className="block space-y-2">
                       <span className="text-[10px] font-bold text-slate-500 uppercase">Fine Per Day ($)</span>
                       <input 
                        type="number" 
                        value={settings?.finePerDay} 
                        onChange={e => setSettings({...settings!, finePerDay: parseInt(e.target.value)})}
                        className="w-full px-6 py-4 bg-slate-50 border-transparent rounded-2xl text-sm font-black focus:ring-2 focus:ring-rose-500/10 outline-none" 
                       />
                    </label>
                    <label className="block space-y-2">
                       <span className="text-[10px] font-bold text-slate-500 uppercase">Grace Period (Days)</span>
                       <input 
                        type="number" 
                        value={settings?.gracePeriod} 
                        onChange={e => setSettings({...settings!, gracePeriod: parseInt(e.target.value)})}
                        className="w-full px-6 py-4 bg-slate-50 border-transparent rounded-2xl text-sm font-black focus:ring-2 focus:ring-rose-500/10 outline-none" 
                       />
                    </label>
                 </div>
              </div>
           </div>
           <button 
             onClick={() => db.put('library_settings', settings)}
             className="w-full mt-12 py-5 bg-indigo-600 text-white rounded-[2.5rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-100 hover:scale-105 transition-all"
           >Update Policy Config</button>
        </div>
      )}

      {/* MODALS */}
      {isIssueModalOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl z-[100] flex items-center justify-center p-6">
           <div className="bg-white rounded-[3.5rem] w-full max-w-xl p-12 shadow-2xl animate-in zoom-in-95">
              <div className="flex justify-between items-start mb-10">
                 <div>
                    <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">Book Circulation</h3>
                    <p className="text-slate-400 text-sm font-medium mt-1">Issue volume to a verified library member.</p>
                 </div>
                 <button onClick={() => setIsIssueModalOpen(false)} className="p-4 bg-slate-50 rounded-2xl text-slate-400 hover:text-rose-500 transition-colors">
                    <Icons.Plus className="w-6 h-6 rotate-45" />
                 </button>
              </div>

              <div className="space-y-8">
                 <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Resource Selection</p>
                    <p className="text-lg font-black text-slate-800">{selectedBook?.title || "Search below..."}</p>
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Search Borrower (Member ID)</label>
                    <select 
                      id="borrowerSelect"
                      className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-3xl text-sm font-black outline-none focus:border-indigo-500 transition-all"
                    >
                      <option value="">Select Student or Faculty...</option>
                      {students.map(s => <option key={s.id} value={s.id}>{s.firstName} {s.lastName} (Student • {s.id})</option>)}
                      {teachers.map(t => <option key={t.id} value={t.id}>{t.firstName} {t.lastName} (Faculty • {t.id})</option>)}
                    </select>
                 </div>

                 <button 
                  onClick={() => {
                    const select = document.getElementById('borrowerSelect') as HTMLSelectElement;
                    if (selectedBook && select.value) handleIssueBook(selectedBook.id, select.value);
                  }}
                  className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-indigo-200 transition-all active:scale-[0.98]"
                 >Verify & Finalize Loan</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default Library;
