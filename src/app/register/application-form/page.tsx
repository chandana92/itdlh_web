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
    <div style={{ display: 'inline-flex', gap: '2px' }}>
      {Array.from({ length: count }).map((_, idx) => (
        <span
          key={idx}
          style={{
            display: 'inline-block',
            width: '13.5px',
            height: '17px',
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
        padding: '6.5mm 7.5mm',
        boxSizing: 'border-box',
        fontFamily: "'Plus Jakarta Sans', 'Noto Sans Sinhala', Arial, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        border: '1px solid #cbd5e1',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top Content */}
      <div>
        {/* Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            borderBottom: '2px solid #0f172a',
            paddingBottom: '4px',
            marginBottom: '5px',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://itdlhgodakawela.edu.lk/assets/itdlh-logo.jpg"
              alt="ITDLH"
              style={{
                width: '34px',
                height: '34px',
                objectFit: 'cover',
                borderRadius: '5px',
                border: '1px solid #94a3b8',
              }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = 'none';
              }}
            />
            <div>
              <div style={{ fontSize: '11.5px', fontWeight: 800, letterSpacing: '0.03em', color: '#0f172a', lineHeight: 1.15 }}>
                ITDLH GODAKAWELA — තොරතුරු තාක්ෂණ හා දුරස්ථ අධ්‍යාපන කේන්ද්‍රය
              </div>
              <div style={{ fontSize: '8.5px', color: '#334155', marginTop: '1px' }}>
                R/ Rahula National School, Godakawela &nbsp;|&nbsp; Tel: 045 224 0164 &nbsp;|&nbsp; itdlhgodakawela.edu.lk
              </div>
              <div style={{ fontSize: '10.5px', fontWeight: 800, color: '#0f172a', marginTop: '2px' }}>
                සිසු ලියාපදිංචි අයදුම්පත්‍රය / STUDENT APPLICATION FORM — {batchYear} (Batch {batchNumber})
              </div>
            </div>
          </div>

          {/* Office Use Box */}
          <div
            style={{
              border: '1px solid #475569',
              borderRadius: '4px',
              padding: '2.5px 6px',
              minWidth: '88px',
              fontSize: '7.5px',
              background: '#f8fafc',
              flexShrink: 0,
            }}
          >
            <div style={{ fontWeight: 700, textTransform: 'uppercase', borderBottom: '1px solid #cbd5e1', marginBottom: '2px', paddingBottom: '1px' }}>
              Office Use Only
            </div>
            <div style={{ marginBottom: '2px' }}>Reg No: ....................</div>
            <div>Receipt: ...................</div>
          </div>
        </div>

        {/* Instruction strip */}
        <div
          style={{
            fontSize: '8px',
            background: '#f1f5f9',
            border: '1px solid #cbd5e1',
            borderRadius: '3px',
            padding: '2.5px 6px',
            marginBottom: '5px',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>★ කරුණාකර ඉංග්‍රීසි කැපිටල් අකුරින් පැහැදිලිව පුරවන්න / Please fill clearly in <strong>ENGLISH CAPITAL LETTERS</strong>.</span>
        </div>

        {/* Section: Personal Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4.5px', fontSize: '8.8px' }}>
          {/* Row 1: NIC + Gender */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', whiteSpace: 'nowrap' }}>
              <span style={{ fontWeight: 700 }}>
                1. ජා.හැ. අංකය / NIC:
              </span>
              <DigitBoxes count={12} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>
              <span style={{ fontWeight: 700 }}>2. ස්ත්‍රී/පුරුෂ / Gender:</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '11px', height: '11px', border: '1.2px solid #0f172a', display: 'inline-block' }} /> Male
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                <span style={{ width: '11px', height: '11px', border: '1.2px solid #0f172a', display: 'inline-block' }} /> Female
              </span>
            </div>
          </div>

          {/* Row 2: Full Name */}
          <div>
            <div style={{ fontWeight: 700, marginBottom: '2px' }}>
              3. සම්පූර්ණ නම (ජා.හැ. පරිදි) / Full Name according to NIC (BLOCK CAPITALS):
            </div>
            <div style={{ borderBottom: '1px dotted #475569', height: '15px', marginBottom: '2px' }} />
            <div style={{ borderBottom: '1px dotted #475569', height: '15px' }} />
          </div>

          {/* Row 3: Name with initials + DOB */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, marginBottom: '2px' }}>
                4. මුලකුරු සහිත නම / Name with Initials:
              </div>
              <div style={{ borderBottom: '1px dotted #475569', height: '15px' }} />
            </div>
            <div style={{ width: '145px', flexShrink: 0 }}>
              <div style={{ fontWeight: 700, marginBottom: '2px' }}>
                5. උපන් දිනය / Birthday:
              </div>
              <div
                style={{
                  border: '1px solid #475569',
                  borderRadius: '3px',
                  height: '17px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-around',
                  fontSize: '8px',
                  color: '#64748b',
                }}
              >
                <span>DD</span>/<span>MM</span>/<span>YYYY</span>
              </div>
            </div>
          </div>

          {/* Row 4: Address */}
          <div>
            <div style={{ fontWeight: 700, marginBottom: '2px' }}>
              6. පෞද්ගලික ලිපිනය / Permanent Address:
            </div>
            <div style={{ borderBottom: '1px dotted #475569', height: '15px', marginBottom: '2px' }} />
            <div style={{ borderBottom: '1px dotted #475569', height: '15px' }} />
          </div>

          {/* Row 5: WhatsApp Number */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', paddingTop: '1px' }}>
            <span style={{ fontWeight: 700 }}>
              7. සිසුවාගේ WhatsApp අංකය / Student WhatsApp No (10 digits):
            </span>
            <DigitBoxes count={10} />
          </div>

          {/* Guardian Box */}
          <div
            style={{
              border: '1px solid #94a3b8',
              borderRadius: '4px',
              padding: '4.5px 6px',
              background: '#fafafa',
              marginTop: '1px',
            }}
          >
            <div style={{ marginBottom: '4px' }}>
              <span style={{ fontWeight: 700 }}>
                8. මව / පියා / භාරකරුගේ නම / Parent or Guardian Name:
              </span>
              <div style={{ borderBottom: '1px dotted #475569', height: '14px', marginTop: '1px' }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px' }}>
              <span style={{ fontWeight: 700 }}>
                9. භාරකරුගේ දුරකථන අංකය / Guardian Contact No:
              </span>
              <DigitBoxes count={10} />
            </div>
          </div>

          {/* ICT Background Box (NEW FIELDS) */}
          <div
            style={{
              border: '1.2px solid #334155',
              borderRadius: '4px',
              padding: '4.5px 6px',
              background: '#f8fafc',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', gap: '6px' }}>
              <span style={{ fontWeight: 700 }}>
                10. අ.පො.ස. (සා.පෙළ) ICT හදාරා තිබේද? / Have you followed G.C.E. O/L ICT?
              </span>
              <div style={{ display: 'flex', gap: '10px', whiteSpace: 'nowrap', fontWeight: 700 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <span style={{ width: '11px', height: '11px', border: '1.3px solid #0f172a', display: 'inline-block', background: '#fff' }} /> ඔව් / Yes
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <span style={{ width: '11px', height: '11px', border: '1.3px solid #0f172a', display: 'inline-block', background: '#fff' }} /> නැත / No
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
              <span style={{ fontWeight: 700 }}>
                11. වෙනත් පරිගණක පාඨමාලාවක් හදාරා තිබේද? / Followed any other Computer course?
              </span>
              <div style={{ display: 'flex', gap: '10px', whiteSpace: 'nowrap', fontWeight: 700 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <span style={{ width: '11px', height: '11px', border: '1.3px solid #0f172a', display: 'inline-block', background: '#fff' }} /> ඔව් / Yes
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <span style={{ width: '11px', height: '11px', border: '1.3px solid #0f172a', display: 'inline-block', background: '#fff' }} /> නැත / No
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '5px', fontSize: '8px', color: '#334155' }}>
              <span style={{ whiteSpace: 'nowrap' }}>ඔව් නම් පාඨමාලාව සඳහන් කරන්න / If Yes, specify course:</span>
              <div style={{ flex: 1, borderBottom: '1px dotted #475569', height: '11px' }} />
            </div>
          </div>

          {/* Course Selection Table */}
          <div style={{ marginTop: '1px' }}>
            <div style={{ fontWeight: 700, marginBottom: '2.5px' }}>
              12. ලියාපදිංචි වීමට අවශ්‍ය පාඨමාලා ඉදිරියෙන් (✓) ලකුණ යොදන්න / Tick (✓) Registering Course(s):
            </div>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '8.3px',
              }}
            >
              <thead>
                <tr style={{ background: '#e2e8f0' }}>
                  <th style={{ border: '1px solid #64748b', padding: '2px 4px', width: '22px', textAlign: 'center' }}>✓</th>
                  <th style={{ border: '1px solid #64748b', padding: '2px 6px', textAlign: 'left' }}>පාඨමාලාව / Course Name</th>
                  <th style={{ border: '1px solid #64748b', padding: '2px 5px', width: '62px', textAlign: 'center' }}>Batch</th>
                  {showFees && (
                    <th style={{ border: '1px solid #64748b', padding: '2px 6px', width: '66px', textAlign: 'right' }}>Fees (Rs.)</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {courses.slice(0, 5).map((c) => (
                  <tr key={c.id}>
                    <td style={{ border: '1px solid #64748b', padding: '2.5px 4px', textAlign: 'center' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          width: '11px',
                          height: '11px',
                          border: '1.3px solid #0f172a',
                          verticalAlign: 'middle',
                        }}
                      />
                    </td>
                    <td style={{ border: '1px solid #64748b', padding: '2.5px 6px', fontWeight: 600 }}>{c.course_name}</td>
                    <td style={{ border: '1px solid #64748b', padding: '2.5px 5px', textAlign: 'center' }}>
                      {c.year} / B{c.batch}
                    </td>
                    {showFees && (
                      <td style={{ border: '1px solid #64748b', padding: '2.5px 6px', textAlign: 'right', fontWeight: 600 }}>
                        Rs. {Number(c.fees).toLocaleString()}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Bottom Declaration & Signatures */}
      <div style={{ marginTop: '4px' }}>
        <div style={{ fontSize: '7.5px', color: '#334155', marginBottom: '10px', lineHeight: 1.25 }}>
          ඉහත සඳහන් තොරතුරු සත්‍ය හා නිවැරදි බවත්, ආයතනයේ නීති රීතිවලට එකඟව පාඨමාලාව හදාරන බවත් ප්‍රකාශ කරමි. / I certify that the above information is true and correct.
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '8px' }}>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ borderBottom: '1px dotted #0f172a', height: '14px', marginBottom: '2px' }} />
            <div style={{ fontWeight: 600 }}>දිනය / Date</div>
          </div>
          <div style={{ flex: 1.4, textAlign: 'center' }}>
            <div style={{ borderBottom: '1px dotted #0f172a', height: '14px', marginBottom: '2px' }} />
            <div style={{ fontWeight: 600 }}>අයදුම්කරුගේ අත්සන / Applicant Signature</div>
          </div>
          <div style={{ flex: 1.4, textAlign: 'center' }}>
            <div style={{ borderBottom: '1px dotted #0f172a', height: '14px', marginBottom: '2px' }} />
            <div style={{ fontWeight: 600 }}>භාරකරුගේ අත්සන / Guardian Signature</div>
          </div>
        </div>

        <div
          style={{
            marginTop: '4px',
            paddingTop: '3px',
            borderTop: '1px solid #cbd5e1',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '7.3px',
            color: '#475569',
          }}
        >
          <span>Online Registration Portal: <strong>https://itdlhgodakawela.edu.lk/register</strong></span>
          <span>ITDLH Godakawela — Serving Since 1999</span>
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
      {/* Dynamic @page rule so printer automatically selects exact A5 Portrait or A4 Landscape */}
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
            <h1 className="font-800 text-base text-white">Printable A5 Student Application Form</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Batch override inputs */}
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

            {/* Layout Selector */}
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

            {/* Fees checkbox */}
            <label className="flex items-center gap-1.5 text-xs text-white/90 cursor-pointer bg-white/10 px-3 py-2 rounded-xl">
              <input
                type="checkbox"
                checked={showFees}
                onChange={(e) => setShowFees(e.target.checked)}
                className="accent-accent"
              />
              Show Fees
            </label>

            {/* Print button */}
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

      {/* Helper banner */}
      <div className="no-print max-w-6xl mx-auto px-6 pt-5">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 flex flex-wrap items-center justify-between gap-2">
          <span>
            💡 <strong>Tip:</strong> Choose <strong>&quot;Single A5&quot;</strong> when printing directly on A5 paper or sharing as an A5 PDF, or choose <strong>&quot;2 × A5 on A4 Sheet&quot;</strong> to print two A5 forms side-by-side on standard A4 paper and cut down the middle.
          </span>
          <div className="flex items-center gap-3">
            <a
              href="/forms/ITDLH_Application_Form_A5.pdf"
              download
              className="text-primary font-700 hover:underline"
            >
              ⬇ Pre-made A5 PDF
            </a>
            <a
              href="/forms/ITDLH_Application_Form_A4_2up_A5.pdf"
              download
              className="text-primary font-700 hover:underline"
            >
              ⬇ Pre-made 2-up A4 PDF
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
