import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Scan, CheckCircle2, ArrowLeft, Camera, ShieldCheck, KeyRound } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const QRScannerPage: React.FC = () => {
  const navigate = useNavigate();
  const { markAttendance, currentUser, attendanceSessions } = useApp();
  const [scanned, setScanned] = useState(false);
  const [manualToken, setManualToken] = useState('');
  const [sessionSelected, setSessionSelected] = useState<number>(attendanceSessions[0]?.id || 1);

  const handleSimulateScan = () => {
    if (!currentUser) return;
    const targetSessionId = sessionSelected || attendanceSessions[0]?.id || 1;
    markAttendance(targetSessionId, currentUser.id, true, 'Dynamic QR Verified Scan');
    setScanned(true);
  };

  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const targetSessionId = sessionSelected || attendanceSessions[0]?.id || 1;
    markAttendance(targetSessionId, currentUser.id, true, `Token: ${manualToken || 'Manual QR'}`);
    setScanned(true);
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <Link to="/attendance" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Attendance</span>
      </Link>

      <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-2xl border border-slate-800 space-y-6 text-center">
        <div className="space-y-1">
          <Scan className="w-8 h-8 text-indigo-400 mx-auto" />
          <h1 className="text-lg font-bold">QR Verification Scanner</h1>
          <p className="text-xs text-slate-400">Position the dynamic 30s QR code inside the viewfinder camera box.</p>
        </div>

        {/* Target Session Picker */}
        <div className="text-left space-y-1">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Session</label>
          <select
            value={sessionSelected}
            onChange={e => setSessionSelected(Number(e.target.value))}
            className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {attendanceSessions.map(s => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.sessionDate})
              </option>
            ))}
          </select>
        </div>

        {scanned ? (
          <div className="p-6 bg-emerald-500/20 border border-emerald-500/40 rounded-2xl space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
            <h3 className="text-base font-bold text-emerald-200">Attendance Verified!</h3>
            <p className="text-xs text-slate-300">
              Welcome {currentUser?.fullName || 'Student'}! Your timestamped entry has been recorded in the attendance ledger.
            </p>
            <button
              onClick={() => navigate('/attendance')}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-sm mt-2 cursor-pointer"
            >
              Done & View Ledger
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="relative w-64 h-64 mx-auto border-2 border-indigo-500/50 rounded-2xl flex items-center justify-center overflow-hidden bg-slate-950/80 shadow-inner">
              {/* Animated Scan Line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-indigo-400 to-transparent animate-pulse shadow-[0_0_15px_#818cf8]" />
              <Camera className="w-12 h-12 text-slate-700" />
              <div className="absolute bottom-2 text-[10px] text-slate-400 font-mono">Camera Active & Waiting for QR</div>
            </div>

            <button
              onClick={handleSimulateScan}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Scan Active QR Code</span>
            </button>

            {/* Manual Token Verification fallback */}
            <form onSubmit={handleManualVerify} className="pt-2 border-t border-slate-800 space-y-2 text-left">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Or Enter QR Token:</span>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={manualToken}
                    onChange={e => setManualToken(e.target.value)}
                    placeholder="e.g. CLUB-1-28932"
                    className="w-full pl-8 pr-2 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                >
                  Verify
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
