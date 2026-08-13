import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HeroSection from '@/app/components/HeroSection';
import AboutSection from '@/app/components/AboutSection';
import ProgramsSection from '@/app/components/ProgramsSection';
import StatsSection from '@/app/components/StatsSection';
import StaffSection from '@/app/components/StaffSection';
import ContactSection from '@/app/components/ContactSection';
import CTABanner from '@/app/components/CTABanner';
import ScrollRevealInit from '@/app/components/ScrollRevealInit';

export default function HomePage() {
  return (
    <>
      <ScrollRevealInit />
      <Header />
      <main>
        <HeroSection />
        <AboutSection />
        <ProgramsSection />
        <StatsSection />
        <StaffSection />
        <ContactSection />
        <CTABanner />
      </main>
      <Footer />
    </>
  );
}