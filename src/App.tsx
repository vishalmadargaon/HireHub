import React, { useState, useEffect, useMemo } from 'react';
import { Candidate, CandidateStatus, FilterState, InterviewDetails, AppTheme, ViewTab } from './types';
import { INITIAL_CANDIDATES, MOCK_ROLES } from './data/mockCandidates';
import { BackgroundCanvas3D } from './components/3d/BackgroundCanvas3D';
import { SummaryCards } from './components/dashboard/SummaryCards';
import { CandidateTable } from './components/dashboard/CandidateTable';
import { CandidateDetailModal } from './components/dashboard/CandidateDetailModal';
import { AddCandidateModal } from './components/dashboard/AddCandidateModal';
import { InterviewScheduleModal } from './components/dashboard/InterviewScheduleModal';
import { ExportModal } from './components/dashboard/ExportModal';
import { CandidateCompareModal } from './components/dashboard/CandidateCompareModal';
import { AnalyticsDashboard } from './components/dashboard/AnalyticsDashboard';
import { ToastContainer, ToastMessage } from './components/ui/Toast';
import { LiquidButton } from './components/ui/LiquidButton';
import { Sparkles, UserPlus, Calendar, Database, ShieldCheck, Search, Sun, Moon, LayoutDashboard, BarChart3, ArrowLeft, Download, Scale } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState<AppTheme>(() => {
    const saved = localStorage.getItem('hirehub_theme') || localStorage.getItem('hireme_theme');
    return (saved as AppTheme) || 'dark';
  });

  const [viewTab, setViewTab] = useState<ViewTab>('dashboard');

  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    const saved = localStorage.getItem('hirehub_candidates') || localStorage.getItem('hireme_candidates');
    return saved ? JSON.parse(saved) : INITIAL_CANDIDATES;
  });

  const [filters, setFilters] = useState<FilterState>({
    search: '',
    status: 'All',
    role: 'All',
    experience: 'All',
  });

  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [compareCandidateIds, setCompareCandidateIds] = useState<string[]>([]);
  const [showArchiveSection, setShowArchiveSection] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const archivedCount = useMemo(
    () => candidates.filter((c) => c.status === 'Archived').length,
    [candidates]
  );

  // Compute filtered candidates list
  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      // Archive visibility rules:
      // If Archive repository view is active, show ONLY archived candidates.
      // If active pipeline view is active and status filter is not explicitly 'Archived', hide archived candidates.
      if (showArchiveSection) {
        if (c.status !== 'Archived') return false;
      } else {
        if (filters.status !== 'Archived' && c.status === 'Archived') return false;
      }

      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        !filters.search ||
        c.name.toLowerCase().includes(searchLower) ||
        c.role.toLowerCase().includes(searchLower) ||
        c.skills.some((s) => s.toLowerCase().includes(searchLower)) ||
        c.email.toLowerCase().includes(searchLower);

      const matchesStatus = filters.status === 'All' || c.status === filters.status;
      const matchesRole = filters.role === 'All' || c.role === filters.role;
      const matchesExp =
        filters.experience === 'All' ||
        (filters.experience === 'Fresher' && c.experience.toLowerCase().includes('fresher')) ||
        (filters.experience === '1-3 yrs' && (c.experience.includes('2') || c.experience.includes('3'))) ||
        (filters.experience === '5+ yrs' && c.experience.includes('5+'));

      return matchesSearch && matchesStatus && matchesRole && matchesExp;
    });
  }, [candidates, filters, showArchiveSection]);

  // Persist Local Storage
  useEffect(() => {
    localStorage.setItem('hirehub_candidates', JSON.stringify(candidates));
  }, [candidates]);

  useEffect(() => {
    localStorage.setItem('hirehub_theme', theme);
  }, [theme]);

  // Toast Helper with Undo Action
  const addToast = (
    type: 'success' | 'error' | 'info',
    title: string,
    description?: string,
    onUndo?: () => void,
    undoLabel?: string
  ) => {
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { id, type, title, description, onUndo, undoLabel }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Filter Updates
  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setIsLoading(true);
    // If user explicitly filters by 'Archived' status, toggle archive view state cleanly
    if (newFilters.status === 'Archived') {
      setShowArchiveSection(true);
    } else if (newFilters.status && newFilters.status !== 'All' && showArchiveSection) {
      setShowArchiveSection(false);
    }
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setTimeout(() => setIsLoading(false), 150);
  };

  const handleResetFilters = () => {
    setIsLoading(true);
    setShowArchiveSection(false);
    setFilters({
      search: '',
      status: 'All',
      role: 'All',
      experience: 'All',
    });
    setTimeout(() => setIsLoading(false), 150);
  };

  // Candidate Actions
  const handleAddCandidate = (newCandidate: Candidate) => {
    setCandidates((prev) => [newCandidate, ...prev]);
    addToast('success', 'Candidate Registered', `${newCandidate.name} was successfully added to HireHub.`);
    setViewTab('dashboard');
  };

  const handleUpdateStatus = (candidateId: string, status: CandidateStatus) => {
    const candidateToUpdate = candidates.find((c) => c.id === candidateId);
    if (!candidateToUpdate) return;

    const previousStatus = candidateToUpdate.status;
    if (previousStatus === status) return;

    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, status } : c))
    );

    if (selectedCandidate && selectedCandidate.id === candidateId) {
      setSelectedCandidate((prev) => (prev ? { ...prev, status } : null));
    }

    const isArchiving = status === 'Archived';
    const isRestoring = previousStatus === 'Archived' && status !== 'Archived';

    const toastTitle = isArchiving
      ? `${candidateToUpdate.name} Archived`
      : isRestoring
      ? `${candidateToUpdate.name} Restored`
      : `Stage Changed: ${status}`;

    const toastDesc = isArchiving
      ? `Moved to hidden Archive repository. Restorable anytime.`
      : isRestoring
      ? `Restored to active hiring pipeline.`
      : `${candidateToUpdate.name} stage updated from ${previousStatus} to ${status}.`;

    // Trigger Toast with Undo
    addToast(
      isArchiving ? 'info' : 'success',
      toastTitle,
      toastDesc,
      () => {
        // Undo status change callback
        setCandidates((prev) =>
          prev.map((c) => (c.id === candidateId ? { ...c, status: previousStatus } : c))
        );

        if (selectedCandidate && selectedCandidate.id === candidateId) {
          setSelectedCandidate((prev) => (prev ? { ...prev, status: previousStatus } : null));
        }

        addToast(
          'info',
          'Status Change Reverted',
          `${candidateToUpdate.name}'s status was restored to ${previousStatus}.`
        );
      },
      'Undo'
    );
  };

  const handleUpdateTags = (candidateId: string, tags: string[]) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, tags } : c))
    );

    if (selectedCandidate && selectedCandidate.id === candidateId) {
      setSelectedCandidate((prev) => (prev ? { ...prev, tags } : null));
    }

    addToast('success', 'Profile Tags Updated', 'Candidate custom labels were saved.');
  };

  const handleScheduleInterview = (candidateId: string, details: InterviewDetails) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === candidateId
          ? {
              ...c,
              status: 'Interview',
              interviewDetails: details,
            }
          : c
      )
    );

    if (selectedCandidate && selectedCandidate.id === candidateId) {
      setSelectedCandidate((prev) =>
        prev
          ? {
              ...prev,
              status: 'Interview',
              interviewDetails: details,
            }
          : null
      );
    }

    addToast('success', 'Interview Booked', `Scheduled for ${details.date} at ${details.time}`);
  };

  const handleToggleCompareCandidate = (id: string) => {
    setCompareCandidateIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((cId) => cId !== id);
      }
      if (prev.length >= 3) {
        addToast('info', 'Comparison Limit', 'You can select up to 3 candidates for side-by-side evaluation.');
        return prev;
      }
      return [...prev, id];
    });
  };

  const handleClearCompareSelection = () => {
    setCompareCandidateIds([]);
  };

  const handleUpdateNotes = (candidateId: string, notes: string) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, interviewFeedback: notes } : c))
    );
    addToast('success', 'Note Updated', 'Candidate evaluation note saved.');
  };

  const handleUpdateRating = (candidateId: string, rating: number) => {
    setCandidates((prev) =>
      prev.map((c) => (c.id === candidateId ? { ...c, rating } : c))
    );
    addToast('success', 'Rating Updated', `Candidate score set to ${rating}/5.`);
  };

  const upcomingInterviews = candidates.filter((c) => c.status === 'Interview' && c.interviewDetails);
  const isDark = theme === 'dark';

  // Theme styling rules
  const mainBg = isDark
    ? 'bg-[#070a12] text-slate-100 selection:bg-blue-500 selection:text-white'
    : 'bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white';

  const headerBg = isDark
    ? 'glass-panel border-white/10 text-white backdrop-blur-xl'
    : 'bg-white/80 border-slate-200 text-slate-900 shadow-sm backdrop-blur-xl';

  const cardBg = isDark
    ? 'glass-panel border-white/10 text-white'
    : 'bg-white/90 border-slate-200 shadow-md text-slate-900 backdrop-blur-md';

  const subText = isDark ? 'text-white/60' : 'text-slate-600';
  const headerTitle = isDark ? 'text-white' : 'text-slate-900';

  return (
    <div className={`min-h-screen w-full ${mainBg} font-sans flex flex-col relative transition-colors duration-300`}>
      {/* Three.js Background Canvas */}
      <BackgroundCanvas3D theme={theme} />

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />

      {/* Top Header Navigation */}
      <header className={`h-16 w-full border-b ${headerBg} sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setViewTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl liquid-metal flex items-center justify-center shadow-lg">
              <span className="text-black font-black text-sm tracking-tighter">H</span>
            </div>
            <div>
              <h1 className={`text-base font-bold tracking-tight uppercase flex items-center gap-2 ${headerTitle}`}>
                HireHub <span className="text-blue-500 font-normal text-xs lowercase">| recruiter OS</span>
              </h1>
            </div>
          </div>

          {/* View Tab Navigators */}
          <nav className="hidden sm:flex items-center gap-1.5 ml-6 border-l border-slate-300 dark:border-white/10 pl-6">
            <button
              onClick={() => setViewTab('dashboard')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewTab === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-md'
                  : `${subText} hover:text-blue-500 hover:bg-slate-200/50 dark:hover:bg-white/5`
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setViewTab('analytics')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewTab === 'analytics'
                  ? 'bg-blue-600 text-white shadow-md'
                  : `${subText} hover:text-blue-500 hover:bg-slate-200/50 dark:hover:bg-white/5`
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Live Analytics</span>
            </button>

            <button
              onClick={() => setViewTab('add_candidate')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewTab === 'add_candidate'
                  ? 'bg-blue-600 text-white shadow-md'
                  : `${subText} hover:text-blue-500 hover:bg-slate-200/50 dark:hover:bg-white/5`
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Candidate</span>
            </button>
          </nav>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-4">
          {/* Global Search */}
          <div className="hidden lg:flex items-center relative">
            <Search className={`absolute left-3.5 w-4 h-4 ${subText}`} />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => {
                handleFilterChange({ search: e.target.value });
                if (viewTab !== 'dashboard') setViewTab('dashboard');
              }}
              placeholder="Search talent pool..."
              className={`py-1.5 pl-10 pr-4 text-xs w-56 rounded-full border transition-all ${
                isDark
                  ? 'bg-white/5 border-white/10 text-white placeholder-white/40 focus:border-blue-500'
                  : 'bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-600'
              }`}
            />
          </div>

          {/* Export Report Quick Action */}
          <button
            onClick={() => setIsExportOpen(true)}
            className="px-3 py-1.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 font-bold text-xs flex items-center gap-1.5 border border-emerald-500/20 transition-all cursor-pointer active:scale-95"
            title="Export Candidate Reports"
          >
            <Download className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden sm:inline">Export</span>
          </button>

          {/* Theme Switcher Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`p-2 rounded-xl border flex items-center gap-1.5 text-xs font-semibold transition-all cursor-pointer ${
              isDark
                ? 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
            }`}
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden sm:inline text-[11px]">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span className="hidden sm:inline text-[11px]">Dark</span>
              </>
            )}
          </button>

          {/* User Profile */}
          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-300 dark:border-white/10">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
              alt="Alex Smith Avatar"
              className="w-8 h-8 rounded-full object-cover border border-blue-500/50 shadow-sm"
            />
            <div className="hidden sm:block text-xs">
              <p className={`font-bold leading-tight ${headerTitle}`}>Alex Smith</p>
              <p className={`text-[10px] ${subText}`}>Lead Talent Partner</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6 relative z-10">
        {/* Mobile Tab Navigator */}
        <div className="sm:hidden space-y-2">
          <div className="flex items-center justify-between gap-1 p-1 rounded-2xl bg-slate-200 dark:bg-white/5 border border-slate-300 dark:border-white/10">
            <button
              onClick={() => setViewTab('dashboard')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1 ${
                viewTab === 'dashboard' ? 'bg-blue-600 text-white shadow-sm' : subText
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
            </button>
            <button
              onClick={() => setViewTab('analytics')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1 ${
                viewTab === 'analytics' ? 'bg-blue-600 text-white shadow-sm' : subText
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" /> Analytics
            </button>
            <button
              onClick={() => setViewTab('add_candidate')}
              className={`flex-1 py-2 text-xs font-bold rounded-xl flex items-center justify-center gap-1 ${
                viewTab === 'add_candidate' ? 'bg-blue-600 text-white shadow-sm' : subText
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          {/* Mobile Quick Search Input */}
          {viewTab === 'dashboard' && (
            <div className="relative w-full">
              <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 ${subText}`} />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => handleFilterChange({ search: e.target.value })}
                placeholder="Search candidates, skills, or tags..."
                className={`w-full py-2 pl-10 pr-4 text-xs rounded-2xl border transition-all ${
                  isDark
                    ? 'bg-white/5 border-white/10 text-white placeholder-white/40 focus:border-blue-500'
                    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-600'
                }`}
              />
            </div>
          )}
        </div>

        {/* VIEW 1: Candidate Dashboard */}
        {viewTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Top Metric Cards */}
            <SummaryCards
              candidates={candidates}
              activeStatusFilter={filters.status}
              onSelectStatusFilter={(status) => handleFilterChange({ status })}
              theme={theme}
            />

            {/* Dashboard Workspace Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Active Candidate Table (8 cols) */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className={`text-xs font-bold uppercase tracking-widest ${subText} flex items-center gap-2`}>
                    Candidate Dashboard
                    <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-mono text-[10px]">
                      {candidates.length} talent profiles
                    </span>
                  </h2>

                  <LiquidButton
                    variant="silver"
                    label="Add Candidate"
                    onClick={() => setIsAddOpen(true)}
                    icon={<UserPlus className="w-4 h-4" />}
                    className="sm:hidden"
                  />
                </div>

                <CandidateTable
                  candidates={candidates}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  onViewCandidate={(cand) => {
                    setSelectedCandidate(cand);
                    setIsDetailOpen(true);
                  }}
                  isLoading={isLoading}
                  onResetFilters={handleResetFilters}
                  availableRoles={MOCK_ROLES}
                  theme={theme}
                  onOpenExportModal={() => setIsExportOpen(true)}
                  compareCandidateIds={compareCandidateIds}
                  onToggleCompareCandidate={handleToggleCompareCandidate}
                  onClearCompareSelection={handleClearCompareSelection}
                  onOpenCompareModal={() => setIsCompareOpen(true)}
                  showArchiveSection={showArchiveSection}
                  onToggleArchiveSection={() => setShowArchiveSection((prev) => !prev)}
                  archivedCount={archivedCount}
                  onUpdateStatus={handleUpdateStatus}
                />
              </div>

              {/* Sidebar Panel (4 cols) */}
              <div className="lg:col-span-4 space-y-6">
                {/* Toolkit Panel */}
                <div className={`p-6 rounded-3xl border ${cardBg} space-y-4 shadow-xl`}>
                  <div className="flex items-center justify-between">
                    <h3 className={`text-xs font-bold uppercase tracking-widest ${subText}`}>Recruiter Toolkit</h3>
                    <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                  </div>

                  <div className="space-y-2.5">
                    <LiquidButton
                      variant="silver"
                      label="+ REGISTER NEW CANDIDATE"
                      onClick={() => setIsAddOpen(true)}
                      icon={<UserPlus className="w-4 h-4" />}
                      className="w-full py-3.5 text-xs tracking-wider"
                    />

                    <LiquidButton
                      variant="cyan"
                      label={`COMPARE CANDIDATES (${compareCandidateIds.length}/3)`}
                      onClick={() => setIsCompareOpen(true)}
                      icon={<Scale className="w-4 h-4" />}
                      className="w-full py-3.5 text-xs tracking-wider"
                    />

                    <LiquidButton
                      variant="gold"
                      label="EXPORT REPORT (PDF / CSV)"
                      onClick={() => setIsExportOpen(true)}
                      icon={<Download className="w-4 h-4" />}
                      className="w-full py-3 text-xs tracking-wider"
                    />
                  </div>

                  {/* Booked Interviews Widget */}
                  <div className={`p-4 border rounded-2xl space-y-3 ${isDark ? 'border-white/10 bg-white/[0.02]' : 'border-slate-200 bg-slate-50'}`}>
                    <div className="flex items-center justify-between">
                      <h4 className={`text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5 ${subText}`}>
                        <Calendar className="w-3.5 h-3.5 text-amber-500" /> Booked Interviews ({upcomingInterviews.length})
                      </h4>
                    </div>

                    <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                      {upcomingInterviews.length === 0 ? (
                        <p className={`text-xs italic py-2 ${subText}`}>No interviews scheduled yet.</p>
                      ) : (
                        upcomingInterviews.map((c) => (
                          <div
                            key={c.id}
                            onClick={() => {
                              setSelectedCandidate(c);
                              setIsDetailOpen(true);
                            }}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer group ${
                              isDark
                                ? 'bg-white/5 border-white/5 hover:border-amber-400/40'
                                : 'bg-white border-slate-200 hover:border-amber-500 shadow-xs'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <p className={`text-xs font-bold group-hover:text-amber-500 transition-colors ${headerTitle}`}>
                                {c.name}
                              </p>
                              <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-mono font-semibold">
                                {c.interviewDetails?.round}
                              </span>
                            </div>
                            <p className={`text-[10px] ${subText} mt-1`}>
                              {c.interviewDetails?.date} @ {c.interviewDetails?.time}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Telemetry Status */}
                <div className={`p-6 rounded-3xl border ${cardBg} relative overflow-hidden flex flex-col justify-between space-y-4 shadow-xl`}>
                  <div>
                    <p className={`text-[10px] uppercase tracking-[0.2em] font-black mb-1 ${subText}`}>
                      HIREHUB DASHBOARD ENGINE
                    </p>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 tracking-tight">ALL SYSTEMS OPERATIONAL</span>
                    </div>
                  </div>

                  <div className={`grid grid-cols-2 gap-3 text-xs pt-3 border-t font-mono ${isDark ? 'border-white/5' : 'border-slate-200'}`}>
                    <div>
                      <p className={`text-[10px] ${subText}`}>Database Latency</p>
                      <p className={`font-bold flex items-center gap-1 ${headerTitle}`}>
                        <Database className="w-3 h-3 text-blue-500" /> 0.12ms
                      </p>
                    </div>
                    <div>
                      <p className={`text-[10px] ${subText}`}>Verification</p>
                      <p className={`font-bold flex items-center gap-1 ${headerTitle}`}>
                        <ShieldCheck className="w-3 h-3 text-emerald-500" /> Verified
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: Interactive Analytics & Live Charts */}
        {viewTab === 'analytics' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <button
              onClick={() => setViewTab('dashboard')}
              className="px-3 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center gap-1.5 transition-all w-fit cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>← Return to Dashboard</span>
            </button>

            <AnalyticsDashboard
              candidates={candidates}
              theme={theme}
              onOpenExportModal={() => setIsExportOpen(true)}
            />
          </div>
        )}

        {/* VIEW 3: Dedicated Add Candidate View */}
        {viewTab === 'add_candidate' && (
          <div className="space-y-4 animate-in fade-in duration-200">
            <button
              onClick={() => setViewTab('dashboard')}
              className="px-3 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center gap-1.5 transition-all w-fit cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>← Return to Dashboard</span>
            </button>

            <AddCandidateModal
              isOpen={true}
              isEmbeddedView={true}
              onClose={() => setViewTab('dashboard')}
              onAddCandidate={handleAddCandidate}
              availableRoles={MOCK_ROLES}
              theme={theme}
            />
          </div>
        )}
      </main>

      {/* Candidate Profile Detail Modal */}
      <CandidateDetailModal
        candidate={selectedCandidate}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onUpdateStatus={handleUpdateStatus}
        onUpdateTags={handleUpdateTags}
        onOpenScheduleModal={() => {
          setIsDetailOpen(false);
          setIsScheduleOpen(true);
        }}
        theme={theme}
      />

      {/* Quick Add Candidate Overlay Modal */}
      <AddCandidateModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAddCandidate={handleAddCandidate}
        availableRoles={MOCK_ROLES}
        theme={theme}
      />

      {/* Export Report Modal */}
      <ExportModal
        candidates={candidates}
        filteredCandidates={filteredCandidates}
        filters={filters}
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        onSuccessToast={(type, title, desc) => addToast(type, title, desc)}
        theme={theme}
      />

      {/* Interview Scheduling Modal */}
      {selectedCandidate && (
        <InterviewScheduleModal
          candidate={selectedCandidate}
          isOpen={isScheduleOpen}
          onClose={() => setIsScheduleOpen(false)}
          onSchedule={handleScheduleInterview}
          theme={theme}
        />
      )}

      {/* Candidate Side-by-Side Comparison Modal */}
      <CandidateCompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        selectedCandidates={candidates.filter((c) => compareCandidateIds.includes(c.id))}
        allCandidates={candidates}
        onRemoveFromCompare={(id) => setCompareCandidateIds((prev) => prev.filter((cId) => cId !== id))}
        onAddToCompare={(cand) => {
          if (compareCandidateIds.length < 3) {
            setCompareCandidateIds((prev) => [...prev, cand.id]);
          }
        }}
        onUpdateStatus={handleUpdateStatus}
        onUpdateNotes={handleUpdateNotes}
        onUpdateRating={handleUpdateRating}
        onScheduleInterview={(cand) => {
          setSelectedCandidate(cand);
          setIsScheduleOpen(true);
        }}
        theme={theme}
      />
    </div>
  );
}
