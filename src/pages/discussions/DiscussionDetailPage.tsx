import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MessageSquare, ThumbsUp, Send, ArrowLeft, CheckCircle2, User, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const DiscussionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { discussions, comments, addComment, upvoteDiscussion, currentUser } = useApp();

  const disc = discussions.find(d => d.id === Number(id)) || discussions[0];
  const discComments = comments.filter(c => c.discussionId === disc?.id);
  const [replyText, setReplyText] = useState('');

  const handlePostReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !disc) return;
    addComment(disc.id, replyText);
    setReplyText('');
  };

  if (!disc) {
    return (
      <div className="max-w-4xl mx-auto p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-3">
        <p className="text-xs text-slate-500 font-semibold">Discussion thread not found.</p>
        <Link to="/discussions" className="inline-block text-xs font-bold text-indigo-600 hover:underline">
          Return to Discussion Forum
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link to="/discussions" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Discussions Feed</span>
      </Link>

      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100">
              #{disc.category || 'General'}
            </span>
            {disc.isAnswered && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                ✓ Solved / Answered
              </span>
            )}
          </div>
          <button
            onClick={() => upvoteDiscussion(disc.id)}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-lg transition-colors border border-indigo-200"
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            <span>{disc.upvotes} Upvotes</span>
          </button>
        </div>

        <h1 className="text-xl font-bold text-slate-900">{disc.title}</h1>
        <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50/70 p-4 rounded-xl border border-slate-200">
          {disc.content}
        </p>

        {disc.codeSnippet && (
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-slate-500">Attached Code Snippet / Config:</span>
            <pre className="p-3 bg-slate-900 text-slate-100 font-mono text-[11px] rounded-xl overflow-x-auto">
              <code>{typeof disc.codeSnippet === 'string' ? disc.codeSnippet : disc.codeSnippet.code}</code>
            </pre>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-800 font-bold text-[10px] flex items-center justify-center">
              {disc.authorName.charAt(0)}
            </div>
            <span className="font-semibold text-slate-800">{disc.authorName} ({disc.authorRole})</span>
          </div>
          <span className="text-[11px] text-slate-400">{new Date(disc.createdAt).toLocaleString()}</span>
        </div>
      </div>

      {/* Reply Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-5">
        <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
          <span>Replies & Technical Answers ({discComments.length})</span>
          <span className="text-xs font-normal text-slate-400">Institutional Q&A Log</span>
        </h2>

        <div className="space-y-3">
          {discComments.length === 0 ? (
            <div className="p-6 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-center space-y-1">
              <MessageCircle className="w-6 h-6 text-slate-300 mx-auto" />
              <p className="text-xs text-slate-500 font-medium">No replies yet. Be the first team member to post an answer!</p>
            </div>
          ) : (
            discComments.map(r => (
              <div key={r.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 font-bold text-[9px] flex items-center justify-center">
                      {r.authorName.charAt(0)}
                    </div>
                    <span className="font-bold text-slate-900">{r.authorName} ({r.authorRole})</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{new Date(r.createdAt).toLocaleString()}</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line pl-7">{r.content}</p>
              </div>
            ))
          )}
        </div>

        {/* Reply Section Form */}
        <form onSubmit={handlePostReply} className="pt-4 border-t border-slate-100 space-y-3">
          <label className="block text-xs font-bold text-slate-800">Add Your Reply / Solution</label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              required
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              placeholder="Write a clear answer, suggestion, or link..."
              className="flex-1 px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Post Reply</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
