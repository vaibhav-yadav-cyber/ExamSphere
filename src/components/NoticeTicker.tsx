import React, { useMemo } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useNotices } from '../context/NoticeContext';
import type { NoticeItem } from '../types';
import { Bell, ArrowRight } from 'lucide-react';

export const NoticeTicker: React.FC = () => {
  const { t } = useLanguage();
  const { notices, openNoticeModal } = useNotices();

  const scrollToNoticeSection = () => {
    const section = document.getElementById('notices');
    if (section) section.scrollIntoView({ behavior: 'smooth' });
  };

  // Base list of active notices; if fewer than 4 items, loop them so Set A spans sufficient width
  const baseItems: NoticeItem[] = useMemo(() => {
    if (notices.length === 0) {
      return [
        {
          id: 'welcome-admission',
          titleEn: 'Admissions Open for Academic Session 2025-26 / 2026-27 (Nursery to Class 12)',
          titleHi: 'सत्र 2025-26 / 2026-27 हेतु प्रवेश प्रारंभ (नर्सरी से कक्षा 12वीं तक)',
          date: 'Active Session',
          category: 'admission',
          isNew: true,
          detailsEn: 'Registrations are open for Nursery through Class 12. Parents and students are invited to submit the enquiry form or visit the school office.',
          detailsHi: 'नर्सरी से 12वीं कक्षा में प्रवेश प्रारंभ हैं। अभिभावक व छात्र ऑनलाइन फॉर्म भरें अथवा विद्यालय कार्यालय में संपर्क करें।',
        },
        {
          id: 'welcome-college',
          titleEn: 'Welcome to Shri Balwar Gramin Inter College | Karanpur, Azamgarh',
          titleHi: 'श्री बालवर ग्रामीण इंटर कॉलेज, करनपुर, आज़मगढ़ में आपका स्वागत है',
          date: 'Official',
          category: 'circular',
          isNew: false,
          detailsEn: 'Welcome to Shri Balwar Gramin Inter College, providing disciplined quality education from Nursery to Class 12 in Karanpur, Azamgarh.',
          detailsHi: 'श्री बालवर ग्रामीण इंटर कॉलेज, करनपुर, आज़मगढ़ में आपका हार्दिक स्वागत है। नर्सरी से 12वीं तक गुणवत्तापूर्ण व संस्कारयुक्त शिक्षा।',
        },
      ];
    }

    let items = [...notices];
    while (items.length < 4) {
      items = [...items, ...notices];
    }
    return items;
  }, [notices]);

  // Duplicate Set A to Set B for a 100% seamless circular loop with zero blank gap
  const tickerItems = useMemo(() => {
    return [...baseItems, ...baseItems];
  }, [baseItems]);

  const handleNoticeClick = (notice: NoticeItem) => {
    openNoticeModal(notice);
  };

  return (
    <div className="bg-gradient-to-r from-saffron-600 via-amber-600 to-saffron-700 text-white py-2 px-3 sm:px-4 shadow-sm border-b border-saffron-700 select-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Left: 'UPDATES' Label Badge */}
        <div className="flex items-center gap-1.5 bg-navy-950 text-amber-300 px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider shrink-0 shadow-sm z-10 border border-amber-500/20">
          <Bell className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
          <span>{t('Updates', 'ताज़ा सूचना')}</span>
        </div>

        {/* Center: Contained Marquee with overflow-hidden */}
        <div className="overflow-hidden relative flex-1 text-xs sm:text-sm font-medium mx-1 sm:mx-2">
          <div 
            className="animate-marquee whitespace-nowrap flex items-center gap-8 cursor-pointer py-0.5"
            style={{ animationDuration: '14s' }}
          >
            {tickerItems.map((notice, idx) => (
              <span 
                key={`${notice.id}-${idx}`} 
                onClick={() => handleNoticeClick(notice)}
                className="inline-flex items-center gap-2 hover:underline text-amber-50 hover:text-white transition-colors shrink-0"
                title={t('Click to read notice details', 'विवरण पढ़ने के लिए क्लिक करें')}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-white/90 shrink-0"></span>
                <span className="font-medium tracking-tight">
                  {t(notice.titleEn, notice.titleHi)}
                </span>
                {notice.isNew && (
                  <span className="bg-red-600 text-white text-[10px] uppercase font-black px-1.5 py-0.5 rounded shadow-sm tracking-wider shrink-0">
                    NEW
                  </span>
                )}
              </span>
            ))}
          </div>
        </div>

        {/* Right: 'View All' Shortcut Link */}
        <button
          onClick={scrollToNoticeSection}
          className="hidden md:flex items-center gap-1 text-xs text-amber-100 hover:text-white shrink-0 font-semibold underline underline-offset-2 ml-2 z-10 transition-colors"
        >
          <span>{t('View All', 'सभी देखें')}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
