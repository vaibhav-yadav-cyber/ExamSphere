import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { SCHOOL_INFO } from '../data/content';
import { 
  MapPin, Phone, Mail, Clock, 
  ArrowUp, ShieldCheck, Lock 
} from 'lucide-react';

interface FooterProps {
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin }) => {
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

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <footer className="bg-navy-950 text-white border-t border-navy-800 relative">
      {/* Upper Footer: Institution Identity & Highlights */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Col 1: School Identity */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 via-saffron-500 to-amber-300 p-0.5 shadow-md flex items-center justify-center shrink-0 overflow-hidden">
                <img 
                  src="/images/school_logo.png" 
                  alt="श्री बालवर ग्रामीण इंटर कॉलेज" 
                  className="w-full h-full rounded-full object-cover bg-navy-950" 
                />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight leading-snug">
                  {t(SCHOOL_INFO.nameEn, SCHOOL_INFO.nameHi)}
                </h3>
                <p className="text-xs text-saffron-400 font-medium">
                  {t('Karanpur, Azamgarh, Uttar Pradesh', 'करनपुर, आज़मगढ़, उत्तर प्रदेश')}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {t(
                'Providing complete education from Nursery to Class 12 in Karanpur, Azamgarh. Dedicated to character development, academic excellence, and rural community growth.',
                'करनपुर, आज़मगढ़ में नर्सरी से 12वीं तक संपूर्ण एवं संस्कारयुक्त शिक्षा का विश्वसनीय केंद्र। अनुशासन, ज्ञान और विद्यार्थियों के सर्वांगीण विकास हेतु सतत समर्पित।'
              )}
            </p>

            <div className="border-l-2 border-saffron-500 pl-3 py-1 bg-navy-900/60 rounded-r-lg text-xs text-amber-300">
              <span className="font-semibold block">{t(SCHOOL_INFO.taglineEn, SCHOOL_INFO.taglineHi)}</span>
              <span className="text-[11px] text-slate-300">{SCHOOL_INFO.taglineHi}</span>
            </div>

            {/* Social media link placeholders */}
            <div className="pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                {t('Connect with Us', 'सोशल मीडिया')}
              </span>
              <div className="flex items-center gap-2 text-xs">
                {['Facebook', 'YouTube', 'WhatsApp Channel', 'Telegram'].map((social, idx) => (
                  <span
                    key={idx}
                    className="bg-navy-900 hover:bg-navy-800 text-slate-300 hover:text-amber-400 px-2.5 py-1 rounded-md border border-navy-800 cursor-pointer transition-colors text-[11px]"
                    title="Social page link placeholder"
                  >
                    {social}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-amber-400 border-b border-navy-800 pb-2">
              {t('Quick Links', 'त्वरित लिंक')}
            </h4>
            <ul className="space-y-2 text-xs text-slate-300">
              {[
                { id: 'home', labelEn: 'Home', labelHi: 'मुख्य पृष्ठ' },
                { id: 'about', labelEn: 'About School', labelHi: 'विद्यालय परिचय' },
                { id: 'academics', labelEn: 'Academics & Wings', labelHi: 'शैक्षणिक खंड' },
                { id: 'facilities', labelEn: 'Facilities', labelHi: 'संसाधन एवं सुविधाएं' },
                { id: 'gallery', labelEn: 'Campus Gallery', labelHi: 'चित्र-दीर्घा' },
                { id: 'notices', labelEn: 'Notice Board', labelHi: 'सूचना पट्ट' },
                { id: 'admissions', labelEn: 'Admissions 2025-26', labelHi: 'प्रवेश प्रक्रिया' },
                { id: 'contact', labelEn: 'Contact Us', labelHi: 'संपर्क करें' },
              ].map(link => (
                <li key={link.id}>
                  <button
                    onClick={() => scrollTo(link.id)}
                    className="hover:text-amber-400 transition-colors text-left flex items-center gap-1.5"
                  >
                    <span className="text-amber-500">•</span>
                    <span>{t(link.labelEn, link.labelHi)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Academic Wings */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-amber-400 border-b border-navy-800 pb-2">
              {t('Academic Wings', 'कक्षा वर्ग')}
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="bg-navy-900/60 p-2 rounded-lg border border-navy-800">
                <span className="font-bold text-amber-300 block">{t('Pre-Primary Wing', 'पूर्व-प्राथमिक खंड')}</span>
                <span className="text-slate-400 text-[11px]">{t('Nursery, LKG, UKG', 'नर्सरी, एलकेजी, यूकेजी')}</span>
              </li>
              <li className="bg-navy-900/60 p-2 rounded-lg border border-navy-800">
                <span className="font-bold text-amber-300 block">{t('Primary & Upper Primary', 'प्राथमिक एवं मिडिल')}</span>
                <span className="text-slate-400 text-[11px]">{t('Classes 1 to 8', 'कक्षा 1 से 8 तक')}</span>
              </li>
              <li className="bg-navy-900/60 p-2 rounded-lg border border-navy-800">
                <span className="font-bold text-amber-300 block">{t('Secondary & Senior Secondary', 'हाई स्कूल एवं इण्टर')}</span>
                <span className="text-slate-400 text-[11px]">{t('Classes 9, 10, 11, and 12', 'कक्षा 9, 10, 11 एवं 12वीं')}</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Office */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-sm font-bold uppercase tracking-wider text-amber-400 border-b border-navy-800 pb-2">
              {t('Campus Office', 'कार्यालय पता')}
            </h4>
            <div className="space-y-2.5 text-xs text-slate-300">
              <p className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                <span>{t(SCHOOL_INFO.contact.addressEn, SCHOOL_INFO.contact.addressHi)}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-saffron-400 shrink-0" />
                <span>{SCHOOL_INFO.contact.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-saffron-400 shrink-0" />
                <span className="break-all">{SCHOOL_INFO.contact.email.split('/')[0]}</span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                <span>{t(SCHOOL_INFO.contact.officeHoursEn, SCHOOL_INFO.contact.officeHoursHi)}</span>
              </p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => scrollTo('admissions')}
                className="w-full bg-gradient-to-r from-saffron-500 to-amber-600 hover:from-saffron-600 hover:to-amber-700 text-slate-950 font-bold py-2.5 px-3 rounded-xl text-xs shadow-md transition-all text-center block"
              >
                {t('Apply for Admission', 'प्रवेश हेतु आवेदन करें')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Institutional Transparency & Data Disclaimer */}
      <div className="bg-navy-900 border-t border-navy-800 py-3 px-4 text-center text-[11px] text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            {t(
              'Official website design for Shri Balwar Gramin Inter College, Karanpur, Azamgarh. Institutional records & affiliations are customizable by school administration.',
              'श्री बालवर ग्रामीण इंटर कॉलेज, करनपुर, आज़मगढ़ की आधिकारिक वेबसाइट। विद्यालय विवरण व मान्यता संबंधी अभिलेख प्रशासन द्वारा संपादन योग्य हैं।'
            )}
          </p>
          <span className="text-amber-400 font-semibold shrink-0">
            {t('Nursery to Class 12', 'नर्सरी से 12वीं तक')}
          </span>
        </div>
      </div>

      {/* Bottom bar: Copyright & Back to Top */}
      <div className="bg-navy-950 py-4 px-4 border-t border-navy-800/80">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {SCHOOL_INFO.nameEn}. {t('All Rights Reserved.', 'सर्वाधिकार सुरक्षित।')}
          </p>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/login"
              className="flex items-center gap-1.5 text-slate-400 hover:text-amber-300 transition-colors py-1 px-2.5 rounded hover:bg-navy-900 border border-transparent hover:border-navy-800 text-[11px]"
              title={t('Staff & Teacher Login (Supabase)', 'शिक्षक एवं प्रशासनिक लॉगिन')}
            >
              <Lock className="w-3.5 h-3.5 text-amber-500" />
              <span>{t('Staff Login', 'शिक्षक लॉगिन')}</span>
            </Link>

            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="hidden md:flex items-center gap-1.5 text-slate-400 hover:text-amber-300 transition-colors py-1 px-2 rounded hover:bg-navy-900 border border-transparent hover:border-navy-800 text-[11px]"
                title={t('School staff office records (Authorized Staff Only)', 'विद्यालय स्टाफ कार्यालय रिकॉर्ड (केवल अधिकृत कार्मिक)')}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
                <span>{t('Quick Records', 'कार्यालय रिकॉर्ड')}</span>
              </button>
            )}

            <button
              onClick={scrollToTop}
              className="flex items-center gap-1.5 bg-navy-800 hover:bg-navy-700 text-amber-400 px-3 py-1.5 rounded-lg border border-navy-700 transition-colors"
              aria-label="Scroll back to top"
            >
              <span>{t('Back to Top', 'शीर्ष पर जाएं')}</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

