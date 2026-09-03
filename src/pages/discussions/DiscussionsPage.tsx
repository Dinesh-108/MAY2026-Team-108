import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, Plus, ThumbsUp, Tag, Search, Pin, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const DiscussionsPage: React.FC = () => {
  const { discussions, comments } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered = discussions.filter(d => {
    const matchesSearch = (d.title || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (d.content || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || d.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            <span>Discussion Forum Component</span>
          </h1>
          <p className="text-xs text-slate-500">
            Discussion Feed, Thread Details, Q&A, and Reply Section for Club Collaboration.
          </p>
        </div>
        <Link
          to="/discussions/create"
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-2xs transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Discussion Thread</span>
        </Link>
      </div>

      {/* Search & Category Filters */}
      <div className="flex flex-col sm:flex-row items-center gap-3 bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs text-xs">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search discussions, topics, code snippets..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
          {['All', 'General', 'Hardware', 'Software', 'CFM'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors shrink-0 ${
                selectedCategory === cat ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              #{cat}
            </button>
          ))}
        </div>
      </div>

      {/* Discussion Feed */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-2">
            <MessageCircle className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-semibold text-slate-600">No discussions match your filter.</p>
          </div>
        ) : (
          filtered.map(disc => {
            const replyCount = comments.filter(c => c.discussionId === disc.id).length;
            return (
              <div key={disc.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition-all space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {disc.isPinned && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                        <Pin className="w-3 h-3 text-amber-600" /> Pinned Thread
                      </span>
                    )}
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                      #{disc.category || 'General'}
                    </span>
                    {disc.isAnswered && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        ✓ Solved
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(disc.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <Link to={`/discussions/${disc.id}`} className="block group">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {disc.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed">{disc.content}</p>
                </Link>

                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 font-bold text-[10px] flex items-center justify-center">
                      {disc.authorName.charAt(0)}
                    </div>
                    <span className="font-semibold text-slate-800">{disc.authorName}</span>
                    <span className="text-[11px] text-slate-400">({disc.authorRole})</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1 font-semibold text-indigo-600">
                      <ThumbsUp className="w-3.5 h-3.5" /> {disc.upvotes} Upvotes
                    </span>
                    <Link to={`/discussions/${disc.id}`} className="font-semibold text-indigo-600 hover:underline flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{replyCount} Replies →</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
