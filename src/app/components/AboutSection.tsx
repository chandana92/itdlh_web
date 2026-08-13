import React from 'react';

const pillars = [
  {
    num: '01',
    titleSi: 'මඟ පෙන්වීමක් සහිතයි',
    titleEn: 'Guided Learning',
    descSi: 'කුඩා පන්ති සහ පුද්ගලික අවධානය සහිතව, එක් එක් ශිෂ්‍යයාගේ වේගයට ගැලපෙන ලෙස ඉගෙනුම.',
    descEn: 'Small classes and personal attention, learning adapted to each student\'s pace.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    num: '02',
    titleSi: 'ඉගෙනුමේ සෑම අදියරකටම',
    titleEn: 'For Every Stage of Learning',
    descSi: 'සා/පෙළ, උසස් පෙළ සහ පාසල් හැරගිය සිසුන් සඳහා ව්‍යුහගත පාඨමාලා.',
    descEn: 'Structured courses for O/L, A/L and school leavers, plus teacher training pathways.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    num: '03',
    titleSi: 'ගොඩකවෙලටම ආවේණිකයි',
    titleEn: 'Built for Godakawela',
    descSi: 'ප්‍රදේශයේ ප්‍රජාව තේරුම් ගත් දේශීය කණ්ඩායමක් විසින් දැරිය හැකි මිලකට සේවා සැපයීම.',
    descEn: 'Affordable services delivered by a local team that understands the community.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
];

export default function AboutSection() {
  return (
    <section id="about" className="relative overflow-hidden py-24 bg-background">
      {/* Ghost text watermark */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 pointer-events-none select-none overflow-hidden w-full flex justify-center">
        <span className="ghost-text opacity-40">ITDLH</span>
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        {/* Section header */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-16 reveal reveal-hidden">
          <div>
            <p className="text-xs font-700 uppercase tracking-[0.4em] text-primary mb-4">
              මධ්‍යස්ථානය ගැන — About the Centre
            </p>
            <h2 className="text-section-xl font-800 text-foreground leading-tight">
              One Centre.<br />
              <span className="text-primary">Every Step</span> of Your<br />
              Digital Journey.
            </h2>
          </div>
          <div className="max-w-md">
            <p className="text-muted-foreground text-base leading-relaxed">
              ITDLH Godakawela supports the regional community by providing practical IT courses for O/L, A/L and school leavers, as well as specialised ICT teacher training programs including smart board training for regional schools.
            </p>
            <p className="text-muted-foreground text-sm mt-3 font-500">
              ප්‍රජාවට එකට ඉගෙනීමට, සම්බන්ධ වීමට සහ මාර්ගගත සේවා ලබා ගැනීමට ඇති පොදු අවකාශයක්.
            </p>
          </div>
        </div>

        {/* Three pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border border border-border rounded-2xl overflow-hidden reveal reveal-hidden">
          {pillars?.map((pillar, i) => (
            <div
              key={pillar?.num}
              className="bg-card p-8 lg:p-10 flex flex-col justify-between min-h-64 relative group hover:bg-primary transition-colors duration-500"
            >
              {/* Ghost number */}
              <div className="pillar-number absolute top-4 right-4 group-hover:opacity-10 transition-opacity duration-500">
                {pillar?.num}
              </div>

              <div>
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:bg-white/20 group-hover:text-white transition-all duration-500">
                  {pillar?.icon}
                </div>
                <h3 className="text-foreground font-700 text-xl mb-1 group-hover:text-white transition-colors duration-500">
                  {pillar?.titleEn}
                </h3>
                <p className="text-primary font-600 text-sm mb-4 group-hover:text-accent transition-colors duration-500">
                  {pillar?.titleSi}
                </p>
              </div>

              <div>
                <p className="text-muted-foreground text-sm leading-relaxed mb-2 group-hover:text-white/80 transition-colors duration-500">
                  {pillar?.descEn}
                </p>
                <p className="text-muted-foreground/70 text-xs leading-relaxed group-hover:text-white/60 transition-colors duration-500">
                  {pillar?.descSi}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}