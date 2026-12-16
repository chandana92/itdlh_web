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

interface CourseItem {
  id: number;
  year: string;
  batch: string;
  course_name: string;
  fees: number;
  is_active: number;
  created_at?: string;
}

interface Registration {
  id: number;
  batch_year: string;
  batch_id: number | null;
  batch_number?: string | null;
  batch_label?: string | null;
  full_name: string;
  name_with_initials: string;
  nic: string;
  date_of_birth: string;
  gender: string;
  address: string;
  whatsapp_number: string;
  guardian_name: string;
  guardian_contact: string;
  ol_ict: string | null;
  other_computer_course: string | null;
  other_course_details: string | null;
  in_whatsapp_group: number;
  selected_courses: string;
  courses_list: string;
  courses_pipe?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  notes: string;
  created_at: string;
}

interface PrintOptions {
  mode: 'current' | 'group_by_course' | 'whatsapp_report';
  includeSignature: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  Pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  Approved: 'bg-green-100 text-green-800 border-green-200',
  Rejected: 'bg-red-100 text-red-800 border-red-200',
};

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || 'itdlh2026';

type AdminTab = 'registrations' | 'courses' | 'batches';

function escapeHtml(str: string | null | undefined): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Helper: parse courses from registration safely
function getRegCourses(reg: Pick<Registration, 'courses_pipe' | 'courses_list' | 'selected_courses'>): string[] {
  if (reg.courses_pipe) {
    return reg.courses_pipe.split(' || ').map((c) => c.trim()).filter(Boolean);
  }
  const raw = reg.courses_list || reg.selected_courses || '';
  if (!raw) return [];
  return raw.split(',').map((c) => c.trim()).filter(Boolean);
}

// Helper: render courses as numbered list HTML for print
function coursesAsHtmlList(reg: Registration): string {
  const list = getRegCourses(reg);
  if (list.length === 0) return '—';
  return `<ol style="margin:0;padding-left:18px;">${list.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ol>`;
}

function formatOtherCourse(reg: Registration): string {
  if (!reg.other_computer_course) return '—';
  if (reg.other_computer_course === 'Yes' && reg.other_course_details) {
    return `Yes (${reg.other_course_details})`;
  }
  return reg.other_computer_course;
}

function toWaLink(phone: string): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length === 10 && digits.startsWith('0')) {
    return `https://wa.me/94${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}`;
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
  const [batchFilter, setBatchFilter] = useState('All'); // 'All' | 'id:<batch_id>' | 'year:<batch_year>'
  const [courseFilter, setCourseFilter] = useState('All');
  const [whatsappFilter, setWhatsappFilter] = useState<'All' | 'joined' | 'missing'>('All');
  const [togglingWaId, setTogglingWaId] = useState<number | null>(null);

  const [selected, setSelected] = useState<Registration | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editInWhatsapp, setEditInWhatsapp] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  // Print options modal
  const [showPrintOptions, setShowPrintOptions] = useState(false);
  const [printOptions, setPrintOptions] = useState<PrintOptions>({ mode: 'current', includeSignature: false });

  // Courses state
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [courseForm, setCourseForm] = useState({ year: '', batch: '', course_name: '', fees: '' });
  const [editCourse, setEditCourse] = useState<CourseItem | null>(null);
  const [courseSaving, setCourseSaving] = useState(false);
  const [deleteCourseConfirm, setDeleteCourseConfirm] = useState<number | null>(null);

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
      if (batchFilter.startsWith('id:')) {
        params.set('batch_id', batchFilter.slice(3));
      } else if (batchFilter.startsWith('year:')) {
        params.set('batch_year', batchFilter.slice(5));
      }
      const res = await fetch(`/api/registrations?${params}`);
      const data = await res.json();
      if (data.success) setRegistrations(data.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, batchFilter]);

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

  const fetchCourses = useCallback(async () => {
    setCoursesLoading(true);
    try {
      const res = await fetch('/api/courses?all=1');
      const data = await res.json();
      if (data.success) setCourses(data.data);
    } catch {
      // silent
    } finally {
      setCoursesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) {
      fetchRegistrations();
      fetchBatches();
      fetchCourses();
    }
  }, [authed, fetchRegistrations, fetchBatches, fetchCourses]);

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
    setEditInWhatsapp(Boolean(reg.in_whatsapp_group));
  };

  const handleToggleWhatsappGroup = async (reg: Registration) => {
    const nextVal = reg.in_whatsapp_group ? 0 : 1;
    setTogglingWaId(reg.id);
    // Optimistic update
    setRegistrations((prev) =>
      prev.map((r) => (r.id === reg.id ? { ...r, in_whatsapp_group: nextVal } : r))
    );
    if (selected?.id === reg.id) {
      setSelected((prev) => (prev ? { ...prev, in_whatsapp_group: nextVal } : null));
      setEditInWhatsapp(Boolean(nextVal));
    }
    try {
      const res = await fetch(`/api/registrations/${reg.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ in_whatsapp_group: nextVal }),
      });
      const data = await res.json();
      if (!data.success) {
        // Revert on error
        setRegistrations((prev) =>
          prev.map((r) => (r.id === reg.id ? { ...r, in_whatsapp_group: reg.in_whatsapp_group } : r))
        );
      }
    } catch {
      setRegistrations((prev) =>
        prev.map((r) => (r.id === reg.id ? { ...r, in_whatsapp_group: reg.in_whatsapp_group } : r))
      );
    } finally {
      setTogglingWaId(null);
    }
  };

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const nextWa = editInWhatsapp ? 1 : 0;
      await fetch(`/api/registrations/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: editStatus,
          notes: editNotes,
          in_whatsapp_group: nextWa,
        }),
      });
      setRegistrations((prev) =>
        prev.map((r) =>
          r.id === selected.id
            ? { ...r, status: editStatus as Registration['status'], notes: editNotes, in_whatsapp_group: nextWa }
            : r
        )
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

  // Build Batch Filter dropdown options (specific batches + any legacy batch years)
  const batchFilterOptions: { value: string; label: string }[] = [
    { value: 'All', label: 'All Batches' },
    ...batches.map((b) => ({
      value: `id:${b.id}`,
      label: `${b.batch_year} (Batch ${b.batch_number}) — ${b.label}`,
    })),
  ];
  const knownBatchYears = new Set(batches.map((b) => b.batch_year));
  Array.from(new Set(registrations.map((r) => r.batch_year).filter(Boolean)))
    .sort()
    .reverse()
    .forEach((yr) => {
      if (!knownBatchYears.has(yr)) {
        batchFilterOptions.push({ value: `year:${yr}`, label: `Batch Year ${yr}` });
      }
    });

  // Get unique courses from all registrations for the course filter dropdown
  const allCourseNames = Array.from(
    new Set(registrations.flatMap((r) => getRegCourses(r)))
  ).sort();
  const courseOptions = ['All', ...allCourseNames];

  // Apply course filter first (for WhatsApp group counters)
  const courseFilteredRegistrations = courseFilter === 'All'
    ? registrations
    : registrations.filter((r) => getRegCourses(r).includes(courseFilter));

  const waCounts = {
    total: courseFilteredRegistrations.length,
    joined: courseFilteredRegistrations.filter((r) => Boolean(r.in_whatsapp_group)).length,
    missing: courseFilteredRegistrations.filter((r) => !r.in_whatsapp_group).length,
  };

  // Apply WhatsApp group filter client-side
  const filteredRegistrations = whatsappFilter === 'All'
    ? courseFilteredRegistrations
    : whatsappFilter === 'joined'
    ? courseFilteredRegistrations.filter((r) => Boolean(r.in_whatsapp_group))
    : courseFilteredRegistrations.filter((r) => !r.in_whatsapp_group);

  const selectedBatchOptionLabel =
    batchFilterOptions.find((o) => o.value === batchFilter)?.label || 'All Batches';

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Ref',
      'Name with Initials',
      'Full Name',
      'NIC',
      'DOB',
      'Gender',
      'Address',
      'WhatsApp',
      'In WhatsApp Group',
      'Guardian',
      'Guardian Contact',
      'G.C.E. O/L ICT',
      'Other Computer Course',
      'Other Course Details',
      'Courses',
      'Batch Year',
      'Batch No',
      'Status',
      'Notes',
      'Registered At',
    ];
    const rows = filteredRegistrations.map((r) => [
      `REG-${String(r.id).padStart(5, '0')}`,
      `"${(r.name_with_initials || '').replace(/"/g, '""')}"`,
      `"${(r.full_name || '').replace(/"/g, '""')}"`,
      r.nic,
      r.date_of_birth ? r.date_of_birth.split('T')[0] : '',
      r.gender,
      `"${(r.address || '').replace(/"/g, '""')}"`,
      r.whatsapp_number,
      r.in_whatsapp_group ? 'Yes' : 'No',
      `"${(r.guardian_name || '').replace(/"/g, '""')}"`,
      r.guardian_contact,
      r.ol_ict || '',
      r.other_computer_course || '',
      `"${(r.other_course_details || '').replace(/"/g, '""')}"`,
      `"${getRegCourses(r).join(', ').replace(/"/g, '""')}"`,
      r.batch_year,
      r.batch_number || '',
      r.status,
      `"${(r.notes || '').replace(/"/g, '""')}"`,
      r.created_at ? new Date(r.created_at).toLocaleDateString() : '',
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `registrations_${whatsappFilter !== 'All' ? `wa_${whatsappFilter}_` : ''}${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintSingle = (reg: Registration) => {
    const win = window.open('', '_blank');
    if (!win) return;
    const batchText = reg.batch_number ? `${reg.batch_year} (Batch ${reg.batch_number})` : reg.batch_year;
    win.document.write(`
      <html><head><title>Registration - ${escapeHtml(reg.name_with_initials)}</title>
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
      <div class="sub">Batch ${escapeHtml(batchText)} | REG-${String(reg.id).padStart(5, '0')} | Registered: ${new Date(reg.created_at).toLocaleDateString()}</div>
      <table>
        <tr><td>Full Name</td><td>${escapeHtml(reg.full_name)}</td></tr>
        <tr><td>Name with Initials</td><td>${escapeHtml(reg.name_with_initials)}</td></tr>
        <tr><td>NIC</td><td>${escapeHtml(reg.nic)}</td></tr>
        <tr><td>Date of Birth</td><td>${escapeHtml(reg.date_of_birth ? reg.date_of_birth.split('T')[0] : '')}</td></tr>
        <tr><td>Gender</td><td>${escapeHtml(reg.gender)}</td></tr>
        <tr><td>Address</td><td>${escapeHtml(reg.address)}</td></tr>
        <tr><td>WhatsApp</td><td>${escapeHtml(reg.whatsapp_number)} (${reg.in_whatsapp_group ? 'In WhatsApp Group' : 'Not in WhatsApp Group'})</td></tr>
        <tr><td>Guardian Name</td><td>${escapeHtml(reg.guardian_name)}</td></tr>
        <tr><td>Guardian Contact</td><td>${escapeHtml(reg.guardian_contact)}</td></tr>
        <tr><td>Followed G.C.E. O/L ICT?</td><td>${escapeHtml(reg.ol_ict || '—')}</td></tr>
        <tr><td>Followed Other Computer Course?</td><td>${escapeHtml(formatOtherCourse(reg))}</td></tr>
        <tr><td>Registered Courses</td><td>${coursesAsHtmlList(reg)}</td></tr>
        <tr><td>Status</td><td><span class="badge ${reg.status}">${reg.status}</span></td></tr>
        ${reg.notes ? `<tr><td>Notes</td><td>${escapeHtml(reg.notes)}</td></tr>` : ''}
      </table>
      </body></html>
    `);
    win.document.close();
    win.print();
  };

  // Build print HTML for a single student card
  const buildStudentCard = (reg: Registration, includeSignature: boolean): string => {
    const batchText = reg.batch_number ? `${reg.batch_year} (Batch ${reg.batch_number})` : reg.batch_year;
    return `
      <div class="student-card">
        <div class="card-header">
          <div>
            <div class="student-name">${escapeHtml(reg.name_with_initials)}</div>
            <div class="student-sub">${escapeHtml(reg.full_name)} &nbsp;|&nbsp; NIC: ${escapeHtml(reg.nic)} &nbsp;|&nbsp; REG-${String(reg.id).padStart(5, '0')}</div>
          </div>
          <div>
            <span class="badge ${reg.status}">${reg.status}</span>
            <span class="badge ${reg.in_whatsapp_group ? 'Approved' : 'Rejected'}" style="margin-left:4px;">
              ${reg.in_whatsapp_group ? 'WA: Joined' : 'WA: Missing'}
            </span>
          </div>
        </div>
        <table>
          <tr><td>Date of Birth</td><td>${escapeHtml(reg.date_of_birth ? reg.date_of_birth.split('T')[0] : '')}</td><td>Gender</td><td>${escapeHtml(reg.gender)}</td></tr>
          <tr><td>WhatsApp</td><td>${escapeHtml(reg.whatsapp_number)}</td><td>Batch</td><td>${escapeHtml(batchText)}</td></tr>
          <tr><td>Address</td><td colspan="3">${escapeHtml(reg.address)}</td></tr>
          <tr><td>Guardian</td><td>${escapeHtml(reg.guardian_name)}</td><td>Guardian Contact</td><td>${escapeHtml(reg.guardian_contact)}</td></tr>
          <tr><td>G.C.E. O/L ICT</td><td>${escapeHtml(reg.ol_ict || '—')}</td><td>Other IT Course</td><td>${escapeHtml(formatOtherCourse(reg))}</td></tr>
          <tr><td valign="top">Registered Courses</td><td colspan="3">${coursesAsHtmlList(reg)}</td></tr>
          ${reg.notes ? `<tr><td>Notes</td><td colspan="3">${escapeHtml(reg.notes)}</td></tr>` : ''}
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
    const sourceForWaReport = whatsappFilter === 'All' ? courseFilteredRegistrations : filteredRegistrations;
    const data = printOptions.mode === 'whatsapp_report' ? sourceForWaReport : filteredRegistrations;
    if (data.length === 0) return;

    const win = window.open('', '_blank');
    if (!win) return;

    const courseLabel = courseFilter !== 'All' ? ` — ${courseFilter}` : '';
    const title =
      printOptions.mode === 'whatsapp_report'
        ? `ITDLH Godakawela — WhatsApp Group Membership Report (${selectedBatchOptionLabel}${courseLabel})`
        : `ITDLH Godakawela — Student Registrations (${selectedBatchOptionLabel}${courseLabel})`;

    const commonStyles = `
      body { font-family: Arial, sans-serif; padding: 20px; color: #111; font-size: 12px; }
      h1 { font-size: 16px; margin-bottom: 2px; }
      .report-sub { color: #555; font-size: 11px; margin-bottom: 16px; }
      .student-card { border: 1px solid #ccc; border-radius: 6px; padding: 12px; margin-bottom: 16px; page-break-inside: avoid; }
      .card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
      .student-name { font-size: 14px; font-weight: bold; }
      .student-sub { font-size: 11px; color: #555; margin-top: 2px; }
      table { width: 100%; border-collapse: collapse; font-size: 11px; }
      td, th { padding: 5px 8px; border: 1px solid #dcdcdc; text-align: left; }
      .student-card td:first-child, .student-card td:nth-child(3) { font-weight: bold; background: #f7f7f7; width: 18%; }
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
      .wa-missing-header { background: #991b1b; color: white; padding: 8px 12px; border-radius: 6px; margin: 16px 0 8px; font-size: 13px; font-weight: bold; }
      .wa-joined-header { background: #166534; color: white; padding: 8px 12px; border-radius: 6px; margin: 22px 0 8px; font-size: 13px; font-weight: bold; }
      .course-group-count { font-size: 11px; font-weight: normal; opacity: 0.85; margin-left: 8px; }
      .wa-summary { display: flex; gap: 16px; margin-bottom: 16px; }
      .wa-stat { border: 1px solid #ddd; border-radius: 6px; padding: 8px 14px; background: #fafafa; }
      .wa-stat strong { font-size: 15px; display: block; }
      .wa-table th { background: #f3f4f6; font-weight: bold; font-size: 11px; }
      .chk-box { display: inline-block; width: 13px; height: 13px; border: 1.5px solid #333; border-radius: 2px; }
      @media print { body { padding: 8px; } }
    `;

    let bodyContent = `<h1>${escapeHtml(title)}</h1><div class="report-sub">Generated: ${new Date().toLocaleString()} &nbsp;|&nbsp; Total: ${data.length} student(s)</div>`;

    if (printOptions.mode === 'whatsapp_report') {
      const missingList = data.filter((r) => !r.in_whatsapp_group);
      const joinedList = data.filter((r) => Boolean(r.in_whatsapp_group));

      bodyContent += `
        <div class="wa-summary">
          <div class="wa-stat"><strong>${data.length}</strong>Total Students</div>
          <div class="wa-stat" style="border-color:#86efac;background:#f0fdf4;"><strong style="color:#166534;">${joinedList.length}</strong>In WhatsApp Group</div>
          <div class="wa-stat" style="border-color:#fca5a5;background:#fef2f2;"><strong style="color:#991b1b;">${missingList.length}</strong>Not in WhatsApp Group</div>
        </div>
      `;

      const renderWaTable = (rows: Registration[], isMissing: boolean) => {
        if (rows.length === 0) {
          return `<p style="color:#666;font-style:italic;margin:8px 0 16px;">No students in this list.</p>`;
        }
        return `
          <table class="wa-table">
            <thead>
              <tr>
                <th style="width:32px;">#</th>
                <th style="width:82px;">Ref</th>
                <th>Student Name</th>
                <th style="width:98px;">NIC</th>
                <th style="width:92px;">WhatsApp No</th>
                <th style="width:92px;">Guardian Tel</th>
                <th>Courses</th>
                ${isMissing ? '<th style="width:55px;text-align:center;">Added</th>' : ''}
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (r, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>REG-${String(r.id).padStart(5, '0')}</td>
                  <td><strong>${escapeHtml(r.name_with_initials)}</strong><br/><span style="font-size:10px;color:#555;">${escapeHtml(r.full_name)}</span></td>
                  <td>${escapeHtml(r.nic)}</td>
                  <td><strong>${escapeHtml(r.whatsapp_number)}</strong></td>
                  <td>${escapeHtml(r.guardian_contact)}</td>
                  <td>${escapeHtml(getRegCourses(r).join(', '))}</td>
                  ${isMissing ? '<td style="text-align:center;"><span class="chk-box"></span></td>' : ''}
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        `;
      };

      if (whatsappFilter !== 'joined') {
        bodyContent += `<div class="wa-missing-header">NOT in WhatsApp Group — Missing Students <span class="course-group-count">(${missingList.length} student${missingList.length !== 1 ? 's' : ''})</span></div>`;
        bodyContent += renderWaTable(missingList, true);
      }

      if (whatsappFilter !== 'missing') {
        bodyContent += `<div class="wa-joined-header">IN WhatsApp Group — Joined Students <span class="course-group-count">(${joinedList.length} student${joinedList.length !== 1 ? 's' : ''})</span></div>`;
        bodyContent += renderWaTable(joinedList, false);
      }
    } else if (printOptions.mode === 'group_by_course') {
      const courseMap: Record<string, Registration[]> = {};
      data.forEach((reg) => {
        const regCourses = getRegCourses(reg);
        if (regCourses.length === 0) {
          const key = 'No Course Assigned';
          if (!courseMap[key]) courseMap[key] = [];
          courseMap[key].push(reg);
        } else {
          regCourses.forEach((course) => {
            if (!courseMap[course]) courseMap[course] = [];
            courseMap[course].push(reg);
          });
        }
      });

      Object.entries(courseMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .forEach(([course, students]) => {
          bodyContent += `<div class="course-group-header">${escapeHtml(course)}<span class="course-group-count">(${students.length} student${students.length !== 1 ? 's' : ''})</span></div>`;
          students.forEach((reg) => {
            bodyContent += buildStudentCard(reg, printOptions.includeSignature);
          });
        });
    } else {
      data.forEach((reg) => {
        bodyContent += buildStudentCard(reg, printOptions.includeSignature);
      });
    }

    win.document.write(`<html><head><title>${escapeHtml(title)}</title><style>${commonStyles}</style></head><body>${bodyContent}</body></html>`);
    win.document.close();
    win.print();
    setShowPrintOptions(false);
  };

  // Course management handlers
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setCourseSaving(true);
    try {
      const res = await fetch('/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year: courseForm.year,
          batch: courseForm.batch,
          course_name: courseForm.course_name,
          fees: parseFloat(courseForm.fees) || 0,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCourseForm({ year: '', batch: '', course_name: '', fees: '' });
        setShowCourseForm(false);
        fetchCourses();
      }
    } finally {
      setCourseSaving(false);
    }
  };

  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editCourse) return;
    setCourseSaving(true);
    try {
      await fetch(`/api/courses/${editCourse.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year: editCourse.year,
          batch: editCourse.batch,
          course_name: editCourse.course_name,
          fees: editCourse.fees,
          is_active: editCourse.is_active,
        }),
      });
      setEditCourse(null);
      fetchCourses();
    } finally {
      setCourseSaving(false);
    }
  };

  const handleToggleCourseActive = async (course: CourseItem) => {
    const newActive = course.is_active === 1 ? 0 : 1;
    await fetch(`/api/courses/${course.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: newActive }),
    });
    fetchCourses();
  };

  const handleDeleteCourse = async (id: number) => {
    await fetch(`/api/courses/${id}`, { method: 'DELETE' });
    setDeleteCourseConfirm(null);
    fetchCourses();
  };

  // Batch management handlers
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

  // Login screen (password hint removed for security)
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
                placeholder="Enter admin password"
                autoFocus
                className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              />
              {pwError && <p className="text-red-600 text-xs mt-1.5 font-500">{pwError}</p>}
            </div>
            <button type="submit" className="btn-primary w-full justify-center">
              Sign In
            </button>
          </form>
          <div className="text-center mt-5">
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
          <div className="flex items-center gap-3 flex-wrap">
            <Link href="/" className="text-white/70 hover:text-white transition-colors text-sm font-600">← Home</Link>
            <span className="text-white/30">|</span>
            <h1 className="text-white font-800 text-base">Admin Panel</h1>
            {activeBatch ? (
              <span className="bg-green-500/20 text-green-200 text-xs font-700 px-3 py-1 rounded-full border border-green-400/30">
                🟢 Active: {activeBatch.label} ({activeBatch.batch_year} · B{activeBatch.batch_number})
              </span>
            ) : (
              <span className="bg-red-500/20 text-red-200 text-xs font-700 px-3 py-1 rounded-full border border-red-400/30">
                🔴 No Active Batch
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <Link
              href="/register/application-form"
              target="_blank"
              className="flex items-center gap-2 bg-accent text-accent-foreground hover:bg-accent/90 text-xs sm:text-sm font-700 px-3.5 py-2 rounded-xl transition-colors"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
              </svg>
              A5 Application Form
            </Link>
            {activeTab === 'registrations' && (
              <>
                <button
                  onClick={() => {
                    setPrintOptions((p) => ({ ...p, mode: 'whatsapp_report' }));
                    setShowPrintOptions(true);
                  }}
                  className="flex items-center gap-2 bg-green-500/20 hover:bg-green-500/30 border border-green-400/30 text-white text-xs sm:text-sm font-600 px-3.5 py-2 rounded-xl transition-colors"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                  WhatsApp Report
                </button>
                <button onClick={handleExportCSV} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-600 px-3.5 py-2 rounded-xl transition-colors">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  Export CSV
                </button>
                <button
                  onClick={() => {
                    setPrintOptions((p) => ({ ...p, mode: 'current' }));
                    setShowPrintOptions(true);
                  }}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-600 px-3.5 py-2 rounded-xl transition-colors"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
                  </svg>
                  Print Report
                </button>
              </>
            )}
            <button onClick={() => setAuthed(false)} className="text-white/60 hover:text-white text-sm font-600 transition-colors ml-1">
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-card border-b border-border print:hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto">
            {([
              { key: 'registrations', label: 'Student Registrations', icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75' },
              { key: 'courses', label: 'Courses & Fees', icon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z' },
              { key: 'batches', label: 'Registration Batches', icon: 'M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z' },
            ] as const).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-5 py-4 text-sm font-700 border-b-2 transition-colors whitespace-nowrap ${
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
            {/* Status Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4 print:hidden">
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

            {/* WhatsApp Group Quick Filter Bar */}
            <div className="bg-card border border-border rounded-2xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="#16a34a" aria-hidden="true">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-700 text-foreground">WhatsApp Group Membership</p>
                  <p className="text-xs text-muted-foreground">Click a student&apos;s badge in the table to mark or unmark them in the WhatsApp group</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setWhatsappFilter('All')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-700 border transition-all ${
                    whatsappFilter === 'All'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background border-border text-muted-foreground hover:text-foreground'
                  }`}
                >
                  All ({waCounts.total})
                </button>
                <button
                  onClick={() => setWhatsappFilter('joined')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-700 border transition-all ${
                    whatsappFilter === 'joined'
                      ? 'bg-green-600 text-white border-green-600'
                      : 'bg-green-50 border-green-200 text-green-800 hover:bg-green-100'
                  }`}
                >
                  ✓ In Group ({waCounts.joined})
                </button>
                <button
                  onClick={() => setWhatsappFilter('missing')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-700 border transition-all ${
                    whatsappFilter === 'missing'
                      ? 'bg-red-600 text-white border-red-600'
                      : 'bg-red-50 border-red-200 text-red-800 hover:bg-red-100'
                  }`}
                >
                  ✗ Not in Group ({waCounts.missing})
                </button>
              </div>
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
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className="px-4 py-3 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
              >
                {batchFilterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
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
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider">WA Group</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider hidden xl:table-cell">ICT Bg</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider hidden lg:table-cell">Courses</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider hidden md:table-cell">Batch</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider">Status</th>
                        <th className="text-left px-4 py-3 font-700 text-foreground text-xs uppercase tracking-wider print:hidden">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredRegistrations.map((reg) => (
                        <tr key={reg.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 font-700 text-primary text-xs whitespace-nowrap">REG-{String(reg.id).padStart(5, '0')}</td>
                          <td className="px-4 py-3">
                            <div className="font-600 text-foreground">{reg.name_with_initials}</div>
                            <div className="text-xs text-muted-foreground truncate max-w-[180px]">{reg.full_name}</div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell font-mono text-xs">{reg.nic}</td>
                          <td className="px-4 py-3 text-muted-foreground hidden md:table-cell whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-xs">{reg.whatsapp_number}</span>
                              {reg.whatsapp_number && (
                                <a
                                  href={toWaLink(reg.whatsapp_number)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Open WhatsApp chat"
                                  className="text-green-600 hover:text-green-700"
                                >
                                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                                  </svg>
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              disabled={togglingWaId === reg.id}
                              onClick={() => handleToggleWhatsappGroup(reg)}
                              title="Click to toggle WhatsApp group membership"
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-700 border transition-all cursor-pointer ${
                                reg.in_whatsapp_group
                                  ? 'bg-green-100 text-green-800 border-green-300 hover:bg-green-200'
                                  : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'
                              }`}
                            >
                              {reg.in_whatsapp_group ? '✓ Joined' : '✗ Missing'}
                            </button>
                          </td>
                          <td className="px-4 py-3 hidden xl:table-cell text-xs text-muted-foreground whitespace-nowrap">
                            <div>O/L: <strong className="text-foreground">{reg.ol_ict || '—'}</strong></div>
                            <div>Other: <strong className="text-foreground">{reg.other_computer_course || '—'}</strong></div>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell text-xs max-w-[220px] truncate">
                            {getRegCourses(reg).join(', ')}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground hidden md:table-cell text-xs whitespace-nowrap">
                            {reg.batch_number ? `${reg.batch_year} (B${reg.batch_number})` : reg.batch_year}
                          </td>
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
                    {batchFilter !== 'All' ? ` · ${selectedBatchOptionLabel}` : ''}
                    {courseFilter !== 'All' ? ` · Course: ${courseFilter}` : ''}
                    {whatsappFilter !== 'All' ? ` · WhatsApp: ${whatsappFilter === 'joined' ? 'In Group' : 'Not in Group'}` : ''}
                  </span>
                  {activeBatch && (
                    <span className="text-green-600 font-600">Current Active Batch: {activeBatch.label} ({activeBatch.batch_year} · B{activeBatch.batch_number})</span>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* ===== COURSES MANAGEMENT TAB ===== */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-800 text-foreground">Courses &amp; Fees</h2>
                <p className="text-muted-foreground text-sm mt-1">
                  Manage courses displayed on the student registration form and printable A5 application form. Only <strong>Active</strong> courses appear to students.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditCourse(null);
                  setCourseForm({
                    year: activeBatch?.batch_year || new Date().getFullYear().toString(),
                    batch: activeBatch?.batch_number || '1',
                    course_name: '',
                    fees: '3600',
                  });
                  setShowCourseForm(true);
                }}
                className="btn-primary text-sm"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                New Course
              </button>
            </div>

            {(showCourseForm || editCourse) && (
              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-700 text-foreground text-base mb-4">{editCourse ? 'Edit Course' : 'Add New Course'}</h3>
                <form onSubmit={editCourse ? handleUpdateCourse : handleCreateCourse} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-700 text-foreground mb-1.5">Year <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        placeholder="e.g. 2027"
                        value={editCourse ? editCourse.year : courseForm.year}
                        onChange={(e) =>
                          editCourse
                            ? setEditCourse({ ...editCourse, year: e.target.value })
                            : setCourseForm({ ...courseForm, year: e.target.value })
                        }
                        required
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-700 text-foreground mb-1.5">Batch No <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        placeholder="e.g. 1"
                        value={editCourse ? editCourse.batch : courseForm.batch}
                        onChange={(e) =>
                          editCourse
                            ? setEditCourse({ ...editCourse, batch: e.target.value })
                            : setCourseForm({ ...courseForm, batch: e.target.value })
                        }
                        required
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-700 text-foreground mb-1.5">Course Fees (Rs.) <span className="text-red-500">*</span></label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="e.g. 3600"
                        value={editCourse ? editCourse.fees : courseForm.fees}
                        onChange={(e) =>
                          editCourse
                            ? setEditCourse({ ...editCourse, fees: parseFloat(e.target.value) || 0 })
                            : setCourseForm({ ...courseForm, fees: e.target.value })
                        }
                        required
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-700 text-foreground mb-1.5">Course Name <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      placeholder="e.g. Office Level 1"
                      value={editCourse ? editCourse.course_name : courseForm.course_name}
                      onChange={(e) =>
                        editCourse
                          ? setEditCourse({ ...editCourse, course_name: e.target.value })
                          : setCourseForm({ ...courseForm, course_name: e.target.value })
                      }
                      required
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" disabled={courseSaving} className="btn-primary disabled:opacity-60">
                      {courseSaving ? 'Saving...' : editCourse ? 'Update Course' : 'Add Course'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCourseForm(false);
                        setEditCourse(null);
                      }}
                      className="btn-outline"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}

            {coursesLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                <svg className="animate-spin mx-auto mb-3" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
                Loading courses...
              </div>
            ) : courses.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-2xl">
                <p className="font-600">No courses created yet. Click &quot;New Course&quot; to add one.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className={`bg-card border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-all ${
                      course.is_active === 1 ? 'border-green-300 bg-green-50/20' : 'border-border opacity-75'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-700 border ${
                            course.is_active === 1
                              ? 'bg-green-100 text-green-800 border-green-300'
                              : 'bg-muted text-muted-foreground border-border'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${course.is_active === 1 ? 'bg-green-500' : 'bg-gray-400'}`} />
                          {course.is_active === 1 ? 'Active' : 'Hidden'}
                        </span>
                        <h3 className="font-700 text-foreground">{course.course_name}</h3>
                      </div>
                      <div className="flex gap-4 mt-2 text-xs text-muted-foreground flex-wrap">
                        <span>Year: <strong className="text-foreground">{course.year}</strong></span>
                        <span>Batch: <strong className="text-foreground">{course.batch}</strong></span>
                        <span>Fees: <strong className="text-primary">Rs. {Number(course.fees).toLocaleString()}</strong></span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleToggleCourseActive(course)}
                        className={`px-4 py-2 rounded-xl text-xs font-700 border transition-all ${
                          course.is_active === 1
                            ? 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                            : 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100'
                        }`}
                      >
                        {course.is_active === 1 ? 'Hide' : 'Activate'}
                      </button>
                      <button
                        onClick={() => {
                          setEditCourse(course);
                          setShowCourseForm(false);
                        }}
                        className="px-4 py-2 rounded-xl text-xs font-700 border border-border bg-card hover:border-primary/40 transition-all"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => setDeleteCourseConfirm(course.id)}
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

        {/* ===== REGISTRATION BATCHES TAB ===== */}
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
                        placeholder="e.g. 2027"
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
                        placeholder="e.g. 1"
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
                      placeholder="e.g. Register for 2027 Batch 1"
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
                    <p className="text-xs text-muted-foreground mt-1">Students will see a &quot;Join WhatsApp Group&quot; button after successful registration.</p>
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
                <p className="text-xs text-muted-foreground">
                  REG-{String(selected.id).padStart(5, '0')} · Batch {selected.batch_number ? `${selected.batch_year} (Batch ${selected.batch_number})` : selected.batch_year}
                </p>
              </div>
              <button onClick={() => setSelected(null)} className="w-9 h-9 rounded-xl hover:bg-muted flex items-center justify-center transition-colors">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                {[
                  ['Full Name', selected.full_name],
                  ['NIC', selected.nic],
                  ['Date of Birth', selected.date_of_birth ? selected.date_of_birth.split('T')[0] : ''],
                  ['Gender', selected.gender],
                  ['WhatsApp Number', selected.whatsapp_number],
                  ['Batch', selected.batch_number ? `${selected.batch_year} (Batch ${selected.batch_number})` : selected.batch_year],
                  ['Guardian', selected.guardian_name],
                  ['Guardian Contact', selected.guardian_contact],
                  ['Followed G.C.E. O/L ICT?', selected.ol_ict || '—'],
                  ['Other Computer Course?', formatOtherCourse(selected)],
                ].map(([label, value]) => (
                  <div key={label} className="bg-muted/40 rounded-xl p-3">
                    <div className="text-xs text-muted-foreground font-600 mb-0.5">{label}</div>
                    <div className="font-600 text-foreground text-sm">{value}</div>
                  </div>
                ))}
                <div className="sm:col-span-2 bg-muted/40 rounded-xl p-3">
                  <div className="text-xs text-muted-foreground font-600 mb-0.5">Address</div>
                  <div className="font-600 text-foreground text-sm">{selected.address}</div>
                </div>
                {/* Registered Courses as numbered list */}
                <div className="sm:col-span-2 bg-primary/5 border border-primary/20 rounded-xl p-3">
                  <div className="text-xs text-primary font-600 mb-2">Registered Courses</div>
                  {(() => {
                    const regCourses = getRegCourses(selected);
                    if (regCourses.length === 0) return <div className="text-sm text-muted-foreground">—</div>;
                    return (
                      <ol className="list-decimal list-inside space-y-1">
                        {regCourses.map((course, idx) => (
                          <li key={idx} className="font-600 text-foreground text-sm">{course}</li>
                        ))}
                      </ol>
                    );
                  })()}
                </div>
              </div>

              <div className="border-t border-border pt-5 space-y-4">
                {/* WhatsApp Group Membership toggle */}
                <div>
                  <h3 className="font-700 text-foreground text-sm mb-2">WhatsApp Group Status</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setEditInWhatsapp(true)}
                      className={`py-2.5 px-4 rounded-xl text-sm font-700 border transition-all ${
                        editInWhatsapp
                          ? 'bg-green-100 text-green-800 border-green-400'
                          : 'border-border text-muted-foreground hover:border-green-300'
                      }`}
                    >
                      ✓ In WhatsApp Group
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditInWhatsapp(false)}
                      className={`py-2.5 px-4 rounded-xl text-sm font-700 border transition-all ${
                        !editInWhatsapp
                          ? 'bg-red-100 text-red-800 border-red-400'
                          : 'border-border text-muted-foreground hover:border-red-300'
                      }`}
                    >
                      ✗ Not in WhatsApp Group
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-700 text-foreground text-sm mb-2">Update Registration Status</h3>
                  <div className="flex gap-3">
                    {(['Pending', 'Approved', 'Rejected'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setEditStatus(s)}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-700 border transition-all ${
                          editStatus === s ? STATUS_COLORS[s] + ' border-current' : 'border-border text-muted-foreground hover:border-primary/40'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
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
                <div>Batch: <strong className="text-foreground">{selectedBatchOptionLabel}</strong></div>
                <div>Course: <strong className="text-foreground">{courseFilter === 'All' ? 'All Courses' : courseFilter}</strong></div>
                <div>Status: <strong className="text-foreground">{statusFilter}</strong></div>
                <div>WhatsApp Filter: <strong className="text-foreground">{whatsappFilter === 'All' ? 'All (In Group & Not in Group)' : whatsappFilter === 'joined' ? 'In WhatsApp Group Only' : 'Not in WhatsApp Group Only'}</strong></div>
                <div>Total matching students: <strong className="text-foreground">{filteredRegistrations.length}</strong></div>
              </div>

              {/* Print mode */}
              <div>
                <label className="block text-sm font-700 text-foreground mb-2">Report Type</label>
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
                      <div className="font-700 text-foreground text-sm">Current View (Student Cards)</div>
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
                      <div className="text-xs text-muted-foreground mt-0.5">Students grouped under each course heading</div>
                    </div>
                  </label>
                  <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${printOptions.mode === 'whatsapp_report' ? 'border-green-600 bg-green-50/50' : 'border-border hover:border-green-400'}`}>
                    <input
                      type="radio"
                      name="printMode"
                      value="whatsapp_report"
                      checked={printOptions.mode === 'whatsapp_report'}
                      onChange={() => setPrintOptions((p) => ({ ...p, mode: 'whatsapp_report' }))}
                      className="mt-0.5 accent-green-600"
                    />
                    <div>
                      <div className="font-700 text-foreground text-sm">WhatsApp Group Membership Report</div>
                      <div className="text-xs text-muted-foreground mt-0.5">Compact checklist of students NOT in WhatsApp group (with phone numbers &amp; tick box) and students IN WhatsApp group</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Signature line (only for student cards) */}
              {printOptions.mode !== 'whatsapp_report' && (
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
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleAdvancedPrint}
                  disabled={(printOptions.mode === 'whatsapp_report' ? courseFilteredRegistrations.length : filteredRegistrations.length) === 0}
                  className="btn-primary flex-1 justify-center disabled:opacity-50"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
                  </svg>
                  Generate &amp; Print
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

      {/* Delete course confirm */}
      {deleteCourseConfirm !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center">
            <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-red-600" aria-hidden="true">
                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
              </svg>
            </div>
            <h3 className="font-800 text-foreground text-lg mb-2">Delete Course?</h3>
            <p className="text-muted-foreground text-sm mb-6">If you only want to stop showing this course for new batches, click &quot;Hide&quot; instead.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteCourseConfirm(null)} className="btn-outline flex-1 justify-center">Cancel</button>
              <button onClick={() => handleDeleteCourse(deleteCourseConfirm)} className="flex-1 justify-center inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-full font-700 text-sm transition-colors">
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
