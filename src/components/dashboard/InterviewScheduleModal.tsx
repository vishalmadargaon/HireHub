import React, { useState } from 'react';
import { Candidate, InterviewDetails, AppTheme } from '../../types';
import { Calendar, Clock, User, Link, FileText, CheckCircle2, X, ArrowLeft } from 'lucide-react';
import { LiquidButton } from '../ui/LiquidButton';

interface InterviewScheduleModalProps {
  candidate: Candidate;
  isOpen: boolean;
  onClose: () => void;
  onSchedule: (candidateId: string, details: InterviewDetails) => void;
  theme?: AppTheme;
}

export const InterviewScheduleModal: React.FC<InterviewScheduleModalProps> = ({
  candidate,
  isOpen,
  onClose,
  onSchedule,
  theme = 'dark'
}) => {
  if (!isOpen) return null;

  const isDark = theme === 'dark';

  const [date, setDate] = useState('2026-08-16');
  const [time, setTime] = useState('11:00 AM');
  const [interviewer, setInterviewer] = useState('Dr. Vikram Seth (Head of Tech)');
  const [round, setRound] = useState<InterviewDetails['round']>('Technical Round 1');
  const [notes, setNotes] = useState('Focus on system architecture, data structures, and hands-on coding problem.');
  const [meetingLink, setMeetingLink] = useState('https://meet.google.com/hireme-interview-room');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSchedule(candidate.id, {
      date,
      time,
      interviewer,
      round,
      notes,
      meetingLink
    });
    onClose();
  };

  const modalBg = isDark
    ? 'glass-panel bg-[#090d16]/95 border-white/20 text-white'
    : 'bg-white border-slate-200 text-slate-900 shadow-2xl';

  const inputBg = isDark
    ? 'bg-white/5 border-white/10 text-white focus:border-amber-400/50'
    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-amber-500';

  const labelText = isDark ? 'text-white/80' : 'text-slate-700';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className={`w-full max-w-lg rounded-3xl border ${modalBg} p-6 shadow-2xl space-y-6 relative overflow-hidden`}>
        {/* Navigation Return Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center gap-1.5 transition-all border border-blue-500/20 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-500 dark:text-white/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-base font-bold flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-500" />
            Book Interview Session
          </h3>
          <p className="text-xs opacity-60">Scheduling round for <strong className="opacity-100">{candidate.name}</strong> ({candidate.role})</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Round & Interviewer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
                <Calendar className="w-3.5 h-3.5 text-blue-500" /> Interview Round
              </label>
              <select
                value={round}
                onChange={(e) => setRound(e.target.value as InterviewDetails['round'])}
                className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${
                  isDark ? 'bg-[#121826] border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              >
                <option value="Screening">Screening Call</option>
                <option value="Technical Round 1">Technical Round 1</option>
                <option value="Technical Round 2">Technical Round 2</option>
                <option value="System Design">System Design</option>
                <option value="HR & Culture">HR & Culture</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
                <User className="w-3.5 h-3.5 text-amber-500" /> Lead Interviewer
              </label>
              <input
                type="text"
                value={interviewer}
                onChange={(e) => setInterviewer(e.target.value)}
                required
                className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${inputBg}`}
              />
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
                <Calendar className="w-3.5 h-3.5 text-emerald-500" /> Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${inputBg}`}
              />
            </div>

            <div className="space-y-1.5">
              <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
                <Clock className="w-3.5 h-3.5 text-purple-500" /> Time
              </label>
              <input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                placeholder="e.g. 11:00 AM EST"
                className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none ${inputBg}`}
              />
            </div>
          </div>

          {/* Meeting Link */}
          <div className="space-y-1.5">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              <Link className="w-3.5 h-3.5 text-cyan-500" /> Virtual Meeting Room
            </label>
            <input
              type="text"
              value={meetingLink}
              onChange={(e) => setMeetingLink(e.target.value)}
              required
              className={`w-full px-3 py-2.5 rounded-xl border font-mono focus:outline-none ${inputBg}`}
            />
          </div>

          {/* Focus Notes */}
          <div className="space-y-1.5">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              <FileText className="w-3.5 h-3.5 text-indigo-500" /> Focus Topics & Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border focus:outline-none resize-none ${inputBg}`}
            />
          </div>

          {/* Actions */}
          <div className="pt-3 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-white/10">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Cancel & Return</span>
            </button>

            <LiquidButton
              type="submit"
              variant="gold"
              label="Confirm & Book"
              icon={<CheckCircle2 className="w-4 h-4" />}
            />
          </div>
        </form>
      </div>
    </div>
  );
};
