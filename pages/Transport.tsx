
import React, { useState, useEffect } from 'react';
import { Icons } from '../constants';
import { Vehicle, Route, Student } from '../types';
import { db } from '../services/db';

interface TransportStaff {
  id: string;
  name: string;
  role: 'Driver' | 'Conductor';
  licenseExpiry?: string;
  assignedVehicleId: string;
  phone: string;
}

interface TransportAttendanceRecord {
  id?: number;
  studentId: string;
  routeId: string;
  date: string;
  status: 'Boarded' | 'Missed';
}

const Transport: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'fleet' | 'routes' | 'attendance' | 'staff' | 'logs'>('fleet');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [staff, setStaff] = useState<TransportStaff[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<TransportAttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter states for attendance
  const [selectedRouteId, setSelectedRouteId] = useState<string>('');
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    loadTransportData();
  }, []);

  const loadTransportData = async () => {
    setLoading(true);
    const [vList, rList, sList, studList, attList] = await Promise.all([
      db.getAll<Vehicle>('vehicles'),
      db.getAll<Route>('routes'),
      db.getAll<TransportStaff>('staff'),
      db.getAll<Student>('students'),
      db.getAll<TransportAttendanceRecord>('transport_attendance')
    ]);
    setVehicles(vList);
    setRoutes(rList);
    setStaff(sList);
    setStudents(studList);
    setAttendanceRecords(attList);
    if (rList.length > 0) setSelectedRouteId(rList[0].id);
    setLoading(false);
  };

  const markAttendance = async (studentId: string, status: 'Boarded' | 'Missed') => {
    const record: TransportAttendanceRecord = {
      studentId,
      routeId: selectedRouteId,
      date: attendanceDate,
      status
    };
    await db.put('transport_attendance', record);
    await loadTransportData();
  };

  const getAttendanceStatus = (studentId: string) => {
    return attendanceRecords.find(r => r.studentId === studentId && r.date === attendanceDate)?.status;
  };

  if (loading) return (
    <div className="flex items-center justify-center h-96">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">Transport Logistics</h1>
          <p className="text-slate-500 text-sm">Fleet management, daily roll-call, and compliance.</p>
        </div>
        <div className="flex gap-3">
          <button 
            className="bg-amber-600 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-amber-700 transition-all shadow-xl shadow-amber-100"
          >
            <Icons.Plus />
            Register Vehicle
          </button>
        </div>
      </div>

      <div className="flex gap-4 p-1 bg-slate-100 rounded-2xl w-fit">
        {[
          { id: 'fleet', name: 'Fleet Master' },
          { id: 'routes', name: 'Route Setup' },
          { id: 'attendance', name: 'Daily Roll Call' },
          { id: 'staff', name: 'Staff Assignments' },
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
              activeSubTab === tab.id ? 'bg-white text-amber-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
            }`}
          >{tab.name}</button>
        ))}
      </div>

      {activeSubTab === 'fleet' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          {vehicles.map(v => (
            <div key={v.id} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm group">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-black text-slate-800 tracking-tight">{v.registrationNumber}</h3>
                  <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mt-1">{v.type} • {v.capacity} Seats</p>
                </div>
                <span className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded text-[8px] font-black uppercase">{v.status}</span>
              </div>
              <div className="p-4 bg-slate-900 rounded-2xl text-white">
                 <p className="text-[8px] font-black text-amber-400 uppercase">Policy Expiry</p>
                 <p className="text-xs font-bold mt-1">{v.insuranceExpiry}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeSubTab === 'attendance' && (
        <div className="space-y-6 animate-in fade-in duration-300">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex gap-4 w-full md:w-auto">
              <select 
                value={selectedRouteId} 
                onChange={e => setSelectedRouteId(e.target.value)}
                className="px-4 py-2 bg-slate-50 rounded-xl text-xs font-bold border border-slate-200 outline-none"
              >
                {routes.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <input 
                type="date" 
                value={attendanceDate}
                onChange={e => setAttendanceDate(e.target.value)}
                className="px-4 py-2 bg-slate-50 rounded-xl text-xs font-bold border border-slate-200 outline-none"
              />
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <p className="text-[8px] font-black text-slate-400 uppercase">Boarded</p>
                <p className="text-lg font-black text-emerald-500">{attendanceRecords.filter(r => r.date === attendanceDate && r.status === 'Boarded').length}</p>
              </div>
              <div className="text-center">
                <p className="text-[8px] font-black text-slate-400 uppercase">Missed</p>
                <p className="text-lg font-black text-rose-500">{attendanceRecords.filter(r => r.date === attendanceDate && r.status === 'Missed').length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">
             <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                    <th className="px-8 py-4">Student</th>
                    <th className="px-8 py-4">Route ID</th>
                    <th className="px-8 py-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {students.slice(0, 10).map(student => (
                    <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-8 py-4">
                        <div className="flex items-center gap-3">
                          <img src={student.avatar} className="w-8 h-8 rounded-full border shadow-sm" />
                          <div>
                            <p className="text-xs font-bold text-slate-800">{student.firstName} {student.lastName}</p>
                            <p className="text-[9px] text-slate-400 font-bold uppercase">{student.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase">{selectedRouteId}</td>
                      <td className="px-8 py-4">
                        <div className="flex justify-center gap-2">
                          <button 
                            onClick={() => markAttendance(student.id, 'Boarded')}
                            className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${
                              getAttendanceStatus(student.id) === 'Boarded' ? 'bg-emerald-500 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                            }`}
                          >Boarded</button>
                          <button 
                            onClick={() => markAttendance(student.id, 'Missed')}
                            className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase transition-all ${
                              getAttendanceStatus(student.id) === 'Missed' ? 'bg-rose-500 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                            }`}
                          >Missed</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
             </table>
          </div>
        </div>
      )}

      {activeSubTab === 'staff' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
          {staff.map(member => (
            <div key={member.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex gap-6 items-center group hover:shadow-xl transition-all">
              <div className="w-20 h-20 bg-amber-50 rounded-3xl flex items-center justify-center text-amber-600 font-black text-2xl border-4 border-white shadow-lg">
                {member.name.charAt(0)}
              </div>
              <div className="flex-1">
                 <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-lg font-black text-slate-800 tracking-tight">{member.name}</h4>
                      <p className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">{member.role} • {member.id}</p>
                    </div>
                    <button className="text-[10px] font-black text-indigo-600 hover:underline">Edit Staff</button>
                 </div>
                 <div className="mt-4 flex gap-6 border-t border-slate-50 pt-4">
                    <div>
                       <p className="text-[8px] font-black text-slate-400 uppercase">Phone</p>
                       <p className="text-xs font-bold text-slate-700">{member.phone}</p>
                    </div>
                    <div>
                       <p className="text-[8px] font-black text-slate-400 uppercase">Assigned to</p>
                       <p className="text-xs font-bold text-indigo-600">{member.assignedVehicleId || 'Unassigned'}</p>
                    </div>
                 </div>
              </div>
            </div>
          ))}
          <button className="h-full min-h-[140px] rounded-[2rem] border-2 border-dashed border-slate-200 hover:border-amber-400 hover:bg-amber-50/30 flex flex-col items-center justify-center gap-2 transition-all">
             <div className="p-2 bg-slate-100 rounded-xl text-slate-300"><Icons.Plus /></div>
             <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Register New Crew Member</p>
          </button>
        </div>
      )}

      {activeSubTab === 'routes' && (
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in duration-300">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr className="text-[10px] font-black text-slate-400 uppercase">
                <th className="px-8 py-5">Route Identity</th>
                <th className="px-8 py-5">Distance</th>
                <th className="px-8 py-5">Stops</th>
                <th className="px-8 py-5">Term Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {routes.map(r => (
                <tr key={r.id}>
                  <td className="px-8 py-5 font-bold text-sm text-slate-800">{r.name}</td>
                  <td className="px-8 py-5 text-xs font-black text-slate-600">{r.distance} KM</td>
                  <td className="px-8 py-5 text-xs font-bold text-slate-400">{r.stops.length} Pickup Points</td>
                  <td className="px-8 py-5 font-black text-slate-800">${r.baseFee}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Transport;
