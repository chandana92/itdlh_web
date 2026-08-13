'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface RegistrationBatch {
  id: number;
  batch_year: string;
  batch_number: string;
  label: string;
  whatsapp_link: string | null;
  is_active: number;
  created_at: string;
}

interface Registration {
  id: number;
  batch_year: string;
  batch_id: number | null;
  full_name: string;
  name_with_initials: string;
  nic: string;
  date_of_birth: string;
  gender: string;
  address: string;
  whatsapp_number: string;
  guardian_name: string;
  guardian_contact: string;
  selected_courses: string;
  courses_list: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  notes: string;
  created_at: string;
}

interface PrintOptions {
  mode: 'current' | 'group_by_course';
  includeSignature: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Approved: 'bg-green-100 text-green-800 border-green-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
};

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'itdlh2026';

type AdminTab = 'registrations' | 'batches';

// Helper: parse courses string into array
function parseCourses(coursesStr: string): string[] {
  if (!coursesStr) return [];
  return coursesStr.split(',').map((c) => c.trim()).filter(Boolean);
}

// Helper: render courses as numbered list HTML for print
function coursesAsHtmlList(coursesStr: string): string {
  const list = parseCourses(coursesStr);
  if (list.length === 0) return '—';
  return `<ol style="margin:0;padding-left:18px;">${list.map((c) => `<li>${c}</li>`).join('')}</ol>`;
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pwInput, setPwInput] = useState('');
  const [pwError, setPwError] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('registrations');

  // Registrations state
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [batchYearFilter, setBatchYearFilter] = useState('All');
  const [courseFilter, setCourseFilter] = useState('All');
  const [selected, setSelected] = useState<Registration | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  // Print options modal
  const [showPrintOptions, setShowPrintOptions] = useState(false);
  const [printOptions, setPrintOptions] = useState<PrintOptions>({ mode: 'current', includeSignature: false });

  // Batches state
  const [batches, setBatches] = useState<RegistrationBatch[]>([]);
  const [batchesLoading, setBatchesLoading] = useState(false);
  const [showBatchForm, setShowBatchForm] = useState(false);
  const [batchForm, setBatchForm] = useState({ batch_year: '', batch_number: '', label: '', whatsapp_link: '' });
  const [batchSaving, setBatchSaving] = useState(false);
  const [editBatch, setEditBatch] = useState<RegistrationBatch | null>(null);
  const [deleteBatchConfirm, setDeleteBatchConfirm] = useState<number | null>(null);
  const [activeBatch, setActiveBatch] = useState<RegistrationBatch | null>(null);

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (search) params.set('search', search);
      if (batchYearFilter !== 'All') params.set('batch_year', batchYearFilter);
      const res = await fetch(`/api/registrations?${params}`);
      const data = await res.json();
      if (data.success) setRegistrations(data.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, batchYearFilter]);

  const fetchBatches = useCallback(async () => {
    setBatchesLoading(true);
    try {
      const res = await fetch('/api/registration-batches');
      const data = await res.json();
      if (data.success) {
        setBatches(data.data);
        const active = data.data.find((b: RegistrationBatch) => b.is_active === 1);
        setActiveBatch(active || null);
      }
    } catch {
      // silent
    } finally {
      setBatchesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) {
      fetchRegistrations();
      fetchBatches();
    }
  }, [authed, fetchRegistrations, fetchBatches]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pwInput === ADMIN_PASSWORD) {
      setAuthed(true);
      setPwError('');
    } else {
      setPwError('Incorrect password. Please try again.');
    }
  };

  const openDetail = (reg: Registration) => {
    setSelected(reg);
    setEditStatus(reg.status);
    setEditNotes(reg.notes || '');
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      await fetch(`/api/registrations/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: editStatus, notes: editNotes }),
      });
      setRegistrations((prev) =>
        prev.map((r) => r.id === selected.id ? { ...r, status: editStatus as Registration['status'], notes: editNotes } : r)
      );
      setSelected(null);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    await fetch(`/api/registrations/${id}`, { method: 'DELETE' });
    setRegistrations((prev) => prev.filter((r) => r.id !== id));
    setDeleteConfirm(null);
    if (selected?.id === id) setSelected(null);
  };

  // Get unique batch years from registrations
  const batchYears = ['All', ...Array.from(new Set(registrations.map((r) => r.batch_year).filter(Boolean))).sort().reverse()];

  // Get unique courses from all registrations for the course filter dropdown
  const allCourseNames = Array.from(
    new Set(
      registrations.flatMap((r) => parseCourses(r.courses_list || r.selected_courses || ''))
    )
  ).sort();
  const courseOptions = ['All', ...allCourseNames];

  // Apply course filter client-side (since API doesn't support it)
  const filteredRegistrations = courseFilter === 'All'
    ? registrations
    : registrations.filter((r) => {
        const courses = parseCourses(r.courses_list || r.selected_courses || '');
        return courses.includes(courseFilter);
      });

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Ref', 'Name', 'NIC', 'DOB', 'Gender', 'Address', 'WhatsApp', 'Guardian', 'Guardian Contact', 'Courses', 'Batch Year', 'Status', 'Notes', 'Registered At'];
    const rows = filteredRegistrations.map((r) => [
      `REG-${String(r.id).padStart(5, '0')}`,
      r.full_name,
      r.nic,
      r.date_of_birth ? r.date_of_birth.split('T')[0] : '',
      r.gender,
      `"${(r.address || '').replace(/"/g, '""')}"`,
      r.whatsapp_number,
      r.guardian_name,
      r.guardian_contact,
      `"${(r.courses_list || r.selected_courses || '').replace(/"/g, '""')}"`,
      r.batch_year,
      r.status,
      `"${(r.notes || '').replace(/"/g, '""')}"`,
      r.created_at ? new Date(r.created_at).toLocaleDateString() : '',
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registrations_${batchYearFilter !== 'All' ? batchYearFilter : 'all'}_${courseFilter !== 'All' ? courseFilter.replace(/\s+/g, '_') : 'all_courses'}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintSingle = (reg: Registration) => {
    const courses = reg.courses_list || reg.selected_courses || '';
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <html><head><title>Registration - ${reg.name_with_initials}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; color: #111; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        .sub { color: #555; font-size: 13px; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; }
        td { padding: 8px 12px; border: 1px solid #ddd; font-size: 13px; }
        td:first-child { font-weight: bold; background: #f5f5f5; width: 35%; }
        ol { margin: 0; padding-left: 18px; }
        ol li { margin-bottom: 2px; }
        .badge { display: inline-block; padding: 2px 10px; border-radius: 20px; font-size: 12px; font-weight: bold; }
        .Pending { background: #fef9c3; color: #854d0e; }
        .Approved { background: #dcfce7; color: #166534; }
        .Rejected { background: #fee2e2; color: #991b1b; }
        @media print { body { padding: 10px; } }
      </style></head><body>
      <h1>ITDLH Godakawela — Student Registration</h1>
      <div class="sub">Batch ${reg.batch_year} | REG-${String(reg.id).padStart(5, '0')} | Registered: ${new Date(reg.created_at).toLocaleDateString()}</div>
      <table>
        <tr><td>Full Name</td><td>${reg.full_name}</td></tr>
        <tr><td>Name with Initials</td><td>${reg.name_with_initials}</td></tr>
        <tr><td>NIC</td><td>${reg.nic}</td></tr>
        <tr><td>Date of Birth</td><td>${reg.date_of_birth ? reg.date_of_birth.split('T')[0] : ''}</td></tr>
        <tr><td>Gender</td><td>${reg.gender}</td></tr>
        <tr><td>Address</td><td>${reg.address}</td></tr>
        <tr><td>WhatsApp</td><td>${reg.whatsapp_number}</td></tr>
        <tr><td>Guardian Name</td><td>${reg.guardian_name}</td></tr>
        <tr><td>Guardian Contact</td><td>${reg.guardian_contact}</td></tr>
        <tr><td>Registered Courses</td><td>${coursesAsHtmlList(courses)}</td></tr>
        <tr><td>Status</td><td><span class="badge ${reg.status}">${reg.status}</span></td></tr>
        ${reg.notes ? `<tr><td>Notes</td><td>${reg.notes}</td></tr>` : ''}
      </table>
      </body></html>
    `);
    win.document.close();
    win.print();
  };

  // Build print HTML for a single student card
  const buildStudentCard = (reg: Registration, includeSignature: boolean): string => {
    const courses = reg.courses_list || reg.selected_courses || '';
    return `
      <div class="student-card">
        <div class="card-header">
          <div>
            <div class="student-name">${reg.name_with_initials}</div>
            <div class="student-sub">${reg.full_name} &nbsp;|&nbsp; NIC: ${reg.nic} &nbsp;|&nbsp; REG-${String(reg.id).padStart(5, '0')}</div>
          </div>
          <div class="badge ${reg.status}">${reg.status}</div>
        </div>
        <table>
          <tr><td>Date of Birth</td><td>${reg.date_of_birth ? reg.date_of_birth.split('T')[0] : ''}</td><td>Gender</td><td>${reg.gender}</td></tr>
          <tr><td>WhatsApp</td><td>${reg.whatsapp_number}</td><td>Batch Year</td><td>${reg.batch_year}</td></tr>
          <tr><td>Address</td><td colspan="3">${reg.address}</td></tr>
          <tr><td>Guardian</td><td>${reg.guardian_name}</td><td>Guardian Contact</td><td>${reg.guardian_contact}</td></tr>
          <tr><td valign="top">Registered Courses</td><td colspan="3">${coursesAsHtmlList(courses)}</td></tr>
          ${reg.notes ? `<tr><td>Notes</td><td colspan="3">${reg.notes}</td></tr>` : ''}
        </table>
        ${includeSignature ? `
        <div class="signature-row">
          <div class="sig-box"><div class="sig-line"></div><div class="sig-label">Student Signature</div></div>
          <div class="sig-box"><div class="sig-line"></div><div class="sig-label">Date</div></div>
          <div class="sig-box"><div class="sig-line"></div><div class="sig-label">Authorized By</div></div>
        </div>` : ''}
      </div>
    `;
  };

  const handleAdvancedPrint = () => {
    const data = filteredRegistrations;
    if (data.length === 0) return;

    const win = window.open('', '_blank');
    if (!win) return;

    const batchLabel = batchYearFilter !== 'All' ? `Batch ${batchYearFilter}` : 'All Batches';
    const courseLabel = courseFilter !== 'All' ? ` — ${courseFilter}` : '';
    const title = `ITDLH Godakawela — Student Registrations (${batchLabel}${courseLabel})`;

    const commonStyles = `
      body { font-family: Arial, sans-serif; padding: 20px; color: #111; font-size: 12px; }
      h1 { font-size: 16px; margin-bottom: 2px; }
      .report-sub { color: #555; font-size: 11px; margin-bottom: 20px; }
      .student-card { border: 1px solid #ccc; border-radius: 6px; padding: 12px; margin-bottom: 16px; page-break-inside: avoid; }
      .card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
      .student-name { font-size: 14px; font-weight: bold; }
      .student-sub { font-size: 11px; color: #555; margin-top: 2px; }
      table { width: 100%; border-collapse: collapse; font-size: 11px; }
      td { padding: 4px 8px; border: 1px solid #e0e0e0; }
      td:first-child, td:nth-child(3) { font-weight: bold; background: #f7f7f7; width: 18%; }
      ol { margin: 0; padding-left: 16px; }
      ol li { margin-bottom: 1px; }
      .badge { display: inline-block; padding: 2px 8px; border-radius: 20px; font-size: 10px; font-weight: bold; white-space: nowrap; }
      .Pending { background: #fef9c3; color: #854d0e; }
      .Approved { background: #dcfce7; color: #166534; }
      .Rejected { background: #fee2e2; color: #991b1b; }
      .signature-row { display: flex; gap: 20px; margin-top: 12px; padding-top: 8px; border-top: 1px dashed #ccc; }
      .sig-box { flex: 1; }
      .sig-line { border-bottom: 1px solid #333; height: 28px; margin-bottom: 4px; }
      .sig-label { font-size: 10px; color: #555; text-align: center; }
      .course-group-header { background: #1a3a5c; color: white; padding: 8px 12px; border-radius: 6px; margin: 20px 0 10px; font-size: 13px; font-weight: bold; }
      .course-group-count { font-size: 11px; font-weight: normal; opacity: 0.8; margin-left: 8px; }
      @media print { body { padding: 8px; } }
    `;

    let bodyContent = `<h1>${title}</h1><div class="report-sub">Generated: ${new Date().toLocaleString()} &nbsp;|&nbsp; Total: ${data.length} student(s)</div>`;

    if (printOptions.mode === 'group_by_course') {
      // Group students by course
      const courseMap: Record<string, Registration[]> = {};
      data.forEach((reg) => {
        const courses = parseCourses(reg.courses_list || reg.selected_courses || '');
        if (courses.length === 0) {
          const key = 'No Course Assigned';
          if (!courseMap[key]) courseMap[key] = [];
          courseMap[key].push(reg);
        } else {
          courses.forEach((course) => {
            if (!courseMap[course]) courseMap[course] = [];
            courseMap[course].push(reg);
          });
        }
      });

      Object.entries(courseMap).sort(([a], [b]) => a.localeCompare(b)).forEach(([course, students]) => {
        bodyContent += `<div class="course-group-header">${course}<span class="course-group-count">(${students.length} student${students.length !== 1 ? 's' : ''})</span></div>`;
        students.forEach((reg) => {
          bodyContent += buildStudentCard(reg, printOptions.includeSignature);
        });
      });
    } else {
      data.forEach((reg) => {
        bodyContent += buildStudentCard(reg, printOptions.includeSignature);
      });
    }

    win.document.write(`<html><head><title>${title}</title><style>${commonStyles}</style></head><body>${bodyContent}</body></html>`);
    win.document.close();
    win.print();
    setShowPrintOptions(false);
  };

  // Batch management
  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBatchSaving(true);
    try {
      const res = await fetch('/api/registration-batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(batchForm),
      });
      const data = await res.json();
      if (data.success) {
        setBatchForm({ batch_year: '', batch_number: '', label: '', whatsapp_link: '' });
        setShowBatchForm(false);
        fetchBatches();
      }
    } finally {
      setBatchSaving(false);
    }
  };

  const handleUpdateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBatch) return;
    setBatchSaving(true);
    try {
      await fetch(`/api/registration-batches/${editBatch.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          batch_year: editBatch.batch_year,
          batch_number: editBatch.batch_number,
          label: editBatch.label,
          whatsapp_link: editBatch.whatsapp_link,
        }),
      });
      setEditBatch(null);
      fetchBatches();
    } finally {
      setBatchSaving(false);
    }
  };

  const handleToggleActive = async (batch: RegistrationBatch) => {
    const newActive = batch.is_active === 1 ? 0 : 1;
    await fetch(`/api/registration-batches/${batch.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: newActive }),
    });
    fetchBatches();
  };

  const handleDeleteBatch = async (id: number) => {
    await fetch(`/api/registration-batches/${id}`, { method: 'DELETE' });
    setDeleteBatchConfirm(null);
    fetchBatches();
  };

  // Login screen
  if (!authed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>
            <h1 className="text-2xl font-800 text-foreground">Admin Panel</h1>
            <p className="text-muted-foreground text-sm mt-1">ITDLH Godakawela — Registrations</p>
          </div>
          <form onSubmit={handleLogin} className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <div>
              <label className="block text-sm font-700 text-foreground mb-1.5">Admin Password</label>
              <input
                type="password"
                value={pwInput}
                onChange={(e) => setPwInput(e.target.value)}
                placeholder="Enter password"
                autoFocus
                className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              />
              {pwError && <p className="text-red-600 text-xs mt-1.5 font-500">{pwError}</p>}
            </div>
            <button type="submit" className="btn-primary w-full justify-center">
              Sign In
            </button>
          </form>
          <p className="text-center text-xs text-muted-foreground mt-4">
            Default password: <code className="bg-muted px-1.5 py-0.5 rounded text-foreground">itdlh2026</code>
          </p>
          <div className="text-center mt-4">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">← Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  const counts = {
    All: filteredRegistrations.length,
    Pending: filteredRegistrations.filter((r) => r.status === 'Pending').length,
    Approved: filteredRegistrations.filter((r) => r.status === 'Approved').length,
    Rejected: filteredRegistrations.filter((r) => r.status === 'Rejected').length,
  };

  return (
    <div className="min-h-screen bg-background print:bg-white">
      {/* Top bar */}
      <div className="bg-primary text-primary-foreground py-4 px-6 print:hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-white/70 hover:text-white transition-colors text-sm font-600">← Home</Link>
            <span className="text-white/30">|</span>
            <h1 className="text-white font-800 text-base">Admin Panel</h1>
            {activeBatch && (
              <span className="bg-green-500/20 text-green-200 text-xs font-700 px-3 py-1 rounded-full border border-green-400/30">
                🟢 Active: {activeBatch.label}
              </span>
            )}
            {!activeBatch && (
              <span className="bg-red-500/20 text-red-200 text-xs font-700 px-3 py-1 rounded-full border border-red-400/30">
                🔴 No Active Batch
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {activeTab === 'registrations' && (
              <>
                <button onClick={handleExportCSV} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-600 px-4 py-2 rounded-xl transition-colors">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  Export CSV
                </button>
                <button onClick={() => setShowPrintOptions(true)} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-600 px-4 py-2 rounded-xl transition-colors">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
                  </svg>
                  Print Report
                </button>
              </>
            )}
            <button onClick={() => setAuthed(false)} className="text-white/60 hover:text-white text-sm font-600 transition-colors">
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-card border-b border-border print:hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1">
            {([
              { key: 'registrations', label: 'Student Registrations', icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75' },
              { key: 'batches', label: 'Registration Settings', icon: 'M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z' },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-700 border-b-2 transition-colors ${
                  activeTab === tab.key
                    ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={tab.icon} />
                </svg>
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 print:px-0 print:py-4">

        {/* ===== REGISTRATIONS TAB ===== */}
        {activeTab === 'registrations' && (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 print:hidden">
              {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`rounded-2xl p-4 text-left border transition-all ${
                    statusFilter === s
                      ? 'bg-primary text-primary-foreground border-primary shadow-lg'
                      : 'bg-card border-border hover:border-primary/40'
                  }`}
                >
                  <div className={`text-3xl font-800 mb-1 ${statusFilter === s ? 'text-white' : 'text-foreground'}`}>
                    {counts[s]}
                  </div>
                  <div className={`text-xs font-600 ${statusFilter === s ? 'text-white/70' : 'text-muted-foreground'}`}>{s}</div>
                </button>
              ))}
            </div>

            {/* Search & filter */}
            <div className="flex flex-col sm:flex-row gap-3 mb-6 print:hidden flex-wrap">
              <div className="relative flex-1 min-w-[200px]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  placeholder="Search by name, NIC, phone..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                />
              </div>
              <select
                value={batchYearFilter}
                onChange={(e) => setBatchYearFilter(e.target.value)}
                className="px-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              >
                {batchYears.map((y) => (
                  <option key={y} value={y}>{y === 'All' ? 'All Batches' : `Batch ${y}`}</option>
                ))}
              </select>
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="px-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              >
                {courseOptions.map((c) => (
                  <option key={c} value={c}>{c === 'All' ? 'All Courses' : c}</option>
                ))}
              </select>
              <button onClick={fetchRegistrations} className="btn-primary text-sm px-6">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
                Search
              </button>
            </div>

            {/* Table */}
            {loading ? (
              <div className="text-center py-20 text-muted-foreground">
                <svg className="animate-spin mx-auto mb-3" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Loading registrations...
              </div>
            ) : filteredRegistrations.length === 0 ? (
              <div className="text-center py-20 text-muted-foreground bg-card border border-border rounded-2xl">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-3 opacity-40" aria-hidden="true">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
                </svg>
                <p className="font-600">No registrations found</p>
              </div>
            ) : (
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border bg-muted/50">
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider">Ref</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider">Name</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider hidden sm:table-cell">NIC</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider hidden md:table-cell">WhatsApp</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider hidden lg:table-cell">Courses</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider hidden md:table-cell">Batch</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider">Status</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider print:hidden">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredRegistrations.map((reg) => (
                        <tr key={reg.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 font-700 text-primary text-xs">REG-{String(reg.id).padStart(5, '0')}</td>
                          <td className="px-4 py-3">
                            <div className="font-600 text-foreground">{reg.name_with_initials}</div>
                            <div className="text-xs text-muted-foreground">{reg.full_name}</div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">{reg.nic}</td>
                          <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">{reg.whatsapp_number}</td>
                          <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell text-xs max-w-xs truncate">{reg.courses_list || reg.selected_courses}</td>
                          <td className="px-4 py-3 text-muted-foreground hidden md:table-cell text-xs">{reg.batch_year}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-700 border ${STATUS_COLORS[reg.status]}`}>
                              {reg.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 print:hidden">
                            <div className="flex items-center gap-2">
                              <button onClick={() => openDetail(reg)} className="text-xs font-600 text-primary hover:underline">View</button>
                              <button onClick={() => handlePrintSingle(reg)} className="text-xs font-600 text-muted-foreground hover:text-foreground transition-colors">Print</button>
                              <button onClick={() => setDeleteConfirm(reg.id)} className="text-xs font-600 text-red-500 hover:text-red-700 transition-colors">Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-3 border-t border-border text-xs text-muted-foreground flex items-center justify-between flex-wrap gap-2">
                  <span>
                    Showing {filteredRegistrations.length} registration{filteredRegistrations.length !== 1 ? 's' : ''}
                    {batchYearFilter !== 'All' ? ` for batch ${batchYearFilter}` : ''}
                    {courseFilter !== 'All' ? ` · Course: ${courseFilter}` : ''}
                  </span>
                  {activeBatch && (
                    <span className="text-green-600 font-600">Current Active Batch: {activeBatch.label} ({activeBatch.batch_year})</span>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* ===== REGISTRATION SETTINGS TAB ===== */}
        {activeTab === 'batches' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-800 text-foreground">Registration Batches</h2>
                <p className="text-muted-foreground text-sm mt-1">Manage registration batches, WhatsApp group links, and activate/deactivate registration.</p>
              </div>
              <button
                onClick={() => { setShowBatchForm(true); setEditBatch(null); }}
                className="btn-primary text-sm"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                New Batch
              </button>
            </div>

            {/* Active batch banner */}
            {activeBatch ? (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="M22 4 12 14.01l-3-3" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="font-700 text-green-800 text-sm">Registration is OPEN</p>
                  <p className="text-green-700 text-xs mt-0.5">Active batch: <strong>{activeBatch.label}</strong> (Year: {activeBatch.batch_year}, Batch: {activeBatch.batch_number})</p>
                  {activeBatch.whatsapp_link && (
                    <p className="text-green-600 text-xs mt-0.5">WhatsApp: <a href={activeBatch.whatsapp_link} target="_blank" rel="noopener noreferrer" className="underline">{activeBatch.whatsapp_link}</a></p>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-red-500 flex items-center justify-center flex-shrink-0">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
                  </svg>
                </div>
                <div>
                  <p className="font-700 text-red-800 text-sm">Registration is CLOSED</p>
                  <p className="text-red-700 text-xs mt-0.5">No active batch. The registration button will be hidden on the homepage.</p>
                </div>
              </div>
            )}

            {/* Create / Edit batch form */}
            {(showBatchForm || editBatch) && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-700 text-foreground text-base mb-4">{editBatch ? 'Edit Batch' : 'Create New Batch'}</h3>
                <form onSubmit={editBatch ? handleUpdateBatch : handleCreateBatch} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-700 text-foreground mb-1.5">Batch Year <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        placeholder="e.g. 2026"
                        value={editBatch ? editBatch.batch_year : batchForm.batch_year}
                        onChange={(e) => editBatch ? setEditBatch({ ...editBatch, batch_year: e.target.value }) : setBatchForm({ ...batchForm, batch_year: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-700 text-foreground mb-1.5">Batch Number <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        placeholder="e.g. 4"
                        value={editBatch ? editBatch.batch_number : batchForm.batch_number}
                        onChange={(e) => editBatch ? setEditBatch({ ...editBatch, batch_number: e.target.value }) : setBatchForm({ ...batchForm, batch_number: e.target.value })}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-700 text-foreground mb-1.5">Label (Button Text) <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      placeholder="e.g. Register for After A/L Batch 2026"
                      value={editBatch ? editBatch.label : batchForm.label}
                      onChange={(e) => editBatch ? setEditBatch({ ...editBatch, label: e.target.value }) : setBatchForm({ ...batchForm, label: e.target.value })}
                      required
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                    <p className="text-xs text-muted-foreground mt-1">This text will appear on the registration button on the homepage.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-700 text-foreground mb-1.5">WhatsApp Group Link</label>
                    <input
                      type="url"
                      placeholder="https://chat.whatsapp.com/..."
                      value={editBatch ? (editBatch.whatsapp_link || '') : batchForm.whatsapp_link}
                      onChange={(e) => editBatch ? setEditBatch({ ...editBatch, whatsapp_link: e.target.value }) : setBatchForm({ ...batchForm, whatsapp_link: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                    <p className="text-xs text-muted-foreground mt-1">Students will see a "Join WhatsApp Group" button after successful registration.</p>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" disabled={batchSaving} className="btn-primary disabled:opacity-60">
                      {batchSaving ? 'Saving...' : (editBatch ? 'Update Batch' : 'Create Batch')}
                    </button>
                    <button type="button" onClick={() => { setShowBatchForm(false); setEditBatch(null); }} className="btn-outline">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Batches list */}
            {batchesLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                <svg className="animate-spin mx-auto mb-3" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Loading batches...
              </div>
            ) : batches.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-2xl">
                <p className="font-600">No batches created yet. Create your first batch above.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {batches.map((batch) => (
                  <div key={batch.id} className={`bg-card border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-all ${batch.is_active === 1 ? 'border-green-300 bg-green-50/30' : 'border-border'}`}>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-700 border ${batch.is_active === 1 ? 'bg-green-100 text-green-800 border-green-300' : 'bg-muted text-muted-foreground border-border'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${batch.is_active === 1 ? 'bg-green-500' : 'bg-gray-400'}`} />
                          {batch.is_active === 1 ? 'Active' : 'Inactive'}
                        </span>
                        <h3 className="font-700 text-foreground">{batch.label}</h3>
                      </div>
                      <div className="flex gap-4 mt-2 text-xs text-muted-foreground flex-wrap">
                        <span>Year: <strong className="text-foreground">{batch.batch_year}</strong></span>
                        <span>Batch: <strong className="text-foreground">{batch.batch_number}</strong></span>
                        {batch.whatsapp_link ? (
                          <span className="flex items-center gap-1">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="#25D366" aria-hidden="true">
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                            </svg>
                            <a href={batch.whatsapp_link} target="_blank" rel="noopener noreferrer" className="text-green-600 underline truncate max-w-xs">WhatsApp Link Set</a>
                          </span>
                        ) : (
                          <span className="text-amber-600">⚠ No WhatsApp link</span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleToggleActive(batch)}
                        className={`px-4 py-2 rounded-xl text-xs font-700 border transition-all ${
                          batch.is_active === 1
                            ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' : 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                        }`}
                      >
                        {batch.is_active === 1 ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => { setEditBatch(batch); setShowBatchForm(false); }}
                        className="px-4 py-2 rounded-xl text-xs font-700 border border-border bg-card hover:border-primary/40 transition-all"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteBatchConfirm(batch.id)}
                        className="px-4 py-2 rounded-xl text-xs font-700 border border-red-200 text-red-600 hover:bg-red-50 transition-all"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm print:hidden">
          <div className="bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="font-800 text-foreground text-lg">{selected.name_with_initials}</h2>
                <p className="text-xs text-muted-foreground">REG-{String(selected.id).padStart(5, '0')} · Batch {selected.batch_year}</p>
              </div>
              <button onClick={() => setSelected(null)} className="w-9 h-9 rounded-xl hover:bg-muted flex items-center justify-center transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Full Name', selected.full_name],
                  ['NIC', selected.nic],
                  ['Date of Birth', selected.date_of_birth ? selected.date_of_birth.split('T')[0] : ''],
                  ['Gender', selected.gender],
                  ['WhatsApp', selected.whatsapp_number],
                  ['Guardian', selected.guardian_name],
                  ['Guardian Contact', selected.guardian_contact],
                  ['Batch Year', selected.batch_year],
                ].map(([label, value]) => (
                  <div key={label} className="bg-muted/40 rounded-xl p-3">
                    <div className="text-xs text-muted-foreground font-600 mb-0.5">{label}</div>
                    <div className="font-600 text-foreground text-sm">{value}</div>
                  </div>
                ))}
                <div className="col-span-2 bg-muted/40 rounded-xl p-3">
                  <div className="text-xs text-muted-foreground font-600 mb-0.5">Address</div>
                  <div className="font-600 text-foreground text-sm">{selected.address}</div>
                </div>
                {/* Registered Courses as numbered list */}
                <div className="col-span-2 bg-primary/5 border border-primary/20 rounded-xl p-3">
                  <div className="text-xs text-primary font-600 mb-2">Registered Courses</div>
                  {(() => {
                    const courses = parseCourses(selected.courses_list || selected.selected_courses || '');
                    if (courses.length === 0) return <div className="text-sm text-muted-foreground">—</div>;
                    return (
                      <ol className="list-decimal list-inside space-y-1">
                        {courses.map((course, idx) => (
                          <li key={idx} className="font-600 text-foreground text-sm">{course}</li>
                        ))}
                      </ol>
                    );
                  })()}
                </div>
              </div>

              <div className="border-t border-border pt-5 space-y-4">
                <h3 className="font-700 text-foreground text-sm">Update Status</h3>
                <div className="flex gap-3">
                  {(['Pending', 'Approved', 'Rejected'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setEditStatus(s)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-700 border transition-all ${
                        editStatus === s ? STATUS_COLORS[s] + ' border-current' : 'border-border text-muted-foreground hover:border-primary/40'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="block text-sm font-700 text-foreground mb-1.5">Internal Notes</label>
                  <textarea
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    rows={3}
                    placeholder="Add notes about this registration..."
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors resize-none"
                  />
                </div>
                <div className="flex gap-3">
                  <button onClick={handleSave} disabled={saving} className="btn-primary flex-1 justify-center disabled:opacity-60">
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button onClick={() => handlePrintSingle(selected)} className="btn-outline flex-1 justify-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
                    </svg>
                    Print
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Print Options Modal */}
      {showPrintOptions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm print:hidden">
          <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl">
            <div className="border-b border-border px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="font-800 text-foreground text-lg">Print / Report Options</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Customize your report before printing</p>
              </div>
              <button onClick={() => setShowPrintOptions(false)} className="w-9 h-9 rounded-xl hover:bg-muted flex items-center justify-center transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Current filter summary */}
              <div className="bg-muted/40 rounded-xl p-3 text-xs text-muted-foreground space-y-1">
                <div className="font-700 text-foreground text-sm mb-1">Current Filter</div>
                <div>Batch: <strong className="text-foreground">{batchYearFilter === 'All' ? 'All Batches' : `Batch ${batchYearFilter}`}</strong></div>
                <div>Course: <strong className="text-foreground">{courseFilter === 'All' ? 'All Courses' : courseFilter}</strong></div>
                <div>Status: <strong className="text-foreground">{statusFilter}</strong></div>
                <div>Total students: <strong className="text-foreground">{filteredRegistrations.length}</strong></div>
              </div>

              {/* Print mode */}
              <div>
                <label className="block text-sm font-700 text-foreground mb-2">Print Mode</label>
                <div className="space-y-2">
                  <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${printOptions.mode === 'current' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                    <input
                      type="radio"
                      name="printMode"
                      value="current"
                      checked={printOptions.mode === 'current'}
                      onChange={() => setPrintOptions((p) => ({ ...p, mode: 'current' }))}
                      className="mt-0.5 accent-primary"
                    />
                    <div>
                      <div className="font-700 text-foreground text-sm">Current View (List)</div>
                      <div className="text-xs text-muted-foreground mt-0.5">Print all students in the current filtered list, one card per student</div>
                    </div>
                  </label>
                  <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${printOptions.mode === 'group_by_course' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                    <input
                      type="radio"
                      name="printMode"
                      value="group_by_course"
                      checked={printOptions.mode === 'group_by_course'}
                      onChange={() => setPrintOptions((p) => ({ ...p, mode: 'group_by_course' }))}
                      className="mt-0.5 accent-primary"
                    />
                    <div>
                      <div className="font-700 text-foreground text-sm">Group by Course</div>
                      <div className="text-xs text-muted-foreground mt-0.5">Students grouped under each course heading — great for course-wise attendance sheets</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Signature line */}
              <div>
                <label className="block text-sm font-700 text-foreground mb-2">Student Signature Line</label>
                <label className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${printOptions.includeSignature ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'}`}>
                  <input
                    type="checkbox"
                    checked={printOptions.includeSignature}
                    onChange={(e) => setPrintOptions((p) => ({ ...p, includeSignature: e.target.checked }))}
                    className="w-4 h-4 accent-primary"
                  />
                  <div>
                    <div className="font-700 text-foreground text-sm">Include Signature Lines</div>
                    <div className="text-xs text-muted-foreground mt-0.5">Adds Student Signature, Date, and Authorized By lines at the bottom of each card</div>
                  </div>
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleAdvancedPrint}
                  disabled={filteredRegistrations.length === 0}
                  className="btn-primary flex-1 justify-center disabled:opacity-50"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
                  </svg>
                  Generate & Print
                </button>
                <button onClick={() => setShowPrintOptions(false)} className="btn-outline px-6">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete registration confirm */}
      {deleteConfirm !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm print:hidden">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-red-600" aria-hidden="true">
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
              </svg>
            </div>
            <h3 className="font-800 text-foreground text-lg mb-2">Delete Registration?</h3>
            <p className="text-muted-foreground text-sm mb-6">This action cannot be undone. The registration will be permanently removed.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)} className="btn-outline flex-1 justify-center">Cancel</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 justify-center inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-full font-700 text-sm transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete batch confirm */}
      {deleteBatchConfirm !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-red-600" aria-hidden="true">
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
              </svg>
            </div>
            <h3 className="font-800 text-foreground text-lg mb-2">Delete Batch?</h3>
            <p className="text-muted-foreground text-sm mb-6">This will delete the batch configuration. Existing registrations will not be affected.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteBatchConfirm(null)} className="btn-outline flex-1 justify-center">Cancel</button>
              <button onClick={() => handleDeleteBatch(deleteBatchConfirm)} className="flex-1 justify-center inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-full font-700 text-sm transition-colors">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
