'use client';
import React, { useEffect, useRef, useState } from 'react';

const stats = [
  {
    value: 1999,
    suffix: '',
    label: 'Established in Godakawela',
    labelSi: 'ගොඩකවෙලේ ආරම්භ කරන ලදී',
    prefix: '',
    isYear: true,
  },
  {
    value: 8588,
    suffix: '+',
    label: 'Students Trained',
    labelSi: 'පුහුණු කළ සිසුන්',
    prefix: '',
    isYear: false,
  },
  {
    value: 6,
    suffix: '',
    label: 'Courses & Training Programs',
    labelSi: 'පාඨමාලා සහ පුහුණු වැඩසටහන්',
    prefix: '',
    isYear: false,
  },
  {
    value: 100,
    suffix: '%',
    label: 'Community Focused',
    labelSi: 'ප්‍රජා කේන්ද්‍රීයයි',
    prefix: '',
    isYear: false,
  },
];

function useCountUp(target: number, duration: number, active: boolean) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, active]);
  return count;
}

function StatItem({ stat, active }: { stat: typeof stats[0]; active: boolean }) {
  const count = useCountUp(stat.value, 1800, active);
  const display = stat.isYear ? stat.value.toString() : count.toLocaleString();
  return (
    <div className="flex flex-col items-center text-center px-8 py-10 relative group">
      <div className="stat-number text-primary-foreground font-800 mb-2 count-pulse">
        {stat.prefix}{display}{stat.suffix}
      </div>
      <div className="text-primary-foreground/90 font-600 text-sm mb-1">{stat.label}</div>
      <div className="text-primary-foreground/60 text-xs font-500">{stat.labelSi}</div>
      {/* Divider (except last) */}
      <div className="absolute right-0 top-1/4 bottom-1/4 w-px bg-white/10 hidden md:block last:hidden" />
    </div>
  );
}

export default function StatsSection() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setActive(true); observer.disconnect(); } },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="py-0 relative overflow-hidden" ref={ref}>
      <div className="bg-primary relative overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-white/5 -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-white/5 translate-x-1/3 translate-y-1/3 pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
          {/* Section label */}
          <div className="pt-12 pb-4 text-center">
            <p className="text-white/50 text-xs font-700 uppercase tracking-[0.5em]">
              Our Impact — අපගේ බලපෑම
            </p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/10">
            {stats.map((stat) => (
              <StatItem key={stat.label} stat={stat} active={active} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}