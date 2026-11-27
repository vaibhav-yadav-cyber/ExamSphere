import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { validateAndSanitizeInput, checkFormRateLimit } from '../lib/security';
import type { EnquiryFormData } from '../types';
import { 
  X, GraduationCap, CheckCircle2, 
  Loader2 
} from 'lucide-react';

interface AdmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdmissionModal: React.FC<AdmissionModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();

  const [formData, setFormData] = useState<EnquiryFormData>({
    studentName: '',
    parentName: '',
    mobile: '',
    classApplying: '',
    previousSchool: '',
    message: ''
  });

  const [errors, setErrors] = useState<Partial<Record<keyof EnquiryFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  if (!isOpen) return null;

  const validate = () => {
    const errs: Partial<Record<keyof EnquiryFormData, string>> = {};
    if (!formData.studentName.trim()) errs.studentName = t('Student name required', 'विद्यार्थी का नाम आवश्यक है');
    if (!formData.parentName.trim()) errs.parentName = t('Parent name required', 'अभिभावक का नाम आवश्यक है');
    if (!formData.mobile.trim() || formData.mobile.replace(/\D/g, '').length < 10) {
      errs.mobile = t('Valid 10-digit number required', '10 अंकों का वैध मोबाइल नंबर दर्ज करें');
    }
    if (!formData.classApplying) errs.classApplying = t('Select class', 'कक्षा चुनें');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // OWASP A04: Form Rate Limiting
    const rateCheck = checkFormRateLimit('admission_modal', 3, 120);
    if (!rateCheck.allowed) {
      setErrors({
        message: t(
          `Too many submissions. Please wait ${rateCheck.retryAfter} seconds before trying again.`,
          `अत्यधिक प्रयास। कृपया ${rateCheck.retryAfter} सेकंड बाद पुनः प्रयास करें।`
        )
      });
      return;
    }

    if (!validate()) return;

    // OWASP A03: Input Sanitization
    const cleanStudentName = validateAndSanitizeInput(formData.studentName, 100);
    const cleanParentName = validateAndSanitizeInput(formData.parentName, 100);
    const cleanMobile = validateAndSanitizeInput(formData.mobile, 20);
    const cleanClass = validateAndSanitizeInput(formData.classApplying, 50);
    const cleanPrevSchool = validateAndSanitizeInput(formData.previousSchool, 150);
    const cleanMessage = validateAndSanitizeInput(formData.message, 2000);

    setIsSubmitting(true);

    const refCode = `SBGIC-${Date.now().toString().slice(-6)}`;
    const submissionRecord = {
      studentName: cleanStudentName,
      parentName: cleanParentName,
      mobile: cleanMobile,
      classApplying: cleanClass,
      previousSchool: cleanPrevSchool,
      message: cleanMessage,
      referenceId: refCode,
      submittedAt: new Date().toISOString()
    };

    if (isSupabaseConfigured() && supabase) {
      try {
        await supabase.from('admissions').insert([
          {
            reference_id: refCode,
            student_name: cleanStudentName,
            parent_name: cleanParentName,
            mobile: cleanMobile,
            class_applying: cleanClass,
            previous_school: cleanPrevSchool,
            message: cleanMessage,
            created_at: new Date().toISOString()
          }
        ]);
      } catch (err) {
        console.warn('Admission modal supabase sync warning:', err);
      }
    } else {
      await new Promise(r => setTimeout(r, 600));
    }

    const records = JSON.parse(localStorage.getItem('sb_admission_enquiries') || '[]');
    records.unshift(submissionRecord);
    localStorage.setItem('sb_admission_enquiries', JSON.stringify(records));

    setSubmittedRef(refCode);
    setIsSubmitting(false);
  };

  const handleClose = () => {
    setSubmittedRef(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-navy-900 border border-navy-700 text-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-navy-800 hover:bg-navy-700 transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {submittedRef ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/40">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold text-white">
              {t('Enquiry Submitted Successfully!', 'पूछताछ सफलतापूर्वक दर्ज!')}
            </h3>
            <p className="text-xs text-slate-300">
              {t('Your enquiry reference number is:', 'आपकी संदर्भ संख्या है:')}
            </p>
            <div className="font-mono text-lg font-bold text-amber-400 bg-navy-950 p-2.5 rounded-xl border border-navy-800">
              {submittedRef}
            </div>
            <p className="text-xs text-slate-400">
              {t('School counselors will contact you shortly.', 'विद्यालय प्रतिनिधि शीघ्र ही संपर्क करेंगे।')}
            </p>
            <button
              onClick={handleClose}
              className="mt-4 bg-gradient-to-r from-saffron-500 to-amber-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-xs"
            >
              {t('Done', 'पूर्ण')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white leading-tight">
                  {t('Quick Admission Enquiry', 'त्वरित प्रवेश पूछताछ')}
                </h3>
                <p className="text-[11px] text-amber-400 font-medium">
                  {t('Shri Balwar Gramin Inter College, Karanpur', 'श्री बालवर ग्रामीण इंटर कॉलेज, करनपुर')}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">{t('Student Name *', 'विद्यार्थी का नाम *')}</label>
                <input
                  type="text"
                  value={formData.studentName}
                  onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                  placeholder={t('Student full name', 'विद्यार्थी का नाम')}
                  className="w-full bg-navy-950 border border-navy-700 text-white px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-amber-400 focus:outline-none"
                />
                {errors.studentName && <p className="text-[10px] text-red-400 mt-0.5">{errors.studentName}</p>}
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">{t('Parent/Guardian Name *', 'अभिभावक का नाम *')}</label>
                <input
                  type="text"
                  value={formData.parentName}
                  onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                  placeholder={t('Father/Mother/Guardian name', 'माता-पिता का नाम')}
                  className="w-full bg-navy-950 border border-navy-700 text-white px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-amber-400 focus:outline-none"
                />
                {errors.parentName && <p className="text-[10px] text-red-400 mt-0.5">{errors.parentName}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">{t('Mobile Number *', 'मोबाइल नंबर *')}</label>
                  <input
                    type="tel"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="10 digits"
                    className="w-full bg-navy-950 border border-navy-700 text-white px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-amber-400 focus:outline-none"
                  />
                  {errors.mobile && <p className="text-[10px] text-red-400 mt-0.5">{errors.mobile}</p>}
                </div>

                <div>
                  <label className="block text-xs text-slate-300 mb-1">{t('Class *', 'कक्षा *')}</label>
                  <select
                    value={formData.classApplying}
                    onChange={(e) => setFormData({ ...formData, classApplying: e.target.value })}
                    className="w-full bg-navy-950 border border-navy-700 text-white px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-amber-400 focus:outline-none"
                  >
                    <option value="">{t('Select', 'चुनें')}</option>
                    <option value="Nursery">Nursery</option>
                    <option value="LKG">LKG</option>
                    <option value="UKG">UKG</option>
                    <option value="Class 1">Class 1</option>
                    <option value="Class 2">Class 2</option>
                    <option value="Class 3">Class 3</option>
                    <option value="Class 4">Class 4</option>
                    <option value="Class 5">Class 5</option>
                    <option value="Class 6">Class 6</option>
                    <option value="Class 7">Class 7</option>
                    <option value="Class 8">Class 8</option>
                    <option value="Class 9">Class 9</option>
                    <option value="Class 10">Class 10</option>
                    <option value="Class 11 Science">Class 11 (Science)</option>
                    <option value="Class 11 Arts">Class 11 (Humanities/Arts)</option>
                    <option value="Class 11 Commerce">Class 11 (Commerce)</option>
                    <option value="Class 12">Class 12</option>
                  </select>
                  {errors.classApplying && <p className="text-[10px] text-red-400 mt-0.5">{errors.classApplying}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1">{t('Previous School / Query', 'पूर्व विद्यालय / संदेश')}</label>
                <textarea
                  rows={2}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder={t('Optional notes...', 'वैकल्पिक टिप्पणी...')}
                  className="w-full bg-navy-950 border border-navy-700 text-white px-3 py-2 rounded-xl text-xs focus:ring-2 focus:ring-amber-400 focus:outline-none resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-2 bg-gradient-to-r from-saffron-500 via-amber-500 to-amber-600 hover:from-saffron-600 hover:to-amber-700 text-slate-950 font-bold py-3 rounded-xl text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{t('Submitting...', 'जमा हो रहा है...')}</span>
                </>
              ) : (
                <span>{t('Submit Admission Enquiry', 'प्रवेश पूछताछ जमा करें')}</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

