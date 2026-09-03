import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Sparkles, MapPin, Users, Phone, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CreateEventPage: React.FC = () => {
  const navigate = useNavigate();
  const { createEvent, currentUser } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [venue, setVenue] = useState('CRC Hall 101, IIT Madras');
  const [eventDate, setEventDate] = useState('2026-08-10T10:00');
  const [capacity, setCapacity] = useState(100);
  const [category, setCategory] = useState<'Workshop' | 'Hackathon' | 'Technical Talk' | 'Competition' | 'Meeting'>('Workshop');
  const [requiredVolunteers, setRequiredVolunteers] = useState(5);
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/vector-club-event');
  const [venueMapLink, setVenueMapLink] = useState('https://maps.google.com/?q=CRC+IIT+Madras');
  const [registrationLink, setRegistrationLink] = useState('https://cfi.iitm.ac.in/register/event');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [extraLinks, setExtraLinks] = useState<{ title: string; url: string }[]>([]);
  const [isAiGenerating, setIsAiGenerating] = useState(false);

  const handleAddLink = () => {
    if (!linkTitle || !linkUrl) return;
    setExtraLinks(prev => [...prev, { title: linkTitle, url: linkUrl }]);
    setLinkTitle('');
    setLinkUrl('');
  };

  const handleAiPlan = async () => {
    if (!title) return alert('Please enter an event title first!');
    setIsAiGenerating(true);
    try {
      const res = await fetch('/api/gemini/event-planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventTitle: title, category, capacity })
      });
      const data = await res.json();
      if (data.plan) {
        setDescription(prev => prev ? `${prev}\n\n${data.plan}` : data.plan);
      } else if (data.result) {
        setDescription(prev => prev ? `${prev}\n\n${data.result}` : data.result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createEvent({
      title,
      description,
      venue,
      eventDate,
      capacity,
      category,
      requiredVolunteers,
      meetingLink,
      venueMapLink,
      registrationLink,
      links: extraLinks
    });
    navigate('/events');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          <span>Schedule New Club Event</span>
        </h1>
        <p className="text-xs text-slate-500">
          Configure event details, volunteer needs, venue logistics, and timeline.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Event Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Generative AI & LLM Fine-Tuning Bootcamp"
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-slate-700">Event Description & Agenda</label>
            <button
              type="button"
              onClick={handleAiPlan}
              disabled={isAiGenerating}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg"
            >
              <Sparkles className="w-3 h-3 text-purple-600" />
              <span>{isAiGenerating ? 'Generating AI Plan...' : 'AI Event Plan'}</span>
            </button>
          </div>
          <textarea
            required
            rows={5}
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Provide event objectives, prerequisites, and timeline..."
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white"
            >
              <option value="Workshop">Workshop</option>
              <option value="Hackathon">Hackathon</option>
              <option value="Technical Talk">Technical Talk</option>
              <option value="Competition">Competition</option>
              <option value="Meeting">Meeting</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Venue Location</label>
            <input
              type="text"
              required
              value={venue}
              onChange={e => setVenue(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Event Date & Time</label>
            <input
              type="datetime-local"
              required
              value={eventDate}
              onChange={e => setEventDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Event Links & Navigation</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Google Meet / Virtual Link</label>
              <input
                type="url"
                value={meetingLink}
                onChange={e => setMeetingLink(e.target.value)}
                placeholder="https://meet.google.com/..."
                className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Google Maps Venue Navigation Link</label>
              <input
                type="url"
                value={venueMapLink}
                onChange={e => setVenueMapLink(e.target.value)}
                placeholder="https://maps.google.com/..."
                className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">External Registration Form Link</label>
            <input
              type="url"
              value={registrationLink}
              onChange={e => setRegistrationLink(e.target.value)}
              placeholder="https://shaastra.org/register/..."
              className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="pt-2 border-t border-slate-200/80 space-y-2">
            <label className="block text-[11px] font-bold text-slate-800">Resource Links & Problem Statements</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={linkTitle}
                onChange={e => setLinkTitle(e.target.value)}
                placeholder="Link Title (e.g. Rulebook PDF)"
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
              />
              <input
                type="url"
                value={linkUrl}
                onChange={e => setLinkUrl(e.target.value)}
                placeholder="https://example.com/rulebook.pdf"
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
              />
            </div>
            <button
              type="button"
              onClick={handleAddLink}
              className="px-3 py-1 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg"
            >
              + Add Resource Link
            </button>

            {extraLinks.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {extraLinks.map((l, idx) => (
                  <a
                    key={idx}
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 bg-white border border-slate-300 text-slate-800 text-xs font-medium rounded-lg inline-flex items-center gap-1.5"
                  >
                    🔗 {l.title}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs"
          >
            Publish Event
          </button>
        </div>
      </form>
    </div>
  );
};
