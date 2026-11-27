import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import type { NoticeItem } from '../types';
import { X, Calendar, Bell, FileText, CheckCircle } from 'lucide-react';

interface NoticeDetailsModalProps {
  notice: NoticeItem | null;
  onClose: () => void;
}

export const NoticeDetailsModal: React.FC<NoticeDetailsModalProps> = ({ notice, onClose }) => {
  const { t } = useLanguage();

  // Handle ESC key press & body scroll locking
  useEffect(() => {
    if (!notice) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [notice, onClose]);

  if (!notice) return null;

  // Category badge styling helper
  const getCategoryDetails = (category: NoticeItem['category']) => {
    switch (category) {
      case 'admission':
        return {
          labelEn: 'Admission',
          labelHi: 'प्रवेश सूचना',
          classes: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        };
      case 'exam':
        return {
          labelEn: 'Examination',
          labelHi: 'परीक्षा समय-सारणी',
          classes: 'bg-amber-100 text-amber-800 border-amber-300',
        };
      case 'holiday':
        return {
          labelEn: 'Holiday Notice',
          labelHi: 'अवकाश घोषणा',
          classes: 'bg-rose-100 text-rose-800 border-rose-300',
        };
      case 'event':
        return {
          labelEn: 'School Event',
          labelHi: 'खेलकूद एवं कार्यक्रम',
          classes: 'bg-purple-100 text-purple-800 border-purple-300',
        };
      default:
        return {
          labelEn: 'Official Circular',
          labelHi: 'आधिकारिक परिपत्र',
          classes: 'bg-blue-100 text-blue-800 border-blue-300',
        };
    }
  };

  const catDetails = getCategoryDetails(notice.category);
  const hasHindiDetails = Boolean(notice.detailsHi?.trim());
  const hasEnglishDetails = Boolean(notice.detailsEn?.trim());
  const hasDistinctEnglishTitle = Boolean(notice.titleEn?.trim() && notice.titleEn.trim() !== notice.titleHi?.trim());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-navy-950/80 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="notice-modal-title"
    >
      <div
        className="bg-white rounded-3xl border border-slate-200 shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header */}
        <div className="p-4 sm:p-6 pb-4 border-b border-slate-100 flex items-start justify-between gap-4 bg-slate-50/70">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {/* Category Badge */}
              <span
                className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${catDetails.classes}`}
              >
                {t(catDetails.labelEn, catDetails.labelHi)}
              </span>

              {/* Published Date */}
              <span className="text-xs text-slate-600 flex items-center gap-1.5 font-semibold bg-white px-2.5 py-1 rounded-full border border-slate-200">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>{notice.date}</span>
              </span>

              {/* New Notice Indicator */}
              {notice.isNew && (
                <span className="bg-red-600 text-white text-[10px] uppercase font-black px-2 py-0.5 rounded-full animate-pulse shadow-xs">
                  {t('New', 'नया')}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Bell className="w-3.5 h-3.5 text-amber-500" />
              <span>{t('Shri Balwar Gramin Inter College Official Notice', 'श्री बालवर ग्रामीण इंटर कॉलेज आधिकारिक सूचना')}</span>
            </div>
          </div>

          {/* Simple Close (✕) Button */}
          <button
            onClick={onClose}
            aria-label={t('Close notice details', 'सूचना विवरण बंद करें')}
            className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-200/80 rounded-full transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body - Scrollable Text Details */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 text-slate-800">
          {/* Titles Section (Hindi & English) */}
          <div className="space-y-2 border-b border-slate-100 pb-5">
            {/* Primary Hindi Title */}
            <h2
              id="notice-modal-title"
              className="text-xl sm:text-2xl font-extrabold text-navy-950 leading-snug"
            >
              {notice.titleHi || notice.titleEn}
            </h2>

            {/* Distinct English Title */}
            {hasDistinctEnglishTitle && (
              <p className="text-sm sm:text-base font-semibold text-slate-600 leading-normal">
                {notice.titleEn}
              </p>
            )}
          </div>

          {/* Full Body Description Text (Hindi & English details) */}
          <div className="space-y-5">
            {/* Hindi Details Text Block */}
            {hasHindiDetails && (
              <div className="bg-amber-50/50 rounded-2xl p-4 sm:p-5 border border-amber-100/80 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 uppercase tracking-wide">
                  <FileText className="w-3.5 h-3.5 text-amber-700" />
                  <span>{t('Hindi Details / विवरण', 'विस्तृत विवरण (हिन्दी)')}</span>
                </div>
                <p className="text-sm sm:text-base text-slate-800 leading-relaxed whitespace-pre-line font-medium">
                  {notice.detailsHi}
                </p>
              </div>
            )}

            {/* English Details Text Block */}
            {hasEnglishDetails && (
              <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200/80 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 uppercase tracking-wide">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  <span>{t('English Details', 'अंग्रेजी विवरण (English Details)')}</span>
                </div>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
                  {notice.detailsEn}
                </p>
              </div>
            )}

            {/* Fallback if neither detail field was provided */}
            {!hasHindiDetails && !hasEnglishDetails && (
              <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200 text-sm text-slate-600 leading-relaxed italic">
                {t(
                  'This official notice was published by the school administration. For more information, please visit or contact the school office.',
                  'यह आधिकारिक सूचना विद्यालय प्रशासन द्वारा जारी की गई है। अधिक जानकारी के लिए विद्यालय कार्यालय से संपर्क करें।'
                )}
              </div>
            )}
          </div>

          {/* Administrative Issuer Note */}
          <div className="bg-slate-100/70 rounded-xl p-3.5 border border-slate-200/60 flex items-start sm:items-center gap-2.5 text-xs text-slate-600">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
            <span>
              {t(
                'Issued by: Office of the Principal & Management, Shri Balwar Gramin Inter College, Karanpur, Azamgarh.',
                'जारीकर्ता: कार्यालय प्रधानाचार्य एवं प्रबंधन, श्री बालवर ग्रामीण इंटर कॉलेज, करनपुर, आज़मगढ़।'
              )}
            </span>
          </div>
        </div>

        {/* Modal Footer with Clean Close Button (NO DOWNLOAD / ATTACHMENT BUTTONS) */}
        <div className="p-4 sm:px-6 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs sm:text-sm transition-all shadow-sm active:scale-95"
          >
            {t('Close', 'बंद करें')}
          </button>
        </div>
      </div>
    </div>
  );
};
