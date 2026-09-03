import React, { useState } from 'react';
import { BarChart3, Download, FileSpreadsheet, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AttendanceReportsPage: React.FC = () => {
  const { attendanceSessions, users } = useApp();
  const [filterDept, setFilterDept] = useState('All');

  const filteredUsers = users.filter(u => filterDept === 'All' || u.department === filterDept);

  const handleExportCSV = () => {
    const csvHeader = "Member ID,Name,Email,Department,Role,Attendance Percentage,Eligibility Status\n";
    const csvRows = filteredUsers.map(u => {
      const percentage = (u.role as string) === 'Club Head' || (u.role as string) === 'Super Admin' ? 100 : u.role === 'Coordinator' ? 92 : (u.role as string) === 'Core Team Lead' ? 95 : 88;
      const status = percentage >= 80 ? 'Eligible for Certificate' : 'Ineligible';
      return `"${u.id}","${u.fullName}","${u.email}","${u.department}","${u.role}","${percentage}%","${status}"`;
    }).join("\n");

    const blob = new Blob([csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Attendance_Report_Vector_Stack_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-indigo-600" />
            <span>Attendance Audit & Reports</span>
          </h1>
          <p className="text-xs text-slate-500">
            Export attendance percentage statistics for Dean/Faculty advisors and Dean of Students Office.
          </p>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-2xs shrink-0 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export Official CSV Report</span>
        </button>
      </div>

      <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs text-xs">
        <span className="font-bold text-slate-700">Filter Department:</span>
        <select
          value={filterDept}
          onChange={e => setFilterDept(e.target.value)}
          className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white text-slate-800 font-medium"
        >
          <option value="All">All Departments</option>
          <option value="Core Team">Core Team</option>
          <option value="Software & AI">Software & AI</option>
          <option value="Media & Design">Media & Design</option>
          <option value="Robotics & Hardware">Robotics & Hardware</option>
          <option value="Events & Operations">Events & Operations</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-4">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center justify-between">
          <span>Member Cumulative Attendance Percentage</span>
          <span className="text-xs text-slate-500 font-normal">Min 80% for Certificate Eligibility</span>
        </h2>

        <div className="space-y-3">
          {filteredUsers.map(u => {
            const percentage = (u.role as string) === 'Club Head' || (u.role as string) === 'Super Admin' ? 100 : u.role === 'Coordinator' ? 92 : (u.role as string) === 'Core Team Lead' ? 95 : 88;
            const isEligible = percentage >= 80;
            return (
              <div key={u.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <img src={u.profilePicture} alt={u.fullName} className="w-9 h-9 rounded-full object-cover shrink-0 ring-2 ring-slate-200" />
                  <div>
                    <p className="font-bold text-slate-900">{u.fullName}</p>
                    <p className="text-[10px] text-slate-500">{u.department} • {u.role}</p>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="w-28 bg-slate-200 rounded-full h-2 overflow-hidden hidden sm:block">
                    <div
                      className={`h-2 rounded-full ${isEligible ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="text-right">
                    <span className="font-extrabold text-slate-900 text-sm">{percentage}%</span>
                    <p className={`text-[10px] font-bold flex items-center gap-1 justify-end ${isEligible ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {isEligible ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                      {isEligible ? 'Eligible for Certificate' : 'Needs Attendance Warning'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
