import React, { useState } from 'react';
import { Award, ShieldCheck, CheckCircle2, XCircle, Clock, ExternalLink, Plus, FileCode, Figma, Award as CertIcon, Globe } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SkillVerificationPage: React.FC = () => {
  const { skillVerifications, submitSkillProof, verifySkillProof, currentUser } = useApp();

  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [skillName, setSkillName] = useState('React');
  const [proficiencyLevel, setProficiencyLevel] = useState<'Beginner' | 'Intermediate' | 'Expert'>('Intermediate');
  const [proofType, setProofType] = useState<'GitHub' | 'Certificate' | 'Figma' | 'Portfolio' | 'Other'>('GitHub');
  const [proofUrl, setProofUrl] = useState('');
  const [proofNotes, setProofNotes] = useState('');

  const [activeTab, setActiveTab] = useState<'All' | 'Pending' | 'Verified' | 'Rejected'>('All');
  const [reviewNotesInput, setReviewNotesInput] = useState<{ [id: number]: string }>({});

  const canReview = ['Super Coordinator', 'Club Head', 'Faculty Advisor', 'Core Team Lead'].includes(currentUser.role);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofUrl || !proofNotes) return;
    submitSkillProof(skillName, proficiencyLevel, proofType, proofUrl, proofNotes);
    setShowSubmitModal(false);
    setProofUrl('');
    setProofNotes('');
  };

  const filteredVerifications = skillVerifications.filter(v => {
    if (activeTab === 'All') return true;
    return v.verificationStatus === activeTab;
  });

  const getProofIcon = (type: string) => {
    switch (type) {
      case 'GitHub': return <FileCode className="w-4 h-4 text-slate-800" />;
      case 'Figma': return <Figma className="w-4 h-4 text-purple-600" />;
      case 'Certificate': return <CertIcon className="w-4 h-4 text-amber-600" />;
      default: return <Globe className="w-4 h-4 text-indigo-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-600" />
            <span>Member Skill Verification & Proof Audit</span>
          </h1>
          <p className="text-xs text-slate-500">
            Submit GitHub repositories, certifications, and portfolio evidence for verified technical skill badges.
          </p>
        </div>
        <button
          onClick={() => setShowSubmitModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-2xs transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Submit Skill Proof</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        {(['All', 'Pending', 'Verified', 'Rejected'] as const).map(tab => {
          const count = skillVerifications.filter(v => tab === 'All' || v.verificationStatus === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>{tab} Proofs</span>
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                activeTab === tab ? 'bg-indigo-800 text-white' : 'bg-slate-200 text-slate-800'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Skill Verifications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredVerifications.map(verif => (
          <div key={verif.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-900 border border-indigo-100">
                    {verif.skillName} ({verif.proficiencyLevel})
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 flex items-center gap-1">
                    {getProofIcon(verif.proofType)}
                    {verif.proofType}
                  </span>
                </div>

                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 ${
                  verif.verificationStatus === 'Verified' ? 'bg-emerald-100 text-emerald-900 border border-emerald-200' :
                  verif.verificationStatus === 'Rejected' ? 'bg-rose-100 text-rose-900 border border-rose-200' :
                  'bg-amber-100 text-amber-900 border border-amber-200'
                }`}>
                  {verif.verificationStatus === 'Verified' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                  {verif.verificationStatus === 'Rejected' && <XCircle className="w-3 h-3 text-rose-600" />}
                  {verif.verificationStatus === 'Pending' && <Clock className="w-3 h-3 text-amber-600" />}
                  {verif.verificationStatus}
                </span>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-900">{verif.userName}</p>
                <p className="text-[11px] text-slate-500">{verif.userDepartment} • {verif.userRole}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                <p className="text-slate-700 leading-relaxed font-medium">{verif.proofNotes}</p>
                <a
                  href={verif.proofUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-bold text-indigo-600 hover:underline text-[11px]"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>View Submitted Evidence URL</span>
                </a>
              </div>

              {verif.reviewNotes && (
                <div className="p-2.5 bg-indigo-50/70 border border-indigo-100 rounded-lg text-[11px] text-indigo-950">
                  <strong>Reviewer Feedback:</strong> {verif.reviewNotes} {verif.reviewedBy && `(by ${verif.reviewedBy})`}
                </div>
              )}
            </div>

            {/* Admin Action Buttons */}
            {canReview && verif.verificationStatus === 'Pending' && (
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <input
                  type="text"
                  placeholder="Reviewer notes (optional)..."
                  value={reviewNotesInput[verif.id] || ''}
                  onChange={e => setReviewNotesInput(prev => ({ ...prev, [verif.id]: e.target.value }))}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-lg text-xs bg-white"
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => verifySkillProof(verif.id, 'Verified', reviewNotesInput[verif.id])}
                    className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-2xs"
                  >
                    ✓ Approve Verification
                  </button>
                  <button
                    onClick={() => verifySkillProof(verif.id, 'Rejected', reviewNotesInput[verif.id])}
                    className="flex-1 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-lg shadow-2xs"
                  >
                    ✗ Reject Proof
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal for Submitting Proof */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                <span>Submit Skill Verification Proof</span>
              </h2>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Skill Name</label>
                <select
                  value={skillName}
                  onChange={e => setSkillName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white"
                >
                  <option value="React">React / Web Development</option>
                  <option value="Python">Python & Machine Learning</option>
                  <option value="ROS2">ROS2 & Robotics Navigation</option>
                  <option value="SolidWorks">SolidWorks / CAD Modeling</option>
                  <option value="Figma">Figma / UI Design</option>
                  <option value="Embedded C">Embedded C / Microcontrollers</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Proficiency Level</label>
                <select
                  value={proficiencyLevel}
                  onChange={e => setProficiencyLevel(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Proof Type</label>
                <select
                  value={proofType}
                  onChange={e => setProofType(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white"
                >
                  <option value="GitHub">GitHub Repository URL</option>
                  <option value="Certificate">Certificate Document URL</option>
                  <option value="Figma">Figma Design File URL</option>
                  <option value="Portfolio">Portfolio Website Link</option>
                  <option value="Other">Other URL</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Evidence URL</label>
                <input
                  type="url"
                  required
                  value={proofUrl}
                  onChange={e => setProofUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Evidence Description & Contribution Notes</label>
                <textarea
                  required
                  rows={3}
                  value={proofNotes}
                  onChange={e => setProofNotes(e.target.value)}
                  placeholder="Explain your contribution, commits, or certification details..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-xs"
                >
                  Submit Proof
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
