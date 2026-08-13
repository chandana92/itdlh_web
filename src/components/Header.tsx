'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AppImage from '@/components/ui/AppImage';

const navLinks = [
  { href: '#about', labelEn: 'About', labelSi: 'අප ගැන' },
  { href: '#programs', labelEn: 'Programs', labelSi: 'පාඨමාලා' },
  { href: '#staff', labelEn: 'Staff', labelSi: 'කාර්ය මණ්ඩලය' },
  { href: '#contact', labelEn: 'Contact', labelSi: 'සම්බන්ධ වන්න' },
];

const languages = ['EN', 'සිංහල', 'தமிழ்'];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeLang, setActiveLang] = useState('EN');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu on scroll
  useEffect(() => {
    if (menuOpen) {
      const close = () => setMenuOpen(false);
      window.addEventListener('scroll', close, { passive: true, once: true });
      return () => window.removeEventListener('scroll', close);
    }
  }, [menuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-card/95 backdrop-blur-md border-b border-border shadow-sm'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 border border-border/50">
              <AppImage
                src="https://itdlhgodakawela.edu.lk/assets/itdlh-logo.jpg"
                alt="ITDLH Godakawela logo"
                width={40}
                height={40}
                className="w-full h-full object-cover"
                priority
              />
            </div>
            <div className="hidden sm:block">
              <div className={`font-800 text-sm leading-tight transition-colors ${scrolled ? 'text-foreground' : 'text-white'}`}>
                ITDLH ගොඩකවෙල
              </div>
              <div className={`text-xs font-500 leading-tight transition-colors ${scrolled ? 'text-muted-foreground' : 'text-white/70'}`}>
                IT &amp; Distance Learning Hub
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
            {navLinks?.map((link) => (
              <a
                key={link?.href}
                href={link?.href}
                className={`text-sm font-600 transition-colors hover:text-primary ${
                  scrolled ? 'text-foreground' : 'text-white/90 hover:text-white'
                }`}
              >
                {link?.labelEn}
                <span className={`block text-xs font-500 leading-none mt-0.5 transition-colors ${
                  scrolled ? 'text-muted-foreground' : 'text-white/50'
                }`}>
                  {link?.labelSi}
                </span>
              </a>
            ))}
          </nav>

          {/* Right side */}
          <div className="hidden lg:flex items-center gap-4">
            {/* Language switcher */}
            <div className="flex items-center gap-1">
              {languages?.map((lang, i) => (
                <React.Fragment key={lang}>
                  <button
                    onClick={() => setActiveLang(lang)}
                    className={`text-xs font-600 px-2 py-1 rounded transition-all ${
                      activeLang === lang
                        ? 'bg-primary text-primary-foreground'
                        : scrolled
                        ? 'text-muted-foreground hover:text-foreground'
                        : 'text-white/60 hover:text-white'
                    }`}
                  >
                    {lang}
                  </button>
                  {i < languages?.length - 1 && (
                    <span className={`text-xs ${scrolled ? 'text-border' : 'text-white/20'}`}>|</span>
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Phone CTA */}
            <a
              href="tel:0452240164"
              className="btn-primary text-xs py-2.5 px-5"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.24h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.06 6.06l.94-.94a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              045 224 0164
            </a>
          </div>

          {/* Mobile hamburger */}
          <button
            className={`lg:hidden w-11 h-11 flex flex-col justify-center items-center gap-1.5 rounded-xl transition-colors ${
              scrolled ? 'hover:bg-muted' : 'hover:bg-white/10'
            }`}
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <span className={`w-5 h-0.5 rounded-full transition-all duration-300 ${
              scrolled ? 'bg-foreground' : 'bg-white'
            } ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
            <span className={`w-5 h-0.5 rounded-full transition-all duration-300 ${
              scrolled ? 'bg-foreground' : 'bg-white'
            } ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`w-5 h-0.5 rounded-full transition-all duration-300 ${
              scrolled ? 'bg-foreground' : 'bg-white'
            } ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
          </button>
        </div>
      </div>
      {/* Mobile menu */}
      {menuOpen && (
        <div className="lg:hidden bg-card/98 backdrop-blur-xl border-b border-border menu-open">
          <div className="max-w-7xl mx-auto px-6 py-6 space-y-1">
            {navLinks?.map((link) => (
              <a
                key={link?.href}
                href={link?.href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between py-4 px-4 rounded-xl hover:bg-muted transition-colors group min-h-[44px]"
              >
                <div>
                  <span className="text-foreground font-600 text-base block">{link?.labelEn}</span>
                  <span className="text-muted-foreground text-xs">{link?.labelSi}</span>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground group-hover:text-primary transition-colors" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </a>
            ))}

            {/* Language switcher mobile */}
            <div className="flex items-center gap-2 pt-4 px-4">
              <span className="text-xs text-muted-foreground font-500 mr-2">Language:</span>
              {languages?.map((lang) => (
                <button
                  key={lang}
                  onClick={() => setActiveLang(lang)}
                  className={`text-xs font-600 px-3 py-1.5 rounded-lg min-h-[44px] transition-all ${
                    activeLang === lang
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <div className="pt-4 px-4">
              <a href="tel:0452240164" className="btn-primary w-full justify-center text-sm min-h-[44px]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.24h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.06 6.06l.94-.94a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
                Call 045 224 0164
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}