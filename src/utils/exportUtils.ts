import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Candidate } from '../types';

/**
 * Cleanly escapes CSV fields containing commas or quotes
 */
const escapeCSV = (field: string | number | undefined | null): string => {
  if (field === undefined || field === null) return '""';
  const str = String(field);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
};

/**
 * Export Candidate List to CSV format
 */
export const exportCandidatesToCSV = (
  candidates: Candidate[],
  filterContextLabel = 'All Candidates'
) => {
  const headers = [
    'Candidate ID',
    'Full Name',
    'Email Address',
    'Phone',
    'Target Role',
    'Experience Level',
    'Education',
    'Location',
    'Current Status',
    'Applied Date',
    'Skills',
    'Custom Tags',
    'Interview Date',
    'Interview Round',
    'Interview Lead'
  ];

  const rows = candidates.map((c) => [
    escapeCSV(c.id),
    escapeCSV(c.name),
    escapeCSV(c.email),
    escapeCSV(c.phone),
    escapeCSV(c.role),
    escapeCSV(c.experience),
    escapeCSV(c.education),
    escapeCSV(c.location || 'Remote'),
    escapeCSV(c.status),
    escapeCSV(c.appliedDate),
    escapeCSV(c.skills.join('; ')),
    escapeCSV((c.tags || []).join('; ')),
    escapeCSV(c.interviewDetails?.date || 'N/A'),
    escapeCSV(c.interviewDetails?.round || 'N/A'),
    escapeCSV(c.interviewDetails?.interviewer || 'N/A')
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const dateStr = new Date().toISOString().split('T')[0];
  const safeLabel = filterContextLabel.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const filename = `HireHub_Candidates_${safeLabel}_${dateStr}.csv`;

  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Export Candidate List to PDF Document Report
 */
export const exportCandidatesToPDF = (
  candidates: Candidate[],
  filterContextLabel = 'All Candidates'
) => {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  // Calculations for summary banner
  const total = candidates.length;
  const shortlisted = candidates.filter((c) => c.status === 'Shortlisted').length;
  const interview = candidates.filter((c) => c.status === 'Interview').length;
  const selected = candidates.filter((c) => c.status === 'Selected').length;
  const applied = candidates.filter((c) => c.status === 'Applied').length;
  const rejected = candidates.filter((c) => c.status === 'Rejected').length;

  // Document Header Box (Dark Navy / Blue Theme)
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 297, 28, 'F');

  // Accent Line
  doc.setFillColor(37, 99, 235); // blue-600
  doc.rect(0, 28, 297, 2, 'F');

  // Header Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('HIREHUB | Recruiter OS Talent Report', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text(`Scope: ${filterContextLabel}  |  Generated: ${formattedDate}`, 14, 22);

  // Summary Stat Cards Area
  const startY = 36;
  doc.setDrawColor(226, 232, 240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, startY, 269, 18, 3, 3, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`Total Records: ${total}`, 22, startY + 11);

  doc.setTextColor(37, 99, 235);
  doc.text(`Shortlisted: ${shortlisted}`, 80, startY + 11);

  doc.setTextColor(217, 119, 6);
  doc.text(`In Interview: ${interview}`, 140, startY + 11);

  doc.setTextColor(16, 185, 129);
  doc.text(`Selected & Hired: ${selected}`, 200, startY + 11);

  doc.setTextColor(100, 116, 139);
  doc.text(`Applied: ${applied} | Rejected: ${rejected}`, 240, startY + 11);

  // AutoTable Candidate Grid
  const tableData = candidates.map((c, index) => [
    (index + 1).toString(),
    c.name,
    c.role,
    c.experience,
    c.status,
    c.appliedDate,
    c.skills.slice(0, 4).join(', '),
    c.email,
    c.phone
  ]);

  autoTable(doc, {
    startY: startY + 24,
    head: [['#', 'Candidate Name', 'Applied Role', 'Experience', 'Status', 'Applied Date', 'Skills', 'Email', 'Phone']],
    body: tableData,
    theme: 'grid',
    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      font: 'helvetica'
    },
    headStyles: {
      fillColor: [30, 41, 59], // slate-800
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'left'
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252]
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 38, fontStyle: 'bold' },
      2: { cellWidth: 36 },
      3: { cellWidth: 22 },
      4: { cellWidth: 26, fontStyle: 'bold' },
      5: { cellWidth: 24 },
      6: { cellWidth: 50 },
      7: { cellWidth: 42 },
      8: { cellWidth: 21 }
    },
    didParseCell: function (data) {
      // Color-code the Status column
      if (data.section === 'body' && data.column.index === 4) {
        const statusVal = data.cell.raw as string;
        if (statusVal === 'Selected') {
          data.cell.styles.textColor = [16, 185, 129];
        } else if (statusVal === 'Interview') {
          data.cell.styles.textColor = [217, 119, 6];
        } else if (statusVal === 'Shortlisted') {
          data.cell.styles.textColor = [37, 99, 235];
        } else if (statusVal === 'Rejected') {
          data.cell.styles.textColor = [225, 29, 72];
        } else {
          data.cell.styles.textColor = [100, 116, 139];
        }
      }
    },
    didDrawPage: function (data) {
      // Footer page numbers
      const str = `Page ${data.pageNumber}`;
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(
        'HireHub Confidential Candidate Report - For Authorized Internal Recruitment Use Only',
        14,
        doc.internal.pageSize.height - 8
      );
      doc.text(str, doc.internal.pageSize.width - 25, doc.internal.pageSize.height - 8);
    }
  });

  const dateStr = new Date().toISOString().split('T')[0];
  const safeLabel = filterContextLabel.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  doc.save(`HireHub_Candidates_${safeLabel}_${dateStr}.pdf`);
};
