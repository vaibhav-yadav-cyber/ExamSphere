import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SCHOOL_INFO, QUICK_STATS } from '../data/content';
import { 
  GraduationCap, Compass, PhoneCall, 
  CheckCircle2, MapPin
} from 'lucide-react';

interface HeroProps {
  onOpenAdmissionModal?: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenAdmissionModal }) => {
  const { t } = useLanguage();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const headerOffset = 90;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <section id="home" className="relative min-h-[90vh] flex flex-col justify-between overflow-hidden bg-navy-950 text-white">
      {/* Background Hero Image with Overlays */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/hero_campus.jpg"
          alt="Shri Balwar Gramin Inter College Campus"
          className="w-full h-full object-cover object-center transform scale-105 filter brightness-[0.4] contrast-105"
        />
        {/* Multilayered rich gradients for readability and elegance */}
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/75 to-navy-900/60" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(245,158,11,0.18),transparent_50%)]" />
      </div>

      {/* Main Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-12 md:pt-20 pb-16 w-full my-auto">
        <div className="max-w-3xl">
          {/* Circular School Seal & Institutional Location Pill */}
          <div className="flex items-center gap-4 mb-6 flex-wrap">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full p-1 bg-gradient-to-tr from-amber-400 via-saffron-500 to-amber-300 shadow-2xl shrink-0">
              <img 
                src="/images/school_logo.png" 
                alt="श्री बालवर ग्रामीण इंटर कॉलेज" 
                className="w-full h-full rounded-full object-cover bg-navy-950" 
              />
            </div>
            <div className="inline-flex items-center gap-2 bg-navy-900/90 border border-saffron-500/40 px-3.5 py-1.5 rounded-full text-xs sm:text-sm text-saffron-300 font-semibold shadow-md backdrop-blur-md">
              <MapPin className="w-4 h-4 text-saffron-400 shrink-0" />
              <span>{t(SCHOOL_INFO.locationEn, SCHOOL_INFO.locationHi)}</span>
              <span className="text-saffron-500">•</span>
              <span className="text-white font-bold">{t('Nursery to Class 12', 'नर्सरी से 12वीं तक')}</span>
            </div>
          </div>

          {/* School Name in High-contrast serif/sans mix */}
          <div className="mb-4">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-amber-400 font-hindi tracking-wide mb-1 drop-shadow-sm">
              {SCHOOL_INFO.nameHi}
            </h2>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-tight">
              {SCHOOL_INFO.nameEn}
            </h1>
          </div>

          {/* Main Headings & Tagline */}
          <div className="border-l-4 border-saffron-500 pl-4 py-1 my-6 bg-navy-900/40 rounded-r-xl backdrop-blur-sm">
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-amber-300 tracking-tight">
              "{t(SCHOOL_INFO.taglineEn, SCHOOL_INFO.taglineHi)}"
            </h3>
            <p className="text-base sm:text-lg text-slate-200 mt-1 font-hindi font-medium">
              {SCHOOL_INFO.taglineHi}
            </p>
          </div>

          {/* Welcome Message */}
          <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl font-normal drop-shadow">
            {t(
              'A nurturing academic sanctuary where traditional values meet modern learning. Providing disciplined guidance, experienced teachers, and well-rounded education to prepare every child for board examinations and a bright career.',
              'अनुशासन, संस्कार और आधुनिक शिक्षा का उत्कृष्ट संगम। करनपुर और आस-पास के छात्र-छात्राओं के उज्ज्वल भविष्य और परीक्षा में सर्वोच्च सफलता के लिए समर्पित एक प्रमुख ग्रामीण शिक्षण संस्थान।'
            )}
          </p>

          {/* Trust Badges */}
          <div className="flex flex-wrap gap-y-2 gap-x-4 my-6 text-xs sm:text-sm text-slate-200">
            <div className="flex items-center gap-1.5 bg-navy-800/80 px-3 py-1.5 rounded-lg border border-navy-700/80">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t('Comprehensive Nursery to 12th', 'नर्सरी से 12वीं तक संपूर्ण शिक्षा')}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-navy-800/80 px-3 py-1.5 rounded-lg border border-navy-700/80">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t('Experienced & Dedicated Faculty', 'योग्य एवं समर्पित शिक्षक')}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-navy-800/80 px-3 py-1.5 rounded-lg border border-navy-700/80">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t('Holistic Character & Discipline', 'संस्कार, चरित्र एवं सर्वांगीण विकास')}</span>
            </div>
          </div>

          {/* Call-to-Action Buttons: Admission Enquiry, Explore Our School, Contact Us */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {/* Primary CTA */}
            <button
              onClick={() => {
                if (onOpenAdmissionModal) onOpenAdmissionModal();
                else scrollTo('admissions');
              }}
              className="flex items-center gap-2 bg-gradient-to-r from-saffron-500 via-amber-500 to-amber-600 hover:from-saffron-600 hover:to-amber-700 text-slate-950 font-bold px-6 py-3.5 rounded-xl text-sm sm:text-base shadow-xl hover:shadow-2xl transform active:scale-95 transition-all group"
            >
              <GraduationCap className="w-5 h-5 group-hover:rotate-12 transition-transform" />
              <span>{t('Admission Enquiry', 'प्रवेश पूछताछ')}</span>
            </button>

            {/* Secondary CTA */}
            <button
              onClick={() => scrollTo('about')}
              className="flex items-center gap-2 bg-navy-800/90 hover:bg-navy-700/90 text-white font-semibold px-5 py-3.5 rounded-xl text-sm sm:text-base border border-slate-600/80 hover:border-amber-400/70 shadow-lg backdrop-blur-sm transition-all"
            >
              <Compass className="w-4 h-4 text-amber-400" />
              <span>{t('Explore Our School', 'विद्यालय का परिचय')}</span>
            </button>

            {/* Tertiary CTA */}
            <button
              onClick={() => scrollTo('contact')}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-slate-200 hover:text-white font-medium px-4 py-3.5 rounded-xl text-sm sm:text-base border border-white/20 backdrop-blur-sm transition-all"
            >
              <PhoneCall className="w-4 h-4 text-saffron-400" />
              <span>{t('Contact Us', 'संपर्क करें')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid at bottom of hero */}
      <div className="relative z-10 bg-navy-900/90 border-t border-navy-800/90 backdrop-blur-md py-6 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {QUICK_STATS.map((stat, idx) => (
            <div key={idx} className="flex flex-col border-l-2 border-saffron-500/60 pl-3 sm:pl-4">
              <span className="text-xl sm:text-2xl md:text-3xl font-extrabold text-amber-400">
                {stat.value}
              </span>
              <span className="text-sm font-bold text-white mt-0.5">
                {t(stat.labelEn, stat.labelHi)}
              </span>
              <span className="text-xs text-slate-300 hidden sm:inline">
                {t(stat.subEn, stat.subHi)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

