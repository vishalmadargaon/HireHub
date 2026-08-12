import React from 'react';
import { Candidate, CandidateStatus, AppTheme } from '../../types';
import { NumberOdometer } from '../ui/NumberOdometer';
import { Users, UserCheck, CalendarCheck, Award, ArrowUpRight } from 'lucide-react';

interface SummaryCardsProps {
  candidates: Candidate[];
  activeStatusFilter: CandidateStatus | 'All';
  onSelectStatusFilter: (status: CandidateStatus | 'All') => void;
  theme?: AppTheme;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  candidates,
  activeStatusFilter,
  onSelectStatusFilter,
  theme = 'dark'
}) => {
  const isDark = theme === 'dark';
  const activeCandidates = candidates.filter((c) => c.status !== 'Archived');
  const totalCount = activeCandidates.length;
  const shortlistedCount = activeCandidates.filter((c) => c.status === 'Shortlisted').length;
  const interviewCount = activeCandidates.filter((c) => c.status === 'Interview').length;
  const selectedCount = activeCandidates.filter((c) => c.status === 'Selected').length;

  const cardConfig = [
    {
      id: 'All' as const,
      title: 'Total Candidates',
      count: totalCount,
      icon: Users,
      colorClass: isDark ? 'text-white' : 'text-slate-900',
      badgeText: 'Complete Pipeline',
      badgeClass: isDark ? 'bg-white/10 text-white/80' : 'bg-slate-200 text-slate-800'
    },
    {
      id: 'Shortlisted' as CandidateStatus,
      title: 'Shortlisted',
      count: shortlistedCount,
      icon: UserCheck,
      colorClass: 'text-blue-500',
      badgeText: `${totalCount ? Math.round((shortlistedCount / totalCount) * 100) : 0}% of Total`,
      badgeClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
    },
    {
      id: 'Interview' as CandidateStatus,
      title: 'Interviews Booked',
      count: interviewCount,
      icon: CalendarCheck,
      colorClass: 'text-amber-500',
      badgeText: `${totalCount ? Math.round((interviewCount / totalCount) * 100) : 0}% Active`,
      badgeClass: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
    },
    {
      id: 'Selected' as CandidateStatus,
      title: 'Selected & Hired',
      count: selectedCount,
      icon: Award,
      colorClass: 'text-emerald-500',
      badgeText: 'Hired Candidates',
      badgeClass: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cardConfig.map((card) => {
        const IconComponent = card.icon;
        const isActive = activeStatusFilter === card.id;

        const panelStyle = isDark
          ? isActive
            ? 'bg-white/[0.08] border-white/40 shadow-xl'
            : 'glass-panel border-white/10 hover:border-white/30 hover:bg-white/[0.03]'
          : isActive
            ? 'bg-white border-blue-500 ring-2 ring-blue-500/30 shadow-md'
            : 'bg-white/90 border-slate-200/90 hover:border-slate-300 shadow-sm backdrop-blur-md';

        return (
          <button
            key={card.title}
            onClick={() => onSelectStatusFilter(card.id)}
            className={`p-5 rounded-2xl border relative overflow-hidden text-left transition-all duration-300 group cursor-pointer ${panelStyle}`}
          >
            {/* Background Watermark Icon */}
            <div className={`absolute -right-3 -bottom-3 p-2 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none ${isDark ? 'text-white' : 'text-slate-900'}`}>
              <IconComponent className="w-24 h-24" />
            </div>

            <div className="flex items-center justify-between mb-3 relative z-10">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-100 border-slate-200'} ${card.colorClass}`}>
                  <IconComponent className="w-4 h-4" />
                </div>
                <span className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-white/60' : 'text-slate-600'}`}>
                  {card.title}
                </span>
              </div>

              <div className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${card.badgeClass}`}>
                {card.badgeText}
              </div>
            </div>

            <div className="flex items-baseline justify-between relative z-10 mt-1">
              <NumberOdometer
                value={card.count}
                digits={1}
                className={`text-3xl sm:text-4xl ${card.colorClass}`}
              />

              <div className={`flex items-center gap-1 text-[11px] font-medium transition-colors ${isDark ? 'text-white/40 group-hover:text-white' : 'text-slate-500 group-hover:text-slate-900'}`}>
                <span>Filter</span>
                <ArrowUpRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
};
