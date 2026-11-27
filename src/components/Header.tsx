import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { SCHOOL_INFO } from '../data/content';
import { 
  Menu, X, Phone, Mail, MapPin, Languages, 
  GraduationCap, ChevronRight, Sparkles, Lock 
} from 'lucide-react';

interface HeaderProps {
  onOpenAdmissionModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAdmissionModal }) => {
  const { language, toggleLanguage, t } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);

      // Simple active section detection
      const sections = ['home', 'about', 'academics', 'facilities', 'gallery', 'notices', 'admissions', 'contact'];
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140 && rect.bottom >= 140) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { id: 'home', labelEn: 'Home', labelHi: 'होम' },
    { id: 'about', labelEn: 'About Us', labelHi: 'हमारे बारे में' },
    { id: 'academics', labelEn: 'Academics', labelHi: 'शिक्षा' },
    { id: 'facilities', labelEn: 'Facilities', labelHi: 'सुविधाएं' },
    { id: 'gallery', labelEn: 'Gallery', labelHi: 'गैलरी' },
    { id: 'notices', labelEn: 'Notices', labelHi: 'सूचना पट्ट' },
    { id: 'admissions', labelEn: 'Admissions', labelHi: 'प्रवेश' },
    { id: 'contact', labelEn: 'Contact Us', labelHi: 'संपर्क करें' },
  ];

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 90;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300">
      {/* Top utility bar */}
      <div className="bg-navy-950 text-slate-200 text-xs py-2 px-4 border-b border-navy-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-4 flex-wrap">
            <span className="flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-saffron-500 shrink-0" />
              <span>{t('Karanpur, Azamgarh, Uttar Pradesh', 'करनपुर, आज़मगढ़, उत्तर प्रदेश')}</span>
            </span>
            <span className="hidden md:flex items-center gap-1.5 text-slate-300">
              <Mail className="w-3.5 h-3.5 text-saffron-500 shrink-0" />
              <span>{SCHOOL_INFO.contact.email.split('/')[0].trim()}</span>
            </span>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium bg-saffron-600/20 text-saffron-400 border border-saffron-500/30 px-2 py-0.5 rounded-full">
              <Sparkles className="w-3 h-3 text-saffron-400 animate-pulse" />
              {t('Admissions Open: Nursery - 12th', 'प्रवेश प्रारंभ: नर्सरी से 12वीं')}
            </span>

            {/* Language Switcher Pill */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 bg-navy-800 hover:bg-navy-700 text-amber-300 hover:text-white px-2.5 py-1 rounded-md text-xs font-semibold border border-navy-700 hover:border-amber-400/50 transition-all shadow-sm"
              title={t('Switch to Hindi', 'अंग्रेजी में देखें')}
              aria-label="Toggle language"
            >
              <Languages className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === 'en' ? 'हिन्दी' : 'English'}</span>
            </button>

            {/* Discrete Staff Portal Link */}
            <Link
              to="/admin/login"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-amber-300 transition-colors px-2 py-0.5 rounded border border-navy-800 hover:border-navy-700"
              title={t('Staff & Teacher Portal', 'शिक्षक एवं प्रशासनिक लॉगिन')}
            >
              <Lock className="w-3 h-3 text-amber-400/80" />
              <span>{t('Staff', 'स्टाफ')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main navigation header */}
      <nav 
        className={`w-full transition-all duration-300 ${
          isScrolled 
            ? 'bg-navy-900/95 backdrop-blur-md shadow-elevated border-b border-navy-800/80 py-2.5' 
            : 'bg-navy-900 border-b border-navy-800/60 py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          {/* Logo & School Name */}
          <button 
            onClick={() => scrollTo('home')}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="w-12 h-12 sm:w-13 sm:h-13 rounded-full bg-gradient-to-tr from-amber-400 via-saffron-500 to-amber-300 p-0.5 shadow-md flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform overflow-hidden">
              <img 
                src="/images/school_logo.png" 
                alt="श्री बालवर ग्रामीण इंटर कॉलेज" 
                className="w-full h-full rounded-full object-cover bg-navy-950" 
              />
            </div>
            <div>
              <span className="block text-base sm:text-lg md:text-xl font-bold text-white tracking-tight leading-tight group-hover:text-amber-300 transition-colors">
                {t(SCHOOL_INFO.nameEn, SCHOOL_INFO.nameHi)}
              </span>
              <span className="block text-[11px] sm:text-xs text-saffron-400 font-medium tracking-wide">
                {t('Karanpur, Azamgarh (U.P.) • Nursery to Class 12', 'करनपुर, आज़मगढ़ (उ.प्र.) • नर्सरी से 12वीं तक')}
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => scrollTo(link.id)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                    isActive 
                      ? 'text-amber-400 bg-navy-800 shadow-sm border border-navy-700' 
                      : 'text-slate-200 hover:text-white hover:bg-navy-800/60'
                  }`}
                >
                  {t(link.labelEn, link.labelHi)}
                </button>
              );
            })}
          </div>

          {/* Action Button & Mobile Menu Trigger */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (onOpenAdmissionModal) {
                  onOpenAdmissionModal();
                } else {
                  scrollTo('admissions');
                }
              }}
              className="hidden sm:inline-flex items-center gap-1.5 bg-gradient-to-r from-saffron-500 to-amber-600 hover:from-saffron-600 hover:to-amber-700 text-slate-950 font-bold px-4 py-2 rounded-lg text-sm shadow-md hover:shadow-lg transform active:scale-95 transition-all"
            >
              <span>{t('Admission Enquiry', 'प्रवेश पूछताछ')}</span>
              <ChevronRight className="w-4 h-4 text-slate-950" />
            </button>

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg bg-navy-800 text-slate-200 hover:text-white hover:bg-navy-700 border border-navy-700 focus:outline-none"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-amber-400" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-navy-950/95 backdrop-blur-xl border-b border-navy-800 px-4 pt-3 pb-6 mt-2 animate-fadeIn">
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollTo(link.id)}
                  className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between ${
                    activeSection === link.id
                      ? 'bg-navy-800 text-amber-400 font-semibold'
                      : 'text-slate-200 hover:bg-navy-800/60'
                  }`}
                >
                  <span>{t(link.labelEn, link.labelHi)}</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </button>
              ))}

              <div className="pt-3 border-t border-navy-800 flex flex-col gap-2">
                <button
                  onClick={() => {
                    scrollTo('admissions');
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-saffron-500 to-amber-600 text-slate-950 font-bold py-2.5 px-4 rounded-lg text-sm shadow-md"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{t('Apply for Admission', 'प्रवेश हेतु आवेदन करें')}</span>
                </button>
                <a
                  href={`tel:${SCHOOL_INFO.contact.phone.replace(/[^0-9+]/g, '')}`}
                  className="w-full flex items-center justify-center gap-2 bg-navy-800 text-slate-200 py-2.5 px-4 rounded-lg text-xs font-medium border border-navy-700"
                >
                  <Phone className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t('Call School Desk', 'विद्यालय से संपर्क करें')}</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

