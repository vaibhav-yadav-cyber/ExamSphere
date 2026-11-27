import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ACADEMIC_STAGES } from '../data/content';
import { 
  GraduationCap, BookOpen, CheckCircle, 
  Layers, Info, ChevronRight
} from 'lucide-react';

export const AcademicsSection: React.FC = () => {
  const { t } = useLanguage();
  const [selectedStageId, setSelectedStageId] = useState<string>('pre-primary');

  const selectedStage = ACADEMIC_STAGES.find(s => s.id === selectedStageId) || ACADEMIC_STAGES[0];

  return (
    <section id="academics" className="py-16 md:py-24 bg-slate-50 text-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 bg-navy-100 text-navy-800 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 border border-navy-200">
            <GraduationCap className="w-4 h-4 text-navy-700" />
            <span>{t('Academic Wings (Nursery to 12th)', 'शैक्षणिक खंड (नर्सरी से 12वीं)')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
            {t('Complete Educational Journey from Nursery to Class 12', 'नर्सरी से 12वीं तक सर्वांगीण शिक्षा व्यवस्था')}
          </h2>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            {t(
              'A structured, step-by-step curriculum fostering foundational literacy, scientific inquiry, and board exam excellence.',
              'क्रमबद्ध एवं सुव्यवस्थित पाठ्यक्रम जो प्रारंभिक शिक्षा से लेकर बोर्ड परीक्षाओं तक विद्यार्थियों को सशक्त बनाता है।'
            )}
          </p>
        </div>

        {/* Stage Selection Pills / Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3 mb-10">
          {ACADEMIC_STAGES.map((stage) => {
            const isSelected = stage.id === selectedStageId;
            return (
              <button
                key={stage.id}
                onClick={() => setSelectedStageId(stage.id)}
                className={`p-3.5 rounded-xl text-left border transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-navy-900 text-white border-amber-500 shadow-elevated scale-[1.02]'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300 hover:bg-amber-50/30'
                }`}
              >
                <div>
                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                    isSelected ? 'bg-amber-500 text-navy-950 font-black' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {stage.ageGroup}
                  </span>
                  <h4 className={`text-base font-bold mt-2 leading-tight ${isSelected ? 'text-amber-300' : 'text-navy-900'}`}>
                    {t(stage.titleEn, stage.titleHi)}
                  </h4>
                </div>
                <p className={`text-xs mt-2 font-medium ${isSelected ? 'text-slate-300' : 'text-slate-500'}`}>
                  {t(stage.gradesEn, stage.gradesHi)}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Stage Detail Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-elevated transition-all">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Overview and highlights */}
            <div className="lg:col-span-7 space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-saffron-600 font-bold text-xs uppercase tracking-wider mb-1">
                  <Layers className="w-4 h-4" />
                  <span>{stageBadgeName(selectedStage.id, t)}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-900">
                  {t(selectedStage.titleEn, selectedStage.titleHi)}
                </h3>
                <p className="text-sm font-bold text-amber-600 mt-1">
                  {t(selectedStage.gradesEn, selectedStage.gradesHi)} • {selectedStage.ageGroup}
                </p>
              </div>

              <p className="text-slate-700 text-base leading-relaxed">
                {t(selectedStage.overviewEn, selectedStage.overviewHi)}
              </p>

              {/* Stream Note / Affiliation editable placeholder for Senior Secondary */}
              {selectedStage.streamNoteEn && (
                <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl text-xs sm:text-sm text-amber-950 flex items-start gap-3">
                  <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">
                      {t('Stream Combinations & Board Regulations (Configurable)', 'संकाय विकल्प एवं बोर्ड नियमावली (संपादन योग्य)')}
                    </span>
                    <span>
                      {t(selectedStage.streamNoteEn, selectedStage.streamNoteHi || '')}
                    </span>
                  </div>
                </div>
              )}

              {/* Stage Pedagogical Highlights */}
              <div>
                <h4 className="text-sm uppercase font-bold tracking-wider text-slate-500 mb-3">
                  {t('Key Learning Highlights', 'प्रमुख शिक्षण विशेषताएं')}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedStage.highlightsEn.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm font-medium text-slate-700">
                        {t(item, selectedStage.highlightsHi[idx] || item)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Curriculum & Subject Breakdown */}
            <div className="lg:col-span-5 bg-gradient-to-br from-navy-900 via-navy-950 to-navy-900 text-white p-6 sm:p-7 rounded-2xl border border-navy-800 shadow-md">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-navy-800">
                <BookOpen className="w-5 h-5 text-amber-400" />
                <h4 className="font-bold text-lg text-amber-300">
                  {t('Subjects & Curriculum', 'पाठ्यक्रम एवं विषय')}
                </h4>
              </div>

              <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                {t(
                  'Structured syllabus aligned with board requirements, focusing on conceptual clarity, continuous evaluation, and practical skills.',
                  'बोर्ड मानकों के अनुरूप संरचित पाठ्यक्रम, जो अवधारणाओं की स्पष्टता, सतत मूल्यांकन एवं प्रयोगात्मक दक्षता पर केंद्रित है।'
                )}
              </p>

              <div className="space-y-2.5">
                {selectedStage.subjectsEn.map((subj, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-navy-800/80 border border-navy-700 hover:border-amber-400/60 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 text-xs flex items-center justify-center font-bold">
                        {idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm font-semibold text-slate-100">
                        {t(subj, selectedStage.subjectsHi[idx] || subj)}
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  </div>
                ))}
              </div>

              {/* Quick enquiry link button */}
              <button
                onClick={() => {
                  const el = document.getElementById('admissions');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full mt-6 bg-gradient-to-r from-saffron-500 to-amber-500 hover:from-saffron-600 hover:to-amber-600 text-slate-950 font-bold py-2.5 px-4 rounded-xl text-xs sm:text-sm shadow-md transition-all text-center flex items-center justify-center gap-2"
              >
                <span>{t('Enquire for This Wing', 'इस खंड हेतु प्रवेश पूछताछ')}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

function stageBadgeName(id: string, t: (en: string, hi: string) => string): string {
  switch (id) {
    case 'pre-primary':
      return t('Foundational Play-Way Stage', 'प्रारंभिक बालवाटिका स्तर');
    case 'primary':
      return t('Elementary Foundation', 'प्राथमिक शिक्षण आधार');
    case 'upper-primary':
      return t('Middle School Stage', 'उच्च प्राथमिक स्तर');
    case 'secondary':
      return t('High School Board Stage', 'माध्यमिक बोर्ड स्तर');
    case 'senior-secondary':
      return t('Intermediate Pre-University Stage', 'इंटरमीडिएट कॉलेज स्तर');
    default:
      return t('Academic Stage', 'शैक्षणिक स्तर');
  }
}

