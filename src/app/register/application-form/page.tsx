'use client';
import React, { useEffect, useState } from 'react';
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
}

const FALLBACK_COURSES: Course[] = [
  { id: 1, year: '2027', batch: '1', course_name: 'Office Level 1', fees: 3600 },
  { id: 2, year: '2027', batch: '1', course_name: 'Office Level 2', fees: 3600 },
  { id: 3, year: '2027', batch: '1', course_name: 'Python Programming', fees: 3600 },
  { id: 4, year: '2027', batch: '1', course_name: 'Graphic Designing', fees: 3600 },
];

function DigitBoxes({ count }: { count: number }) {
  return (
    <div style={{ display: 'inline-flex', gap: '2.5px' }}>
      {Array.from({ length: count }).map((_, idx) => (
        <span
          key={idx}
          style={{
            display: 'inline-block',
            width: '15px',
            height: '20px',
            border: '1px solid #334155',
            borderRadius: '2px',
            background: '#fff',
          }}
        />
      ))}
    </div>
  );
}

function SingleA5Form({
  batchYear,
  batchNumber,
  courses,
  showFees,
}: {
  batchYear: string;
  batchNumber: string;
  courses: Course[];
  showFees: boolean;
}) {
  return (
    <div
      className="a5-sheet bg-white text-black"
      style={{
        width: '148mm',
        height: '210mm',
        padding: '7.5mm 8.5mm',
        boxSizing: 'border-box',
        fontFamily: "'Noto Sans Sinhala', 'Nirmala UI', 'Iskoola Pota', 'Plus Jakarta Sans', Arial, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        border: '1px solid #cbd5e1',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '2px solid #0f172a',
            paddingBottom: '6px',
            marginBottom: '6px',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/images/itdlh-logo.webp"
              alt="ITDLH Godakawela Logo"
              style={{
                width: '45px',
                height: '45px',
                objectFit: 'contain',
                flexShrink: 0,
              }}
            />
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#0f172a', lineHeight: 1.25 }}>
                තොරතුරු තාක්ෂණ හා දුරස්ථ අධ්‍යාපන කේන්ද්‍රය — ගොඩකවෙල
              </div>
              <div style={{ fontSize: '8.5px', color: '#334155', marginTop: '1.5px' }}>
                ර/ රාහුල ජාතික පාසල, ගොඩකවෙල &nbsp;|&nbsp; දු.ක: 045 224 0164 &nbsp;|&nbsp; itdlhgodakawela.edu.lk
              </div>
              <div style={{ fontSize: '10.8px', fontWeight: 800, color: '#0f172a', marginTop: '2.5px' }}>
                සිසු ලියාපදිංචි අයදුම්පත්‍රය — {batchYear} ({batchNumber} වන කණ්ඩායම)
              </div>
            </div>
          </div>

          {/* Office Use Box */}
          <div
            style={{
              border: '1px solid #475569',
              borderRadius: '4px',
              padding: '3.5px 7px',
              minWidth: '96px',
              fontSize: '7.6px',
              background: '#f8fafc',
              flexShrink: 0,
            }}
          >
            <div style={{ fontWeight: 700, borderBottom: '1px solid #cbd5e1', marginBottom: '3px', paddingBottom: '1.5px' }}>
              කාර්යාලයීය ප්‍රයෝජනය සඳහා
            </div>
            <div style={{ marginBottom: '3px' }}>ලියා. අංකය: ...................</div>
            <div>රිසිට් අංකය: ...................</div>
          </div>
        </div>

        {/* Sinhala Instruction strip */}
        <div
          style={{
            fontSize: '8.8px',
            background: '#f1f5f9',
            border: '1px solid #cbd5e1',
            borderRadius: '4px',
            padding: '3.5px 8px',
            marginBottom: '2px',
            fontWeight: 600,
          }}
        >
          ★ කරුණාකර සියලුම තොරතුරු පැහැදිලි අත්අකුරින් නිවැරදිව සම්පූර්ණ කරන්න.
        </div>
      </div>

      {/* Main Form Fields — evenly distributed across the A5 height */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-evenly',
          fontSize: '9.6px',
          padding: '4px 0',
        }}
      >
        {/* Row 1: NIC + Gender */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
            <span style={{ fontWeight: 700 }}>1. ජා.හැ. අංකය:</span>
            <DigitBoxes count={12} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', whiteSpace: 'nowrap' }}>
            <span style={{ fontWeight: 700 }}>2. ස්ත්‍රී/පුරුෂ බව:</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <span style={{ width: '12px', height: '12px', border: '1.3px solid #0f172a', display: 'inline-block' }} /> පුරුෂ
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
              <span style={{ width: '12px', height: '12px', border: '1.3px solid #0f172a', display: 'inline-block' }} /> ස්ත්‍රී
            </span>
          </div>
        </div>

        {/* Row 2: Full Name */}
        <div>
          <div style={{ fontWeight: 700, marginBottom: '2px' }}>
            3. සම්පූර්ණ නම:
          </div>
          <div style={{ borderBottom: '1px dotted #475569', height: '20px', marginBottom: '3px' }} />
          <div style={{ borderBottom: '1px dotted #475569', height: '20px' }} />
        </div>

        {/* Row 3: Name with initials + DOB */}
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, marginBottom: '2px' }}>
              4. මුලකුරු සහිත නම:
            </div>
            <div style={{ borderBottom: '1px dotted #475569', height: '20px' }} />
          </div>
          <div style={{ width: '148px', flexShrink: 0 }}>
            <div style={{ fontWeight: 700, marginBottom: '2px' }}>
              5. උපන් දිනය:
            </div>
            <div
              style={{
                border: '1px solid #475569',
                borderRadius: '3px',
                height: '21px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-around',
                fontSize: '8.3px',
                color: '#64748b',
              }}
            >
              <span>දින</span>/<span>මස</span>/<span>වර්ෂය</span>
            </div>
          </div>
        </div>

        {/* Row 4: Address */}
        <div>
          <div style={{ fontWeight: 700, marginBottom: '2px' }}>
            6. පෞද්ගලික ලිපිනය:
          </div>
          <div style={{ borderBottom: '1px dotted #475569', height: '20px', marginBottom: '3px' }} />
          <div style={{ borderBottom: '1px dotted #475569', height: '20px' }} />
        </div>

        {/* Row 5: WhatsApp Number */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
          <span style={{ fontWeight: 700 }}>
            7. සිසුවාගේ WhatsApp දුරකථන අංකය:
          </span>
          <DigitBoxes count={10} />
        </div>

        {/* Guardian Box */}
        <div
          style={{
            border: '1px solid #94a3b8',
            borderRadius: '5px',
            padding: '6.5px 8px',
            background: '#fafafa',
          }}
        >
          <div style={{ marginBottom: '6px' }}>
            <span style={{ fontWeight: 700 }}>
              8. මව / පියා / භාරකරුගේ නම:
            </span>
            <div style={{ borderBottom: '1px dotted #475569', height: '19px', marginTop: '2px' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
            <span style={{ fontWeight: 700 }}>
              9. භාරකරුගේ දුරකථන අංකය:
            </span>
            <DigitBoxes count={10} />
          </div>
        </div>

        {/* ICT Background Box */}
        <div
          style={{
            border: '1.2px solid #334155',
            borderRadius: '5px',
            padding: '6.5px 8px',
            background: '#f8fafc',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '6px' }}>
            <span style={{ fontWeight: 700 }}>
              10. ඔබ අ.පො.ස. (සා.පෙළ) ICT විෂය හදාරා තිබේද?
            </span>
            <div style={{ display: 'flex', gap: '14px', whiteSpace: 'nowrap', fontWeight: 700 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '12px', height: '12px', border: '1.3px solid #0f172a', display: 'inline-block', background: '#fff' }} /> ඔව්
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '12px', height: '12px', border: '1.3px solid #0f172a', display: 'inline-block', background: '#fff' }} /> නැත
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '5px' }}>
            <span style={{ fontWeight: 700 }}>
              11. ඔබ වෙනත් පරිගණක පාඨමාලාවක් හදාරා තිබේද?
            </span>
            <div style={{ display: 'flex', gap: '14px', whiteSpace: 'nowrap', fontWeight: 700 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '12px', height: '12px', border: '1.3px solid #0f172a', display: 'inline-block', background: '#fff' }} /> ඔව්
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '12px', height: '12px', border: '1.3px solid #0f172a', display: 'inline-block', background: '#fff' }} /> නැත
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', fontSize: '8.8px', color: '#334155' }}>
            <span style={{ whiteSpace: 'nowrap' }}>ඔව් නම්, හදාරා ඇති පාඨමාලාව සඳහන් කරන්න:</span>
            <div style={{ flex: 1, borderBottom: '1px dotted #475569', height: '15px' }} />
          </div>
        </div>

        {/* Course Selection Table */}
        <div>
          <div style={{ fontWeight: 700, marginBottom: '4px' }}>
            12. ලියාපදිංචි වීමට අවශ්‍ය පාඨමාලා ඉදිරියෙන් (✓) ලකුණ යොදන්න:
          </div>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '9px',
            }}
          >
            <thead>
              <tr style={{ background: '#e2e8f0' }}>
                <th style={{ border: '1px solid #64748b', padding: '3.5px 5px', width: '28px', textAlign: 'center' }}>✓</th>
                <th style={{ border: '1px solid #64748b', padding: '3.5px 7px', textAlign: 'left' }}>පාඨමාලාව</th>
                <th style={{ border: '1px solid #64748b', padding: '3.5px 6px', width: '76px', textAlign: 'center' }}>කණ්ඩායම</th>
                {showFees && (
                  <th style={{ border: '1px solid #64748b', padding: '3.5px 7px', width: '78px', textAlign: 'right' }}>ගාස්තුව</th>
                )}
              </tr>
            </thead>
            <tbody>
              {courses.slice(0, 5).map((c) => (
                <tr key={c.id}>
                  <td style={{ border: '1px solid #64748b', padding: '4.5px 5px', textAlign: 'center' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        width: '12px',
                        height: '12px',
                        border: '1.3px solid #0f172a',
                        verticalAlign: 'middle',
                      }}
                    />
                  </td>
                  <td style={{ border: '1px solid #64748b', padding: '4.5px 7px', fontWeight: 600 }}>{c.course_name}</td>
                  <td style={{ border: '1px solid #64748b', padding: '4.5px 6px', textAlign: 'center' }}>
                    {c.year} / {c.batch}
                  </td>
                  {showFees && (
                    <td style={{ border: '1px solid #64748b', padding: '4.5px 7px', textAlign: 'right', fontWeight: 600 }}>
                      රු. {Number(c.fees).toLocaleString()}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Declaration & Signatures (Sinhala only, Date + Applicant Signature) */}
      <div style={{ paddingTop: '4px' }}>
        <div style={{ fontSize: '8.2px', color: '#334155', marginBottom: '12px', lineHeight: 1.35 }}>
          ඉහත සඳහන් තොරතුරු සත්‍ය හා නිවැරදි බවත්, ආයතනයේ නීති රීතිවලට එකඟව පාඨමාලාව හදාරන බවත් මෙයින් සහතික කරමි.
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '36px', fontSize: '8.8px' }}>
          <div style={{ width: '38%', textAlign: 'center' }}>
            <div style={{ borderBottom: '1px dotted #0f172a', height: '16px', marginBottom: '3px' }} />
            <div style={{ fontWeight: 700 }}>දිනය</div>
          </div>
          <div style={{ width: '52%', textAlign: 'center' }}>
            <div style={{ borderBottom: '1px dotted #0f172a', height: '16px', marginBottom: '3px' }} />
            <div style={{ fontWeight: 700 }}>අයදුම්කරුගේ අත්සන</div>
          </div>
        </div>

        <div
          style={{
            marginTop: '6px',
            paddingTop: '3.5px',
            borderTop: '1px solid #cbd5e1',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '7.6px',
            color: '#475569',
          }}
        >
          <span>මාර්ගගත ලියාපදිංචිය: <strong>https://itdlhgodakawela.edu.lk/register</strong></span>
          <span>ITDLH ගොඩකවෙල — 1999 සිට</span>
        </div>
      </div>
    </div>
  );
}

export default function ApplicationFormPrintPage() {
  const [batchYear, setBatchYear] = useState('2027');
  const [batchNumber, setBatchNumber] = useState('1');
  const [courses, setCourses] = useState<Course[]>(FALLBACK_COURSES);
  const [layoutMode, setLayoutMode] = useState<'a5_single' | 'a4_two_up'>('a5_single');
  const [showFees, setShowFees] = useState(true);

  useEffect(() => {
    fetch('/api/registration-batches/active')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && d.data) {
          const b: ActiveBatch = d.data;
          setBatchYear(b.batch_year);
          setBatchNumber(b.batch_number);
        }
      })
      .catch(() => {});

    fetch('/api/courses')
      .then((r) => r.json())
      .then((d) => {
        if (d.success && Array.isArray(d.data) && d.data.length > 0) {
          setCourses(d.data);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 print:bg-white">
      <style>{`
        @media print {
          @page {
            size: ${layoutMode === 'a5_single' ? 'A5 portrait' : 'A4 landscape'};
            margin: 0;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .a5-sheet {
            border: none !important;
            box-shadow: none !important;
          }
        }
      `}</style>

      {/* Controls Toolbar (Hidden on Print) */}
      <div className="no-print bg-primary text-primary-foreground py-4 px-6 shadow-md">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <Link href="/admin" className="text-white/80 hover:text-white text-sm font-600">
              ← Admin Panel
            </Link>
            <span className="text-white/30">|</span>
            <Link href="/register" className="text-white/80 hover:text-white text-sm font-600">
              Online Form
            </Link>
            <span className="text-white/30">|</span>
            <h1 className="font-800 text-base text-white">A5 සිසු ලියාපදිංචි අයදුම්පත්‍රය</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-xl text-xs">
              <span className="text-white/70">Year:</span>
              <input
                type="text"
                value={batchYear}
                onChange={(e) => setBatchYear(e.target.value)}
                className="w-14 bg-white/20 text-white font-700 px-2 py-1 rounded text-xs focus:outline-none"
              />
              <span className="text-white/70 ml-1">Batch:</span>
              <input
                type="text"
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
                className="w-10 bg-white/20 text-white font-700 px-2 py-1 rounded text-xs focus:outline-none"
              />
            </div>

            <div className="flex items-center bg-white/10 p-1 rounded-xl text-xs">
              <button
                type="button"
                onClick={() => setLayoutMode('a5_single')}
                className={`px-3 py-1.5 rounded-lg font-700 transition-all ${
                  layoutMode === 'a5_single' ? 'bg-white text-primary' : 'text-white/80 hover:text-white'
                }`}
              >
                Single A5 (148×210mm)
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('a4_two_up')}
                className={`px-3 py-1.5 rounded-lg font-700 transition-all ${
                  layoutMode === 'a4_two_up' ? 'bg-white text-primary' : 'text-white/80 hover:text-white'
                }`}
              >
                2 × A5 on A4 Sheet (Cut in Half)
              </button>
            </div>

            <label className="flex items-center gap-1.5 text-xs text-white/90 cursor-pointer bg-white/10 px-3 py-2 rounded-xl">
              <input
                type="checkbox"
                checked={showFees}
                onChange={(e) => setShowFees(e.target.checked)}
                className="accent-accent"
              />
              Show Fees
            </label>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 bg-accent text-accent-foreground hover:bg-accent/90 font-800 text-sm px-5 py-2.5 rounded-xl shadow transition-all"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z" />
              </svg>
              Print / Save as PDF
            </button>
          </div>
        </div>
      </div>

      {/* Helper banner with Word .docx & PDF downloads */}
      <div className="no-print max-w-6xl mx-auto px-6 pt-5">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
          <span>
            💡 <strong>Downloads:</strong> Download the editable <strong>Microsoft Word (.docx)</strong> file to customize text, or print directly in Single A5 / 2-up A4 format.
          </span>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/forms/ITDLH_Application_Form_A5.docx"
              download
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-700 px-3 py-1.5 rounded-lg transition-colors"
            >
              ⬇ Editable Word (.docx)
            </a>
            <a
              href="/forms/ITDLH_Application_Form_A5.pdf"
              download
              className="text-primary font-700 hover:underline"
            >
              ⬇ A5 PDF
            </a>
            <a
              href="/forms/ITDLH_Application_Form_A4_2up_A5.pdf"
              download
              className="text-primary font-700 hover:underline"
            >
              ⬇ 2-up A4 PDF
            </a>
          </div>
        </div>
      </div>

      {/* Preview / Print Area */}
      <div className="py-8 print:py-0 flex justify-center overflow-x-auto">
        {layoutMode === 'a5_single' ? (
          <div className="shadow-xl print:shadow-none">
            <SingleA5Form
              batchYear={batchYear}
              batchNumber={batchNumber}
              courses={courses}
              showFees={showFees}
            />
          </div>
        ) : (
          <div
            className="bg-white shadow-xl print:shadow-none flex items-stretch justify-between"
            style={{
              width: '297mm',
              height: '210mm',
              boxSizing: 'border-box',
            }}
          >
            <SingleA5Form
              batchYear={batchYear}
              batchNumber={batchNumber}
              courses={courses}
              showFees={showFees}
            />
            <div
              style={{
                width: '1mm',
                borderLeft: '1px dashed #94a3b8',
                position: 'relative',
              }}
            />
            <SingleA5Form
              batchYear={batchYear}
              batchNumber={batchNumber}
              courses={courses}
              showFees={showFees}
            />
          </div>
        )}
      </div>
    </div>
  );
}
