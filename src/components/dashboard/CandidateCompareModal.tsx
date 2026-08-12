import React, { useState, useMemo } from 'react';
import { Candidate, CandidateStatus, AppTheme } from '../../types';
import {
  X,
  Scale,
  Star,
  CheckCircle2,
  Briefcase,
  GraduationCap,
  Code2,
  Calendar,
  FileText,
  UserPlus,
  ArrowLeft,
  Sparkles,
  Award,
  Layers,
  ChevronDown,
  Tag,
  Clock,
  Plus
} from 'lucide-react';
import { LiquidButton } from '../ui/LiquidButton';

interface CandidateCompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCandidates: Candidate[];
  allCandidates: Candidate[];
  onRemoveFromCompare: (candidateId: string) => void;
  onAddToCompare: (candidate: Candidate) => void;
  onUpdateStatus?: (candidateId: string, status: CandidateStatus) => void;
  onUpdateNotes?: (candidateId: string, notes: string) => void;
  onUpdateRating?: (candidateId: string, rating: number) => void;
  onScheduleInterview?: (candidate: Candidate) => void;
  theme?: AppTheme;
}

export const CandidateCompareModal: React.FC<CandidateCompareModalProps> = ({
  isOpen,
  onClose,
  selectedCandidates,
  allCandidates,
  onRemoveFromCompare,
  onAddToCompare,
  onUpdateStatus,
  onUpdateNotes,
  onUpdateRating,
  onScheduleInterview,
  theme = 'dark'
}) => {
  const isDark = theme === 'dark';
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});
  const [showAddDropdown, setShowAddDropdown] = useState(false);

  // Derive unique and common skills
  const skillsAnalysis = useMemo(() => {
    if (selectedCandidates.length === 0) return { common: [], allSkills: [] };

    const skillSets = selectedCandidates.map((c) => new Set(c.skills.map((s) => s.toLowerCase())));
    const allSkillsLower = Array.from(new Set(selectedCandidates.flatMap((c) => c.skills.map((s) => s.toLowerCase()))));

    const commonLower = allSkillsLower.filter((skill) =>
      skillSets.every((set) => set.has(skill))
    );

    // Map back to proper casing
    const skillMap = new Map<string, string>();
    selectedCandidates.flatMap((c) => c.skills).forEach((s) => skillMap.set(s.toLowerCase(), s));

    return {
      common: commonLower.map((s: string) => skillMap.get(s) || s),
      allSkills: allSkillsLower.map((s: string) => skillMap.get(s) || s)
    };
  }, [selectedCandidates]);

  // Candidate options available to add
  const availableToAdd = useMemo(() => {
    const selectedIds = new Set(selectedCandidates.map((c) => c.id));
    return allCandidates.filter((c) => !selectedIds.has(c.id));
  }, [allCandidates, selectedCandidates]);

  if (!isOpen) return null;

  const modalBg = isDark ? 'bg-slate-900/95 text-white border-white/10' : 'bg-white text-slate-900 border-slate-200';
  const cardBg = isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200';
  const labelText = isDark ? 'text-white/80' : 'text-slate-700';
  const subText = isDark ? 'text-white/60' : 'text-slate-500';
  const inputBg = isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900';

  const statusBadge = (status: CandidateStatus) => {
    switch (status) {
      case 'Applied':
        return <span className="px-2.5 py-1 rounded-full bg-slate-500/10 text-slate-600 dark:text-slate-300 text-[10px] font-bold tracking-wider uppercase border border-slate-500/20">Applied</span>;
      case 'Shortlisted':
        return <span className="px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold tracking-wider uppercase border border-blue-500/20">Shortlisted</span>;
      case 'Interview':
        return <span className="px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold tracking-wider uppercase border border-amber-500/20 flex items-center gap-1 w-fit"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />Interview</span>;
      case 'Selected':
        return <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold tracking-wider uppercase border border-emerald-500/20">Selected</span>;
      case 'Rejected':
        return <span className="px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[10px] font-bold tracking-wider uppercase border border-rose-500/20">Rejected</span>;
      case 'Archived':
        return <span className="px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-bold tracking-wider uppercase border border-purple-500/20">Archived</span>;
      default:
        return null;
    }
  };

  const handleSaveNotes = (candId: string) => {
    const notesText = editingNotes[candId];
    if (notesText !== undefined && onUpdateNotes) {
      onUpdateNotes(candId, notesText);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className={`w-full max-w-6xl max-h-[92vh] flex flex-col rounded-3xl border ${modalBg} p-5 sm:p-6 shadow-2xl relative overflow-hidden`}>
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center gap-1.5 transition-all border border-blue-500/20 active:scale-95 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Dashboard</span>
            </button>

            <div className="h-5 w-px bg-slate-300 dark:bg-white/10 hidden sm:block" />

            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500 border border-blue-500/20">
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg flex items-center gap-2">
                  Candidate Comparison Matrix
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 font-mono font-bold border border-blue-500/20">
                    {selectedCandidates.length}/3
                  </span>
                </h3>
                <p className="text-xs opacity-60">
                  Side-by-side evaluation of skills, experience, project history, and recruiter notes.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-500 dark:text-white/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Toolbar for Adding Candidate if < 3 */}
        {selectedCandidates.length < 3 && availableToAdd.length > 0 && (
          <div className="py-2.5 px-4 my-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
              <Sparkles className="w-4 h-4" />
              <span>You can compare up to 3 candidates simultaneously ({3 - selectedCandidates.length} slot available)</span>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAddDropdown(!showAddDropdown)}
                className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center gap-1.5 hover:bg-blue-700 transition-all cursor-pointer shadow-sm active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Candidate to Compare</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>

              {showAddDropdown && (
                <div className="absolute right-0 mt-2 w-64 max-h-60 overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-900 shadow-xl z-30 p-1.5 space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-wider opacity-50 px-2 py-1">Select Candidate</p>
                  {availableToAdd.map((cand) => (
                    <button
                      key={cand.id}
                      type="button"
                      onClick={() => {
                        onAddToCompare(cand);
                        setShowAddDropdown(false);
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center text-[10px] font-bold shrink-0">
                        {cand.name.charAt(0)}
                      </div>
                      <div className="truncate">
                        <div className="font-bold text-xs truncate">{cand.name}</div>
                        <div className="text-[10px] opacity-60 truncate">{cand.role}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Common Skills Highlight Banner */}
        {skillsAnalysis.common.length > 0 && selectedCandidates.length > 1 && (
          <div className="py-2 px-3 mb-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2 shrink-0">
            <Award className="w-4 h-4 text-emerald-500 shrink-0" />
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">Overlapping Skills:</span>
            <div className="flex flex-wrap gap-1">
              {skillsAnalysis.common.map((skill) => (
                <span
                  key={skill}
                  className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                >
                  ✓ {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Side-by-Side Comparison Grid */}
        <div className="flex-1 overflow-y-auto overflow-x-auto pt-2">
          {selectedCandidates.length === 0 ? (
            <div className="py-20 text-center space-y-3 opacity-60">
              <Scale className="w-12 h-12 mx-auto opacity-40 text-blue-500" />
              <h4 className="font-bold text-sm">No Candidates Selected for Comparison</h4>
              <p className="text-xs max-w-sm mx-auto">
                Select candidates from the candidate table using the check selection tool to compare them side-by-side.
              </p>
            </div>
          ) : (
            <div className={`grid grid-cols-1 ${
              selectedCandidates.length === 1 ? 'md:grid-cols-1 max-w-md mx-auto' :
              selectedCandidates.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'
            } gap-4 pb-4 min-w-[320px]`}>
              {selectedCandidates.map((candidate) => {
                const currentNotes = editingNotes[candidate.id] !== undefined
                  ? editingNotes[candidate.id]
                  : (candidate.interviewFeedback || candidate.interviewDetails?.notes || '');

                return (
                  <div
                    key={candidate.id}
                    className={`rounded-3xl border p-4 space-y-4 relative transition-all ${cardBg}`}
                  >
                    {/* Header Card */}
                    <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-200 dark:border-white/10">
                      <div className="flex items-center gap-3">
                        {candidate.avatarUrl ? (
                          <img
                            src={candidate.avatarUrl}
                            alt={candidate.name}
                            className="w-12 h-12 rounded-2xl object-cover border-2 border-blue-500/30 shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-extrabold text-base flex items-center justify-center border-2 border-white/20 shrink-0">
                            {candidate.name.split(' ').map((n) => n[0]).join('')}
                          </div>
                        )}
                        <div>
                          <h4 className="font-extrabold text-sm sm:text-base leading-tight">{candidate.name}</h4>
                          <p className="text-xs text-blue-600 dark:text-blue-400 font-bold mt-0.5">{candidate.role}</p>
                          <p className="text-[10px] opacity-60 font-mono mt-0.5">{candidate.email}</p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveFromCompare(candidate.id)}
                        className="p-1 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-500 dark:text-white/70 transition-colors cursor-pointer shrink-0"
                        title="Remove from comparison"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Status & Rating Bar */}
                    <div className="flex items-center justify-between gap-2 bg-slate-100 dark:bg-white/5 p-2.5 rounded-2xl border border-slate-200 dark:border-white/10">
                      <div>
                        <span className="text-[10px] uppercase font-bold opacity-60 block mb-0.5">Stage</span>
                        {statusBadge(candidate.status)}
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold opacity-60 block mb-0.5">Rating</span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => onUpdateRating && onUpdateRating(candidate.id, star)}
                              className="focus:outline-none cursor-pointer"
                            >
                              <Star
                                className={`w-3.5 h-3.5 ${
                                  star <= (candidate.rating || 4)
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-slate-300 dark:text-white/20'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Experience & Education */}
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-200/50 dark:bg-white/5">
                        <Briefcase className="w-4 h-4 text-blue-500 shrink-0" />
                        <div>
                          <span className="text-[10px] opacity-60 font-semibold block">Experience</span>
                          <span className="font-bold">{candidate.experience}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-200/50 dark:bg-white/5">
                        <GraduationCap className="w-4 h-4 text-teal-500 shrink-0" />
                        <div>
                          <span className="text-[10px] opacity-60 font-semibold block">Education</span>
                          <span className="font-medium truncate max-w-[220px] block">{candidate.education || 'N/A'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Custom Tags */}
                    {candidate.tags && candidate.tags.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold opacity-60 flex items-center gap-1">
                          <Tag className="w-3 h-3 text-emerald-500" /> Tags
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {candidate.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Skills Matrix */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] uppercase font-bold opacity-60 flex items-center gap-1">
                        <Code2 className="w-3 h-3 text-blue-500" /> Technical Skills ({candidate.skills.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.skills.map((skill) => {
                          const isCommon = skillsAnalysis.common.some(
                            (c) => c.toLowerCase() === skill.toLowerCase()
                          );
                          return (
                            <span
                              key={skill}
                              className={`px-2 py-0.5 rounded-lg text-xs font-semibold border ${
                                isCommon
                                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
                                  : isDark
                                  ? 'bg-white/5 text-white/80 border-white/10'
                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {isCommon && '✓ '}{skill}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Projects & Portfolio Highlights */}
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-bold opacity-60 flex items-center gap-1">
                        <FileText className="w-3 h-3 text-amber-500" /> Portfolio / Key Projects
                      </span>
                      <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-xs opacity-90 line-clamp-3">
                        {candidate.projects || 'Standard applicant portfolio submitted.'}
                      </div>
                    </div>

                    {/* Interview Schedule Details */}
                    {candidate.interviewDetails?.date && (
                      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-1">
                        <div className="font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> Interview Scheduled
                        </div>
                        <p className="text-[11px] opacity-80">
                          {candidate.interviewDetails.round || 'Round'} on {candidate.interviewDetails.date} at {candidate.interviewDetails.time || '10:00 AM'}
                        </p>
                      </div>
                    )}

                    {/* Recruiter Evaluation Notes */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-white/10">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold opacity-60">Evaluation Notes</span>
                        {editingNotes[candidate.id] !== undefined && (
                          <button
                            type="button"
                            onClick={() => handleSaveNotes(candidate.id)}
                            className="text-[10px] font-bold text-blue-500 hover:underline cursor-pointer"
                          >
                            Save Note
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={3}
                        value={currentNotes}
                        onChange={(e) => setEditingNotes((prev) => ({ ...prev, [candidate.id]: e.target.value }))}
                        placeholder="Add evaluation observations, interview notes, or salary expectations..."
                        className={`w-full p-2.5 rounded-xl border text-xs focus:outline-none transition-all ${inputBg}`}
                      />
                    </div>

                    {/* Action Triggers */}
                    <div className="pt-2 flex flex-col gap-2">
                      {onScheduleInterview && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onScheduleInterview(candidate);
                          }}
                          className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>Schedule Interview</span>
                        </button>
                      )}

                      {onUpdateStatus && (
                        <select
                          value={candidate.status}
                          onChange={(e) => onUpdateStatus(candidate.id, e.target.value as CandidateStatus)}
                          className={`w-full p-2 rounded-xl border text-xs font-semibold focus:outline-none cursor-pointer ${inputBg}`}
                        >
                          <option value="Applied">Stage: Applied</option>
                          <option value="Shortlisted">Stage: Shortlisted</option>
                          <option value="Interview">Stage: Interview</option>
                          <option value="Selected">Stage: Selected</option>
                          <option value="Rejected">Stage: Rejected</option>
                          <option value="Archived">Stage: Archived</option>
                        </select>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
