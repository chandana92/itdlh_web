'use client';
import React, { useState, useEffect } from 'react';
import AppImage from '@/components/ui/AppImage';
import Link from 'next/link';

interface ActiveBatch {
  id: number;
  batch_year: string;
  batch_number: string;
  label: string;
  whatsapp_link: string | null;
  is_active: number;
}

const heroSlides = [
{
  src: 'https://itdlhgodakawela.edu.lk/assets/hero-slide-1-computer-lab.jpg',
  alt: 'Computer lab interior with rows of desktop computers, dim institutional lighting, dark ceiling tiles, low-key academic environment'
},
{
  src: 'https://itdlhgodakawela.edu.lk/assets/hero-slide-2-smart-board.jpeg',
  alt: 'Smart board classroom with interactive display mounted on dark wall, subdued lighting, professional training environment'
},
{
  src: 'https://itdlhgodakawela.edu.lk/assets/hero-slide-3-school-exterior.jpg',
  alt: 'School building exterior with shaded surroundings, overcast sky, muted architectural tones, institutional facade'
}];

export default function HeroSection() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [key, setKey] = useState(0);
  const [activeBatch, setActiveBatch] = useState<ActiveBatch | null>(null);
  const [batchLoaded, setBatchLoaded] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides?.length);
      setKey((prev) => prev + 1);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch('/api/registration-batches/active')
      .then((r) => r.json())
      .then((d) => {
        if (d.success) setActiveBatch(d.data);
      })
      .catch(() => {})
      .finally(() => setBatchLoaded(true));
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{ paddingTop: '80px' }}>
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <AppImage
          key={key}
          src={heroSlides?.[activeSlide]?.src}
          alt={heroSlides?.[activeSlide]?.alt}
          fill
          priority
          className="object-cover hero-img-active"
          sizes="100vw" />
        
        {/* Dark scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/60 to-black/30" />
        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/50 to-transparent" />
      </div>
      {/* Atmospheric blobs */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 blob-green pointer-events-none z-0 opacity-40" />
      <div className="absolute bottom-1/3 right-1/3 w-80 h-80 blob-gold pointer-events-none z-0 opacity-30" />
      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 lg:px-12 py-20">
        <div className="max-w-3xl">
          {/* Eyebrow */}
          <div className="inline-flex items-center gap-3 mb-8">
            <div className="w-8 h-px bg-accent" />
            <span className="text-accent text-xs font-700 uppercase tracking-[0.3em]">
              ර/ රාහුල ජාතික පාසල, ගොඩකවෙල
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-hero-xl font-800 text-white mb-6">
            <span className="block">තාක්ෂණය සහ</span>
            <span className="block text-accent">අධ්‍යාපනය.</span>
          </h1>
          <p className="text-white/70 text-lg font-500 mb-3 tracking-wide">
            Bringing Technology and Education
          </p>
          <p className="text-white/90 text-xl font-600 mb-8">
            Closer to Godakawela.
          </p>

          {/* Description */}
          <p className="text-white/75 text-base leading-relaxed max-w-xl mb-10 font-400">
            Since 1999, ITDLH Godakawela supports the community by providing practical IT courses for O/L, A/L and school leavers, as well as ICT teacher training and smart board programs for regional schools.
          </p>

          {/* Registration Button — only shown when active batch exists */}
          {batchLoaded && activeBatch && (
            <div className="mb-6">
              <Link
                href="/register"
                className="inline-flex items-center gap-3 bg-accent text-accent-foreground hover:bg-accent/90 px-8 py-4 rounded-full font-800 text-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-accent/30 group"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
                {activeBatch.label}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:translate-x-1 transition-transform" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          )}

          {/* CTAs */}
          <div className="flex flex-wrap gap-4 mb-14">
            <a href="tel:0452240164" className="btn-primary text-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.24h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.06 6.06l.94-.94a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              අමතන්න 045 224 0164
            </a>
            <Link href="#programs" className="btn-outline-white text-sm">
              පාඨමාලා ගවේෂණය
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {/* Floating highlight badges */}
          <div className="flex flex-wrap gap-4">
            {[
            { label: 'IT', sub: 'IT Skills Training', icon: '💻' },
            { label: 'TT', sub: 'Teacher Training', icon: '📋' },
            { label: '1999', sub: 'Community Centre', icon: '🏫' }]?.
            map((item, i) =>
            <div
              key={item?.label}
              className={`glass-card rounded-2xl px-5 py-4 flex items-center gap-3 ${
              i === 0 ? 'float-a' : i === 1 ? 'float-b' : 'float-c'}`
              }>
                <span className="text-2xl" role="img" aria-label={item?.sub}>{item?.icon}</span>
                <div>
                  <div className="text-foreground font-800 text-sm">{item?.label}</div>
                  <div className="text-muted-foreground text-xs font-500">{item?.sub}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* Slide indicators */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {heroSlides?.map((_, i) =>
        <button
          key={i}
          onClick={() => {setActiveSlide(i);setKey((k) => k + 1);}}
          className={`rounded-full transition-all duration-300 ${
          i === activeSlide ?
          'bg-accent w-8 h-2' : 'bg-white/40 w-2 h-2 hover:bg-white/70'}`
          }
          aria-label={`Go to slide ${i + 1}`} />
        )}
      </div>
    </section>
  );
}
