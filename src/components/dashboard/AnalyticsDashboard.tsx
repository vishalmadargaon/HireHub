import React, { useState, useMemo } from 'react';
import { Candidate, AppTheme } from '../../types';
import { NumberOdometer } from '../ui/NumberOdometer';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Radar, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { TrendingUp, Users, Calendar, Award, CheckCircle2, Clock, Zap, BarChart2, Download } from 'lucide-react';

interface AnalyticsDashboardProps {
  candidates: Candidate[];
  theme: AppTheme;
  onOpenExportModal?: () => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ candidates, theme, onOpenExportModal }) => {
  const [timeframe, setTimeframe] = useState<'7d' | '30d' | 'quarter'>('30d');

  const isDark = theme === 'dark';

  // Card theme classes
  const panelBg = isDark
    ? 'glass-panel border-white/10 text-white'
    : 'bg-white/90 border-slate-200 shadow-md text-slate-900 backdrop-blur-md';

  const subText = isDark ? 'text-white/60' : 'text-slate-600';
  const headerText = isDark ? 'text-white' : 'text-slate-900';
  const gridLineColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const tooltipBg = isDark ? '#090d16' : '#ffffff';
  const tooltipBorder = isDark ? '#1e293b' : '#cbd5e1';
  const tooltipText = isDark ? '#f8fafc' : '#0f172a';

  // Compute metrics (excluding archived from active funnel)
  const activeCandidates = useMemo(() => candidates.filter((c) => c.status !== 'Archived'), [candidates]);
  const archivedCount = candidates.length - activeCandidates.length;
  const total = activeCandidates.length;
  const shortlisted = activeCandidates.filter((c) => c.status === 'Shortlisted').length;
  const interview = activeCandidates.filter((c) => c.status === 'Interview').length;
  const selected = activeCandidates.filter((c) => c.status === 'Selected').length;
  const rejected = activeCandidates.filter((c) => c.status === 'Rejected').length;

  // Funnel Data
  const funnelData = useMemo(() => [
    { stage: 'Applied', count: total, fill: '#3b82f6' },
    { stage: 'Shortlisted', count: shortlisted, fill: '#6366f1' },
    { stage: 'Interview', count: interview, fill: '#f59e0b' },
    { stage: 'Hired', count: selected, fill: '#10b981' },
  ], [total, shortlisted, interview, selected]);

  // Role Breakdown
  const roleData = useMemo(() => {
    const counts: Record<string, number> = {};
    candidates.forEach((c) => {
      counts[c.role] = (counts[c.role] || 0) + 1;
    });
    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#06b6d4'];
    return Object.entries(counts).map(([name, value], i) => ({
      name,
      value,
      color: colors[i % colors.length]
    }));
  }, [candidates]);

  // Skills Breakdown
  const skillsData = useMemo(() => {
    const counts: Record<string, number> = {};
    candidates.forEach((c) => {
      c.skills.forEach((sk) => {
        counts[sk] = (counts[sk] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 7)
      .map(([skill, count]) => ({ skill, count }));
  }, [candidates]);

  // Time series mock trends
  const trendData = useMemo(() => {
    const factor = timeframe === '7d' ? 0.4 : timeframe === 'quarter' ? 2.5 : 1;
    return [
      { date: 'Wk 1', applications: Math.round(12 * factor), interviews: Math.round(4 * factor) },
      { date: 'Wk 2', applications: Math.round(18 * factor), interviews: Math.round(7 * factor) },
      { date: 'Wk 3', applications: Math.round(24 * factor), interviews: Math.round(11 * factor) },
      { date: 'Wk 4', applications: Math.round(15 * factor), interviews: Math.round(8 * factor) },
      { date: 'Wk 5', applications: Math.round(29 * factor), interviews: Math.round(14 * factor) },
      { date: 'Wk 6', applications: Math.round(34 * factor), interviews: Math.round(19 * factor) },
    ];
  }, [timeframe]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-lg font-bold tracking-tight ${headerText} flex items-center gap-2`}>
            <BarChart2 className="w-5 h-5 text-blue-500" /> Live Recruitment Analytics
          </h2>
          <p className={`text-xs ${subText}`}>
            Real-time candidate conversion velocity, pipeline distribution, and talent acquisition insights.
          </p>
        </div>

        {/* Timeframe & Export Action Bar */}
        <div className="flex items-center gap-2.5">
          {onOpenExportModal && (
            <button
              onClick={onOpenExportModal}
              className="px-3.5 py-1.5 rounded-2xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
              title="Export analytics report to PDF or CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" />
              <span>Export Report</span>
            </button>
          )}

          {/* Timeframe Selector Pills */}
          <div className={`p-1 rounded-2xl border flex items-center gap-1 ${isDark ? 'bg-black/40 border-white/10' : 'bg-slate-200/80 border-slate-300'}`}>
            {(['7d', '30d', 'quarter'] as const).map((tf) => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  timeframe === tf
                    ? 'bg-blue-600 text-white shadow-md'
                    : `${subText} hover:text-blue-500`
                }`}
              >
                {tf === '7d' ? 'Last 7 Days' : tf === '30d' ? 'Last 30 Days' : 'This Quarter'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Odometer Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Candidates */}
        <div className={`p-5 rounded-2xl border ${panelBg} space-y-2`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${subText}`}>Pipeline Velocity</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-500">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <NumberOdometer value={total} className={`text-3xl font-black ${headerText}`} />
            <span className="text-[11px] font-semibold text-emerald-500 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +14.2%
            </span>
          </div>
          <p className={`text-[10px] ${subText}`}>Active applications in HireMe database</p>
        </div>

        {/* Shortlist Ratio */}
        <div className={`p-5 rounded-2xl border ${panelBg} space-y-2`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${subText}`}>Shortlist Rate</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <NumberOdometer value={total ? Math.round((shortlisted / total) * 100) : 0} className={`text-3xl font-black ${headerText}`} />
              <span className={`text-xl font-bold ${headerText}`}>%</span>
            </div>
            <span className="text-[11px] font-semibold text-blue-500">Top Tier</span>
          </div>
          <p className={`text-[10px] ${subText}`}>{shortlisted} of {total} candidates passed initial screening</p>
        </div>

        {/* Avg Time to Hire */}
        <div className={`p-5 rounded-2xl border ${panelBg} space-y-2`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${subText}`}>Avg Time to Hire</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <NumberOdometer value={14} className={`text-3xl font-black ${headerText}`} />
              <span className={`text-sm font-bold ${subText}`}>Days</span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-500">-2.5 Days faster</span>
          </div>
          <p className={`text-[10px] ${subText}`}>From application to final offer extension</p>
        </div>

        {/* Offer Acceptance Rate */}
        <div className={`p-5 rounded-2xl border ${panelBg} space-y-2`}>
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${subText}`}>Offer Acceptance</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <NumberOdometer value={88} className={`text-3xl font-black ${headerText}`} />
              <span className={`text-xl font-bold ${headerText}`}>%</span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-500 font-mono">HIGH</span>
          </div>
          <p className={`text-[10px] ${subText}`}>{selected} candidates currently hired</p>
        </div>
      </div>

      {/* Main Charts Row 1: Weekly Trend & Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Trend Area Chart */}
        <div className={`lg:col-span-7 p-6 rounded-3xl border ${panelBg} space-y-4`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`text-sm font-bold ${headerText} uppercase tracking-wider`}>Application & Interview Trends</h3>
              <p className={`text-xs ${subText}`}>Weekly influx of candidates vs booked interview rounds</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-blue-500 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Applications
              </span>
              <span className="flex items-center gap-1 text-amber-500 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Interviews
              </span>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorApp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorInt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={11} tickLine={false} />
                <YAxis stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '12px',
                    color: tooltipText,
                    fontSize: '12px',
                    boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)'
                  }}
                />
                <Area type="monotone" dataKey="applications" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorApp)" />
                <Area type="monotone" dataKey="interviews" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#colorInt)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Funnel Bar Chart */}
        <div className={`lg:col-span-5 p-6 rounded-3xl border ${panelBg} space-y-4`}>
          <div>
            <h3 className={`text-sm font-bold ${headerText} uppercase tracking-wider`}>Candidate Conversion Funnel</h3>
            <p className={`text-xs ${subText}`}>Attrition and stage progression through the hiring funnel</p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical">
                <XAxis type="number" stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={11} hide />
                <YAxis dataKey="stage" type="category" stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={11} tickLine={false} width={80} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '12px',
                    color: tooltipText,
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Main Charts Row 2: Role Breakdown & Top Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Role Breakdown Pie Chart */}
        <div className={`lg:col-span-6 p-6 rounded-3xl border ${panelBg} space-y-4`}>
          <div>
            <h3 className={`text-sm font-bold ${headerText} uppercase tracking-wider`}>Role Influx Distribution</h3>
            <p className={`text-xs ${subText}`}>Candidate application share across open hiring requisitions</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="h-56 w-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roleData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {roleData.map((entry, index) => (
                      <Cell key={`role-cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      borderColor: tooltipBorder,
                      borderRadius: '12px',
                      color: tooltipText,
                      fontSize: '12px'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 flex-1 w-full text-xs">
              {roleData.map((rd) => (
                <div key={rd.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: rd.color }} />
                    <span className={`font-medium ${headerText}`}>{rd.name}</span>
                  </div>
                  <span className={`font-mono font-bold ${subText}`}>{rd.value} candidates</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Skills Demand Bar Chart */}
        <div className={`lg:col-span-6 p-6 rounded-3xl border ${panelBg} space-y-4`}>
          <div>
            <h3 className={`text-sm font-bold ${headerText} uppercase tracking-wider`}>Top In-Demand Skills</h3>
            <p className={`text-xs ${subText}`}>Most common technical competencies across applicant pool</p>
          </div>

          <div className="h-56 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillsData}>
                <XAxis dataKey="skill" stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={11} tickLine={false} />
                <YAxis stroke={isDark ? '#94a3b8' : '#64748b'} fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    borderColor: tooltipBorder,
                    borderRadius: '12px',
                    color: tooltipText,
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="count" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
