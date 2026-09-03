import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Megaphone, Pin, AlertTriangle, Send, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AnnouncementPriority } from '../../types';

export const CreateAnnouncementPage: React.FC = () => {
  const navigate = useNavigate();
  const { addAnnouncement, currentUser } = useApp();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [details, setDetails] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [attachments, setAttachments] = useState<{ name: string; url: string; size?: string }[]>([]);
  const [priority, setPriority] = useState<AnnouncementPriority>('Normal');
  const [isPinned, setIsPinned] = useState(false);
  const [requiresApproval, setRequiresApproval] = useState(false);
  const [selectedChannels, setSelectedChannels] = useState<string[]>(['Everyone']);

  const channelsList = ['Everyone', 'Core Team', 'Media & Design', 'Software & AI', 'Robotics & Hardware', 'Events & Operations'];

  const toggleChannel = (ch: string) => {
    if (selectedChannels.includes(ch)) {
      setSelectedChannels(selectedChannels.filter(c => c !== ch));
    } else {
      setSelectedChannels([...selectedChannels, ch]);
    }
  };

  const handleAddAttachment = () => {
    if (!attachmentName || !attachmentUrl) return;
    setAttachments(prev => [...prev, { name: attachmentName, url: attachmentUrl, size: '2.4 MB PDF' }]);
    setAttachmentName('');
    setAttachmentUrl('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addAnnouncement({
      title,
      content,
      details,
      attachments,
      priority,
      isPinned,
      requiresApproval,
      targetChannels: selectedChannels
    });
    navigate('/announcements');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
        <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Megaphone className="w-5 h-5 text-amber-600" />
          <span>Create New Announcement</span>
        </h1>
        <p className="text-xs text-slate-500">
          Target messages to specific role hierarchies or department channels.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Announcement Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Mandatory Hardware Lab Equipment Inventory Check"
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Brief Summary / Headline</label>
          <textarea
            required
            rows={3}
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Short summary shown in notifications and feed card..."
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Detailed Information & Notice Agenda (Optional)
          </label>
          <textarea
            rows={5}
            value={details}
            onChange={e => setDetails(e.target.value)}
            placeholder="In-depth details, instructions, room assignments, or guidelines visible on the Announcement Details page..."
            className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <label className="block text-xs font-bold text-slate-800">Attach Document or PDF Links</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={attachmentName}
              onChange={e => setAttachmentName(e.target.value)}
              placeholder="Document Title (e.g. Schedule PDF)"
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
            />
            <input
              type="url"
              value={attachmentUrl}
              onChange={e => setAttachmentUrl(e.target.value)}
              placeholder="https://example.com/file.pdf"
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
            />
          </div>
          <button
            type="button"
            onClick={handleAddAttachment}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold rounded-lg"
          >
            + Add Attachment Link
          </button>

          {attachments.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <span className="text-[11px] font-bold text-slate-600 block">Attached Documents:</span>
              <div className="flex flex-wrap gap-2">
                {attachments.map((a, i) => (
                  <span key={i} className="px-2.5 py-1 bg-white border border-slate-300 text-slate-800 text-xs font-medium rounded-lg flex items-center gap-1.5">
                    📎 {a.name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">Target Communication Channels</label>
          <div className="flex flex-wrap gap-2">
            {channelsList.map(ch => {
              const active = selectedChannels.includes(ch);
              return (
                <button
                  type="button"
                  key={ch}
                  onClick={() => toggleChannel(ch)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    active ? 'bg-amber-100 border-amber-300 text-amber-950' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  #{ch}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Priority Level</label>
            <select
              value={priority}
              onChange={e => setPriority(e.target.value as AnnouncementPriority)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white focus:ring-2 focus:ring-amber-500"
            >
              <option value="Normal">Normal Priority</option>
              <option value="Important">Important Priority</option>
              <option value="Urgent">Urgent Priority (Stay pinned until acknowledged)</option>
            </select>
          </div>

          <div className="space-y-2 pt-5">
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={e => setIsPinned(e.target.checked)}
                className="rounded text-amber-600 focus:ring-amber-500"
              />
              <span className="font-semibold">Pin Announcement to top of feed</span>
            </label>

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={requiresApproval}
                onChange={e => setRequiresApproval(e.target.checked)}
                className="rounded text-amber-600 focus:ring-amber-500"
              />
              <span>Require Club Head approval before broadcasting</span>
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/announcements')}
            className="px-4 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Publish Announcement</span>
          </button>
        </div>
      </form>
    </div>
  );
};
