import React, { useState } from 'react';
import { Candidate, CandidateStatus, AppTheme } from '../../types';
import { Mail, Phone, MapPin, Briefcase, GraduationCap, Code2, FileText, Calendar, Star, CheckCircle2, XCircle, AlertTriangle, Eye, ExternalLink, X, MessageSquare, Award, ArrowLeft, Download, Tag, Plus, Hash, Archive, ArchiveRestore } from 'lucide-react';
import { exportCandidatesToPDF, exportCandidatesToCSV } from '../../utils/exportUtils';

interface CandidateDetailModalProps {
  candidate: Candidate | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (candidateId: string, status: CandidateStatus) => void;
  onOpenScheduleModal: () => void;
  onUpdateTags?: (candidateId: string, tags: string[]) => void;
  theme?: AppTheme;
}

export const CandidateDetailModal: React.FC<CandidateDetailModalProps> = ({
  candidate,
  isOpen,
  onClose,
  onUpdateStatus,
  onOpenScheduleModal,
  onUpdateTags,
  theme = 'dark'
}) => {
  if (!isOpen || !candidate) return null;

  const isDark = theme === 'dark';
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [showResumeViewer, setShowResumeViewer] = useState(false);
  const [newTagInput, setNewTagInput] = useState('');

  const handleAddTag = (tagToAdd?: string) => {
    const rawTag = (tagToAdd || newTagInput).trim().toLowerCase().replace(/\s+/g, '-');
    if (!rawTag) return;
    const currentTags = candidate.tags || [];
    if (!currentTags.includes(rawTag)) {
      const updated = [...currentTags, rawTag];
      onUpdateTags?.(candidate.id, updated);
    }
    if (!tagToAdd) setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const currentTags = candidate.tags || [];
    const updated = currentTags.filter((t) => t !== tagToRemove);
    onUpdateTags?.(candidate.id, updated);
  };

  const handleTogglePreset = (presetTag: string) => {
    const currentTags = candidate.tags || [];
    if (currentTags.includes(presetTag)) {
      handleRemoveTag(presetTag);
    } else {
      handleAddTag(presetTag);
    }
  };

  const handleStatusChange = (newStatus: CandidateStatus) => {
    onUpdateStatus(candidate.id, newStatus);
    if (newStatus === 'Rejected') {
      setShowRejectConfirm(false);
    }
  };

  const modalPanelBg = isDark
    ? 'glass-panel bg-[#090d16]/95 border-white/20 text-white'
    : 'bg-white border-slate-200 text-slate-900 shadow-2xl';

  const cardBg = isDark
    ? 'bg-white/5 border-white/10'
    : 'bg-slate-50 border-slate-200 text-slate-800';

  const headerText = isDark ? 'text-white' : 'text-slate-900';
  const subText = isDark ? 'text-white/60' : 'text-slate-600';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div className={`w-full max-w-3xl rounded-3xl border ${modalPanelBg} p-6 sm:p-8 shadow-2xl relative overflow-hidden my-8 space-y-6`}>
        {/* Prominent Navigation Return Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
          <button
            onClick={onClose}
            className="px-3 py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center gap-1.5 transition-all border border-blue-500/20 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-500 dark:text-white/60 transition-colors"
            title="Close Candidate Profile"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Candidate Profile Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {candidate.avatarUrl ? (
              <img
                src={candidate.avatarUrl}
                alt={candidate.name}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-slate-200 dark:border-white/20 shadow-xl"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-black text-xl flex items-center justify-center border-2 border-white/20 shadow-xl">
                {candidate.name.split(' ').map((n) => n[0]).join('')}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <h2 className={`text-xl sm:text-2xl font-black ${headerText}`}>{candidate.name}</h2>
                {candidate.rating && (
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-bold">
                    <Star className="w-3 h-3 fill-amber-500" />
                    <span>{candidate.rating}</span>
                  </div>
                )}
              </div>

              <p className="text-sm text-blue-600 dark:text-blue-400 font-semibold">{candidate.role}</p>

              <div className={`flex flex-wrap items-center gap-4 mt-1 text-xs ${subText} font-mono`}>
                <span className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 opacity-60" />
                  {candidate.email}
                </span>
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 opacity-60" />
                  {candidate.phone}
                </span>
                {candidate.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 opacity-60" />
                    {candidate.location}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider opacity-60">Stage:</span>
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-300 border border-blue-500/30">
              {candidate.status}
            </span>
          </div>
        </div>

        {/* Custom Profile Labels & Tags Management Block */}
        <div className={`p-4 rounded-2xl border ${cardBg} space-y-3`}>
          <div className="flex items-center justify-between">
            <h3 className={`font-bold uppercase tracking-wider text-[11px] flex items-center gap-2 ${headerText}`}>
              <Tag className="w-4 h-4 text-emerald-500" /> Custom Profile Labels &amp; Tags
            </h3>
            <span className="text-[10px] opacity-60 font-mono">
              {(candidate.tags || []).length} label{(candidate.tags || []).length === 1 ? '' : 's'}
            </span>
          </div>

          {/* Active Tags Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-0.5 min-h-[32px]">
            {candidate.tags && candidate.tags.length > 0 ? (
              candidate.tags.map((tag) => (
                <span
                  key={tag}
                  className="group inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25 shadow-xs transition-all hover:border-emerald-500/50"
                >
                  <Hash className="w-3 h-3 opacity-70" />
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="p-0.5 rounded-md hover:bg-rose-500/20 hover:text-rose-500 transition-colors cursor-pointer"
                    title={`Remove '${tag}' tag`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))
            ) : (
              <span className={`text-xs italic ${subText}`}>No custom tags attached to this profile yet.</span>
            )}
          </div>

          {/* Tag Input Field & Add Button */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-white/5">
            <div className="relative flex-1">
              <Hash className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Type tag (e.g. urgent, referral, remote-only) & press Enter..."
                className={`w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border transition-all ${
                  isDark
                    ? 'bg-black/40 border-white/10 text-white placeholder-white/40 focus:border-emerald-500/50'
                    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-emerald-600'
                }`}
              />
            </div>
            <button
              type="button"
              onClick={() => handleAddTag()}
              disabled={!newTagInput.trim()}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer active:scale-95 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Tag</span>
            </button>
          </div>

          {/* Quick Preset Labels */}
          <div className="space-y-1.5 pt-1">
            <p className={`text-[10px] uppercase font-bold tracking-widest ${subText}`}>Quick Presets:</p>
            <div className="flex flex-wrap gap-1.5">
              {['urgent', 'referral', 'remote-only', 'top-tier', 'immediate-joiner', 'relocation'].map((preset) => {
                const isSelected = (candidate.tags || []).includes(preset);
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleTogglePreset(preset)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-all cursor-pointer border ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-600 dark:text-emerald-300 font-bold'
                        : `${isDark ? 'bg-white/5 border-white/10 text-white/60 hover:text-white hover:bg-white/10' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'}`
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Profile Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          {/* Left Column: Skills & Experience */}
          <div className="space-y-4">
            <div className={`p-4 rounded-2xl border ${cardBg} space-y-2`}>
              <h3 className={`font-bold uppercase tracking-wider text-[11px] flex items-center gap-2 ${headerText}`}>
                <Code2 className="w-4 h-4 text-blue-500" /> Technical Skills
              </h3>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {candidate.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-300 border border-blue-500/20 font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className={`p-4 rounded-2xl border ${cardBg} space-y-3`}>
              <div>
                <h3 className={`font-bold uppercase tracking-wider text-[11px] flex items-center gap-2 mb-1 ${headerText}`}>
                  <Briefcase className="w-4 h-4 text-amber-500" /> Total Experience
                </h3>
                <p className={`font-mono text-sm font-semibold ${headerText}`}>{candidate.experience}</p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-white/5">
                <h3 className={`font-bold uppercase tracking-wider text-[11px] flex items-center gap-2 mb-1 ${headerText}`}>
                  <GraduationCap className="w-4 h-4 text-emerald-500" /> Education
                </h3>
                <p className={`${subText} leading-relaxed`}>{candidate.education}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Key Projects & Resume */}
          <div className="space-y-4">
            <div className={`p-4 rounded-2xl border ${cardBg} space-y-2`}>
              <h3 className={`font-bold uppercase tracking-wider text-[11px] flex items-center gap-2 ${headerText}`}>
                <FileText className="w-4 h-4 text-purple-500" /> Key Projects & Achievements
              </h3>
              <p className={`italic p-2.5 rounded-xl border ${isDark ? 'bg-black/30 border-white/5 text-white/80' : 'bg-slate-100 border-slate-200 text-slate-800'}`}>
                "{candidate.projects}"
              </p>
            </div>

            {/* Resume Document Box */}
            <div className={`p-4 rounded-2xl border ${cardBg} flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className={`font-bold text-xs ${headerText}`}>{candidate.resumeFileName || 'Candidate_Resume.pdf'}</h4>
                  <p className={`text-[10px] ${subText}`}>Verified PDF Document • 1.4 MB</p>
                </div>
              </div>

              <button
                onClick={() => setShowResumeViewer(!showResumeViewer)}
                className={`p-2 rounded-xl font-medium flex items-center gap-1 transition-colors ${
                  isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
            </div>

            {/* Interview details if scheduled */}
            {candidate.interviewDetails && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 space-y-2">
                <div className="flex items-center justify-between text-amber-600 dark:text-amber-300 font-bold text-xs">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" /> {candidate.interviewDetails.round || 'Scheduled Interview'}
                  </span>
                  <span>{candidate.interviewDetails.date} @ {candidate.interviewDetails.time}</span>
                </div>
                <p className={`text-[11px] ${subText}`}>
                  Interviewer: <strong className={headerText}>{candidate.interviewDetails.interviewer}</strong>
                </p>
                {candidate.interviewDetails.meetingLink && (
                  <a
                    href={candidate.interviewDetails.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-cyan-500 underline font-mono mt-1"
                  >
                    Join Video Call <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Inline Resume Preview */}
        {showResumeViewer && (
          <div className={`p-4 rounded-2xl border ${cardBg} space-y-3 animate-in zoom-in-95 duration-200`}>
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/10">
              <span className={`text-xs font-bold flex items-center gap-2 ${headerText}`}>
                <FileText className="w-4 h-4 text-rose-500" /> Resume Preview — {candidate.name}
              </span>
              <button
                onClick={() => setShowResumeViewer(false)}
                className={`text-xs font-bold ${subText} hover:${headerText}`}
              >
                Close Preview
              </button>
            </div>
            <div className={`p-4 rounded-xl border text-xs font-mono space-y-2 ${isDark ? 'bg-[#121826] border-white/10 text-white/80' : 'bg-slate-100 border-slate-300 text-slate-800'}`}>
              <p className={`text-sm font-bold font-sans ${headerText}`}>{candidate.name}</p>
              <p className="text-xs text-blue-500 font-sans">{candidate.role} | {candidate.email}</p>
              <p>SUMMARY: Highly skilled {candidate.role} with {candidate.experience} experience.</p>
              <p>SKILLS: {candidate.skills.join(', ')}</p>
              <p>EDUCATION: {candidate.education}</p>
            </div>
          </div>
        )}

        {/* Action Bar */}
        <div className="pt-6 border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {candidate.status !== 'Shortlisted' && candidate.status !== 'Selected' && (
              <button
                onClick={() => handleStatusChange('Shortlisted')}
                className="px-4 py-2.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-500/30 flex items-center gap-2 transition-all active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" /> Shortlist Candidate
              </button>
            )}

            <button
              onClick={onOpenScheduleModal}
              className="px-4 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 text-xs font-bold border border-amber-500/30 flex items-center gap-2 transition-all active:scale-95"
            >
              <Calendar className="w-4 h-4" /> Book Interview
            </button>

            {candidate.status !== 'Selected' && (
              <button
                onClick={() => handleStatusChange('Selected')}
                className="px-4 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-xs font-bold border border-emerald-500/30 flex items-center gap-2 transition-all active:scale-95"
              >
                <Award className="w-4 h-4" /> Select & Hire
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {candidate.status !== 'Archived' ? (
              <button
                onClick={() => {
                  handleStatusChange('Archived');
                  onClose();
                }}
                className="px-3.5 py-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-300 font-bold text-xs border border-purple-500/30 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                title="Move candidate to hidden archive section"
              >
                <Archive className="w-3.5 h-3.5 text-purple-500" />
                <span>Archive</span>
              </button>
            ) : (
              <button
                onClick={() => handleStatusChange('Applied')}
                className="px-3.5 py-2.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-300 font-bold text-xs border border-blue-500/30 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                title="Restore candidate to active pipeline"
              >
                <ArchiveRestore className="w-3.5 h-3.5 text-blue-500" />
                <span>Restore to Active</span>
              </button>
            )}

            <button
              onClick={() => exportCandidatesToPDF([candidate], `Profile: ${candidate.name}`)}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 font-bold text-xs border border-emerald-500/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
              title="Export this profile as PDF report"
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" />
              <span>Export PDF</span>
            </button>

            <button
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Dashboard</span>
            </button>

            {!showRejectConfirm ? (
              candidate.status !== 'Rejected' && (
                <button
                  onClick={() => setShowRejectConfirm(true)}
                  className="px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold border border-rose-500/20 flex items-center gap-2 transition-all active:scale-95"
                >
                  <XCircle className="w-4 h-4" /> Reject
                </button>
              )
            ) : (
              <div className="flex items-center gap-2 bg-rose-500/15 p-1.5 rounded-xl border border-rose-500/30">
                <span className="text-[11px] font-bold text-rose-500 dark:text-rose-300 flex items-center gap-1 pl-2">
                  <AlertTriangle className="w-3 h-3" /> Reject?
                </span>
                <button
                  onClick={() => handleStatusChange('Rejected')}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setShowRejectConfirm(false)}
                  className="px-2 py-1.5 rounded-lg bg-slate-200 dark:bg-white/10 text-xs"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
