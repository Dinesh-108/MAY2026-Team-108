import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Calendar, MapPin, Users, Phone, Clock, FileText, ExternalLink, Video,
  CheckCircle2, ArrowLeft, DollarSign, Award, Image as ImageIcon, Star, UserCheck
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { events, registerForEvent } = useApp();

  const event = events.find(e => e.id === Number(id)) || events[0];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/events" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Events Calendar</span>
      </Link>

      {/* Hero Banner */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs space-y-4">
        <div className="h-56 bg-slate-900 relative">
          <img src={event.banner} alt={event.title} className="w-full h-full object-cover opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-4 left-6 right-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-600 text-white shadow-2xs">
                {event.category}
              </span>
              <h1 className="text-2xl font-bold mt-2 leading-tight">{event.title}</h1>
              <p className="text-xs text-slate-300 mt-1">Organized by {event.organizer}</p>
            </div>

            <Link
              to={`/events/${event.id}/register`}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-xs shrink-0 flex items-center justify-center gap-2 transition-all"
            >
              <UserCheck className="w-4 h-4" />
              <span>Register Now</span>
            </Link>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">About & Objectives</h2>
            <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
              {event.description}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] font-semibold uppercase">Venue</span>
              <strong className="text-slate-800 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                {event.venue}
              </strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] font-semibold uppercase">Date & Time</span>
              <strong className="text-slate-800 block mt-0.5">{new Date(event.eventDate).toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] font-semibold uppercase">Capacity</span>
              <strong className="text-slate-800 block mt-0.5">{event.registeredCount} / {event.capacity} Registered</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px] font-semibold uppercase">Contact Lead</span>
              <strong className="text-slate-800 block mt-0.5">{event.contactPerson} ({event.contactPhone})</strong>
            </div>
          </div>

          {/* Useful Links & Navigation Component */}
          <div className="p-4 bg-indigo-50/60 border border-indigo-100 rounded-xl space-y-3">
            <h3 className="text-xs font-bold text-indigo-950 uppercase tracking-wider flex items-center gap-1.5">
              <ExternalLink className="w-4 h-4 text-indigo-600" />
              <span>Event Portals & Resource Links</span>
            </h3>

            <div className="flex flex-wrap gap-2.5 text-xs">
              {event.meetingLink && (
                <a
                  href={event.meetingLink}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-white hover:bg-slate-50 text-indigo-900 border border-indigo-200 font-bold rounded-lg shadow-2xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <Video className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Google Meet Room</span>
                </a>
              )}

              {event.venueMapLink && (
                <a
                  href={event.venueMapLink}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-white hover:bg-slate-50 text-indigo-900 border border-indigo-200 font-bold rounded-lg shadow-2xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-rose-600" />
                  <span>Google Maps Location</span>
                </a>
              )}

              {event.registrationLink && (
                <a
                  href={event.registrationLink}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-2xs inline-flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Official Registration Form</span>
                </a>
              )}
            </div>

            {event.links && event.links.length > 0 && (
              <div className="pt-2 border-t border-indigo-200/60 space-y-1.5">
                <span className="text-[11px] font-bold text-indigo-900 block">Attached Rulebooks & Docs:</span>
                <div className="flex flex-wrap gap-2">
                  {event.links.map((l, i) => (
                    <a
                      key={i}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 bg-white border border-indigo-200 text-indigo-950 text-xs font-semibold rounded-md hover:bg-indigo-50 inline-flex items-center gap-1"
                    >
                      📎 {l.title}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Event Lifecycle Timeline */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Clock className="w-4 h-4 text-blue-600" />
          <span>Event Lifecycle Timeline</span>
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {event.timeline.map((step) => (
            <div
              key={step.id}
              className={`p-3 rounded-xl border text-center space-y-1 ${
                step.status === 'completed' ? 'bg-emerald-50 border-emerald-200 text-emerald-950' :
                step.status === 'current' ? 'bg-blue-50 border-blue-300 text-blue-950 font-bold ring-2 ring-blue-400/20' :
                'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              <div className="w-5 h-5 rounded-full mx-auto flex items-center justify-center text-[10px] font-bold border border-current">
                {step.status === 'completed' ? '✓' : step.id}
              </div>
              <p className="text-[11px] font-semibold line-clamp-2">{step.title}</p>
              {step.date && <p className="text-[9px] text-slate-500">{step.date}</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Volunteer Requirements */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" />
            <span>Volunteer Deployment ({event.assignedVolunteersCount} / {event.requiredVolunteers} Assigned)</span>
          </h2>
          <button
            onClick={() => alert('Volunteer application submitted! The event coordinator will review your request.')}
            className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold rounded-xl transition-colors"
          >
            Apply as Volunteer
          </button>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
          <div
            className="bg-indigo-600 h-2 rounded-full"
            style={{ width: `${Math.min(100, Math.round((event.assignedVolunteersCount / event.requiredVolunteers) * 100))}%` }}
          />
        </div>
      </div>

      {/* Post-Event History & Final Report Attachment (If available) */}
      {event.report && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <FileText className="w-4 h-4 text-purple-600" />
            <span>Post-Event Institutional Record & Report</span>
          </h2>

          <div className="p-4 bg-purple-50/50 border border-purple-200 rounded-xl space-y-3">
            <p className="text-xs text-slate-800 font-medium">{event.report.summary}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-2">
              <div className="p-2.5 bg-white rounded-lg border border-purple-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Attendance</span>
                <strong className="text-purple-900 text-sm">{event.report.attendanceCount} Attendees</strong>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-purple-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Expenditure</span>
                <strong className="text-purple-900 text-sm">₹{event.report.expenditure}</strong>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-purple-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Feedback Score</span>
                <strong className="text-purple-900 text-sm flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  {event.report.feedbackScore} / 5.0
                </strong>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-purple-100">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Winners</span>
                <strong className="text-purple-900 text-xs truncate block">{event.report.winners?.join(', ')}</strong>
              </div>
            </div>

            {/* Photo Gallery */}
            <div className="space-y-1 pt-2">
              <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5 text-slate-500" /> Attached Event Photos
              </span>
              <div className="flex gap-2">
                {event.report.photos.map((img, i) => (
                  <img key={i} src={img} alt="Event Photo" className="w-24 h-16 object-cover rounded-lg border border-slate-200" />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

