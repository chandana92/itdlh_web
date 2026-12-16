import React from 'react';

const hours = [
  { day: 'Monday – Friday', daySi: 'සඳුදා – සිකුරාදා', time: '7.30 AM – 3.00 PM', open: true },
  { day: 'Saturday', daySi: 'සෙනසුරාදා', time: 'Closed', timeSi: 'වසා ඇත', open: false },
  { day: 'Sunday & Public Holidays', daySi: 'ඉරිදා සහ රජයේ නිවාඩු දින', time: 'Closed', timeSi: 'වසා ඇත', open: false },
];

export default function ContactSection() {
  return (
    <section id="contact" className="py-24 bg-muted/30 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="mb-16 reveal reveal-hidden">
          <p className="text-xs font-700 uppercase tracking-[0.4em] text-primary mb-4">
            සම්බන්ධ වන්න — Get in Touch
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h2 className="text-section-xl font-800 text-foreground leading-tight">
              Come Visit<br />
              <span className="text-primary">or Call</span>
            </h2>
            <p className="text-muted-foreground text-base max-w-md leading-relaxed">
              Have a question about a course or training program? We&apos;re happy to help.
              <br />
              <span className="text-sm text-muted-foreground/70 mt-1 block">
                පාඨමාලාවක් හෝ පුහුණු වැඩසටහනක් පිළිබඳව ප්‍රශ්නයක් තිබේද? අපි උදව් කිරීමට සතුටුයි.
              </span>
            </p>
          </div>
        </div>

        {/* Split layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 reveal reveal-hidden">
          {/* Left — contact info (col-span-2) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Phone */}
            <div className="bg-primary rounded-2xl p-7 text-white">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.24h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.06 6.06l.94-.94a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </div>
                <span className="text-white/70 text-xs font-700 uppercase tracking-wider">දුරකථනය — Phone</span>
              </div>
              <a
                href="tel:0452240164"
                className="text-white font-800 text-3xl tracking-tight hover:text-accent transition-colors"
              >
                045 224 0164
              </a>
            </div>

            {/* Location */}
            <div className="bg-card border border-border rounded-2xl p-7">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                </div>
                <span className="text-muted-foreground text-xs font-700 uppercase tracking-wider">ස්ථානය — Location</span>
              </div>
              <p className="text-foreground font-600 text-sm leading-relaxed mb-1">
                R/ Rahula National School, Godakawela
              </p>
              <p className="text-muted-foreground text-xs leading-relaxed mb-2">
                Sabaragamuwa Province, Sri Lanka
              </p>
              <p className="text-primary/70 text-xs leading-relaxed">
                ර/ රාහුල ජාතික පාසල, ගොඩකවෙල, සබරගමුව පළාත, ශ්‍රී ලංකාව
              </p>
            </div>

            {/* Website */}
            <div className="bg-card border border-border rounded-2xl p-7">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                  </svg>
                </div>
                <span className="text-muted-foreground text-xs font-700 uppercase tracking-wider">වෙබ් අඩවිය — Website</span>
              </div>
              <a href="https://itdlhgodakawela.edu.lk" className="text-foreground font-600 text-sm hover:text-primary transition-colors">
                itdlhgodakawela.edu.lk
              </a>
              <span className="inline-flex items-center gap-1.5 mt-2 text-xs font-600 bg-green-100 text-green-800 px-3 py-1 rounded-full block w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-green-600 inline-block" />
                සජීවී වෙබ් අඩවිය — Online Portal Active
              </span>
            </div>
          </div>

          {/* Right — opening hours (col-span-3) */}
          <div className="lg:col-span-3">
            <div className="bg-card border border-border rounded-2xl p-8 h-full flex flex-col">
              <div className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-foreground font-700 text-base">Opening Hours</h3>
                  <p className="text-muted-foreground text-xs">විවෘත වේලාවන්</p>
                </div>
              </div>

              <div className="space-y-4 flex-1">
                {hours?.map((h) => (
                  <div
                    key={h?.day}
                    className={`flex items-center justify-between p-4 rounded-xl border ${
                      h?.open
                        ? 'border-primary/20 bg-primary/5' :'border-border bg-muted/30'
                    }`}
                  >
                    <div>
                      <p className={`font-600 text-sm ${h?.open ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {h?.day}
                      </p>
                      <p className="text-muted-foreground/70 text-xs mt-0.5">{h?.daySi}</p>
                    </div>
                    <div className="text-right">
                      <p className={`font-700 text-sm ${h?.open ? 'text-primary' : 'text-muted-foreground'}`}>
                        {h?.time}
                      </p>
                      {h?.timeSi && (
                        <p className="text-muted-foreground/60 text-xs mt-0.5">{h?.timeSi}</p>
                      )}
                      {h?.open && (
                        <span className="inline-flex items-center gap-1 text-xs font-600 text-primary mt-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
                          Open
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Note */}
              <div className="mt-8 pt-6 border-t border-border">
                <p className="text-muted-foreground text-xs leading-relaxed">
                  සතියේ දිනවල අප වෙත පැමිණෙන්න — Visit Us on Weekdays
                </p>
                <p className="text-muted-foreground/60 text-xs mt-1">
                  For course enquiries, call us at{' '}
                  <a href="tel:0452240164" className="text-primary font-600 hover:underline">
                    045 224 0164
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}