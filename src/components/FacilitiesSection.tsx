import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { FACILITIES_LIST } from '../data/content';
import { 
  Building, BookOpen, Library, FlaskConical, 
  Monitor, Trophy, Droplets, Trees, Bus, CheckCircle2,
  Settings2, Sparkles
} from 'lucide-react';

export const FacilitiesSection: React.FC = () => {
  const { t } = useLanguage();

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'BookOpen': return <BookOpen className="w-6 h-6 text-amber-500" />;
      case 'Library': return <Library className="w-6 h-6 text-amber-500" />;
      case 'FlaskConical': return <FlaskConical className="w-6 h-6 text-amber-500" />;
      case 'Monitor': return <Monitor className="w-6 h-6 text-amber-500" />;
      case 'Trophy': return <Trophy className="w-6 h-6 text-amber-500" />;
      case 'Droplets': return <Droplets className="w-6 h-6 text-amber-500" />;
      case 'Trees': return <Trees className="w-6 h-6 text-amber-500" />;
      case 'Bus': return <Bus className="w-6 h-6 text-amber-500" />;
      default: return <Building className="w-6 h-6 text-amber-500" />;
    }
  };

  return (
    <section id="facilities" className="py-16 md:py-24 bg-white text-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 bg-saffron-50 text-saffron-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 border border-saffron-200">
            <Building className="w-4 h-4 text-saffron-600" />
            <span>{t('Campus Infrastructure & Amenities', 'परिसर संसाधन एवं सुविधाएं')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
            {t('Modern Facilities Supporting Well-Rounded Growth', 'सर्वांगीण विकास हेतु आधुनिक सुविधाएं एवं संसाधन')}
          </h2>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            {t(
              'Designed to provide an enriching, disciplined, and safe learning atmosphere for every student.',
              'प्रत्येक विद्यार्थी के अध्ययन, स्वास्थ्य और सुरक्षा के अनुकूल शांत एवं अनुशासित वातावरण।'
            )}
          </p>
          
          {/* Transparent Configuration Badge */}
          <div className="mt-4 inline-flex items-center gap-2 bg-slate-100 text-slate-700 px-3.5 py-1.5 rounded-lg text-xs border border-slate-200">
            <Settings2 className="w-3.5 h-3.5 text-slate-500" />
            <span>
              {t(
                'Note: Facility resources are configurable and subject to administrative verification.',
                'नोट: सुविधाएं एवं संसाधन विद्यालय प्रशासन द्वारा आवश्यकतानुसार अद्यतित व सत्यापित किए जाते हैं।'
              )}
            </span>
          </div>
        </div>

        {/* Facilities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FACILITIES_LIST.map((facility) => (
            <div
              key={facility.id}
              className="bg-slate-50/70 hover:bg-white rounded-2xl p-6 border border-slate-200 hover:border-amber-400 hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Header with Icon and Configurable Tag */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-navy-900 group-hover:bg-navy-950 flex items-center justify-center shadow-md transition-colors">
                    {getIcon(facility.iconName)}
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    {facility.status === 'available' 
                      ? t('Verified', 'सत्यापित')
                      : t('Campus Amenity', 'विद्यालय सुविधा')}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-navy-900 group-hover:text-amber-600 transition-colors mb-2">
                  {t(facility.titleEn, facility.titleHi)}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {t(facility.descriptionEn, facility.descriptionHi)}
                </p>
              </div>

              {/* Bullet Features */}
              <div className="pt-4 border-t border-slate-200/80 space-y-1.5">
                {facility.featuresEn.slice(0, 3).map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span className="text-[11px] text-slate-700">
                      {t(feat, facility.featuresHi[idx] || feat)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Campus Gallery Callout Banner */}
        <div className="mt-12 bg-gradient-to-r from-navy-900 via-navy-950 to-navy-900 rounded-2xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6 border border-navy-800 shadow-elevated">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-amber-300">
                {t('Visit Our Campus in Karanpur, Azamgarh', 'करनपुर, आज़मगढ़ में विद्यालय परिसर का भ्रमण करें')}
              </h4>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                {t('Parents and students are welcome during school hours to inspect our classrooms and environment.', 'अभिभावक कार्यदिवसों में आकर कक्षा कक्ष व शैक्षणिक वातावरण का प्रत्यक्ष अवलोकन कर सकते हैं।')}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const el = document.getElementById('contact');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="shrink-0 bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all"
          >
            {t('Schedule Campus Visit', 'भ्रमण समय निर्धारित करें')}
          </button>
        </div>
      </div>
    </section>
  );
};
