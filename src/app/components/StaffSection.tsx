import React from 'react';

const management = [
  {
    name: 'Mrs. B.R. Maheshika Galwattha',
    role: 'Manager',
    roleSi: 'කළමනාකාරිණී',
    detail: 'Deputy Zonal Director, Embilipitiya Zone',
    detailSi: 'නියෝජ්‍ය කලාප අධ්‍යක්ෂ, ඇඹිලිපිටිය කලාපය',
    initials: 'MG',
    highlight: true,
  },
];

const academicStaff = [
  { name: 'Mr. B.L. Sarath Chandra Kumara', credentials: 'B.Sc, PGDE', initials: 'SK' },
  { name: 'Mr. S.C. Jayawickrama', credentials: 'B.Sc, PGDE', initials: 'SJ' },
  { name: 'Mrs. M.G. Chathurika M. Gamage', credentials: 'BIT, PGDE', initials: 'CG' },
];

const nonAcademicStaff = [
  { name: 'Mrs. Imalka Iloshini Kannagara', initials: 'IK' },
  { name: 'Mrs. G. Srimali Maduwanthi', initials: 'SM' },
  { name: 'Mrs. B.B. Ayesha Kulathunga', initials: 'AK' },
  { name: 'Mrs. Chathurika Hewage', initials: 'CH' },
];

export default function StaffSection() {
  return (
    <section id="staff" className="py-24 bg-background relative overflow-hidden">
      {/* Ghost text */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none select-none overflow-hidden w-full flex justify-center">
        <span className="ghost-text opacity-30">STAFF</span>
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
        {/* Header */}
        <div className="mb-16 reveal reveal-hidden">
          <p className="text-xs font-700 uppercase tracking-[0.4em] text-primary mb-4">
            අපගේ කණ්ඩායම — Our Team
          </p>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h2 className="text-section-xl font-800 text-foreground leading-tight">
              Meet the<br />
              <span className="text-primary">Staff</span>
            </h2>
            <p className="text-muted-foreground text-base leading-relaxed max-w-md">
              Professionals dedicated to bringing technology and education closer to the community.
              <br />
              <span className="text-sm text-muted-foreground/70">
                තාක්ෂණය සහ අධ්‍යාපනය ප්‍රජාව වෙත සමීප කිරීමට කැපවී සිටින වෘත්තිකයන්.
              </span>
            </p>
          </div>
        </div>

        {/* Management */}
        <div className="mb-12 reveal reveal-hidden">
          <p className="text-xs font-700 uppercase tracking-[0.35em] text-muted-foreground mb-6">
            කළමනාකාරීත්වය — Management
          </p>
          {management?.map((person) => (
            <div
              key={person?.name}
              className="bg-primary rounded-2xl p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6"
            >
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-white font-800 text-xl flex-shrink-0">
                {person?.initials}
              </div>
              <div className="flex-1">
                <h3 className="text-white font-700 text-xl mb-1">{person?.name}</h3>
                <p className="text-accent font-700 text-sm mb-1">
                  {person?.role} — {person?.roleSi}
                </p>
                <p className="text-white/70 text-sm">{person?.detail}</p>
                <p className="text-white/50 text-xs mt-1">{person?.detailSi}</p>
              </div>
              <div className="hidden sm:block">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-white/60" aria-hidden="true">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Academic & Non-Academic split */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 reveal reveal-hidden">
          {/* Academic */}
          <div>
            <p className="text-xs font-700 uppercase tracking-[0.35em] text-muted-foreground mb-6">
              අධ්‍යයන කාර්ය මණ්ඩලය — Academic Staff
            </p>
            <div className="space-y-3">
              {academicStaff?.map((person) => (
                <div key={person?.name} className="staff-card flex items-center gap-4">
                  <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-700 text-sm flex-shrink-0">
                    {person?.initials}
                  </div>
                  <div>
                    <p className="text-foreground font-600 text-sm">{person?.name}</p>
                    <p className="text-primary text-xs font-600 mt-0.5">{person?.credentials}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Non-Academic */}
          <div>
            <p className="text-xs font-700 uppercase tracking-[0.35em] text-muted-foreground mb-6">
              අනධ්‍යයන කාර්ය මණ්ඩලය — Non-Academic Staff
            </p>
            <div className="space-y-3">
              {nonAcademicStaff?.map((person) => (
                <div key={person?.name} className="staff-card flex items-center gap-4">
                  <div className="w-11 h-11 rounded-full bg-muted flex items-center justify-center text-muted-foreground font-700 text-sm flex-shrink-0">
                    {person?.initials}
                  </div>
                  <p className="text-foreground font-600 text-sm">{person?.name}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}