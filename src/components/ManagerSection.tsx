import React, { useState, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SCHOOL_INFO } from '../data/content';
import { 
  Sparkles, Award, Quote, Phone, Mail, 
  CheckCircle2, ArrowRight, UserCheck
} from 'lucide-react';

export const ManagerSection: React.FC = () => {
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);
  
  // Interactive 3D Tilt state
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

    // Subtle 3D tilt angles (bounded within -8 to +8 degrees for a refined feel)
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

  // Pre-configured floating zero-gravity particles with varied drift timings & trajectories
  const particles = [
    { left: '6%', size: 'w-2 h-2', bg: 'bg-amber-400', duration: '11s', delay: '0s', type: 'dot', anim: 'particle-drift-up' },
    { left: '14%', size: 'w-3 h-3', bg: 'bg-amber-300/80', duration: '15s', delay: '2.5s', type: 'leaf', anim: 'particle-drift-sway' },
    { left: '22%', size: 'w-1.5 h-1.5', bg: 'bg-saffron-400', duration: '9s', delay: '1s', type: 'dot', anim: 'particle-drift-up' },
    { left: '30%', size: 'w-2.5 h-2.5', bg: 'bg-yellow-200/70', duration: '18s', delay: '4s', type: 'leaf', anim: 'particle-drift-sway' },
    { left: '42%', size: 'w-2 h-2', bg: 'bg-amber-400/90', duration: '13s', delay: '3s', type: 'sparkle', anim: 'particle-drift-up' },
    { left: '54%', size: 'w-1.5 h-1.5', bg: 'bg-amber-300', duration: '8.5s', delay: '0.8s', type: 'dot', anim: 'particle-drift-sway' },
    { left: '62%', size: 'w-3 h-3', bg: 'bg-amber-400/75', duration: '16s', delay: '5s', type: 'leaf', anim: 'particle-drift-up' },
    { left: '73%', size: 'w-2 h-2', bg: 'bg-yellow-300/80', duration: '12s', delay: '2s', type: 'dot', anim: 'particle-drift-sway' },
    { left: '84%', size: 'w-3.5 h-3.5', bg: 'bg-amber-300/70', duration: '19s', delay: '1.5s', type: 'leaf', anim: 'particle-drift-up' },
    { left: '92%', size: 'w-2 h-2', bg: 'bg-saffron-300', duration: '10s', delay: '3.5s', type: 'sparkle', anim: 'particle-drift-sway' },
    { left: '18%', size: 'w-1.5 h-1.5', bg: 'bg-amber-200', duration: '14s', delay: '6s', type: 'dot', anim: 'particle-drift-up' },
    { left: '78%', size: 'w-2 h-2', bg: 'bg-amber-400/85', duration: '12.5s', delay: '4.5s', type: 'dot', anim: 'particle-drift-sway' },
  ];

  return (
    <section 
      id="manager" 
      className="relative py-20 sm:py-28 bg-gradient-to-b from-navy-950 via-[#071731] to-navy-950 text-white overflow-hidden"
    >
      {/* Zero-Gravity Floating Background Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {/* Subtle radial ambient glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[32rem] h-[32rem] bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Floating miniature particles (dots, sparkles, tiny leaves) */}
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Pill & Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500/20 via-saffron-500/20 to-amber-500/20 text-amber-300 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-4 border border-amber-400/30 backdrop-blur-sm shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span>{t("Founder & Manager's Vision", 'प्रबंधक एवं संस्थापक का संदेश')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
            {t('Guiding Rural Youth Towards Boundless Heights', 'ग्रामीण प्रतिभाओं के सर्वांगीण विकास का संकल्प')}
          </h2>

          <p className="mt-4 text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {t(
              'Under the dedicated stewardship of our Owner & Manager, Shri Shashi Prakash Yadav, Shri Balwar Gramin Inter College is transforming rural education with academic excellence and moral leadership.',
              'श्री बालवर ग्रामीण इंटर कॉलेज, करनपुर, आज़मगढ़ के संस्थापक व प्रबंधक श्री शशि प्रकाश यादव के कुशल नेतृत्व में विद्यालय अनुशासन, संस्कार और आधुनिक शिक्षा का नया कीर्तिमान स्थापित कर रहा है।'
            )}
          </p>
        </div>

        {/* Main Content Grid: Anti-Gravity Card (Left/Col-5) + Visionary Message (Right/Col-7) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          
          {/* ========================================================= */}
          {/* LEFT: FLOATING ANTI-GRAVITY PORTRAIT CARD & DYNAMIC SHADOW */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            
            {/* Float Container: Driven by CSS @keyframes antigravity-float */}
            <div className="relative w-full max-w-sm sm:max-w-md animate-antigravity">
              
              {/* Soft Pulsing Cosmic Aura behind the card */}
              <div className="absolute -inset-2 sm:-inset-4 bg-gradient-to-tr from-amber-500/25 via-saffron-500/20 to-sky-500/20 rounded-3xl blur-2xl animate-aura-pulse pointer-events-none" />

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
                {/* Specular Interactive Sheen / Glare that tracks cursor */}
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
                    alt="श्री शशि प्रकाश यादव - Owner & Manager, Shri Balwar Gramin Inter College"
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => {
                      // Fallback if needed
                      (e.target as HTMLImageElement).src = '/owner_portrait.jpg';
                    }}
                  />

                  {/* Gradient bottom overlay on image */}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/20 to-transparent pointer-events-none" />

                  {/* Top Floating Badge on Photo */}
                  <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 bg-navy-950/85 backdrop-blur-md text-amber-300 text-[11px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-amber-400/40 shadow-lg">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t('Managing Director', 'मैनेजिंग डायरेक्टर')}</span>
                  </div>

                  {/* Anti-Gravity Tag */}
                  <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-amber-500/20 backdrop-blur-md text-amber-300 text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-amber-400/30">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>{t('Leadership', 'संस्थापक')}</span>
                  </div>

                  {/* Bottom Text Over Image */}
                  <div className="absolute bottom-3 left-3 right-3 z-20 text-center">
                    <div className="inline-block bg-amber-500/90 text-navy-950 font-black text-[11px] uppercase tracking-wider px-3 py-0.5 rounded shadow">
                      {t('Founder & Pillar of the College', 'संस्थापक एवं प्रेरणास्रोत')}
                    </div>
                  </div>
                </div>

                {/* Card Information Details */}
                <div className="mt-4 text-center px-2">
                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-wide flex items-center justify-center gap-2">
                    <span>{t(SCHOOL_INFO.managerDesk.nameEn, SCHOOL_INFO.managerDesk.nameHi)}</span>
                    <UserCheck className="w-5 h-5 text-amber-400 shrink-0" />
                  </h3>

                  <p className="text-xs sm:text-sm font-bold text-amber-300 mt-1">
                    {t(SCHOOL_INFO.managerDesk.roleEn, SCHOOL_INFO.managerDesk.roleHi)}
                  </p>
                  
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                    {t(SCHOOL_INFO.managerDesk.collegeEn, SCHOOL_INFO.managerDesk.collegeHi)}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {t('Karanpur, Azamgarh (U.P.)', 'करनपुर, आज़मगढ़ (उ.प्र.)')}
                  </p>

                  {/* Interactive Micro-Hint */}
                  <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-center gap-1.5 text-[10px] text-slate-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{t('Hover or move cursor for 3D levitation tilt', '3D फ्लोट और टिल्ट प्रभाव देखने हेतु कर्सर घुमाएं')}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Synchronized Levitating Shadow beneath the card */}
            <div className="w-52 sm:w-64 h-5 mt-4 rounded-[100%] bg-amber-500/20 blur-md animate-shadow-breathe mx-auto" />
            <div className="w-64 sm:w-80 h-3 -mt-3.5 rounded-[100%] bg-black/60 blur-lg animate-shadow-breathe mx-auto" />
          </div>

          {/* ========================================================= */}
          {/* RIGHT: VISIONARY MESSAGE, PILLARS, AND CONTACT ACTION     */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Quote Callout Banner */}
            <div className="relative bg-gradient-to-r from-amber-500/15 via-saffron-500/10 to-transparent border-l-4 border-amber-400 p-5 sm:p-6 rounded-r-2xl backdrop-blur-sm">
              <Quote className="w-8 h-8 text-amber-400/50 absolute top-3 right-4 pointer-events-none" />
              <p className="text-base sm:text-lg font-bold text-amber-200 italic leading-relaxed">
                "{t(SCHOOL_INFO.managerDesk.quoteEn, SCHOOL_INFO.managerDesk.quoteHi)}"
              </p>
              <span className="block mt-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
                — {t(SCHOOL_INFO.managerDesk.nameEn, SCHOOL_INFO.managerDesk.nameHi)} ({t('Owner / Manager', 'प्रबंधक / संचालक')})
              </span>
            </div>

            {/* In-depth Manager's Message */}
            <div className="space-y-4 text-slate-200 text-sm sm:text-base leading-relaxed">
              <p>
                {t(SCHOOL_INFO.managerDesk.messageEn, SCHOOL_INFO.managerDesk.messageHi)}
              </p>
            </div>

            {/* 4 Core Pillars of His Educational Leadership */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {SCHOOL_INFO.managerDesk.keyPillars.map((pillar, idx) => (
                <div 
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-navy-900/60 border border-slate-800/80 hover:border-amber-400/50 hover:bg-navy-900/90 transition-all duration-300 group"
                >
                  <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-amber-500 group-hover:text-navy-950 transition-colors">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-100 group-hover:text-amber-300 transition-colors">
                      {t(pillar.en, pillar.hi)}
                    </h4>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Contact & Action Buttons */}
            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center gap-3 sm:gap-4">
              <a
                href={`tel:${SCHOOL_INFO.contact.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-saffron-500 hover:from-amber-400 hover:to-saffron-400 text-navy-950 font-black px-5 py-3 rounded-xl text-xs sm:text-sm shadow-lg hover:shadow-amber-500/20 transition-all transform hover:-translate-y-0.5 active:scale-95"
              >
                <Phone className="w-4 h-4 text-navy-950 shrink-0" />
                <span>{t('Contact Manager Office', 'प्रबंधक कार्यालय संपर्क')}: {SCHOOL_INFO.contact.phone}</span>
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 bg-navy-900 hover:bg-navy-800 text-amber-300 hover:text-white border border-amber-400/30 hover:border-amber-400 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all"
              >
                <span>{t('Send General Query', 'सामान्य पूछताछ भेजें')}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href={`mailto:${SCHOOL_INFO.contact.email}`}
                className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-amber-300 transition-colors px-2 py-1"
                title={SCHOOL_INFO.contact.email}
              >
                <Mail className="w-3.5 h-3.5 text-amber-400" />
                <span>{SCHOOL_INFO.contact.email}</span>
              </a>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};
