import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useGallery } from '../context/GalleryContext';
import type { GalleryItem } from '../types';
import { 
  Image as ImageIcon, Eye, X, ChevronLeft, 
  ChevronRight, AlertCircle, Loader2
} from 'lucide-react';

export const GallerySection: React.FC = () => {
  const { t } = useLanguage();
  const { galleryItems, loading } = useGallery();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);

  const categories = [
    { id: 'all', labelEn: 'All Photos', labelHi: 'सभी तस्वीरें' },
    { id: 'campus', labelEn: 'School Campus', labelHi: 'विद्यालय परिसर' },
    { id: 'classroom', labelEn: 'Classrooms & Library', labelHi: 'कक्षा एवं पुस्तकालय' },
    { id: 'labs', labelEn: 'Science & Labs', labelHi: 'विज्ञान एवं कंप्यूटर' },
    { id: 'sports', labelEn: 'Sports & Games', labelHi: 'खेलकूद एवं दौड़' },
    { id: 'cultural', labelEn: 'Cultural Programs', labelHi: 'सांस्कृतिक कार्यक्रम' },
  ];

  const filteredItems = selectedCategory === 'all'
    ? galleryItems
    : galleryItems.filter(item => item.category === selectedCategory);

  const handleNext = () => {
    if (!activeItem) return;
    const currentIndex = filteredItems.findIndex(i => i.id === activeItem.id);
    const nextIndex = (currentIndex + 1) % filteredItems.length;
    setActiveItem(filteredItems[nextIndex]);
  };

  const handlePrev = () => {
    if (!activeItem) return;
    const currentIndex = filteredItems.findIndex(i => i.id === activeItem.id);
    const prevIndex = (currentIndex - 1 + filteredItems.length) % filteredItems.length;
    setActiveItem(filteredItems[prevIndex]);
  };

  return (
    <section id="gallery" className="py-16 md:py-24 bg-white text-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 bg-saffron-50 text-saffron-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 border border-saffron-200">
            <ImageIcon className="w-4 h-4 text-saffron-600" />
            <span>{t('Moments & Glimpses', 'स्मृतियां एवं झलकियां')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
            {t('School Life & Campus Gallery', 'विद्यालय जीवन एवं परिसर चित्र-दीर्घा')}
          </h2>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            {t(
              'A vibrant glimpse into student life, sports events, cultural celebrations, and academic environments.',
              'छात्र जीवन, खेलकूद प्रतियोगिताओं, सांस्कृतिक समारोहों और शैक्षणिक गतिविधियों की प्रेरक झलकियां।'
            )}
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-navy-900 text-amber-300 shadow-md scale-105'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t(cat.labelEn, cat.labelHi)}
              </button>
            );
          })}
        </div>

        {/* Photo Gallery Grid */}
        {loading && galleryItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            <p className="text-sm font-medium">{t('Loading gallery photos...', 'चित्र-दीर्घा लोड हो रही है...')}</p>
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => setActiveItem(item)}
                className="group relative rounded-2xl overflow-hidden shadow-subtle hover:shadow-card-hover border border-slate-200 cursor-pointer bg-slate-100 transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-200">
                  <img
                    src={item.imageUrl}
                    alt={item.titleEn || item.titleHi}
                    className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>

                {/* Overlay with Title & Quick View */}
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/30 to-transparent opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-white">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-navy-900/80 px-2 py-0.5 rounded w-max mb-1">
                    {t(item.category.toUpperCase(), item.category)}
                  </span>
                  <h4 className="text-base font-bold leading-tight">
                    {t(item.titleEn, item.titleHi)}
                  </h4>
                  {(item.captionEn || item.captionHi) && (
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2">
                      {t(item.captionEn, item.captionHi)}
                    </p>
                  )}
                  <div className="mt-3 flex items-center gap-1 text-xs text-amber-300 font-semibold">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{t('Click to enlarge', 'बड़ा करके देखें')}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-50 p-12 rounded-3xl border border-slate-200 text-center space-y-2 max-w-md mx-auto">
            <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <h4 className="font-bold text-navy-900 text-base">
              {t('No photos in this category yet', 'इस श्रेणी में अभी कोई चित्र उपलब्ध नहीं है')}
            </h4>
            <p className="text-xs text-slate-500">
              {t('New school moments will be published soon.', 'शीघ्र ही विद्यालय के नवीन चित्र यहां जोड़े जाएंगे।')}
            </p>
          </div>
        )}

        {/* Informative placeholder note */}
        <div className="mt-8 text-center text-xs text-slate-500">
          {t(
            'Note: Gallery images reflect high-resolution institutional representations and will be continuously updated with live school events.',
            'नोट: विद्यालय में आयोजित होने वाले नवीन कार्यक्रमों एवं उत्सवों के चित्र समय-समय पर यहां अद्यतित किए जाते हैं।'
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeItem && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setActiveItem(null)}
        >
          {/* Close button */}
          <button
            onClick={() => setActiveItem(null)}
            className="absolute top-4 right-4 text-white hover:text-amber-400 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all z-10"
            aria-label="Close image preview"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Navigation arrows */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-4 text-white hover:text-amber-400 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all z-10 hidden sm:block"
            aria-label="Previous image"
          >
            <ChevronLeft className="w-7 h-7" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-4 text-white hover:text-amber-400 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all z-10 hidden sm:block"
            aria-label="Next image"
          >
            <ChevronRight className="w-7 h-7" />
          </button>

          {/* Modal Content */}
          <div 
            className="max-w-4xl w-full bg-navy-950 rounded-2xl overflow-hidden shadow-2xl border border-navy-800 max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative overflow-hidden bg-black flex items-center justify-center max-h-[65vh]">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.titleEn || activeItem.titleHi}
                className="max-h-[65vh] w-auto max-w-full object-contain"
              />
            </div>
            <div className="p-5 sm:p-6 text-white bg-navy-950 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-navy-900 px-2 py-0.5 rounded">
                  {t(activeItem.category.toUpperCase(), activeItem.category)}
                </span>
                <h3 className="text-xl font-bold text-white mt-1">
                  {t(activeItem.titleEn, activeItem.titleHi)}
                </h3>
                {(activeItem.captionEn || activeItem.captionHi) && (
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    {t(activeItem.captionEn, activeItem.captionHi)}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
