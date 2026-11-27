import React, { useState, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SCHOOL_INFO } from '../data/content';
import { 
  Building2, Compass, Target, ShieldCheck, 
  Quote, Edit3, CheckCircle, Sparkles, Award, 
  Phone, ArrowRight, UserCheck, CheckCircle2 
} from 'lucide-react';

export const AboutSection: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'overview' | 'principal' | 'vision'>('overview');

  // Interactive 3D Tilt state for the Manager's Levitating Card
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [isHovering, setIsHovering] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = -((y - centerY) / centerY) * 8;
    const tiltY = ((x - centerX) / centerX) * 8;

    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setTilt({ x: tiltX, y: tiltY });
    setGlare({ x: glareX, y: glareY, opacity: 0.22 });
    setIsHovering(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setTilt({ x: 0, y: 0 });
    setGlare(prev => ({ ...prev, opacity: 0 }));
  };

  // Zero-gravity drifting background miniature particles
  const particles = [
    { left: '6%', size: 'w-2 h-2', bg: 'bg-amber-400', duration: '11s', delay: '0s', type: 'dot', anim: 'particle-drift-up' },
    { left: '14%', size: 'w-3 h-3', bg: 'bg-amber-300/80', duration: '15s', delay: '2.5s', type: 'leaf', anim: 'particle-drift-sway' },
    { left: '24%', size: 'w-1.5 h-1.5', bg: 'bg-saffron-400', duration: '9s', delay: '1s', type: 'dot', anim: 'particle-drift-up' },
    { left: '38%', size: 'w-2 h-2', bg: 'bg-amber-400/90', duration: '13s', delay: '3s', type: 'sparkle', anim: 'particle-drift-up' },
    { left: '55%', size: 'w-2 h-2', bg: 'bg-yellow-300/80', duration: '12s', delay: '2s', type: 'dot', anim: 'particle-drift-sway' },
    { left: '72%', size: 'w-3 h-3', bg: 'bg-amber-400/75', duration: '16s', delay: '5s', type: 'leaf', anim: 'particle-drift-up' },
    { left: '86%', size: 'w-3.5 h-3.5', bg: 'bg-amber-300/70', duration: '18s', delay: '1.5s', type: 'leaf', anim: 'particle-drift-up' },
    { left: '94%', size: 'w-2 h-2', bg: 'bg-saffron-300', duration: '10s', delay: '3.5s', type: 'sparkle', anim: 'particle-drift-sway' },
  ];

  return (
    <section id="about" className="py-16 md:py-24 bg-white text-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 bg-saffron-50 text-saffron-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 border border-saffron-200">
            <Building2 className="w-3.5 h-3.5 text-saffron-600" />
            <span>{t('About Our Institution', 'हमारे विद्यालय के बारे में')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
            {t('Dedicated to Academic Discipline & Holistic Growth', 'अनुशासन, संस्कार एवं उच्च शिक्षा का केंद्र')}
          </h2>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            {t(
              'Serving students from Nursery to Class 12 in Karanpur, Azamgarh with dedicated guidance and foundational excellence.',
              'करनपुर, आज़मगढ़ में नर्सरी से 12वीं तक के विद्यार्थियों को उच्च गुणवत्ता और नैतिक मूल्यों से परिपूर्ण शिक्षा।'
            )}
          </p>
        </div>

        {/* ========================================================================= */}
        {/* DEDICATED SUBSECTION: संदेश प्रबंधक की ओर से / Manager's Message & Desk    */}
        {/* ========================================================================= */}
        <div 
          id="manager-message" 
          className="mb-20 rounded-3xl bg-gradient-to-b from-navy-950 via-[#071731] to-navy-950 text-white p-6 sm:p-10 lg:p-12 relative overflow-hidden shadow-2xl border border-navy-800"
        >
          {/* Zero-Gravity Floating Background Particles */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
            <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
            
            {particles.map((p, idx) => (
              <div
                key={idx}
                className={`absolute bottom-0 pointer-events-none ${p.size} ${p.bg} rounded-full blur-[0.5px]`}
                style={{
                  left: p.left,
                  animation: `${p.anim} ${p.duration} ease-in-out infinite`,
                  animationDelay: p.delay,
                }}
              >
                {p.type === 'leaf' && (
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full text-amber-300/60 rotate-45">
                    <path d="M17 8C8 10 5.9 16.17 3.82 21.34L5.71 22l1-2.3A4.49 4.49 0 008 20C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z"/>
                  </svg>
                )}
                {p.type === 'sparkle' && (
                  <span className="block w-full h-full text-amber-200 text-[10px] leading-none animate-pulse">✦</span>
                )}
              </div>
            ))}
          </div>

          <div className="relative z-10">
            {/* Subsection Badge */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-5 border-b border-navy-800/80">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/20 via-saffron-500/20 to-amber-500/20 text-amber-300 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-amber-400/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
                <span>{t("Manager's Message", 'संदेश प्रबंधक की ओर से')}</span>
              </div>
              <span className="text-xs text-slate-400">
                {t('Leadership & Vision for Karanpur, Azamgarh', 'संस्थापक एवं प्रबंधक का संदेश')}
              </span>
            </div>

            {/* Grid Layout: Floating Anti-Gravity Card (Left) + Visionary Text & Action (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              
              {/* Left Column: Levitating Anti-Gravity Card with Interactive 3D Tilt */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center">
                
                {/* Float Container: Driven by CSS @keyframes antigravity-float */}
                <div className="relative w-full max-w-xs sm:max-w-sm animate-antigravity">
                  
                  {/* Soft Pulsing Cosmic Aura behind card */}
                  <div className="absolute -inset-3 bg-gradient-to-tr from-amber-500/25 via-saffron-500/20 to-sky-500/20 rounded-3xl blur-2xl animate-aura-pulse pointer-events-none" />

                  {/* Interactive 3D Tilt Card with cursor parallax */}
                  <div
                    ref={cardRef}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    className="relative bg-gradient-to-b from-navy-900/90 via-navy-900/95 to-navy-950/95 rounded-3xl p-4 sm:p-5 border-2 border-amber-400/40 shadow-2xl backdrop-blur-xl transition-transform duration-200 ease-out cursor-pointer select-none group"
                    style={{
                      transform: isHovering 
                        ? `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.025, 1.025, 1.025)` 
                        : 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
                      transformStyle: 'preserve-3d',
                      boxShadow: isHovering
                        ? '0 30px 60px -12px rgba(245, 158, 11, 0.25), 0 18px 36px -18px rgba(0, 0, 0, 0.7)'
                        : '0 20px 45px -10px rgba(0, 0, 0, 0.6), 0 0 30px rgba(245, 158, 11, 0.15)',
                    }}
                  >
                    {/* Specular Interactive Sheen */}
                    <div
                      className="absolute inset-0 rounded-3xl pointer-events-none transition-opacity duration-300 z-30"
                      style={{
                        background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.22), transparent 55%)`,
                        opacity: glare.opacity,
                      }}
                    />

                    {/* Portrait Frame */}
                    <div className="relative rounded-2xl overflow-hidden aspect-[3/4] bg-navy-950 border border-amber-400/30 shadow-inner">
                      <img
                        src="/images/owner_portrait.jpg"
                        alt="श्री शशि प्रकाश यादव - Owner / Manager"
                        className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />

                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-transparent pointer-events-none" />

                      {/* Top Badges */}
                      <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5 bg-navy-950/85 backdrop-blur-md text-amber-300 text-[10px] sm:text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border border-amber-400/40 shadow-lg">
                        <Award className="w-3.5 h-3.5 text-amber-400" />
                        <span>{t('Managing Director', 'मैनेजिंग डायरेक्टर')}</span>
                      </div>

                      {/* Bottom Banner on Image */}
                      <div className="absolute bottom-2.5 left-2.5 right-2.5 z-20 text-center">
                        <div className="inline-block bg-amber-500/90 text-navy-950 font-black text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded shadow">
                          {t('Founder & Pillar of the College', 'संस्थापक एवं प्रेरणास्रोत')}
                        </div>
                      </div>
                    </div>

                    {/* Card Information Details */}
                    <div className="mt-3.5 text-center px-2">
                      <h3 className="text-lg sm:text-xl font-black text-white tracking-wide flex items-center justify-center gap-1.5">
                        <span>{t(SCHOOL_INFO.managerDesk.nameEn, SCHOOL_INFO.managerDesk.nameHi)}</span>
                        <UserCheck className="w-4 h-4 text-amber-400 shrink-0" />
                      </h3>

                      <p className="text-xs font-bold text-amber-300 mt-0.5">
                        {t(SCHOOL_INFO.managerDesk.roleEn, SCHOOL_INFO.managerDesk.roleHi)}
                      </p>
                      
                      <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                        {t(SCHOOL_INFO.managerDesk.collegeEn, SCHOOL_INFO.managerDesk.collegeHi)}
                      </p>

                      <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>{t('Hover for 3D levitation tilt', '3D फ्लोट और टिल्ट प्रभाव')}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Synchronized Levitating Shadow beneath the card */}
                <div className="w-48 sm:w-56 h-4 mt-3 rounded-[100%] bg-amber-500/20 blur-md animate-shadow-breathe mx-auto" />
                <div className="w-56 sm:w-68 h-2.5 -mt-3 rounded-[100%] bg-black/60 blur-lg animate-shadow-breathe mx-auto" />
              </div>

              {/* Right Column: Inspirational Quote, Message, Pillars, and Contact */}
              <div className="lg:col-span-7 space-y-5">
                
                {/* Quote Callout Banner */}
                <div className="relative bg-gradient-to-r from-amber-500/15 via-saffron-500/10 to-transparent border-l-4 border-amber-400 p-4 sm:p-5 rounded-r-2xl backdrop-blur-sm">
                  <Quote className="w-7 h-7 text-amber-400/50 absolute top-2.5 right-3 pointer-events-none" />
                  <p className="text-sm sm:text-base font-bold text-amber-200 italic leading-relaxed">
                    "{t(SCHOOL_INFO.managerDesk.quoteEn, SCHOOL_INFO.managerDesk.quoteHi)}"
                  </p>
                  <span className="block mt-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
                    — {t(SCHOOL_INFO.managerDesk.nameEn, SCHOOL_INFO.managerDesk.nameHi)} ({t('Owner / Manager', 'प्रबंधक / संचालक')})
                  </span>
                </div>

                {/* Manager's Detailed Message */}
                <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
                  {t(SCHOOL_INFO.managerDesk.messageEn, SCHOOL_INFO.managerDesk.messageHi)}
                </p>

                {/* Core Pillars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {SCHOOL_INFO.managerDesk.keyPillars.map((pillar, idx) => (
                    <div 
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-navy-900/60 border border-slate-800/80 hover:border-amber-400/50 transition-colors"
                    >
                      <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                      <h4 className="text-xs font-bold text-slate-100">
                        {t(pillar.en, pillar.hi)}
                      </h4>
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-3">
                  <a
                    href={`tel:${SCHOOL_INFO.contact.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-saffron-500 hover:from-amber-400 hover:to-saffron-400 text-navy-950 font-black px-4 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all active:scale-95"
                  >
                    <Phone className="w-4 h-4 text-navy-950 shrink-0" />
                    <span>{t('Contact Manager Office', 'प्रबंधक कार्यालय संपर्क')}: {SCHOOL_INFO.contact.phone}</span>
                  </a>

                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 bg-navy-900 hover:bg-navy-800 text-amber-300 hover:text-white border border-amber-400/30 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all"
                  >
                    <span>{t('Send Query', 'पूछताछ भेजें')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>

              </div>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* SUBSECTION: Tab Navigation for School Overview, Principal, Vision & Mission */}
        {/* ========================================================================= */}
        <div className="flex justify-center mb-10">
          <div className="inline-flex p-1.5 bg-slate-100 rounded-xl border border-slate-200 shadow-inner flex-wrap justify-center gap-1">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'overview'
                  ? 'bg-navy-900 text-amber-300 shadow-md'
                  : 'text-slate-700 hover:text-navy-900'
              }`}
            >
              {t('School Overview', 'विद्यालय परिचय')}
            </button>
            <button
              onClick={() => setActiveTab('principal')}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'principal'
                  ? 'bg-navy-900 text-amber-300 shadow-md'
                  : 'text-slate-700 hover:text-navy-900'
              }`}
            >
              {t("Principal's Desk", 'प्रधानाचार्य संदेश')}
            </button>
            <button
              onClick={() => setActiveTab('vision')}
              className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'vision'
                  ? 'bg-navy-900 text-amber-300 shadow-md'
                  : 'text-slate-700 hover:text-navy-900'
              }`}
            >
              {t('Vision & Mission', 'दृष्टिकोण एवं लक्ष्य')}
            </button>
          </div>
        </div>

        {/* Tab 1: School Overview & History */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="border-l-4 border-amber-500 pl-4 py-1">
                <span className="text-xs uppercase font-bold tracking-wider text-saffron-700">
                  {t('Legacy & Purpose', 'परंपरा और उद्देश्य')}
                </span>
                <h3 className="text-2xl font-bold text-navy-900 mt-1">
                  {t(SCHOOL_INFO.nameEn, SCHOOL_INFO.nameHi)}
                </h3>
                <p className="text-sm font-semibold text-slate-500">
                  {t(SCHOOL_INFO.locationEn, SCHOOL_INFO.locationHi)}
                </p>
              </div>

              <p className="text-slate-700 leading-relaxed text-base">
                {t(SCHOOL_INFO.aboutSchool.introEn, SCHOOL_INFO.aboutSchool.introHi)}
              </p>

              {/* Verified / Editable Notice Box */}
              <div className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-4 text-xs sm:text-sm text-amber-900 flex items-start gap-3">
                <Edit3 className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block text-amber-950">
                    {t('Administrative Note / Records', 'प्रशासनिक सूचना / अभिलेख')}
                  </span>
                  <span>
                    {t(SCHOOL_INFO.aboutSchool.historyPlaceholderEn, SCHOOL_INFO.aboutSchool.historyPlaceholderHi)}
                  </span>
                </div>
              </div>

              {/* 4 Pillars of Values */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {SCHOOL_INFO.aboutSchool.values.map((val, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-amber-400 hover:shadow-subtle transition-all">
                    <div className="flex items-center gap-2 mb-1.5">
                      <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
                      <h4 className="font-bold text-navy-900 text-sm">
                        {t(val.titleEn, val.titleHi)}
                      </h4>
                    </div>
                    <p className="text-xs text-slate-600 leading-normal">
                      {t(val.descEn, val.descHi)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Classroom / Campus presentation */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-card-hover border-4 border-slate-100">
                <img
                  src="/images/classroom.jpg"
                  alt="Classroom at Shri Balwar Gramin Inter College"
                  className="w-full h-80 sm:h-96 object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                  <span className="bg-amber-500 text-navy-950 text-[11px] font-black uppercase px-2 py-0.5 rounded w-max mb-2">
                    {t('Nursery to Class 12', 'नर्सरी से 12वीं')}
                  </span>
                  <h4 className="text-lg font-bold">
                    {t('Focused Classroom Learning', 'अनुशासित पठन-पाठन')}
                  </h4>
                  <p className="text-xs text-slate-200 mt-1">
                    {t('Individual attention and encouraging environment for students of all age groups.', 'प्रत्येक छात्र पर व्यक्तिगत ध्यान एवं उत्साहवर्धक वातावरण।')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Principal's Desk */}
        {activeTab === 'principal' && (
          <div className="max-w-4xl mx-auto bg-gradient-to-br from-navy-900 via-navy-950 to-navy-900 text-white rounded-3xl p-6 sm:p-10 shadow-elevated relative overflow-hidden border border-navy-800">
            {/* Background pattern */}
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <Quote className="w-48 h-48 text-amber-400" />
            </div>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-4 text-center">
                <div className="w-36 h-36 mx-auto rounded-2xl bg-gradient-to-tr from-amber-500 to-saffron-600 p-1 shadow-lg">
                  <div className="w-full h-full bg-navy-800 rounded-[14px] flex flex-col items-center justify-center p-3 text-center border border-navy-700">
                    <Quote className="w-10 h-10 text-amber-400 mb-2" />
                    <span className="text-xs text-amber-200 font-bold uppercase tracking-wider">
                      {t("Principal's Desk", 'प्रधानाचार्य संदेश')}
                    </span>
                  </div>
                </div>
                <h4 className="text-lg font-bold text-amber-300 mt-4">
                  {t(SCHOOL_INFO.principalDesk.nameEn, SCHOOL_INFO.principalDesk.nameHi)}
                </h4>
                <p className="text-xs text-slate-300">
                  {t(SCHOOL_INFO.principalDesk.designationEn, SCHOOL_INFO.principalDesk.designationHi)}
                </p>
                <div className="mt-3 inline-flex items-center gap-1 text-[11px] bg-navy-800 text-amber-300 px-3 py-1 rounded-full border border-navy-700">
                  <Edit3 className="w-3 h-3" />
                  <span>{t('Editable Placeholder', 'संपादन योग्य')}</span>
                </div>
              </div>

              <div className="md:col-span-8 space-y-4">
                <h3 className="text-2xl font-black text-amber-400">
                  {t('Guiding Every Child Towards Character & Excellence', 'विद्यार्थियों का सर्वांगीण चरित्र निर्माण')}
                </h3>
                <p className="text-slate-200 text-base leading-relaxed italic">
                  "{t(SCHOOL_INFO.principalDesk.messageEn, SCHOOL_INFO.principalDesk.messageHi)}"
                </p>

                <div className="pt-4 border-t border-navy-800 flex flex-wrap gap-4 text-xs text-amber-200">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>{t('Moral & Ethical Values', 'नैतिक व चारित्रिक मूल्य')}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>{t('Board Examination Mastery', 'बोर्ड परीक्षा में सफलता')}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>{t('Parent Collaboration', 'अभिभावक समन्वय')}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Vision & Mission */}
        {activeTab === 'vision' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Vision Card */}
            <div className="bg-gradient-to-br from-slate-50 to-amber-50/30 p-8 rounded-2xl border border-amber-200/60 shadow-sm relative overflow-hidden group hover:shadow-elevated transition-all">
              <div className="w-12 h-12 rounded-xl bg-amber-500 text-navy-950 flex items-center justify-center font-bold mb-5 shadow-md">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-navy-900 mb-3">
                {t('Our Vision', 'हमारा दृष्टिकोण')}
              </h3>
              <p className="text-slate-700 leading-relaxed text-base">
                {t(SCHOOL_INFO.aboutSchool.visionEn, SCHOOL_INFO.aboutSchool.visionHi)}
              </p>
              <ul className="mt-5 space-y-2 text-xs sm:text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  {t('Nurturing intellectual and ethical curiosity', 'बौद्धिक एवं नैतिक जिज्ञासा को प्रोत्साहन')}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                  {t('Empowering youth from rural backgrounds', 'ग्रामीण पृष्ठभूमि के युवाओं का सशक्तिकरण')}
                </li>
              </ul>
            </div>

            {/* Mission Card */}
            <div className="bg-gradient-to-br from-slate-50 to-sky-50/30 p-8 rounded-2xl border border-sky-200/60 shadow-sm relative overflow-hidden group hover:shadow-elevated transition-all">
              <div className="w-12 h-12 rounded-xl bg-navy-800 text-amber-400 flex items-center justify-center font-bold mb-5 shadow-md">
                <Target className="w-6 h-6" />
              </div>
              <h3 className="text-2xl font-bold text-navy-900 mb-3">
                {t('Our Mission', 'हमारा लक्ष्य')}
              </h3>
              <p className="text-slate-700 leading-relaxed text-base">
                {t(SCHOOL_INFO.aboutSchool.missionEn, SCHOOL_INFO.aboutSchool.missionHi)}
              </p>
              <ul className="mt-5 space-y-2 text-xs sm:text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-navy-800"></span>
                  {t('Continuous quality enhancement from Nursery to 12th', 'नर्सरी से 12वीं तक गुणवत्ता संवर्धन')}
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-navy-800"></span>
                  {t('Affordable education accessible to every family', 'प्रत्येक परिवार के लिए सुलभ एवं सस्ती शिक्षा')}
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
