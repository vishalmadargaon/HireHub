import React, { useState } from 'react';
import { Candidate, FilterState, AppTheme } from '../../types';
import { exportCandidatesToCSV, exportCandidatesToPDF } from '../../utils/exportUtils';
import { FileText, Download, X, FileSpreadsheet, CheckCircle2, Filter, Layers, ArrowLeft, Eye, Hash, UserCheck } from 'lucide-react';
import { LiquidButton } from '../ui/LiquidButton';

interface ExportModalProps {
  candidates: Candidate[];
  filteredCandidates: Candidate[];
  filters: FilterState;
  isOpen: boolean;
  onClose: () => void;
  onSuccessToast?: (type: 'success' | 'error' | 'info', title: string, desc?: string) => void;
  theme?: AppTheme;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  candidates,
  filteredCandidates,
  filters,
  isOpen,
  onClose,
  onSuccessToast,
  theme = 'dark'
}) => {
  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const [exportFormat, setExportFormat] = useState<'csv' | 'pdf'>('pdf');
  const [exportScope, setExportScope] = useState<'filtered' | 'all'>('filtered');
  const [isExporting, setIsExporting] = useState(false);

  const activeCandidatesToExport = exportScope === 'filtered' ? filteredCandidates : candidates;

  let filterLabel = 'All Candidates';
  if (exportScope === 'filtered') {
    const parts = [];
    if (filters.status !== 'All') parts.push(`Status: ${filters.status}`);
    if (filters.role !== 'All') parts.push(`Role: ${filters.role}`);
    if (filters.experience !== 'All') parts.push(`Exp: ${filters.experience}`);
    if (filters.search) parts.push(`Search: "${filters.search}"`);
    filterLabel = parts.length > 0 ? parts.join(', ') : 'Filtered View';
  }

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      try {
        if (exportFormat === 'csv') {
          exportCandidatesToCSV(activeCandidatesToExport, filterLabel);
          onSuccessToast?.(
            'success',
            'CSV Download Complete',
            `Successfully downloaded ${activeCandidatesToExport.length} candidate records as CSV.`
          );
        } else {
          exportCandidatesToPDF(activeCandidatesToExport, filterLabel);
          onSuccessToast?.(
            'success',
            'PDF Report Generated',
            `Downloaded executive PDF report for ${activeCandidatesToExport.length} candidates.`
          );
        }
        onClose();
      } catch (err) {
        console.error('Export error:', err);
        onSuccessToast?.('error', 'Export Failed', 'An error occurred while generating the report.');
      } finally {
        setIsExporting(false);
      }
    }, 400);
  };

  const modalBg = isDark
    ? 'glass-panel bg-[#0a0e1a]/95 border-white/20 text-white'
    : 'bg-white border-slate-200 text-slate-900 shadow-2xl';

  const cardBorder = isDark ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-slate-50';
  const labelText = isDark ? 'text-white/80' : 'text-slate-700';
  const tableHeaderBg = isDark ? 'bg-white/5 text-white/70 border-white/10' : 'bg-slate-100 text-slate-600 border-slate-200';
  const tableRowBorder = isDark ? 'border-white/5 hover:bg-white/5' : 'border-slate-100 hover:bg-slate-50';

  const statusBadgeColor = (status: string) => {
    switch (status) {
      case 'Selected':
        return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
      case 'Shortlisted':
      case 'Interviewing':
        return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'Rejected':
        return 'bg-rose-500/10 text-rose-500 border-rose-500/20';
      default:
        return 'bg-amber-500/10 text-amber-500 border-amber-500/20';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className={`w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border ${modalBg} p-5 sm:p-6 shadow-2xl space-y-5 relative`}>
        {/* Navigation Return Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 font-bold text-xs flex items-center gap-1.5 transition-all border border-blue-500/20 active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-500 dark:text-white/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div>
          <h3 className="text-base font-bold flex items-center gap-2">
            <Download className="w-4 h-4 text-emerald-500" />
            Export Candidate Report
          </h3>
          <p className="text-xs opacity-60">
            Configure report parameters and preview candidate data before finalizing export.
          </p>
        </div>

        {/* Top Controls Grid: Format & Dataset Scope */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Format Selection */}
          <div className="space-y-2">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              1. Choose Report Format
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setExportFormat('pdf')}
                className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  exportFormat === 'pdf'
                    ? 'border-blue-500 bg-blue-500/10 ring-2 ring-blue-500/30'
                    : cardBorder
                }`}
              >
                <div className="p-1.5 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs flex items-center gap-1">
                    PDF Report
                    {exportFormat === 'pdf' && <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />}
                  </h4>
                  <p className="text-[10px] opacity-60 mt-0.5 leading-tight">
                    Branded PDF document
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setExportFormat('csv')}
                className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  exportFormat === 'csv'
                    ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/30'
                    : cardBorder
                }`}
              >
                <div className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 shrink-0">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-xs flex items-center gap-1">
                    CSV Dataset
                    {exportFormat === 'csv' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                  </h4>
                  <p className="text-[10px] opacity-60 mt-0.5 leading-tight">
                    Excel & Sheets sheet
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Scope Selection */}
          <div className="space-y-2">
            <label className={`font-semibold flex items-center gap-1.5 ${labelText}`}>
              2. Select Dataset Scope
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setExportScope('filtered')}
                className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  exportScope === 'filtered'
                    ? 'border-blue-500 bg-blue-500/10'
                    : cardBorder
                }`}
              >
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-blue-500 shrink-0" />
                  <div>
                    <p className="font-bold text-xs">Filtered View</p>
                    <p className="text-[10px] opacity-60">{filteredCandidates.length} candidates</p>
                  </div>
                </div>
                {exportScope === 'filtered' && <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />}
              </button>

              <button
                type="button"
                onClick={() => setExportScope('all')}
                className={`p-3 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                  exportScope === 'all'
                    ? 'border-blue-500 bg-blue-500/10'
                    : cardBorder
                }`}
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-500 shrink-0" />
                  <div>
                    <p className="font-bold text-xs">All Talent Pool</p>
                    <p className="text-[10px] opacity-60">{candidates.length} candidates</p>
                  </div>
                </div>
                {exportScope === 'all' && <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />}
              </button>
            </div>
          </div>
        </div>

        {/* Live Data Summary Preview Window */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className={`font-semibold text-xs flex items-center gap-1.5 ${labelText}`}>
              <Eye className="w-4 h-4 text-blue-500" /> 3. Data Table Export Preview
            </label>
            <span className="text-[10px] font-mono opacity-70">
              Showing {activeCandidatesToExport.length} candidate record{activeCandidatesToExport.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className={`rounded-2xl border overflow-hidden ${cardBorder}`}>
            <div className="max-h-52 overflow-y-auto overflow-x-auto">
              {activeCandidatesToExport.length > 0 ? (
                <table className="w-full text-left border-collapse text-xs">
                  <thead className={`sticky top-0 z-10 border-b text-[10px] uppercase font-bold tracking-wider ${tableHeaderBg}`}>
                    <tr>
                      <th className="py-2.5 px-3">Candidate</th>
                      <th className="py-2.5 px-3">Role</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Exp / Edu</th>
                      <th className="py-2.5 px-3">Custom Tags</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                    {activeCandidatesToExport.map((cand) => (
                      <tr key={cand.id} className={`transition-colors ${tableRowBorder}`}>
                        <td className="py-2 px-3 font-medium">
                          <div className="flex items-center gap-2">
                            {cand.avatarUrl ? (
                              <img src={cand.avatarUrl} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-500 flex items-center justify-center text-[10px] font-bold shrink-0">
                                {cand.name.charAt(0)}
                              </div>
                            )}
                            <div>
                              <div className="font-bold truncate max-w-[140px]">{cand.name}</div>
                              <div className="text-[10px] opacity-60 font-mono truncate max-w-[140px]">{cand.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2 px-3 opacity-90 font-medium truncate max-w-[120px]">{cand.role}</td>
                        <td className="py-2 px-3">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${statusBadgeColor(cand.status)}`}>
                            {cand.status}
                          </span>
                        </td>
                        <td className="py-2 px-3 opacity-80 text-[11px]">
                          <div>{cand.experience}</div>
                          <div className="text-[10px] opacity-60 truncate max-w-[120px]">{cand.education || 'N/A'}</div>
                        </td>
                        <td className="py-2 px-3">
                          {cand.tags && cand.tags.length > 0 ? (
                            <div className="flex flex-wrap gap-1 max-w-[150px]">
                              {cand.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-[10px] opacity-40 italic">None</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="py-8 text-center space-y-2 opacity-60">
                  <UserCheck className="w-8 h-8 mx-auto opacity-40" />
                  <p className="text-xs">No candidate records match the selected scope.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Context Banner */}
        <div className={`p-3 rounded-2xl border ${cardBorder} font-mono text-[11px] space-y-1`}>
          <div className="flex justify-between">
            <span className="opacity-60">Export Target:</span>
            <span className="font-bold text-blue-500">{activeCandidatesToExport.length} candidate records</span>
          </div>
          <div className="flex justify-between">
            <span className="opacity-60">Applied Filter Context:</span>
            <span className="truncate max-w-[280px] font-semibold opacity-90">{filterLabel}</span>
          </div>
        </div>

        {/* Action Footer */}
        <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-200 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2.5 rounded-xl font-semibold flex items-center gap-1.5 transition-colors cursor-pointer text-xs ${
              isDark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Cancel &amp; Return</span>
          </button>

          <LiquidButton
            onClick={handleExport}
            disabled={isExporting || activeCandidatesToExport.length === 0}
            variant={exportFormat === 'pdf' ? 'gold' : 'silver'}
            label={isExporting ? 'Generating...' : `Download ${exportFormat.toUpperCase()} Report (${activeCandidatesToExport.length})`}
            icon={<Download className="w-4 h-4" />}
          />
        </div>
      </div>
    </div>
  );
};

