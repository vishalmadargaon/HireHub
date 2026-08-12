import React, { useState, useMemo } from 'react';
import { Candidate, CandidateStatus, FilterState, SortField, SortOrder, AppTheme } from '../../types';
import { EyeButton } from '../ui/EyeButton';
import { Search, Filter, ArrowUpDown, RefreshCw, ChevronLeft, ChevronRight, Briefcase, GraduationCap, Download, Scale, Check, CheckSquare, Square, X, Archive, ArchiveRestore, FolderArchive, ArrowLeft } from 'lucide-react';

interface CandidateTableProps {
  candidates: Candidate[];
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onViewCandidate: (candidate: Candidate) => void;
  isLoading?: boolean;
  onResetFilters: () => void;
  availableRoles: string[];
  theme?: AppTheme;
  onOpenExportModal?: () => void;
  compareCandidateIds?: string[];
  onToggleCompareCandidate?: (candidateId: string) => void;
  onClearCompareSelection?: () => void;
  onOpenCompareModal?: () => void;
  showArchiveSection?: boolean;
  onToggleArchiveSection?: () => void;
  archivedCount?: number;
  onUpdateStatus?: (candidateId: string, status: CandidateStatus) => void;
}

export const CandidateTable: React.FC<CandidateTableProps> = ({
  candidates,
  filters,
  onFilterChange,
  onViewCandidate,
  isLoading = false,
  onResetFilters,
  availableRoles = [],
  availableExperiences = [],
  theme = 'dark',
  onOpenExportModal,
  compareCandidateIds,
  onToggleCompareCandidate,
  onClearCompareSelection,
  onOpenCompareModal,
  showArchiveSection = false,
  onToggleArchiveSection,
  archivedCount = 0,
  onUpdateStatus
}) => {
  const isDark = theme === 'dark';
  const [sortField, setSortField] = useState<SortField>('appliedDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [internalCompareIds, setInternalCompareIds] = useState<string[]>([]);
  const itemsPerPage = 6;

  // Use external compare state if provided, otherwise internal fallback
  const activeCompareIds = compareCandidateIds !== undefined ? compareCandidateIds : internalCompareIds;

  const handleToggleCompare = (candidateId: string) => {
    if (onToggleCompareCandidate) {
      onToggleCompareCandidate(candidateId);
    } else {
      setInternalCompareIds((prev) => {
        if (prev.includes(candidateId)) {
          return prev.filter((id) => id !== candidateId);
        } else {
          if (prev.length >= 3) return prev;
          return [...prev, candidateId];
        }
      });
    }
  };

  const handleClearCompare = () => {
    if (onClearCompareSelection) {
      onClearCompareSelection();
    } else {
      setInternalCompareIds([]);
    }
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const filteredAndSortedCandidates = useMemo(() => {
    return candidates
      .filter((c) => {
        const searchLower = filters.search.toLowerCase();
        const matchesSearch =
          !filters.search ||
          c.name.toLowerCase().includes(searchLower) ||
          c.role.toLowerCase().includes(searchLower) ||
          c.skills.some((s) => s.toLowerCase().includes(searchLower)) ||
          c.email.toLowerCase().includes(searchLower) ||
          (c.tags && c.tags.some((t) => t.toLowerCase().includes(searchLower)));

        const matchesStatus = filters.status === 'All' || c.status === filters.status;
        const matchesRole = filters.role === 'All' || c.role === filters.role;
        const matchesExp =
          filters.experience === 'All' ||
          (filters.experience === 'Fresher' && c.experience.toLowerCase().includes('fresher')) ||
          (filters.experience === '1-3 yrs' && (c.experience.includes('2') || c.experience.includes('3'))) ||
          (filters.experience === '5+ yrs' && c.experience.includes('5+'));

        return matchesSearch && matchesStatus && matchesRole && matchesExp;
      })
      .sort((a, b) => {
        let valA: string = a[sortField] || '';
        let valB: string = b[sortField] || '';

        if (sortField === 'appliedDate') {
          valA = a.appliedDate;
          valB = b.appliedDate;
        }

        const comp = valA.localeCompare(valB);
        return sortOrder === 'asc' ? comp : -comp;
      });
  }, [candidates, filters, sortField, sortOrder]);

  const totalPages = Math.ceil(filteredAndSortedCandidates.length / itemsPerPage) || 1;
  const paginatedCandidates = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedCandidates.slice(start, start + itemsPerPage);
  }, [filteredAndSortedCandidates, currentPage]);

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
        return <span className="px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-[10px] font-bold tracking-wider uppercase border border-purple-500/20 flex items-center gap-1 w-fit"><Archive className="w-3 h-3 text-purple-500" /> Archived</span>;
      default:
        return null;
    }
  };

  const containerBg = isDark
    ? 'glass-panel border-white/10 text-white shadow-2xl'
    : 'bg-white border-slate-200 text-slate-900 shadow-md backdrop-blur-md';

  const controlBg = isDark ? 'bg-white/[0.02] border-white/5' : 'bg-slate-50/80 border-slate-200';
  const inputStyle = isDark
    ? 'bg-white/5 border-white/10 text-white placeholder-white/40 focus:border-blue-500/50'
    : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400 focus:border-blue-600';

  const theadBg = isDark ? 'bg-[#0a0a0e] text-white/40' : 'bg-slate-100 text-slate-600 border-b border-slate-200';
  const headerText = isDark ? 'text-white' : 'text-slate-900';
  const subText = isDark ? 'text-white/60' : 'text-slate-600';

  return (
    <div className={`rounded-3xl overflow-hidden border ${containerBg} flex flex-col`}>
      {/* Search & Filters Controls */}
      <div className={`p-5 border-b ${controlBg} flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center`}>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => {
              onFilterChange({ search: e.target.value });
              setCurrentPage(1);
            }}
            placeholder="Search candidate name, role, skill (e.g. React, Python)..."
            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-xs focus:outline-none transition-all ${inputStyle}`}
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ search: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs opacity-50 hover:opacity-100"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {/* Status Dropdown */}
          <div className={`flex items-center gap-1.5 border px-3 py-2 rounded-xl ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-300'}`}>
            <Filter className="w-3.5 h-3.5 text-blue-500" />
            <select
              value={filters.status}
              onChange={(e) => {
                onFilterChange({ status: e.target.value as CandidateStatus | 'All' });
                setCurrentPage(1);
              }}
              className={`bg-transparent focus:outline-none cursor-pointer pr-1 ${headerText}`}
            >
              <option value="All" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>All Statuses</option>
              <option value="Applied" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>Applied</option>
              <option value="Shortlisted" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>Shortlisted</option>
              <option value="Interview" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>Interview</option>
              <option value="Selected" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>Selected</option>
              <option value="Rejected" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>Rejected</option>
              <option value="Archived" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>Archived</option>
            </select>
          </div>

          {/* Archive Toggle Button */}
          {onToggleArchiveSection && (
            <button
              onClick={onToggleArchiveSection}
              className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer not-italic ${
                showArchiveSection
                  ? 'bg-purple-600 text-white border-purple-500 shadow-md'
                  : isDark
                  ? 'bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border-purple-500/30'
                  : 'bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-300'
              }`}
              title={showArchiveSection ? 'Exit Archive and return to active candidates' : 'View hidden archive candidates'}
            >
              <Archive className="w-3.5 h-3.5 text-purple-400" />
              <span>{showArchiveSection ? 'Exit Archive' : `Archive (${archivedCount})`}</span>
            </button>
          )}

          {/* Role Dropdown */}
          <div className={`flex items-center gap-1.5 border px-3 py-2 rounded-xl ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-300'}`}>
            <Briefcase className="w-3.5 h-3.5 text-amber-500" />
            <select
              value={filters.role}
              onChange={(e) => {
                onFilterChange({ role: e.target.value });
                setCurrentPage(1);
              }}
              className={`bg-transparent focus:outline-none cursor-pointer pr-1 max-w-[140px] ${headerText}`}
            >
              {availableRoles.map((r) => (
                <option key={r} value={r} className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>
                  {r === 'All' ? 'All Roles' : r}
                </option>
              ))}
            </select>
          </div>

          {/* Experience Dropdown */}
          <div className={`flex items-center gap-1.5 border px-3 py-2 rounded-xl ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-300'}`}>
            <GraduationCap className="w-3.5 h-3.5 text-emerald-500" />
            <select
              value={filters.experience}
              onChange={(e) => {
                onFilterChange({ experience: e.target.value });
                setCurrentPage(1);
              }}
              className={`bg-transparent focus:outline-none cursor-pointer pr-1 ${headerText}`}
            >
              <option value="All" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>All Exp</option>
              <option value="Fresher" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>Fresher</option>
              <option value="1-3 yrs" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>1-3 yrs</option>
              <option value="5+ yrs" className={isDark ? 'bg-[#121826] text-white' : 'bg-white text-slate-900'}>5+ yrs</option>
            </select>
          </div>

          {/* Compare Button (When candidates selected) */}
          {activeCompareIds.length > 0 && (
            <button
              onClick={() => onOpenCompareModal && onOpenCompareModal()}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold border border-blue-500/30 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-md animate-in fade-in"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Compare ({activeCompareIds.length}/3)</span>
            </button>
          )}

          {/* Reset Filters Button */}
          {(filters.search || filters.status !== 'All' || filters.role !== 'All' || filters.experience !== 'All') && (
            <button
              onClick={onResetFilters}
              className="px-3 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-semibold border border-rose-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              Reset
            </button>
          )}

          {/* Export Report Button */}
          {onOpenExportModal && (
            <button
              onClick={onOpenExportModal}
              className="px-3.5 py-2 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-xs"
              title="Export current candidate list to PDF or CSV"
            >
              <Download className="w-3.5 h-3.5 text-emerald-500" />
              <span>Export</span>
            </button>
          )}
        </div>
      </div>

      {/* Hidden Archive Banner */}
      {showArchiveSection && (
        <div className="bg-purple-950/40 border-b border-purple-500/30 p-4 px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-purple-200">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-purple-500/20 border border-purple-500/30 text-purple-300">
              <FolderArchive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-white flex items-center gap-2 not-italic">
                Hidden Candidate Archive Repository
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 border border-purple-500/30 font-mono text-purple-300">
                  {archivedCount} Candidates
                </span>
              </h3>
              <p className="text-xs text-purple-300/80 mt-0.5">
                Archived candidates are safely stored out of active hiring pipelines. You can restore candidates anytime.
              </p>
            </div>
          </div>

          <button
            onClick={onToggleArchiveSection}
            className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer shrink-0 not-italic"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Active Pipeline</span>
          </button>
        </div>
      )}

      {/* Main Desktop Table */}
      <div className="hidden md:block overflow-x-auto min-h-[380px]">
        <table className="w-full text-left border-collapse">
          <thead className={`${theadBg} text-[10px] uppercase tracking-widest sticky top-0 z-10`}>
            <tr>
              <th className="px-4 py-4 w-10 text-center font-bold">
                <span className="text-[9px] text-blue-500" title="Select candidates to compare">
                  Compare
                </span>
              </th>
              <th
                onClick={() => handleSort('name')}
                className="px-4 py-4 font-bold cursor-pointer hover:opacity-100 transition-opacity select-none"
              >
                <div className="flex items-center gap-1.5">
                  Candidate
                  <ArrowUpDown className="w-3 h-3 opacity-50" />
                </div>
              </th>
              <th
                onClick={() => handleSort('role')}
                className="px-5 py-4 font-bold cursor-pointer hover:opacity-100 transition-opacity select-none"
              >
                <div className="flex items-center gap-1.5">
                  Applied Role
                  <ArrowUpDown className="w-3 h-3 opacity-50" />
                </div>
              </th>
              <th
                onClick={() => handleSort('experience')}
                className="px-5 py-4 font-bold cursor-pointer hover:opacity-100 transition-opacity select-none"
              >
                Experience
              </th>
              <th className="px-5 py-4 font-bold">Skills</th>
              <th
                onClick={() => handleSort('status')}
                className="px-5 py-4 font-bold cursor-pointer hover:opacity-100 transition-opacity select-none"
              >
                <div className="flex items-center gap-1.5">
                  Status
                  <ArrowUpDown className="w-3 h-3 opacity-50" />
                </div>
              </th>
              <th className="px-5 py-4 font-bold text-right">Action</th>
            </tr>
          </thead>

          <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-200'}`}>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="px-4 py-4 text-center"><div className="w-4 h-4 bg-slate-300 dark:bg-white/10 rounded mx-auto" /></td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-300 dark:bg-white/10" />
                      <div className="space-y-1.5">
                        <div className="w-28 h-3.5 bg-slate-300 dark:bg-white/10 rounded" />
                        <div className="w-36 h-2.5 bg-slate-200 dark:bg-white/5 rounded" />
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4"><div className="w-24 h-3 bg-slate-200 dark:bg-white/10 rounded" /></td>
                  <td className="px-5 py-4"><div className="w-12 h-3 bg-slate-200 dark:bg-white/10 rounded" /></td>
                  <td className="px-5 py-4"><div className="w-32 h-3 bg-slate-200 dark:bg-white/10 rounded" /></td>
                  <td className="px-5 py-4"><div className="w-20 h-5 bg-slate-200 dark:bg-white/10 rounded-full" /></td>
                  <td className="px-5 py-4 text-right"><div className="w-16 h-7 bg-slate-200 dark:bg-white/10 rounded-xl ml-auto" /></td>
                </tr>
              ))
            ) : paginatedCandidates.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center">
                  <div className="flex flex-col items-center justify-center max-w-sm mx-auto space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center opacity-60 border border-slate-200 dark:border-white/10">
                      <Search className="w-6 h-6" />
                    </div>
                    <h3 className={`text-sm font-bold ${headerText}`}>No candidates match your search</h3>
                    <p className={`text-xs ${subText}`}>
                      Try loosening your filters or searching with a different candidate name or tech skill.
                    </p>
                    <button
                      onClick={onResetFilters}
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold shadow-md transition-all mt-2 cursor-pointer"
                    >
                      Clear All Filters
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedCandidates.map((candidate) => {
                const isSelectedForCompare = activeCompareIds.includes(candidate.id);
                return (
                  <tr
                    key={candidate.id}
                    className={`transition-colors group ${
                      isSelectedForCompare
                        ? isDark ? 'bg-blue-600/10 hover:bg-blue-600/15' : 'bg-blue-50 hover:bg-blue-100/80'
                        : isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-4 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleCompare(candidate.id)}
                        className={`p-1 rounded-md transition-all cursor-pointer ${
                          isSelectedForCompare
                            ? 'text-blue-500'
                            : 'text-slate-400 dark:text-white/30 hover:text-blue-500'
                        }`}
                        title={isSelectedForCompare ? 'Deselect from comparison' : 'Select for comparison (max 3)'}
                      >
                        {isSelectedForCompare ? (
                          <CheckSquare className="w-4 h-4 text-blue-500" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        {candidate.avatarUrl ? (
                          <img
                            src={candidate.avatarUrl}
                            alt={candidate.name}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-white/20"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center border border-white/20">
                            {candidate.name.split(' ').map((n) => n[0]).join('')}
                          </div>
                        )}
                        <div>
                          <div className={`text-sm font-bold ${headerText} group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors`}>
                            {candidate.name}
                          </div>
                          <div className={`text-[11px] ${subText} font-mono`}>
                            {candidate.email}
                          </div>
                          {candidate.tags && candidate.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1 max-w-[200px]">
                              {candidate.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className={`px-5 py-4 text-xs font-medium ${headerText}`}>
                      {candidate.role}
                    </td>

                    <td className={`px-5 py-4 text-xs ${subText} font-mono`}>
                      {candidate.experience}
                    </td>

                    <td className="px-5 py-4 max-w-xs">
                      <div className="flex flex-wrap gap-1.5">
                        {candidate.skills.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className={`px-2 py-0.5 rounded-md text-[10px] border ${
                              isDark ? 'bg-white/5 text-white/80 border-white/10' : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {skill}
                          </span>
                        ))}
                        {candidate.skills.length > 3 && (
                          <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${subText}`}>
                            +{candidate.skills.length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      {statusBadge(candidate.status)}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleCompare(candidate.id)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                            isSelectedForCompare
                              ? 'bg-blue-600 text-white border-blue-600'
                              : isDark
                              ? 'bg-white/5 text-white/70 border-white/10 hover:border-blue-500 hover:text-blue-400'
                              : 'bg-slate-100 text-slate-600 border-slate-200 hover:border-blue-500 hover:text-blue-600'
                          }`}
                          title="Compare candidates side-by-side"
                        >
                          {isSelectedForCompare ? '✓ Compared' : '+ Compare'}
                        </button>

                        {onUpdateStatus && (
                          candidate.status === 'Archived' ? (
                            <button
                              type="button"
                              onClick={() => onUpdateStatus(candidate.id, 'Applied')}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold border bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-500/30 flex items-center gap-1 transition-all cursor-pointer not-italic"
                              title="Restore candidate to active pipeline"
                            >
                              <ArchiveRestore className="w-3 h-3 text-blue-400" />
                              Restore
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onUpdateStatus(candidate.id, 'Archived')}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold border bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-300 border-purple-500/30 flex items-center gap-1 transition-all cursor-pointer not-italic"
                              title="Move candidate to hidden archive"
                            >
                              <Archive className="w-3 h-3 text-purple-400" />
                              Archive
                            </button>
                          )
                        )}

                        <EyeButton
                          label="View"
                          size="sm"
                          variant="accent"
                          onClick={() => onViewCandidate(candidate)}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile View */}
      <div className="block md:hidden p-4 space-y-3">
        {paginatedCandidates.map((candidate) => {
          const isSelectedForCompare = activeCompareIds.includes(candidate.id);
          return (
            <div
              key={candidate.id}
              className={`p-4 rounded-2xl border space-y-3 transition-colors ${
                isSelectedForCompare
                  ? isDark ? 'bg-blue-600/10 border-blue-500/40' : 'bg-blue-50 border-blue-300'
                  : isDark ? 'bg-white/[0.03] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                    {candidate.name.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className={`text-sm font-bold ${headerText}`}>{candidate.name}</h4>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">{candidate.role}</p>
                    {candidate.tags && candidate.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {candidate.tags.map((tag) => (
                          <span key={tag} className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                {statusBadge(candidate.status)}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => handleToggleCompare(candidate.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                    isSelectedForCompare
                      ? 'bg-blue-600 text-white border-blue-600'
                      : isDark
                      ? 'bg-white/5 text-white/70 border-white/10'
                      : 'bg-slate-100 text-slate-700 border-slate-300'
                  }`}
                >
                  {isSelectedForCompare ? '✓ Compared' : '+ Compare'}
                </button>

                <div className="flex items-center gap-2">
                  {onUpdateStatus && (
                    candidate.status === 'Archived' ? (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(candidate.id, 'Applied')}
                        className="px-2 py-1 rounded-lg text-xs font-bold border bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-300 border-blue-500/30 flex items-center gap-1 cursor-pointer not-italic"
                      >
                        <ArchiveRestore className="w-3.5 h-3.5" />
                        Restore
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(candidate.id, 'Archived')}
                        className="px-2 py-1 rounded-lg text-xs font-bold border bg-purple-500/10 hover:bg-purple-500/20 text-purple-600 dark:text-purple-300 border-purple-500/30 flex items-center gap-1 cursor-pointer not-italic"
                      >
                        <Archive className="w-3.5 h-3.5" />
                        Archive
                      </button>
                    )
                  )}

                  <EyeButton
                    label="View Profile"
                    size="sm"
                    variant="accent"
                    onClick={() => onViewCandidate(candidate)}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Bottom Comparison Action Bar */}
      {activeCompareIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-xl bg-slate-900/95 dark:bg-slate-900/95 text-white border border-blue-500/40 p-3 sm:p-3.5 rounded-2xl shadow-2xl backdrop-blur-xl flex items-center justify-between gap-3 animate-in slide-in-from-bottom-5 duration-200">
          <div className="flex items-center gap-3">
            <div className="flex -space-x-2 overflow-hidden">
              {activeCompareIds.map((id) => {
                const cand = candidates.find((c) => c.id === id);
                if (!cand) return null;
                return cand.avatarUrl ? (
                  <img
                    key={id}
                    src={cand.avatarUrl}
                    alt={cand.name}
                    className="w-8 h-8 rounded-full border-2 border-slate-900 object-cover shrink-0"
                  />
                ) : (
                  <div
                    key={id}
                    className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center border-2 border-slate-900 shrink-0"
                  >
                    {cand.name.charAt(0)}
                  </div>
                );
              })}
            </div>

            <div>
              <p className="font-extrabold text-xs flex items-center gap-1.5 text-white">
                <span>{activeCompareIds.length}/3 Candidates Selected</span>
              </p>
              <p className="text-[10px] text-white/60 hidden sm:block">
                Compare side-by-side skills &amp; evaluation notes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClearCompare}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 font-bold text-xs transition-colors cursor-pointer"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => onOpenCompareModal && onOpenCompareModal()}
              className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-lg active:scale-95 cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              <span>Compare Now</span>
            </button>
          </div>
        </div>
      )}

      {/* Footer Pagination */}
      <div className={`px-6 py-4 border-t ${controlBg} flex items-center justify-between text-xs ${subText}`}>
        <div>
          Showing <span className={`font-bold ${headerText}`}>{filteredAndSortedCandidates.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</span> to{' '}
          <span className={`font-bold ${headerText}`}>{Math.min(currentPage * itemsPerPage, filteredAndSortedCandidates.length)}</span> of{' '}
          <span className={`font-bold ${headerText}`}>{filteredAndSortedCandidates.length}</span> candidates
        </div>

        <div className="flex items-center gap-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="p-1.5 rounded-lg border disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="font-mono font-semibold">
            {currentPage} / {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            className="p-1.5 rounded-lg border disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
