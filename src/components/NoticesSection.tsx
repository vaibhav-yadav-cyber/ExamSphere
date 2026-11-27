import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useNotices } from '../context/NoticeContext';
import type { NoticeItem } from '../types';
import { 
  Bell, Calendar, Search, FileText, 
  ArrowRight, AlertCircle
} from 'lucide-react';
import { NoticeDetailsModal } from './NoticeDetailsModal';

export const NoticesSection: React.FC = () => {
  const { t } = useLanguage();
  const { notices, selectedNotice, openNoticeModal, closeNoticeModal } = useNotices();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'all', labelEn: 'All Notices', labelHi: 'सभी सूचनाएं' },
    { id: 'admission', labelEn: 'Admissions', labelHi: 'प्रवेश' },
    { id: 'exam', labelEn: 'Examinations', labelHi: 'परीक्षाएं' },
    { id: 'circular', labelEn: 'Parent Circulars', labelHi: 'परिपत्र' },
    { id: 'event', labelEn: 'School Events', labelHi: 'आयोजन' },
    { id: 'holiday', labelEn: 'Holidays', labelHi: 'अवकाश' },
  ];

  const activeNotices = notices;

  const filteredNotices = activeNotices.filter(notice => {
    const matchesCategory = selectedCategory === 'all' || notice.category === selectedCategory;
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery = !query || 
      notice.titleEn.toLowerCase().includes(query) ||
      notice.titleHi.toLowerCase().includes(query) ||
      (notice.detailsEn && notice.detailsEn.toLowerCase().includes(query)) ||
      (notice.detailsHi && notice.detailsHi.toLowerCase().includes(query));
    return matchesCategory && matchesQuery;
  });

  const getCategoryBadge = (category: NoticeItem['category']) => {
    switch (category) {
      case 'admission':
        return { labelEn: 'Admission', labelHi: 'प्रवेश', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
      case 'exam':
        return { labelEn: 'Exam', labelHi: 'परीक्षा', color: 'bg-amber-100 text-amber-800 border-amber-200' };
      case 'holiday':
        return { labelEn: 'Holiday', labelHi: 'अवकाश', color: 'bg-rose-100 text-rose-800 border-rose-200' };
      case 'event':
        return { labelEn: 'Event', labelHi: 'कार्यक्रम', color: 'bg-purple-100 text-purple-800 border-purple-200' };
      default:
        return { labelEn: 'Circular', labelHi: 'परिपत्र', color: 'bg-blue-100 text-blue-800 border-blue-200' };
    }
  };

  return (
    <section id="notices" className="py-16 md:py-24 bg-slate-50 text-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-800 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 border border-amber-200">
            <Bell className="w-4 h-4 text-amber-600 animate-pulse" />
            <span>{t('Official Notice Board', 'आधिकारिक सूचना पट्ट')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
            {t('Important Announcements & Circulars', 'महत्वपूर्ण सूचनाएं, परीक्षाएं एवं घोषणाएं')}
          </h2>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            {t(
              'Stay updated with regular academic circulars, test schedules, holiday notifications, and admissions.',
              'शैक्षणिक परिपत्र, परीक्षा तिथियां, अवकाश एवं प्रवेश संबंधी समस्त आधिकारिक जानकारियां।'
            )}
          </p>
        </div>

        {/* Filter and Search Bar Container */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-subtle mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
            {categories.map(cat => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-navy-900 text-amber-300 shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {t(cat.labelEn, cat.labelHi)}
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Search notices...', 'सूचना खोजें...')}
              className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3.5 py-2 rounded-xl text-xs sm:text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Notices Feed */}
        <div className="space-y-3.5">
          {filteredNotices.length > 0 ? (
            filteredNotices.map((notice) => {
              const badge = getCategoryBadge(notice.category);

              return (
                <div
                  key={notice.id}
                  id={`notice-${notice.id}`}
                  onClick={() => openNoticeModal(notice)}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-amber-300 hover:shadow-md cursor-pointer transition-all p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="flex items-start gap-3.5 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-amber-100/70 flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                      <FileText className="w-5 h-5 text-navy-800 group-hover:text-amber-800 transition-colors" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${badge.color}`}>
                          {t(badge.labelEn, badge.labelHi)}
                        </span>
                        <span className="text-xs text-slate-500 flex items-center gap-1 font-semibold">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          <span>{notice.date}</span>
                        </span>
                        {notice.isNew && (
                          <span className="bg-red-600 text-white text-[10px] uppercase font-black px-2 py-0.5 rounded-full animate-pulse shadow-xs">
                            {t('New', 'नया')}
                          </span>
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-navy-900 group-hover:text-amber-800 transition-colors leading-snug">
                        {t(notice.titleEn, notice.titleHi)}
                      </h3>

                      {notice.detailsHi && (
                        <p className="text-xs sm:text-sm text-slate-500 line-clamp-1 pt-0.5">
                          {t(notice.detailsEn || notice.detailsHi, notice.detailsHi)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Read More Trigger Button */}
                  <div className="flex items-center gap-2 ml-auto sm:ml-0 shrink-0">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        openNoticeModal(notice);
                      }}
                      className="text-xs text-amber-700 hover:text-amber-900 font-bold flex items-center gap-1.5 bg-amber-50 hover:bg-amber-100 group-hover:bg-amber-100 px-3 py-1.5 rounded-xl border border-amber-200/80 transition-all shadow-2xs"
                      aria-label={t('Read full notice details', 'पूरी सूचना पढ़ें')}
                    >
                      <span>{t('Read More', 'पूरा पढ़ें')}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-amber-600 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
              <h4 className="font-bold text-navy-900 text-base">
                {t('No notices match your search', 'इस श्रेणी में कोई सूचना उपलब्ध नहीं है')}
              </h4>
              <p className="text-xs text-slate-500">
                {t('Try searching with different terms or select "All Notices".', 'अन्य शब्द से खोजें अथवा "सभी सूचनाएं" चुनें।')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* On-Screen Text Notice Details Modal (NO DOWNLOAD BUTTONS) */}
      <NoticeDetailsModal 
        notice={selectedNotice} 
        onClose={closeNoticeModal} 
      />
    </section>
  );
};
