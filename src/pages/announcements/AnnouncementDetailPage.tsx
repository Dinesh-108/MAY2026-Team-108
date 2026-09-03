import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Megaphone, Pin, Clock, Eye, ArrowLeft, Download, FileText, CheckCircle2, Share2, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const AnnouncementDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { announcements, markAnnouncementAsRead } = useApp();

  const ann = announcements.find(a => a.id === Number(id)) || announcements[0];

  if (!ann) {
    return (
      <div className="p-8 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-600">Announcement not found.</p>
        <Link to="/announcements" className="text-xs text-indigo-600 font-bold hover:underline">
          Back to Announcements
        </Link>
      </div>
    );
  }

  const readPercent = Math.round((ann.readCount / ann.totalTargetUsers) * 100);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Navigation Breadcrumb */}
      <Link to="/announcements" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Announcements</span>
      </Link>

      {/* Main Announcement Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        {/* Top Banner */}
        <div className={`p-6 border-b ${
          ann.priority === 'Urgent' ? 'bg-rose-50/60 border-rose-200' :
          ann.priority === 'Important' ? 'bg-amber-50/60 border-amber-200' : 'bg-slate-50 border-slate-200'
        }`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex flex-wrap items-center gap-2">
              {ann.isPinned && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                  <Pin className="w-3.5 h-3.5 text-amber-600" /> Pinned Priority
                </span>
              )}
              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                ann.priority === 'Urgent' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                ann.priority === 'Important' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-blue-100 text-blue-800 border border-blue-200'
              }`}>
                {ann.priority} Priority
              </span>
              {ann.targetChannels.map((ch, idx) => (
                <span key={idx} className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-slate-700 border border-slate-200 shadow-2xs">
                  #{ch}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{new Date(ann.createdAt).toLocaleString()}</span>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 leading-tight">{ann.title}</h1>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          <div className="space-y-3">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Summary & Overview</h2>
            <p className="text-sm font-medium text-slate-800 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200/80">
              {ann.content}
            </p>
          </div>

          {ann.details && (
            <div className="space-y-3 pt-2">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Detailed Information & Agenda</h2>
              <div className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-white p-5 rounded-xl border border-slate-200">
                {ann.details}
              </div>
            </div>
          )}

          {/* Attachments Section */}
          {ann.attachments && ann.attachments.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>Attached Files & Documents ({ann.attachments.length})</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ann.attachments.map((att, idx) => (
                  <a
                    key={idx}
                    href={att.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-3 bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl flex items-center justify-between gap-3 group transition-all"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 truncate transition-colors">
                          {att.name}
                        </p>
                        <span className="text-[10px] text-slate-500 font-medium">{att.size || 'Attachment File'}</span>
                      </div>
                    </div>
                    <Download className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 shrink-0 transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Author Metadata & Approval */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shadow-2xs">
                {ann.creatorName.charAt(0)}
              </div>
              <div>
                <span className="font-bold text-slate-900 block">{ann.creatorName}</span>
                <span className="text-[11px] text-slate-500 font-medium">{ann.creatorRole} • CFI Student Club</span>
              </div>
            </div>

            {ann.requiresApproval && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold rounded-lg shrink-0">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Approved by {ann.approvedBy || 'Faculty Advisor'}</span>
              </div>
            )}
          </div>

          {/* Read Receipt Metrics Bar */}
          <div className="p-5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-xl space-y-3 shadow-2xs">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 font-bold">
                <Eye className="w-4 h-4 text-indigo-400" />
                <span>Audited Read Receipts Status</span>
              </div>
              <span className="font-mono font-bold text-indigo-300">
                {ann.readCount} of {ann.totalTargetUsers} Members ({readPercent}%)
              </span>
            </div>

            <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-indigo-400 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${readPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between pt-1 text-[11px] text-slate-300">
              <span>Verification requirement active for target department roles.</span>
              <Link
                to={`/announcements/${ann.id}/read-status`}
                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg transition-colors text-xs inline-flex items-center gap-1"
              >
                <span>View Full Member Audit Log →</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
