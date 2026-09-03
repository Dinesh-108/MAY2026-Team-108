import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Megaphone, CheckSquare, Calendar, FolderGit2, QrCode, Trophy, 
  Sparkles, ArrowUpRight, Clock, AlertTriangle, Users, BarChart3, Plus, CheckCircle, Shield
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Dashboard: React.FC = () => {
  const { 
    currentUser, activeClub, announcements, tasks, events, 
    resources, competitions, attendanceSessions, auditLogs 
  } = useApp();

  const urgentAnnouncements = announcements.filter(a => a.priority === 'Urgent');
  const myPendingTasks = tasks.filter(t => t.assigneeName === currentUser.fullName && t.status !== 'Completed');
  const upcomingEvents = events.filter(e => e.status === 'Upcoming' || e.status === 'Registration Open');

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 rounded-2xl p-6 text-white shadow-sm border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xl">{activeClub.logo}</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                {activeClub.name}
              </span>
              <span className="text-xs font-medium text-slate-400">• Role: <strong className="text-amber-300">{currentUser.role}</strong></span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">
              Welcome back, {currentUser.fullName}! 👋
            </h1>
            <p className="text-xs text-slate-300 max-w-2xl">
              Centralized hub for role-based hierarchy communication, task checkpoints, attendance verification, and institutional knowledge preservation.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/tasks/create"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Assign Task</span>
            </Link>
            <Link
              to="/ai-assistant"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-purple-600/80 hover:bg-purple-600 text-white rounded-xl transition-all shadow-sm border border-purple-400/30"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Planner</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Urgent Announcement Alert Banner */}
      {urgentAnnouncements.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start justify-between gap-3 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-amber-100 text-amber-800 shrink-0 mt-0.5">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">Urgent Pinned Announcement</span>
                <span className="text-[10px] bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded font-semibold">Requires Attention</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 mt-0.5">{urgentAnnouncements[0].title}</h3>
              <p className="text-xs text-slate-700 mt-1">{urgentAnnouncements[0].content}</p>
              <p className="text-[11px] text-slate-500 mt-1">
                Posted by {urgentAnnouncements[0].creatorName} ({urgentAnnouncements[0].creatorRole}) • Seen by {urgentAnnouncements[0].readCount}/{urgentAnnouncements[0].totalTargetUsers} members
              </p>
            </div>
          </div>
          <Link
            to={`/announcements/${urgentAnnouncements[0].id}/read-status`}
            className="shrink-0 px-3 py-1.5 bg-amber-200 hover:bg-amber-300 text-amber-950 font-semibold text-xs rounded-lg transition-colors"
          >
            Read Receipts
          </Link>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Pending Tasks</span>
            <CheckSquare className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{tasks.filter(t => t.status !== 'Completed').length}</span>
            <span className="text-[11px] text-emerald-600 font-semibold">{myPendingTasks.length} assigned to you</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '65%' }}></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Upcoming Events</span>
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{upcomingEvents.length}</span>
            <span className="text-[11px] text-blue-600 font-semibold">Reg. open</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-blue-500 h-full rounded-full" style={{ width: '80%' }}></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Active Competitions</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{competitions.length}</span>
            <span className="text-[11px] text-amber-600 font-semibold">2 Qualifier Stages</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-amber-500 h-full rounded-full" style={{ width: '75%' }}></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-medium">Resource Files</span>
            <FolderGit2 className="w-4 h-4 text-purple-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-900">{resources.length}</span>
            <span className="text-[11px] text-purple-600 font-semibold">314 total downloads</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div className="bg-purple-500 h-full rounded-full" style={{ width: '90%' }}></div>
          </div>
        </div>
      </div>

      {/* Main Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Tasks & Events */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Tasks Checkpoints Progress */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-blue-600" />
                  <span>Current Tasks & Checkpoint Progress</span>
                </h2>
                <p className="text-xs text-slate-500">Monitor checkpoint-based completion % and reviewer proof approvals.</p>
              </div>
              <Link to="/tasks" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
                View Task Board <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-4">
              {tasks.map(task => (
                <div key={task.id} className="p-4 bg-slate-50/80 hover:bg-slate-50 rounded-xl border border-slate-200/80 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          task.priority === 'Critical' ? 'bg-rose-100 text-rose-800' :
                          task.priority === 'High' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {task.priority} Priority
                        </span>
                        <span className="text-xs text-slate-500 font-medium">Assignee: <strong className="text-slate-800">{task.assigneeName}</strong></span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-1">{task.title}</h3>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold text-slate-800">{task.progressPercent}% Completed</span>
                      <p className="text-[11px] text-slate-400">Due {task.deadline}</p>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden my-2">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        task.progressPercent === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                      }`}
                      style={{ width: `${task.progressPercent}%` }}
                    />
                  </div>

                  {/* Checkpoints Pills */}
                  <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-slate-200/60">
                    {task.checkpoints.map((cp) => (
                      <span
                        key={cp.id}
                        className={`text-[11px] px-2.5 py-1 rounded-md border flex items-center gap-1 font-medium ${
                          cp.completed
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                            : 'bg-white border-slate-200 text-slate-600'
                        }`}
                      >
                        <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] border border-current">
                          {cp.completed ? '✓' : cp.sequenceNumber}
                        </span>
                        <span>{cp.title}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming Club Events */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-purple-600" />
                  <span>Upcoming Club Events & Activities</span>
                </h2>
                <p className="text-xs text-slate-500">Event timeline status, volunteer allocations, and reports.</p>
              </div>
              <Link to="/events" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1">
                Event Calendar <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map(event => (
                <div key={event.id} className="border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-all flex flex-col bg-white">
                  <div className="h-32 bg-slate-100 relative">
                    <img src={event.banner} alt={event.title} className="w-full h-full object-cover" />
                    <span className="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold rounded-md bg-slate-900/80 text-white backdrop-blur-xs">
                      {event.status}
                    </span>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <span className="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                        {event.category}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-1">{event.title}</h3>
                      <p className="text-xs text-slate-500 line-clamp-2 mt-1">{event.description}</p>
                    </div>
                    <div className="border-t border-slate-100 pt-2 flex items-center justify-between text-xs text-slate-600">
                      <span>Venue: <strong>{event.venue}</strong></span>
                      <Link to={`/events/${event.id}`} className="font-semibold text-blue-600 hover:underline">
                        Details →
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Activity Feed, Quick Actions, Delegated Permissions */}
        <div className="space-y-6">
          {/* Active User Delegated Permissions Card */}
          <div className="bg-slate-900 text-white rounded-xl p-5 shadow-sm space-y-3 border border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-4 h-4" />
                Delegated Permissions
              </span>
              <span className="text-[10px] text-slate-400">{currentUser.role}</span>
            </div>
            <p className="text-xs text-slate-300">
              In Vector Stack, Club Heads delegate functional capabilities directly to coordinators without changing fixed administrative roles.
            </p>
            <div className="space-y-1.5 pt-1">
              {['Manage Members', 'Task Management', 'Event Management', 'Resource Upload', 'Attendance Management'].map((p, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-200 bg-slate-800/60 px-2.5 py-1.5 rounded-lg border border-slate-700/50">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{p}</span>
                </div>
              ))}
            </div>
            <Link
              to="/roles"
              className="block text-center w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors border border-slate-700 mt-2"
            >
              Manage Role Permissions →
            </Link>
          </div>

          {/* Institutional Knowledge / Resource Quick Access */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-purple-600" />
                <span>Recent Knowledge Resources</span>
              </h3>
              <Link to="/resources" className="text-xs text-blue-600 hover:underline font-semibold">View All</Link>
            </div>
            <div className="space-y-2">
              {resources.slice(0, 3).map(res => (
                <div key={res.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200/80 flex items-center justify-between">
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-slate-800 truncate">{res.title}</p>
                    <p className="text-[10px] text-slate-500">{res.category} • {res.fileSize} • v{res.version}</p>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-1 bg-purple-50 text-purple-700 rounded border border-purple-200 shrink-0">
                    {res.downloadCount} DLs
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Log Activity Timeline */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-600" />
                <span>Audit Activity Log</span>
              </h3>
              <Link to="/audit-log" className="text-xs text-blue-600 hover:underline font-semibold">History</Link>
            </div>
            <div className="space-y-3 relative before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {auditLogs.slice(0, 4).map(log => (
                <div key={log.id} className="relative pl-6 text-xs space-y-0.5">
                  <div className="absolute left-0 top-1 w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-white" />
                  <p className="font-semibold text-slate-900">{log.action}</p>
                  <p className="text-[11px] text-slate-600">{log.target}</p>
                  <span className="text-[10px] text-slate-400">{log.userName} • {log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
