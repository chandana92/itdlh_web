'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

interface Course {
  id: number;
  year: string;
  batch: string;
  course_name: string;
  fees: number;
}

interface ActiveBatch {
  id: number;
  batch_year: string;
  batch_number: string;
  label: string;
  whatsapp_link: string | null;
  is_active: number;
}

interface FormData {
  nic: string;
  full_name: string;
  name_with_initials: string;
  date_of_birth: string;
  gender: string;
  address: string;
  whatsapp_number: string;
  guardian_name: string;
  guardian_contact: string;
  ol_ict: string;
  other_computer_course: string;
  other_course_details: string;
  selected_courses: string[];
}

const INITIAL: FormData = {
  nic: '', full_name: '', name_with_initials: '', date_of_birth: '',
  gender: '', address: '', whatsapp_number: '', guardian_name: '',
  guardian_contact: '', ol_ict: '', other_computer_course: '',
  other_course_details: '', selected_courses: [],
};

function generateInitials(fullName: string): string {
  if (!fullName.trim()) return '';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  const lastName = parts[parts.length - 1];
  const initials = parts.slice(0, -1).map((p) => p.charAt(0) + '.').join('');
  return `${initials} ${lastName}`;
}

function toUpperEnglish(value: string): string {
  return value.replace(/[^A-Za-z0-9\s,./'-]/g, '').toUpperCase();
}

export default function RegisterPage() {
  const [activeBatch, setActiveBatch] = useState<ActiveBatch | null>(null);
  const [batchLoaded, setBatchLoaded] = useState(false);

  const [searchNic, setSearchNic] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchDone, setSearchDone] = useState(false);
  const [existingId, setExistingId] = useState<number | null>(null);
  const [isUpdate, setIsUpdate] = useState(false);
  const [prefilledFromPrevious, setPrefilledFromPrevious] = useState(false);

  const [form, setForm] = useState<FormData>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [refId, setRefId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [whatsappLink, setWhatsappLink] = useState<string | null>(null);

  // Fetch active batch
  useEffect(() => {
    fetch('/api/registration-batches/active')
      .then((r) => r.json())
      .then((d) => { if (d.success) setActiveBatch(d.data); })
      .catch(() => {})
      .finally(() => setBatchLoaded(true));
  }, []);

  useEffect(() => {
    fetch('/api/courses')
      .then((r) => r.json())
      .then((d) => { if (d.success) setCourses(d.data); })
      .catch(() => {});
  }, []);

  // Auto-generate name with initials when full_name changes
  useEffect(() => {
    setForm((prev) => ({ ...prev, name_with_initials: generateInitials(prev.full_name) }));
  }, [form.full_name]);

  const handleSearch = useCallback(async () => {
    const oldNicPattern = /^\d{9}[VvXx]$/;
    const newNicPattern = /^\d{12}$/;
    if (!oldNicPattern.test(searchNic) && !newNicPattern.test(searchNic)) {
      setError('NIC must be 9 digits + V/X (e.g. 920078596V) or 12 digits.');
      return;
    }
    setSearching(true);
    setError('');
    setSearchDone(false);
    try {
      const params = new URLSearchParams({ nic: searchNic });
      if (activeBatch?.id) params.set('batch_id', String(activeBatch.id));
      if (activeBatch?.batch_year) params.set('batch_year', activeBatch.batch_year);

      const res = await fetch(`/api/registrations?${params.toString()}`);
      const data = await res.json();
      if (data.found) {
        const r = data.data;
        setExistingId(r.id);
        setIsUpdate(true);
        setPrefilledFromPrevious(false);
        // Use registered_courses from junction table if available, fallback to selected_courses string
        let coursesArr: string[] = [];
        if (r.registered_courses && r.registered_courses.length > 0) {
          coursesArr = r.registered_courses.map((c: any) => c.course_name);
        } else if (r.selected_courses) {
          coursesArr = r.selected_courses.split(', ').map((c: string) => c.trim());
        }
        setForm({
          nic: r.nic,
          full_name: r.full_name,
          name_with_initials: r.name_with_initials,
          date_of_birth: r.date_of_birth ? r.date_of_birth.split('T')[0] : '',
          gender: r.gender,
          address: r.address,
          whatsapp_number: r.whatsapp_number,
          guardian_name: r.guardian_name,
          guardian_contact: r.guardian_contact,
          ol_ict: r.ol_ict || '',
          other_computer_course: r.other_computer_course || '',
          other_course_details: r.other_course_details || '',
          selected_courses: coursesArr,
        });
      } else if (data.previousData) {
        const p = data.previousData;
        setExistingId(null);
        setIsUpdate(false);
        setPrefilledFromPrevious(true);
        setForm({
          nic: searchNic,
          full_name: p.full_name || '',
          name_with_initials: p.name_with_initials || '',
          date_of_birth: p.date_of_birth ? p.date_of_birth.split('T')[0] : '',
          gender: p.gender || '',
          address: p.address || '',
          whatsapp_number: p.whatsapp_number || '',
          guardian_name: p.guardian_name || '',
          guardian_contact: p.guardian_contact || '',
          ol_ict: p.ol_ict || '',
          other_computer_course: p.other_computer_course || '',
          other_course_details: p.other_course_details || '',
          selected_courses: [],
        });
      } else {
        setExistingId(null);
        setIsUpdate(false);
        setPrefilledFromPrevious(false);
        setForm({ ...INITIAL, nic: searchNic });
      }
      setSearchDone(true);
    } catch {
      setError('Search failed. Please check your connection.');
    } finally {
      setSearching(false);
    }
  }, [searchNic, activeBatch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'full_name' || name === 'address' || name === 'guardian_name' || name === 'other_course_details') {
      setForm((prev) => ({ ...prev, [name]: toUpperEnglish(value) }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleCourseToggle = (courseName: string) => {
    setForm((prev) => {
      const exists = prev.selected_courses.includes(courseName);
      return {
        ...prev,
        selected_courses: exists
          ? prev.selected_courses.filter((c) => c !== courseName)
          : [...prev.selected_courses, courseName],
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.ol_ict || !form.other_computer_course) {
      setError('Please answer both ICT / Computer course background questions.');
      return;
    }
    if (form.selected_courses.length === 0) {
      setError('Please select at least one course.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      let res;
      if (isUpdate && existingId) {
        res = await fetch(`/api/registrations/${existingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...form }),
        });
      } else {
        res = await fetch('/api/registrations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...form,
            batch_year: activeBatch?.batch_year || new Date().getFullYear().toString(),
            batch_id: activeBatch?.id || null,
          }),
        });
      }
      const data = await res.json();
      if (data.success) {
        setRefId(isUpdate ? existingId : data.id);
        setWhatsappLink(activeBatch?.whatsapp_link || null);
        setSuccess(true);
      } else {
        setError(data.error || 'Registration failed. Please try again.');
      }
    } catch {
      setError('Network error. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAll = () => {
    setSearchNic('');
    setSearchDone(false);
    setExistingId(null);
    setIsUpdate(false);
    setPrefilledFromPrevious(false);
    setForm(INITIAL);
    setSuccess(false);
    setRefId(null);
    setError('');
  };

  // Show loading while fetching batch
  if (!batchLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <svg className="animate-spin" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
      </div>
    );
  }

  // Registration closed
  if (!activeBatch) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground" aria-hidden="true">
              <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
            </svg>
          </div>
          <h1 className="text-2xl font-800 text-foreground mb-3">ලියාපදිංචිය වසා ඇත / Registrations Closed</h1>
          <p className="text-muted-foreground mb-6">ලියාපදිංචිය දැනට වසා ඇත. කරුණාකර පසුව නැවත පරීක්ෂා කරන්න.</p>
          <Link href="/" className="btn-primary">← ආපසු / Back to Home</Link>
        </div>
      </div>
    );
  }

  // Success screen
  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <div className="text-center max-w-lg">
          <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-green-600" aria-hidden="true">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="M22 4 12 14.01l-3-3" />
            </svg>
          </div>
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 text-xs font-700 uppercase tracking-widest px-4 py-2 rounded-full mb-4">
            {isUpdate ? 'ලියාපදිංචිය යාවත්කාලීන විය / Registration Updated' : 'ලියාපදිංචිය සාර්ථකයි / Registration Successful'}
          </div>
          <h1 className="text-3xl font-800 text-foreground mb-3">
            {isUpdate ? 'ඔබේ ලියාපදිංචිය යාවත්කාලීන කරන ලදී!' : 'ඔබ ලියාපදිංචි විය!'}
          </h1>
          <p className="text-muted-foreground mb-2 text-base">
            {isUpdate ? 'Your registration has been updated successfully.' : 'Thank you for registering. Our staff will contact you shortly.'}
          </p>
          {refId && (
            <p className="text-sm text-muted-foreground mb-6">
              යොමු අංකය / Reference No: <span className="font-800 text-primary text-base">REG-{String(refId).padStart(5, '0')}</span>
            </p>
          )}

          {/* WhatsApp Join Button — only shown if batch has a WhatsApp link */}
          {whatsappLink && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-6">
              <div className="flex items-center justify-center gap-3 mb-3">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="#25D366" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                <span className="text-green-800 font-700 text-lg">WhatsApp කණ්ඩායමට එකතු වන්න</span>
              </div>
              <p className="text-green-700 text-sm mb-4">Join our WhatsApp group to receive updates about your course, schedule, and important announcements.</p>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-700 px-6 py-3 rounded-xl transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="white" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                WhatsApp කණ්ඩායමට එකතු වන්න / Join WhatsApp Group
              </a>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-4">
            <button onClick={resetAll} className="btn-primary">
              නව ලියාපදිංචිය / Register Another
            </button>
            <Link href="/" className="btn-outline">← ගෙදර / Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground py-4 px-6">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-white/80 hover:text-white transition-colors text-sm font-600">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            ITDLH ගොඩකවෙල
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-white/60 text-xs font-500 hidden sm:inline">සිසු ලියාපදිංචි කිරීමේ ද්වාරය / Student Registration Portal</span>
            <Link
              href="/register/application-form"
              target="_blank"
              className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-600 px-3 py-1.5 rounded-lg transition-colors"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
              </svg>
              A5 Application Form
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-10">
        {/* Title */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-3 mb-3">
            <div className="w-8 h-px bg-accent" />
            <span className="text-accent text-xs font-700 uppercase tracking-[0.3em]">ITDLH Godakawela</span>
          </div>
          <h1 className="text-3xl font-800 text-foreground mb-2 leading-tight">
            සිසු ලියාපදිංචිය<br />
            <span className="text-xl font-600 text-muted-foreground">Student Registration — {activeBatch.batch_year} (Batch {activeBatch.batch_number})</span>
          </h1>
          <p className="text-muted-foreground text-sm">
            <span className="text-red-500">*</span> ලකුණු කළ ක්ෂේත්‍ර අනිවාර්ය වේ / Fields marked with <span className="text-red-500">*</span> are mandatory.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-500 flex items-start gap-3">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 mt-0.5" aria-hidden="true">
              <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
            </svg>
            {error}
          </div>
        )}

        {/* STEP 1: NIC Search */}
        <div className="bg-card border-2 border-primary/20 rounded-2xl p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="w-8 h-8 rounded-lg bg-primary text-primary-foreground text-sm font-800 flex items-center justify-center">1</span>
            <div>
              <p className="font-700 text-foreground text-sm">ජාතික හැඳුනුම්පත් අංකය සොයන්න</p>
              <p className="text-muted-foreground text-xs">Search by National Identity Card Number</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <input
                type="text"
                value={searchNic}
                onChange={(e) => {
                  const raw = e.target.value.toUpperCase();
                  const v = raw.replace(/[^0-9VX]/g, '').slice(0, 12);
                  setSearchNic(v);
                  setSearchDone(false);
                  setError('');
                }}
                placeholder="NIC Number (e.g. 920078596V or 200012345678)"
                maxLength={12}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && (/^\d{9}[VX]$/i.test(searchNic) || /^\d{12}$/.test(searchNic))) {
                    e.preventDefault();
                    handleSearch();
                  }
                }}
                className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors font-mono tracking-wider"
              />
              <p className="text-xs text-muted-foreground mt-1">Old format: 9 digits + V/X &nbsp;|&nbsp; New format: 12 digits</p>
            </div>
            <button
              type="button"
              onClick={handleSearch}
              disabled={searching || (!/^\d{9}[VX]$/i.test(searchNic) && !/^\d{12}$/.test(searchNic))}
              className="w-full sm:w-auto px-6 py-3 bg-primary text-primary-foreground rounded-xl font-700 text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {searching ? (
                <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
                </svg>
              )}
              සොයන්න / Search
            </button>
          </div>

          {searchDone && (
            <div className={`mt-4 p-3 rounded-xl text-sm font-600 flex items-center gap-2 ${isUpdate ? 'bg-amber-50 border border-amber-200 text-amber-800' : prefilledFromPrevious ? 'bg-blue-50 border border-blue-200 text-blue-800' : 'bg-green-50 border border-green-200 text-green-800'}`}>
              {isUpdate ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" />
                  </svg>
                  මෙම කණ්ඩායම සඳහා දැනටමත් ලියාපදිංචි වී ඇත — ඔබට පහතින් යාවත්කාලීන කළ හැකිය / Already registered for this batch — you can update below.
                </>
              ) : prefilledFromPrevious ? (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="M22 4 12 14.01l-3-3" />
                  </svg>
                  පෙර කණ්ඩායමක තොරතුරු හමු විය — කරුණාකර තොරතුරු පරීක්ෂා කර නව පාඨමාලා තෝරන්න / Previous details pre-filled — please check and select courses for this batch.
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="M22 4 12 14.01l-3-3" />
                  </svg>
                  ලියාපදිංචිය හමු නොවීය — නව ලියාපදිංචිය සම්පූර්ණ කරන්න / Not found — please complete new registration below.
                </>
              )}
            </div>
          )}
        </div>

        {/* Registration Form — shown only after search */}
        {searchDone && (
          <form onSubmit={handleSubmit} className="space-y-6">
            {isUpdate && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm font-600">
                📝 ඔබ REG-{String(existingId).padStart(5, '0')} ලියාපදිංචිය යාවත්කාලීන කරමින් සිටී / You are updating registration REG-{String(existingId).padStart(5, '0')}
              </div>
            )}

            {/* NIC (read-only) */}
            <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-3 mb-1">
                <span className="w-8 h-8 rounded-lg bg-primary text-primary-foreground text-sm font-800 flex items-center justify-center">2</span>
                <div>
                  <p className="font-700 text-foreground text-sm">පෞද්ගලික තොරතුරු</p>
                  <p className="text-muted-foreground text-xs">Personal Information</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-700 text-foreground mb-1">
                  <span className="text-primary">①</span> ජාතික හැඳුනුම්පත් අංකය <span className="text-muted-foreground font-400">/ National Identity Card Number</span>
                </label>
                <input
                  type="text"
                  value={form.nic}
                  readOnly
                  className="w-full px-4 py-3 rounded-xl border border-border bg-muted text-foreground text-sm font-mono tracking-wider cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-sm font-700 text-foreground mb-1">
                  <span className="text-primary">②</span> ජාතික හැඳුනුම්පත් සඳහන් පරිදි සම්පූර්ණ නම <span className="text-red-500">*</span>
                  <span className="block text-muted-foreground font-400 text-xs mt-0.5">Full Name according to NIC (English capitals only)</span>
                </label>
                <input
                  type="text"
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  required
                  placeholder="E.G. KARUNARATNE MUDIYANSELAGE SAMAN KUMARA"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors uppercase tracking-wide"
                />
              </div>

              <div>
                <label className="block text-sm font-700 text-foreground mb-1">
                  <span className="text-primary">③</span> මුලකුරු සහිත නම <span className="text-muted-foreground font-400 text-xs">/ Name with Initials</span>
                  <span className="ml-2 text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">ස්වයංක්‍රීය / Auto-generated</span>
                </label>
                <input
                  type="text"
                  value={form.name_with_initials}
                  readOnly
                  className="w-full px-4 py-3 rounded-xl border border-dashed border-primary/40 bg-primary/5 text-foreground text-sm cursor-not-allowed font-600"
                  placeholder="Full name ඇතුළු කළ විට ස්වයංක්‍රීයව ජනනය වේ"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-700 text-foreground mb-1">
                    <span className="text-primary">④</span> උපන් දිනය <span className="text-red-500">*</span>
                    <span className="block text-muted-foreground font-400 text-xs mt-0.5">Birthday</span>
                  </label>
                  <input
                    type="date"
                    name="date_of_birth"
                    value={form.date_of_birth}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-700 text-foreground mb-1">
                    <span className="text-primary">⑤</span> ස්ත්‍රී / පුරුෂ බව <span className="text-red-500">*</span>
                    <span className="block text-muted-foreground font-400 text-xs mt-0.5">Gender</span>
                  </label>
                  <select
                    name="gender"
                    value={form.gender}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors"
                  >
                    <option value="">තෝරන්න / Select</option>
                    <option value="Male">පුරුෂ / Male</option>
                    <option value="Female">ස්ත්‍රී / Female</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-700 text-foreground mb-1">
                  <span className="text-primary">⑥</span> ලිපිනය <span className="text-red-500">*</span>
                  <span className="block text-muted-foreground font-400 text-xs mt-0.5">Address (English capitals only)</span>
                </label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  rows={2}
                  placeholder="NO. 12, MAIN STREET, GODAKAWELA"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors resize-none uppercase"
                />
              </div>

              <div>
                <label className="block text-sm font-700 text-foreground mb-1">
                  <span className="text-primary">⑦</span> WhatsApp අංකය <span className="text-red-500">*</span>
                  <span className="block text-muted-foreground font-400 text-xs mt-0.5">WhatsApp Number (10 digits)</span>
                </label>
                <input
                  type="text"
                  name="whatsapp_number"
                  value={form.whatsapp_number}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setForm((prev) => ({ ...prev, whatsapp_number: v }));
                  }}
                  required
                  maxLength={10}
                  placeholder="07XXXXXXXX"
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors font-mono tracking-wider"
                />
                <p className="text-xs text-muted-foreground mt-1">{form.whatsapp_number.length}/10</p>
              </div>
            </div>

            {/* Guardian Info */}
            <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-3 mb-1">
                <span className="w-8 h-8 rounded-lg bg-primary text-primary-foreground text-sm font-800 flex items-center justify-center">3</span>
                <div>
                  <p className="font-700 text-foreground text-sm">මව / පියා / භාරකරු තොරතුරු</p>
                  <p className="text-muted-foreground text-xs">Parent / Guardian Information</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-700 text-foreground mb-1">
                    <span className="text-primary">⑧</span> මව / පියා / භාරකරුගේ නම <span className="text-red-500">*</span>
                    <span className="block text-muted-foreground font-400 text-xs mt-0.5">Guardian Name (English capitals)</span>
                  </label>
                  <input
                    type="text"
                    name="guardian_name"
                    value={form.guardian_name}
                    onChange={handleChange}
                    required
                    placeholder="GUARDIAN FULL NAME"
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors uppercase"
                  />
                </div>
                <div>
                  <label className="block text-sm font-700 text-foreground mb-1">
                    <span className="text-primary">⑨</span> භාරකරුගේ දුරකථන අංකය <span className="text-red-500">*</span>
                    <span className="block text-muted-foreground font-400 text-xs mt-0.5">Guardian Contact No (10 digits)</span>
                  </label>
                  <input
                    type="text"
                    name="guardian_contact"
                    value={form.guardian_contact}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setForm((prev) => ({ ...prev, guardian_contact: v }));
                    }}
                    required
                    maxLength={10}
                    placeholder="07XXXXXXXX"
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors font-mono tracking-wider"
                  />
                  <p className="text-xs text-muted-foreground mt-1">{form.guardian_contact.length}/10</p>
                </div>
              </div>
            </div>

            {/* ICT / Computer Course Background */}
            <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
              <div className="flex items-center gap-3 mb-1">
                <span className="w-8 h-8 rounded-lg bg-primary text-primary-foreground text-sm font-800 flex items-center justify-center">4</span>
                <div>
                  <p className="font-700 text-foreground text-sm">තොරතුරු තාක්ෂණ අධ්‍යාපන පසුබිම</p>
                  <p className="text-muted-foreground text-xs">ICT &amp; Computer Education Background</p>
                </div>
              </div>

              {/* Question 10: G.C.E. O/L ICT */}
              <div>
                <label className="block text-sm font-700 text-foreground mb-2">
                  <span className="text-primary">⑩</span> ඔබ අ.පො.ස. (සා.පෙළ) තොරතුරු හා සන්නිවේදන තාක්ෂණය (ICT) විෂය හදාරා තිබේද? <span className="text-red-500">*</span>
                  <span className="block text-muted-foreground font-400 text-xs mt-0.5">Have you followed G.C.E. O/L ICT?</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {([
                    { value: 'Yes', label: 'ඔව් / Yes' },
                    { value: 'No', label: 'නැත / No' },
                  ] as const).map((opt) => {
                    const selectedOpt = form.ol_ict === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedOpt
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-border bg-background hover:border-primary/40 text-foreground'
                        }`}
                      >
                        <input
                          type="radio"
                          name="ol_ict"
                          value={opt.value}
                          checked={selectedOpt}
                          onChange={handleChange}
                          required
                          className="w-4 h-4 accent-primary cursor-pointer"
                        />
                        <span className="text-sm font-700">{opt.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Question 11: Any other Computer Course */}
              <div>
                <label className="block text-sm font-700 text-foreground mb-2">
                  <span className="text-primary">⑪</span> ඔබ වෙනත් පරිගණක පාඨමාලාවක් හදාරා තිබේද? <span className="text-red-500">*</span>
                  <span className="block text-muted-foreground font-400 text-xs mt-0.5">Have you followed any other Computer course?</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {([
                    { value: 'Yes', label: 'ඔව් / Yes' },
                    { value: 'No', label: 'නැත / No' },
                  ] as const).map((opt) => {
                    const selectedOpt = form.other_computer_course === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 cursor-pointer transition-all ${
                          selectedOpt
                            ? 'border-primary bg-primary/5 text-primary'
                            : 'border-border bg-background hover:border-primary/40 text-foreground'
                        }`}
                      >
                        <input
                          type="radio"
                          name="other_computer_course"
                          value={opt.value}
                          checked={selectedOpt}
                          onChange={(e) => {
                            const val = e.target.value;
                            setForm((prev) => ({
                              ...prev,
                              other_computer_course: val,
                              other_course_details: val === 'No' ? '' : prev.other_course_details,
                            }));
                          }}
                          required
                          className="w-4 h-4 accent-primary cursor-pointer"
                        />
                        <span className="text-sm font-700">{opt.label}</span>
                      </label>
                    );
                  })}
                </div>

                {form.other_computer_course === 'Yes' && (
                  <div className="mt-3">
                    <label className="block text-xs font-600 text-muted-foreground mb-1.5">
                      හදාරා ඇති පාඨමාලාව සඳහන් කරන්න (විකල්ප) / If Yes, specify course name (optional)
                    </label>
                    <input
                      type="text"
                      name="other_course_details"
                      value={form.other_course_details}
                      onChange={handleChange}
                      placeholder="E.G. MS OFFICE / CERTIFICATE IN ICT"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors uppercase"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Course Selection */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-8 rounded-lg bg-primary text-primary-foreground text-sm font-800 flex items-center justify-center">5</span>
                <div>
                  <p className="font-700 text-foreground text-sm">ලියාපදිංචි වීමට අවශ්‍ය පාඨමාලා <span className="text-red-500">*</span></p>
                  <p className="text-muted-foreground text-xs">Tick the Registering Course(s)</p>
                </div>
              </div>

              {courses.length === 0 ? (
                <p className="text-muted-foreground text-sm py-4 text-center">පාඨමාලා පූරණය වෙමින් පවතී... / Loading courses...</p>
              ) : (
                <div className="space-y-3">
                  <div className="hidden sm:grid sm:grid-cols-12 gap-2 px-4 py-2 bg-muted rounded-lg text-xs font-700 text-muted-foreground uppercase tracking-wider">
                    <div className="col-span-1">✓</div>
                    <div className="col-span-5">පාඨමාලාව / Course</div>
                    <div className="col-span-2 text-center">වර්ෂය / Year</div>
                    <div className="col-span-2 text-center">කණ්ඩායම / Batch</div>
                    <div className="col-span-2 text-right">ගාස්තු / Fees</div>
                  </div>
                  {courses.map((course) => {
                    const checked = form.selected_courses.includes(course.course_name);
                    return (
                      <label
                        key={course.id}
                        className={`flex sm:grid sm:grid-cols-12 gap-3 sm:gap-2 items-start sm:items-center px-4 py-4 rounded-xl border-2 cursor-pointer transition-all ${
                          checked ? 'border-primary bg-primary/5' : 'border-border bg-background hover:border-primary/40'
                        }`}
                      >
                        <div className="sm:col-span-1 flex-shrink-0 mt-0.5 sm:mt-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleCourseToggle(course.course_name)}
                            className="w-5 h-5 rounded accent-primary cursor-pointer"
                          />
                        </div>
                        <div className="sm:col-span-5 flex-1">
                          <p className={`text-sm font-700 ${checked ? 'text-primary' : 'text-foreground'}`}>
                            {course.course_name}
                          </p>
                          <div className="flex gap-3 mt-1 sm:hidden">
                            <span className="text-xs text-muted-foreground">Year: {course.year}</span>
                            <span className="text-xs text-muted-foreground">Batch: {course.batch}</span>
                            <span className="text-xs font-700 text-primary">Rs. {Number(course.fees).toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="hidden sm:block sm:col-span-2 text-center text-sm text-muted-foreground">{course.year}</div>
                        <div className="hidden sm:block sm:col-span-2 text-center text-sm text-muted-foreground">{course.batch}</div>
                        <div className="hidden sm:block sm:col-span-2 text-right text-sm font-700 text-primary">Rs. {Number(course.fees).toLocaleString()}</div>
                      </label>
                    );
                  })}
                </div>
              )}
              {form.selected_courses.length > 0 && (
                <div className="mt-4 p-3 bg-primary/5 border border-primary/20 rounded-xl text-sm text-primary font-600">
                  ✓ {form.selected_courses.length} පාඨමාලා{form.selected_courses.length > 1 ? '' : 'ය'} තෝරා ගෙන ඇත / {form.selected_courses.length} course{form.selected_courses.length > 1 ? 's' : ''} selected
                </div>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting || form.selected_courses.length === 0}
              className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-800 text-base hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-3"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  {isUpdate ? 'යාවත්කාලීන කරමින්...' : 'ලියාපදිංචි කරමින්...'}
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><path d="M22 4 12 14.01l-3-3" />
                  </svg>
                  {isUpdate ? 'ලියාපදිංචිය යාවත්කාලීන කරන්න / Update Registration' : 'ලියාපදිංචිය සම්පූර්ණ කරන්න / Complete Registration'}
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
