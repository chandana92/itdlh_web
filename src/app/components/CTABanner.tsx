import React from 'react';
import Link from 'next/link';

export default function CTABanner() {
  return (
    <section className="py-20 bg-primary relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-white/5 translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full bg-white/5 -translate-x-1/3 translate-y-1/3 pointer-events-none" />
      <div className="absolute inset-0 blob-gold opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 lg:px-12 text-center reveal reveal-hidden">
        {/* Label */}
        <div className="inline-flex items-center gap-3 mb-8">
          <div className="w-8 h-px bg-accent" />
          <span className="text-accent text-xs font-700 uppercase tracking-[0.4em]">ITDLH Godakawela</span>
          <div className="w-8 h-px bg-accent" />
        </div>

        <h2 className="text-white font-800 text-section-xl leading-tight mb-6">
          Build your future<br />
          <span className="text-accent">with ITDLH</span> Godakawela
        </h2>

        <p className="text-white/75 text-lg leading-relaxed max-w-2xl mx-auto mb-10">
          From foundational IT skills to digital learning support, we help students, teachers, and families thrive in a connected world.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <a href="tel:0452240164" className="btn-primary bg-white text-primary hover:bg-accent hover:text-white border-0">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.24h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.06 6.06l.94-.94a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            Call the Hub
          </a>
          <Link href="#contact" className="btn-outline-white">
            Book a Visit
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}