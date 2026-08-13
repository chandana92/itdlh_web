import React from 'react';
import Link from 'next/link';
import AppImage from '@/components/ui/AppImage';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        {/* Pattern 1: Linear Single-Row */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo + brand */}
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-border flex-shrink-0">
              <AppImage
                src="https://itdlhgodakawela.edu.lk/assets/itdlh-logo.jpg"
                alt="ITDLH Godakawela logo"
                width={32}
                height={32}
                className="w-full h-full object-cover" />
              
            </div>
            <span className="text-foreground font-700 text-sm">ITDLH ගොඩකවෙල</span>
          </Link>

          {/* Nav links */}
          <nav className="flex flex-wrap justify-center items-center gap-x-8 gap-y-2" aria-label="Footer navigation">
            {[
            { href: '#about', label: 'About' },
            { href: '#programs', label: 'Programs' },
            { href: '#staff', label: 'Staff' },
            { href: '#contact', label: 'Contact' }]?.
            map((link) =>
            <a
              key={link?.href}
              href={link?.href}
              className="text-muted-foreground hover:text-foreground transition-colors text-sm font-500 min-h-[44px] flex items-center">
              
                {link?.label}
              </a>
            )}
          </nav>

          {/* Copyright + legal */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors font-500 min-h-[44px] flex items-center">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors font-500 min-h-[44px] flex items-center">Terms</a>
            <span className="font-500">© 2026 ITDLH Godakawela</span>
          </div>
        </div>
      </div>
    </footer>);

}