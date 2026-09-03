import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { FileSpreadsheet, ArrowLeft, CheckCircle2, XCircle, Search, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AttendanceSheetPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { attendanceSessions, attendanceRecords, markAttendance, users } = useApp();

  const session: any = attendanceSessions.find(s => s.id === Number(id)) || attendanceSessions[0] || {
    id: 1,
    title: 'Club General Body Meeting',
    eventTitle: 'Club General Body Meeting',
    date: '2026-03-01',
    sessionDate: '2026-03-01',
    sessionType: 'Meeting',
    location: 'CFI Hall & Vector Arena',
    presentCount: 14,
    absentCount: 2,
    records: []
  };

  // Get records from attendanceRecords or fallback
  const sessionRecords = attendanceRecords.filter(r => r.sessionId === session.id);
  const displayRecords = sessionRecords.length > 0 ? sessionRecords : (session.records || users.slice(0, 10).map((u, i) => ({
    id: i + 1,
    sessionId: session.id,
    userId: u.id,
    userName: u.fullName,
    department: u.department,
    checkInTime: '18:15',
    status: (i % 5 === 0 ? 'Absent' : 'Present') as 'Present' | 'Late' | 'Absent',
    isPresent: i % 5 !== 0,
    verificationMethod: 'Dynamic QR Scan'
  })));

  const presentCount = displayRecords.filter(r => ('isPresent' in r ? r.isPresent : r.status === 'Present')).length;
  const totalCount = displayRecords.length;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/attendance" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Attendance</span>
      </Link>

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-900">
            {session.sessionType || 'Meeting'} Session
          </span>
          <span className="text-xs text-slate-500 font-medium">{session.sessionDate || session.date || 'Today'}</span>
        </div>
        <h1 className="text-xl font-bold text-slate-900">{session.title || session.eventTitle || 'Session Attendance'}</h1>
        <p className="text-xs text-slate-500">Location: {session.location || 'IIT Madras Campus'} • Verified Records</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700">
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" />
            <span>Member Attendance Ledger</span>
          </span>
          <span className="bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg">
            {presentCount} Present / {totalCount} Total
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {displayRecords.map((rec: any) => {
            const isPresent = rec.isPresent !== undefined ? rec.isPresent : rec.status === 'Present';
            return (
              <div key={rec.id || rec.userId} className="p-3.5 flex items-center justify-between text-xs hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${isPresent ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                  <div>
                    <p className="font-bold text-slate-900">{rec.userName}</p>
                    <p className="text-[10px] text-slate-400">
                      Dept: {rec.department} • Time: {rec.checkInTime || 'Recorded'} • Method: {rec.verificationMethod || 'QR Verification'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => markAttendance(session.id, isPresent ? 'Absent' : 'Present')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isPresent ? 'bg-emerald-100 text-emerald-800 hover:bg-rose-100 hover:text-rose-800' : 'bg-rose-100 text-rose-800 hover:bg-emerald-100 hover:text-emerald-800'
                    }`}
                  >
                    {isPresent ? 'Mark Absent' : 'Mark Present'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
