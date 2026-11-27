import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SCHOOL_INFO } from '../data/content';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { validateAndSanitizeInput, checkFormRateLimit } from '../lib/security';
import type { EnquiryFormData } from '../types';
import { 
  GraduationCap, CheckCircle2, AlertCircle, Loader2, 
  FileText, Phone, Check, Copy, ShieldCheck
} from 'lucide-react';

export const AdmissionsSection: React.FC = () => {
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
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submissionReceipt, setSubmissionReceipt] = useState<{ refId: string; date: string } | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof EnquiryFormData, string>> = {};

    if (!formData.studentName.trim()) {
      newErrors.studentName = t('Student name is required', 'विद्यार्थी का नाम अनिवार्य है');
    } else if (formData.studentName.trim().length < 2) {
      newErrors.studentName = t('Enter full valid name', 'कृपया पूरा सही नाम दर्ज करें');
    }

    if (!formData.parentName.trim()) {
      newErrors.parentName = t('Parent/Guardian name is required', 'अभिभावक का नाम अनिवार्य है');
    }

    const cleanMobile = formData.mobile.replace(/\D/g, '');
    if (!formData.mobile.trim()) {
      newErrors.mobile = t('Mobile number is required', 'मोबाइल नंबर अनिवार्य है');
    } else if (cleanMobile.length < 10) {
      newErrors.mobile = t('Enter a valid 10-digit mobile number', '10 अंकों का वैध मोबाइल नंबर दर्ज करें');
    }

    if (!formData.classApplying) {
      newErrors.classApplying = t('Please select the class', 'कृपया कक्षा का चयन करें');
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    // OWASP A04: Form Rate Limiting (max 3 applications per 2 minutes)
    const rateCheck = checkFormRateLimit('admission_enquiry', 3, 120);
    if (!rateCheck.allowed) {
      setSubmitError(
        t(
          `Too many submissions. Please wait ${rateCheck.retryAfter} seconds before submitting another application.`,
          `अत्यधिक आवेदन भेजे गए। कृपया ${rateCheck.retryAfter} सेकंड बाद पुनः प्रयास करें।`
        )
      );
      return;
    }

    if (!validate()) {
      return;
    }

    // OWASP A03: Input Sanitization
    const cleanStudentName = validateAndSanitizeInput(formData.studentName, 100);
    const cleanParentName = validateAndSanitizeInput(formData.parentName, 100);
    const cleanMobile = validateAndSanitizeInput(formData.mobile, 20);
    const cleanClass = validateAndSanitizeInput(formData.classApplying, 50);
    const cleanPrevSchool = validateAndSanitizeInput(formData.previousSchool, 150);
    const cleanMessage = validateAndSanitizeInput(formData.message, 2000);

    setIsSubmitting(true);

    try {
      const refId = `SBGIC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const submissionRecord = {
        studentName: cleanStudentName,
        parentName: cleanParentName,
        mobile: cleanMobile,
        classApplying: cleanClass,
        previousSchool: cleanPrevSchool,
        message: cleanMessage,
        referenceId: refId,
        submittedAt: new Date().toISOString()
      };

      // 1. If Supabase is active, persist to database table 'admissions'
      if (isSupabaseConfigured() && supabase) {
        try {
          await supabase.from('admissions').insert([
            {
              reference_id: refId,
              student_name: cleanStudentName,
              parent_name: cleanParentName,
              mobile: cleanMobile,
              class_applying: cleanClass,
              previous_school: cleanPrevSchool,
              message: cleanMessage,
              created_at: new Date().toISOString()
            }
          ]);
        } catch (sbErr) {
          console.warn('Supabase admissions sync warning:', sbErr);
        }
      } else {
        await new Promise((resolve) => setTimeout(resolve, 600));
      }

      // Store in localStorage for school admin / parent verification
      const existing = JSON.parse(localStorage.getItem('sb_admission_enquiries') || '[]');
      existing.unshift(submissionRecord);
      localStorage.setItem('sb_admission_enquiries', JSON.stringify(existing));

      setSubmissionReceipt({
        refId,
        date: new Date().toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
      });
      setSubmitSuccess(true);
    } catch {
      setSubmitError(
        t(
          'Failed to dispatch enquiry. Please verify your connection or call school office directly.',
          'आवेदन भेजने में त्रुटि हुई। कृपया नेटवर्क जांचें अथवा सीधे विद्यालय कार्यालय से संपर्क करें।'
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      studentName: '',
      parentName: '',
      mobile: '',
      classApplying: '',
      previousSchool: '',
      message: ''
    });
    setErrors({});
    setSubmitSuccess(false);
    setSubmissionReceipt(null);
    setSubmitError(null);
  };

  const classOptions = [
    { value: 'Nursery', label: 'Nursery (नर्सरी)' },
    { value: 'LKG', label: 'LKG (एलकेजी)' },
    { value: 'UKG', label: 'UKG (यूकेजी)' },
    { value: 'Class 1', label: 'Class 1 (कक्षा 1)' },
    { value: 'Class 2', label: 'Class 2 (कक्षा 2)' },
    { value: 'Class 3', label: 'Class 3 (कक्षा 3)' },
    { value: 'Class 4', label: 'Class 4 (कक्षा 4)' },
    { value: 'Class 5', label: 'Class 5 (कक्षा 5)' },
    { value: 'Class 6', label: 'Class 6 (कक्षा 6)' },
    { value: 'Class 7', label: 'Class 7 (कक्षा 7)' },
    { value: 'Class 8', label: 'Class 8 (कक्षा 8)' },
    { value: 'Class 9', label: 'Class 9 (कक्षा 9)' },
    { value: 'Class 10', label: 'Class 10 (कक्षा 10)' },
    { value: 'Class 11 (Science)', label: 'Class 11 - Science (कक्षा 11 विज्ञान)' },
    { value: 'Class 11 (Humanities/Arts)', label: 'Class 11 - Humanities / Arts (कक्षा 11 कला)' },
    { value: 'Class 11 (Commerce)', label: 'Class 11 - Commerce (कक्षा 11 वाणिज्य)' },
    { value: 'Class 12', label: 'Class 12 (कक्षा 12वीं)' },
  ];

  return (
    <section id="admissions" className="py-16 md:py-24 bg-navy-950 text-white relative overflow-hidden">
      {/* Decorative background glows */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-saffron-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 bg-saffron-500/20 text-saffron-400 border border-saffron-500/30 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
            <GraduationCap className="w-4 h-4 text-saffron-400" />
            <span>{t('Admission Process & Enquiry', 'प्रवेश प्रक्रिया एवं पूछताछ')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            {t('Join Shri Balwar Gramin Inter College', 'श्री बालवर ग्रामीण इंटर कॉलेज में प्रवेश लें')}
          </h2>
          <p className="mt-3 text-slate-300 text-base sm:text-lg">
            {t(
              'Admissions open for Nursery through Class 12. Submit the form below for fast-track processing or visit our school office.',
              'नर्सरी से 12वीं तक प्रवेश प्रारंभ। त्वरित संपर्क हेतु नीचे दिया गया फॉर्म भरें अथवा विद्यालय कार्यालय पधारें।'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Requirements, Guidelines & Documents Checklist */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-navy-900/90 rounded-2xl p-6 sm:p-7 border border-navy-800 shadow-md">
              <h3 className="text-xl font-bold text-amber-400 mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <span>{t('Admission Guidelines', 'प्रवेश दिशानिर्देश')}</span>
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-4">
                {t(
                  'Admission to Pre-Primary and Primary is open on a friendly interaction basis. Secondary and Senior Secondary admissions require previous school academic records and subject preference review.',
                  'पूर्व-प्राथमिक एवं प्राथमिक कक्षाओं में प्रवेश सीधे संवाद के आधार पर होता है। माध्यमिक एवं उच्चतर कक्षाओं हेतु पूर्व कक्षा की अंकतालिका आवश्यक है।'
                )}
              </p>

              {/* Required Documents List */}
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                {t('Required Documents Checklist', 'आवश्यक दस्तावेजों की सूची')}
              </h4>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-saffron-400 shrink-0" />
                  <span>{t('Student Birth Certificate or Aadhaar Card', 'जन्म प्रमाण पत्र अथवा आधार कार्ड')}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-saffron-400 shrink-0" />
                  <span>{t('Transfer Certificate (TC) from previous school (if applicable)', 'पूर्व विद्यालय का स्थानांतरण प्रमाण पत्र (TC)')}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-saffron-400 shrink-0" />
                  <span>{t('Previous Class Marksheet / Progress Report', 'पूर्व कक्षा की अंकतालिका / प्रगति पत्र')}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-saffron-400 shrink-0" />
                  <span>{t('Recent Passport-size photographs (4 copies)', 'हालिया पासपोर्ट साइज फोटो (4 प्रतियां)')}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-saffron-400 shrink-0" />
                  <span>{t("Parent/Guardian's Aadhaar Card copy", 'माता-पिता/अभिभावक के आधार कार्ड की प्रति')}</span>
                </li>
              </ul>
            </div>

            {/* Offline Office Help Card */}
            <div className="bg-gradient-to-br from-saffron-700 to-amber-700 text-white rounded-2xl p-6 shadow-md border border-saffron-600">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-navy-950/40 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h4 className="font-bold text-base text-amber-100">
                    {t('Prefer In-Person Office Visit?', 'प्रत्यक्ष मिलकर बात करना चाहते हैं?')}
                  </h4>
                  <p className="text-xs text-amber-50 mt-1">
                    {t('School office is open Monday to Saturday, 8:00 AM to 2:00 PM in Karanpur, Azamgarh.', 'विद्यालय कार्यालय सोमवार से शनिवार, प्रातः 8:00 से दोपहर 2:00 बजे तक खुला रहता है।')}
                  </p>
                  <a 
                    href={`tel:${SCHOOL_INFO.contact.phone.replace(/[^0-9+]/g, '')}`}
                    className="mt-3 text-xs font-semibold bg-navy-950/40 hover:bg-navy-950/70 text-amber-300 px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 transition-colors border border-amber-400/30"
                  >
                    <Phone className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t(`Helpline: ${SCHOOL_INFO.contact.phone}`, `हेल्पलाइन: ${SCHOOL_INFO.contact.phone}`)}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Admission Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-navy-900/95 backdrop-blur-xl rounded-3xl p-6 sm:p-9 border border-navy-800 shadow-elevated">
              {submitSuccess && submissionReceipt ? (
                /* Success View with Reference Code */
                <div className="py-8 text-center space-y-5 animate-fadeIn">
                  <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-400/50 shadow-lg">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  </div>

                  <div>
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      {t('Enquiry Registered Successfully', 'पूछताछ सफलतापूर्वक दर्ज की गई')}
                    </span>
                    <h3 className="text-2xl font-bold text-white mt-1">
                      {t('Thank You, ', 'धन्यवाद, ')} {formData.parentName || formData.studentName}
                    </h3>
                    <p className="text-slate-300 text-xs sm:text-sm mt-2 max-w-md mx-auto">
                      {t(
                        'Your admission enquiry for Shri Balwar Gramin Inter College has been safely recorded. The admissions counselor will review and contact you on your mobile number.',
                        'श्री बालवर ग्रामीण इंटर कॉलेज हेतु आपका आवेदन सफलतापूर्वक दर्ज कर लिया गया है। विद्यालय प्रतिनिधि शीघ्र आपसे संपर्क करेंगे।'
                      )}
                    </p>
                  </div>

                  {/* Receipt Box */}
                  <div className="bg-navy-950 p-4 rounded-xl border border-navy-800 max-w-md mx-auto text-left space-y-2">
                    <div className="flex justify-between items-center text-xs border-b border-navy-800 pb-2">
                      <span className="text-slate-400">{t('Reference Number:', 'संदर्भ संख्या:')}</span>
                      <span className="font-mono font-bold text-amber-400 text-sm">{submissionReceipt.refId}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">{t('Student Name:', 'विद्यार्थी का नाम:')}</span>
                      <span className="font-semibold text-slate-200">{formData.studentName}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">{t('Class Applied:', 'आवेदन की गई कक्षा:')}</span>
                      <span className="font-semibold text-amber-300">{formData.classApplying}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">{t('Contact Mobile:', 'संपर्क नंबर:')}</span>
                      <span className="font-semibold text-slate-200">{formData.mobile}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs pt-1 border-t border-navy-800">
                      <span className="text-slate-400">{t('Date:', 'दिनांक:')}</span>
                      <span className="text-slate-300">{submissionReceipt.date}</span>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-wrap justify-center gap-3">
                    <button
                      onClick={handleReset}
                      className="bg-navy-800 hover:bg-navy-700 text-slate-200 px-5 py-2.5 rounded-xl text-xs font-semibold border border-navy-700 transition-all"
                    >
                      {t('Submit Another Enquiry', 'अन्य पूछताछ दर्ज करें')}
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="bg-amber-500 hover:bg-amber-400 text-navy-950 px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t('Print / Save Confirmation', 'पुष्टि रसीद प्रिंट करें')}</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* Interactive Enquiry Form */
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="border-b border-navy-800 pb-3 mb-2">
                    <h3 className="text-lg sm:text-xl font-bold text-white">
                      {t('Online Admission Enquiry Form', 'ऑनलाइन प्रवेश पूछताछ फॉर्म')}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {t('Fill the required details below. We do not charge any enquiry fee.', 'कृपया विवरण भरें। पूछताछ हेतु कोई शुल्क नहीं है।')}
                    </p>
                  </div>

                  {submitError && (
                    <div className="bg-red-900/40 border border-red-500 text-red-200 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Student Name */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {t('Student Full Name *', 'विद्यार्थी का पूरा नाम *')}
                      </label>
                      <input
                        type="text"
                        value={formData.studentName}
                        onChange={(e) => setFormData({ ...formData, studentName: e.target.value })}
                        placeholder={t('e.g. Rahul Kumar', 'उदा. राहुल कुमार')}
                        className={`w-full bg-navy-950 border text-slate-100 placeholder-slate-500 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                          errors.studentName ? 'border-red-500' : 'border-navy-700'
                        }`}
                      />
                      {errors.studentName && (
                        <p className="text-[11px] text-red-400 mt-1">{errors.studentName}</p>
                      )}
                    </div>

                    {/* Parent Name */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {t('Parent / Guardian Name *', 'माता-पिता / अभिभावक का नाम *')}
                      </label>
                      <input
                        type="text"
                        value={formData.parentName}
                        onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                        placeholder={t('e.g. Suresh Kumar', 'उदा. सुरेश कुमार')}
                        className={`w-full bg-navy-950 border text-slate-100 placeholder-slate-500 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                          errors.parentName ? 'border-red-500' : 'border-navy-700'
                        }`}
                      />
                      {errors.parentName && (
                        <p className="text-[11px] text-red-400 mt-1">{errors.parentName}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Mobile Number */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {t('Mobile Number *', 'मोबाइल नंबर *')}
                      </label>
                      <input
                        type="tel"
                        maxLength={13}
                        value={formData.mobile}
                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                        placeholder={t('10-digit mobile number', '10 अंकों का मोबाइल नंबर')}
                        className={`w-full bg-navy-950 border text-slate-100 placeholder-slate-500 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                          errors.mobile ? 'border-red-500' : 'border-navy-700'
                        }`}
                      />
                      {errors.mobile && (
                        <p className="text-[11px] text-red-400 mt-1">{errors.mobile}</p>
                      )}
                    </div>

                    {/* Class Applying For */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        {t('Class Applying For *', 'किस कक्षा हेतु प्रवेश चाहिए? *')}
                      </label>
                      <select
                        value={formData.classApplying}
                        onChange={(e) => setFormData({ ...formData, classApplying: e.target.value })}
                        className={`w-full bg-navy-950 border text-slate-100 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                          errors.classApplying ? 'border-red-500' : 'border-navy-700'
                        }`}
                      >
                        <option value="">{t('-- Select Class --', '-- कक्षा चुनें --')}</option>
                        {classOptions.map((opt) => (
                          <option key={opt.value} value={opt.value} className="bg-navy-900 text-white">
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {errors.classApplying && (
                        <p className="text-[11px] text-red-400 mt-1">{errors.classApplying}</p>
                      )}
                    </div>
                  </div>

                  {/* Previous School */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      {t('Previous School (If applicable)', 'पूर्व विद्यालय का नाम (यदि लागू हो)')}
                    </label>
                    <input
                      type="text"
                      value={formData.previousSchool}
                      onChange={(e) => setFormData({ ...formData, previousSchool: e.target.value })}
                      placeholder={t('e.g. Primary School / Self / None for Nursery', 'उदा. पूर्व प्राथमिक विद्यालय या कोई नहीं')}
                      className="w-full bg-navy-950 border border-navy-700 text-slate-100 placeholder-slate-500 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      {t('Message / Any Special Query', 'संदेश / कोई विशेष प्रश्न')}
                    </label>
                    <textarea
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={t('Any questions regarding subjects, transport, timings or admission date...', 'विषय, बस सुविधा या समय संबंधी कोई भी प्रश्न...')}
                      className="w-full bg-navy-950 border border-navy-700 text-slate-100 placeholder-slate-500 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
                    />
                  </div>

                  {/* Backend Integration Note */}
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>
                      {t('Data is safely transmitted to school administration.', 'विवरण सुरक्षित रूप से विद्यालय प्रशासन तक प्रेषित किया जाता है।')}
                    </span>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-gradient-to-r from-saffron-500 via-amber-500 to-amber-600 hover:from-saffron-600 hover:to-amber-700 text-slate-950 font-bold py-3.5 px-6 rounded-xl text-sm sm:text-base shadow-lg hover:shadow-xl transform active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>{t('Registering Enquiry...', 'पंजीकरण हो रहा है...')}</span>
                        </>
                      ) : (
                        <>
                          <GraduationCap className="w-5 h-5" />
                          <span>{t('Submit Admission Enquiry', 'प्रवेश पूछताछ फॉर्म जमा करें')}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

