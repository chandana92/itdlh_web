import React from 'react';
import Link from 'next/link';

const courses = [
  {
    id: 1,
    labelEn: 'MS Office Level 1',
    labelSi: 'MS Office 1 වන මට්ටමේ පාඨමාලාව',
    tag: 'Beginner',
    tagColor: 'bg-accent/15 text-accent-foreground',
    descEn: 'Designed for students who have never used a computer before. Covers Windows OS, Word, Excel and PowerPoint basics.',
    descSi: 'මීට පෙර පරිගණකයක් භාවිතා කර නොමැති සිසුන් සඳහා නිර්මාණය කර ඇත.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
      </svg>
    ),
    featured: false,
  },
  {
    id: 2,
    labelEn: 'MS Office Level 2',
    labelSi: 'MS Office 2 වන මට්ටමේ පාඨමාලාව',
    tag: 'Intermediate',
    tagColor: 'bg-secondary/10 text-secondary',
    descEn: 'For students who completed O/L ICT or Level 1. Covers advanced MS Office, cloud applications and the internet.',
    descSi: 'අ.පො.ස සා/පෙළ ICT හෝ 1 වන මට්ටම සම්පූර්ණ කළ සිසුන් සඳහා.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2a10 10 0 1 0 10 10" />
        <path d="M12 12l4.5-4.5" />
        <path d="M17 2v5h5" />
      </svg>
    ),
    featured: false,
  },
  {
    id: 3,
    labelEn: 'Graphic Design',
    labelSi: 'ග්‍රැෆික් නිර්මාණ පාඨමාලාව',
    tag: 'Creative',
    tagColor: 'bg-accent/15 text-accent-foreground',
    descEn: 'Adobe Photoshop and Illustrator course to learn practical graphic design techniques.',
    descSi: 'ප්‍රායෝගික ග්‍රැෆික් නිර්මාණ ශිල්පක්‍රම ඉගෙනීම සඳහා.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </svg>
    ),
    featured: true,
  },
  {
    id: 4,
    labelEn: 'Python Programming',
    labelSi: 'Python ක්‍රමලේඛන පාඨමාලාව',
    tag: 'Coding',
    tagColor: 'bg-primary/10 text-primary',
    descEn: 'Foundational skills for students with no prior programming knowledge. Build a strong foundation in modern coding.',
    descSi: 'කිසිදු ක්‍රමලේඛන භාෂාවක් නොදන්නා සිසුන් සඳහා මූලික කුසලතා.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
    featured: true,
  },
  {
    id: 5,
    labelEn: 'Teacher Training: Smart Board',
    labelSi: 'ගුරු පුහුණුව: Smart Board',
    tag: 'Teacher',
    tagColor: 'bg-secondary/10 text-secondary',
    descEn: 'Teacher training program on effectively using smart board technology in the classroom environment.',
    descSi: 'පන්තිකාමර පරිසරය තුළ ස්මාර්ට් පුවරු තාක්ෂණය ඵලදායී ලෙස භාවිතා කිරීම.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" />
        <path d="M7 8h10M7 12h6" />
      </svg>
    ),
    featured: false,
  },
  {
    id: 6,
    labelEn: 'Teacher Training: AI Lesson Planning',
    labelSi: 'ගුරු පුහුණුව: AI පාඩම් සැකසීම',
    tag: 'Teacher + AI',
    tagColor: 'bg-primary/10 text-primary',
    descEn: 'Program that helps teachers develop interactive lessons using Artificial Intelligence (AI).',
    descSi: 'කෘතිම බුද්ධිය (AI) භාවිතා කරමින් අන්තර්ක්‍රියාකාරී පාඩම් සංවර්ධනය කිරීමට.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2a8 8 0 0 1 8 8v1a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8v-1a8 8 0 0 1 8-8z" />
        <path d="M9 9h1v4H9zM14 9h1v4h-1z" />
      </svg>
    ),
    featured: false,
  },
];

export default function ProgramsSection() {
  return (
    <section id="programs" className="py-24 bg-muted/40 relative overflow-hidden">
      {/* Ghost text */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none select-none overflow-hidden w-full flex justify-center">
        <span className="ghost-text opacity-30">COURSES</span>
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 reveal reveal-hidden">
          <div>
            <p className="text-xs font-700 uppercase tracking-[0.4em] text-primary mb-4">
              අප සපයන සේවාවන් — Services We Provide
            </p>
            <h2 className="text-section-xl font-800 text-foreground leading-tight">
              Courses &amp;<br />
              <span className="text-primary">Training Programs</span>
            </h2>
          </div>
          <p className="text-muted-foreground text-base leading-relaxed max-w-md">
            From first-time computer users to teachers building smart lessons — we help everyone.
          </p>
        </div>

        {/* BENTO GRID AUDIT:
            6 cards: [MS Office L1, MS Office L2, Graphic Design, Python, Smart Board TT, AI Lesson TT]
            Desktop (3-col):
            Row 1: [col-1: MS Office L1 cs-1] [col-2: MS Office L2 cs-1] [col-3: Graphic Design cs-1 featured]
            Row 2: [col-1: Python cs-1 featured] [col-2: Smart Board TT cs-1] [col-3: AI Lesson TT cs-1]
            Placed 6/6 cards ✓
        */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses?.map((course, i) => (
            <div
              key={course?.id}
              className={`course-card reveal reveal-hidden ${course?.featured ? 'bg-primary text-primary-foreground border-primary' : ''}`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              {/* Top row */}
              <div className="flex items-start justify-between mb-5">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                  course?.featured
                    ? 'bg-white/20 text-white' :'bg-primary/10 text-primary'
                }`}>
                  {course?.icon}
                </div>
                <span className={`text-xs font-700 uppercase tracking-wider px-3 py-1 rounded-full ${
                  course?.featured
                    ? 'bg-white/20 text-white'
                    : course?.tagColor
                }`}>
                  {course?.tag}
                </span>
              </div>

              {/* Title */}
              <h3 className={`font-700 text-lg mb-1 leading-snug ${course?.featured ? 'text-white' : 'text-foreground'}`}>
                {course?.labelEn}
              </h3>
              <p className={`text-sm font-500 mb-4 ${course?.featured ? 'text-white/70' : 'text-primary'}`}>
                {course?.labelSi}
              </p>

              {/* Description */}
              <p className={`text-sm leading-relaxed mb-3 ${course?.featured ? 'text-white/80' : 'text-muted-foreground'}`}>
                {course?.descEn}
              </p>
              <p className={`text-xs leading-relaxed ${course?.featured ? 'text-white/60' : 'text-muted-foreground/70'}`}>
                {course?.descSi}
              </p>

              {/* Footer */}
              <div className={`mt-6 pt-5 border-t flex items-center justify-between ${
                course?.featured ? 'border-white/20' : 'border-border'
              }`}>
                <Link
                  href="#contact"
                  className={`text-xs font-700 uppercase tracking-wider flex items-center gap-2 transition-all group ${
                    course?.featured ? 'text-white hover:text-accent' : 'text-primary hover:text-secondary'
                  }`}
                >
                  Enrol Now
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </Link>
                <span className={`text-xs font-500 ${course?.featured ? 'text-white/50' : 'text-muted-foreground/60'}`}>
                  #{String(course?.id)?.padStart(2, '0')}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 text-center reveal reveal-hidden">
          <Link href="#contact" className="btn-primary">
            සියලු පාඨමාලා ගැන විමසන්න — Enquire About All Courses
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}