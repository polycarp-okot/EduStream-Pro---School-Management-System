
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { Ticket, TicketStatus, TicketComment } from '../types';
import { db } from '../services/db';

const Tickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<TicketStatus | 'All'>('All');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [newComment, setNewComment] = useState('');
  const [isInternal, setIsInternal] = useState(false);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    setLoading(true);
    const tList = await db.getAll<Ticket>('tickets');
    setTickets(tList);
    setLoading(false);
  };

  const handleUpdateStatus = async (status: TicketStatus) => {
    if (!selectedTicket) return;
    const updated = { ...selectedTicket, status, updatedAt: new Date().toISOString() };
    await db.put('tickets', updated);
    await loadTickets();
    setSelectedTicket(updated);
  };

  const handleAddComment = async () => {
    if (!selectedTicket || !newComment.trim()) return;

    const comment: TicketComment = {
      id: `COM-${Date.now()}`,
      authorId: 'ADM-01',
      authorName: 'Admin Officer',
      content: newComment,
      date: new Date().toISOString(),
      isInternal
    };

    const updated = { 
      ...selectedTicket, 
      comments: [...(selectedTicket.comments || []), comment],
      updatedAt: new Date().toISOString()
    };

    await db.put('tickets', updated);
    await loadTickets();
    setSelectedTicket(updated);
    setNewComment('');
  };

  const statusColors: Record<TicketStatus, string> = {
    'Open': 'bg-rose-50 text-rose-600 border-rose-100',
    'Assigned': 'bg-indigo-50 text-indigo-600 border-indigo-100',
    'In Progress': 'bg-amber-50 text-amber-600 border-amber-100',
    'Resolved': 'bg-emerald-50 text-emerald-600 border-emerald-100',
    'Closed': 'bg-slate-50 text-slate-400 border-slate-100'
  };

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight text-[28px]">Support Desk</h1>
          <p className="text-slate-500 text-sm">Cross-departmental issue tracking and communication.</p>
        </div>
        <button className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100">
          <Icons.Plus className="w-4 h-4" />
          Raise Ticket
        </button>
      </div>

      <div className="flex gap-8">
        <div className="flex-1 space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-100 flex gap-4">
            <select 
              value={filter} 
              onChange={(e) => setFilter(e.target.value as any)}
              className="px-4 py-2 bg-slate-50 rounded-xl text-xs font-bold text-slate-600 outline-none border border-slate-100 cursor-pointer"
            >
              <option value="All">All Live Tickets</option>
              <option value="Open">Open</option>
              <option value="In Progress">Active</option>
              <option value="Resolved">Resolved</option>
            </select>
            <div className="relative flex-1">
               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 scale-75">
                 <Icons.Search className="w-4 h-4" />
               </span>
               <input type="text" placeholder="Search support threads..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-100 rounded-xl text-xs font-bold outline-none" />
            </div>
          </div>

          <div className="space-y-3">
            {tickets.filter(t => filter === 'All' || t.status === filter).map(ticket => (
              <div 
                key={ticket.id} 
                onClick={() => setSelectedTicket(ticket)}
                className={`bg-white p-6 rounded-[2.5rem] border transition-all cursor-pointer group hover:shadow-xl hover:shadow-indigo-50 ${
                  selectedTicket?.id === ticket.id ? 'border-indigo-500 ring-4 ring-indigo-500/5' : 'border-slate-100'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{ticket.id} • {ticket.category}</span>
                  <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase border ${statusColors[ticket.status]}`}>
                    {ticket.status}
                  </span>
                </div>
                <h4 className="text-[15px] font-black text-slate-800 group-hover:text-indigo-600 transition-colors leading-tight">{ticket.subject}</h4>
                <div className="mt-4 flex justify-between items-center border-t border-slate-50 pt-4">
                   <div className="flex items-center gap-2">
                      <img src={`https://picsum.photos/seed/${ticket.creatorId}/50`} className="w-6 h-6 rounded-full grayscale opacity-50" />
                      <span className="text-[10px] font-bold text-slate-400">{ticket.creatorName}</span>
                   </div>
                   <span className={`text-[10px] font-black uppercase tracking-tighter ${ticket.priority === 'High' ? 'text-rose-500' : 'text-slate-400'}`}>
                      {ticket.priority} Priority
                   </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="w-[450px]">
          {selectedTicket ? (
            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-2xl shadow-indigo-100 overflow-hidden sticky top-32 animate-in fade-in zoom-in-95 duration-300 h-[75vh] flex flex-col">
               <div className="p-8 bg-slate-50/50 border-b border-slate-100 shrink-0">
                  <div className="flex justify-between items-start mb-4">
                     <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase ${statusColors[selectedTicket.status]}`}>
                        {selectedTicket.status}
                     </span>
                     <div className="flex gap-2">
                        <button onClick={() => handleUpdateStatus('Resolved')} className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-[9px] font-black uppercase hover:bg-emerald-700 transition-all">Resolve</button>
                        <button onClick={() => setSelectedTicket(null)} className="p-1.5 text-slate-400 hover:text-slate-600">
                          <Icons.Plus className="w-5 h-5 rotate-45" />
                        </button>
                     </div>
                  </div>
                  <h3 className="text-lg font-black text-slate-800 leading-tight">{selectedTicket.subject}</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">{selectedTicket.category} • {selectedTicket.priority} Priority</p>
               </div>
               
               <div className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
                  <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 relative">
                     <p className="text-xs text-slate-600 leading-relaxed font-medium">{selectedTicket.description}</p>
                     <span className="absolute -top-3 left-6 bg-white border border-slate-100 px-2 py-0.5 rounded text-[8px] font-black text-slate-400 uppercase">Description</span>
                  </div>

                  <div className="space-y-4">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Communication Thread</h5>
                    {selectedTicket.comments?.map(comment => (
                      <div key={comment.id} className={`p-4 rounded-[1.5rem] border ${comment.isInternal ? 'bg-indigo-50/50 border-indigo-100 italic ml-4' : 'bg-white border-slate-100'}`}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[9px] font-black text-slate-800 uppercase tracking-tight">{comment.authorName}</span>
                          <span className="text-[8px] font-bold text-slate-400 uppercase">{new Date(comment.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-xs text-slate-600 font-medium leading-relaxed">{comment.content}</p>
                        {comment.isInternal && <span className="text-[7px] font-black text-indigo-400 uppercase mt-1 block">Internal Only</span>}
                      </div>
                    ))}
                    {(!selectedTicket.comments || selectedTicket.comments.length === 0) && (
                      <p className="text-center py-6 text-[10px] text-slate-400 font-bold italic uppercase">No responses yet.</p>
                    )}
                  </div>
               </div>

               <div className="p-6 bg-white border-t border-slate-100 space-y-3 shrink-0">
                  <textarea 
                    value={newComment}
                    onChange={e => setNewComment(e.target.value)}
                    placeholder="Type your message or internal note..." 
                    className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-50 text-xs font-medium outline-none focus:ring-4 focus:ring-indigo-500/5 h-20 resize-none"
                  />
                  <div className="flex items-center justify-between">
                     <label className="flex items-center gap-2 cursor-pointer group">
                        <input 
                          type="checkbox" 
                          checked={isInternal} 
                          onChange={e => setIsInternal(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-200 text-indigo-600 focus:ring-indigo-500" 
                        />
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight group-hover:text-indigo-500 transition-colors">Mark Internal</span>
                     </label>
                     <button 
                       onClick={handleAddComment}
                       className="bg-indigo-600 text-white px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-100 active:scale-95 transition-all"
                     >Send Message</button>
                  </div>
               </div>
            </div>
          ) : (
            <div className="bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200 p-20 text-center sticky top-32">
              <div className="w-20 h-20 bg-white rounded-[2rem] flex items-center justify-center mx-auto text-slate-200 shadow-sm mb-6 scale-125">
                 <Icons.Support className="w-12 h-12" />
              </div>
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest max-w-[200px] mx-auto leading-relaxed">Select a thread from the persistent database to participate in resolution.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Tickets;
