import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SCHOOL_INFO } from '../data/content';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  validateAndSanitizeInput, 
  sanitizeEmail, 
  checkFormRateLimit 
} from '../lib/security';
import type { ContactFormData } from '../types';
import { 
  MapPin, Phone, Mail, Clock, Send, 
  CheckCircle2, AlertCircle, ExternalLink, Loader2, Database 
} from 'lucide-react';

export const ContactSection: React.FC = () => {
  const { t } = useLanguage();

  const [formData, setFormData] = useState<ContactFormData>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormData, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const validate = (): boolean => {
    const errs: Partial<Record<keyof ContactFormData, string>> = {};

    if (!formData.name.trim()) {
      errs.name = t('Please enter your name', 'कृपया अपना नाम दर्ज करें');
    }

    if (!formData.phone.trim()) {
      errs.phone = t('Please enter your contact number', 'कृपया संपर्क नंबर दर्ज करें');
    }

    if (!formData.message.trim()) {
      errs.message = t('Please write your message or query', 'कृपया अपना संदेश या प्रश्न लिखें');
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // OWASP A04: Form Rate Limiting (max 3 messages per 2 minutes)
    const rateCheck = checkFormRateLimit('contact_enquiry', 3, 120);
    if (!rateCheck.allowed) {
      setErrorMessage(
        t(
          `Too many submissions. For your security, please wait ${rateCheck.retryAfter} seconds before sending another message.`,
          `अत्यधिक संदेश भेजे गए। सुरक्षा कारणों से कृपया ${rateCheck.retryAfter} सेकंड बाद पुनः प्रयास करें।`
        )
      );
      return;
    }

    if (!validate()) return;

    // OWASP A03: Input Sanitization
    const cleanName = validateAndSanitizeInput(formData.name, 100);
    const cleanPhone = validateAndSanitizeInput(formData.phone, 20);
    const cleanEmail = formData.email ? sanitizeEmail(formData.email) : null;
    const cleanSubject = validateAndSanitizeInput(formData.subject, 150) || 'General Query';
    const cleanMessage = validateAndSanitizeInput(formData.message, 2000);

    setIsSubmitting(true);
    try {
      if (isSupabaseConfigured() && supabase) {
        // Store into Supabase table 'enquiries' via parameterized query
        const { error } = await supabase
          .from('enquiries')
          .insert([
            {
              name: cleanName,
              phone: cleanPhone,
              email: cleanEmail,
              subject: cleanSubject,
              message: cleanMessage,
              created_at: new Date().toISOString()
            }
          ]);

        if (error) {
          console.error('Supabase insert error:', error);
          if (error.code === 'PGRST205' || error.message?.includes('schema cache') || error.message?.includes('enquiries')) {
            throw new Error(
              t(
                "Table 'enquiries' not found in Supabase. Please run the SQL setup query in your Supabase SQL Editor: NOTIFY pgrst, 'reload schema';",
                "सुपाबेस में 'enquiries' टेबल उपलब्ध नहीं है। कृपया सुपाबेस SQL एडिटर में टेबल निर्माण स्क्रिप्ट रन करें।"
              )
            );
          }
          throw new Error(error.message);
        }
      } else {
        // Fallback simulation delay when .env is in local mode
        await new Promise(res => setTimeout(res, 700));
      }

      // Persist in localStorage as reliable offline/local backup
      const existing = JSON.parse(localStorage.getItem('sb_contact_messages') || '[]');
      existing.unshift({
        ...formData,
        id: `MSG-${Date.now()}`,
        sentAt: new Date().toISOString(),
        syncedToSupabase: isSupabaseConfigured()
      });
      localStorage.setItem('sb_contact_messages', JSON.stringify(existing));

      setIsSent(true);
    } catch (err: unknown) {
      // Even if cloud sync fails, save to local backup so visitor query is never lost
      try {
        const existing = JSON.parse(localStorage.getItem('sb_contact_messages') || '[]');
        existing.unshift({
          ...formData,
          id: `MSG-${Date.now()}`,
          sentAt: new Date().toISOString(),
          syncedToSupabase: false,
          note: 'Saved locally (pending Supabase table setup)'
        });
        localStorage.setItem('sb_contact_messages', JSON.stringify(existing));
      } catch {
        // ignore
      }

      const msg = err instanceof Error ? err.message : t('Could not send message. Please contact via phone.', 'संदेश नहीं भेजा जा सका। कृपया दूरभाष पर संपर्क करें।');
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 md:py-24 bg-white text-slate-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 bg-saffron-50 text-saffron-700 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-3 border border-saffron-200">
            <MapPin className="w-4 h-4 text-saffron-600" />
            <span>{t('Get in Touch', 'संपर्क सूत्र')}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
            {t('Contact & Visit Our Campus', 'विद्यालय से संपर्क एवं परिसर भ्रमण')}
          </h2>
          <p className="mt-3 text-slate-600 text-base sm:text-lg">
            {t(
              'We are located in Karanpur, Azamgarh, Uttar Pradesh. Feel free to contact our administrative desk.',
              'हम करनपुर, आज़मगढ़, उत्तर प्रदेश में स्थित हैं। प्रवेश अथवा किसी भी जानकारी हेतु निसंकोच संपर्क करें।'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Address, Phone, Email & Map */}
          <div className="lg:col-span-5 space-y-6">
            {/* Quick Contact Cards */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 shadow-subtle space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-navy-900 text-amber-400 flex items-center justify-center shrink-0 shadow-sm">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t('School Campus Address', 'विद्यालय परिसर का पता')}
                  </h4>
                  <p className="text-base font-bold text-navy-900 mt-0.5">
                    {t(SCHOOL_INFO.nameEn, SCHOOL_INFO.nameHi)}
                  </p>
                  <p className="text-sm text-slate-600 mt-1">
                    {t(SCHOOL_INFO.contact.addressEn, SCHOOL_INFO.contact.addressHi)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-3 border-t border-slate-200">
                <div className="w-11 h-11 rounded-xl bg-navy-900 text-amber-400 flex items-center justify-center shrink-0 shadow-sm">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t('Phone / Office Helpline', 'दूरभाष / कार्यालय संपर्क')}
                  </h4>
                  <a 
                    href={`tel:${SCHOOL_INFO.contact.phone.replace(/[^0-9+]/g, '')}`}
                    className="text-sm font-bold text-navy-900 hover:text-amber-600 mt-0.5 font-mono block transition-colors"
                  >
                    {SCHOOL_INFO.contact.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-3 border-t border-slate-200">
                <div className="w-11 h-11 rounded-xl bg-navy-900 text-amber-400 flex items-center justify-center shrink-0 shadow-sm">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t('Official Email', 'ई-मेल पता')}
                  </h4>
                  <a 
                    href={`mailto:${SCHOOL_INFO.contact.email}`}
                    className="text-sm font-semibold text-navy-900 hover:text-amber-600 mt-0.5 break-all block transition-colors"
                  >
                    {SCHOOL_INFO.contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4 pt-3 border-t border-slate-200">
                <div className="w-11 h-11 rounded-xl bg-navy-900 text-amber-400 flex items-center justify-center shrink-0 shadow-sm">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t('Visiting Hours', 'कार्यालय समय')}
                  </h4>
                  <p className="text-sm font-medium text-slate-700 mt-0.5">
                    {t(SCHOOL_INFO.contact.officeHoursEn, SCHOOL_INFO.contact.officeHoursHi)}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {t('Closed on Sundays and Gazetted Holidays', 'रविवार एवं राजपत्रित अवकाशों पर बंद')}
                  </p>
                </div>
              </div>
            </div>

            {/* Google Maps Embed / Location Preview */}
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-subtle bg-slate-100">
              <div className="bg-navy-900 text-white p-3.5 flex items-center justify-between text-xs">
                <span className="font-bold flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-400" />
                  <span>{t('Map: Karanpur, Azamgarh, U.P.', 'मानचित्र: करनपुर, आज़मगढ़')}</span>
                </span>
                <a
                  href={SCHOOL_INFO.contact.mapCoordinates.googleMapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-amber-300 hover:text-white flex items-center gap-1 underline underline-offset-2"
                >
                  <span>{t('Open Google Maps', 'गूगल मैप में खोलें')}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              
              <div className="relative h-56 w-full bg-slate-200">
                <iframe
                  title="Shri Balwar Gramin Inter College Location Placeholder"
                  src={SCHOOL_INFO.contact.mapCoordinates.googleMapsEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <div className="p-2.5 bg-slate-50 text-[11px] text-slate-600 border-t border-slate-200 flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>
                  {t(
                    'Village & Post: Karanpur, District: Azamgarh, Uttar Pradesh, PIN - 276128',
                    'ग्राम व पोस्ट: करनपुर, जनपद: आज़मगढ़, उत्तर प्रदेश, पिन - 276128'
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="bg-slate-50 rounded-3xl p-6 sm:p-9 border border-slate-200 shadow-elevated">
              <div className="border-b border-slate-200 pb-3 mb-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="text-xl sm:text-2xl font-bold text-navy-900">
                    {t('Send a General Message / Query', 'सामान्य संदेश अथवा पूछताछ भेजें')}
                  </h3>
                  <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                    isSupabaseConfigured()
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}>
                    <Database className="w-3 h-3 text-amber-500" />
                    <span>
                      {isSupabaseConfigured()
                        ? t('Supabase Database: Connected', 'सुपाबेस डेटाबेस: कनेक्टेड')
                        : t('Local Mode (Add keys in .env)', 'लोकल मोड (.env में कीज जोड़ें)')}
                    </span>
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-600">
                  {t(
                    'Have questions regarding admissions, faculty, or timings? Write to us and we will respond promptly.',
                    'प्रवेश, समय, या अन्य किसी विषय में जानकारी हेतु संदेश लिखें।'
                  )}
                </p>
              </div>

              {isSent ? (
                <div className="py-10 text-center space-y-4 animate-fadeIn">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md">
                    <CheckCircle2 className="w-10 h-10" />
                  </div>
                  <h4 className="text-xl font-bold text-navy-900">
                    {t('Message Sent Successfully!', 'संदेश सफलतापूर्वक प्राप्त हुआ!')}
                  </h4>
                  <p className="text-slate-600 text-xs sm:text-sm max-w-md mx-auto">
                    {t(
                      'Thank you for reaching out to Shri Balwar Gramin Inter College. Our office desk has logged your query.',
                      'श्री बालवर ग्रामीण इंटर कॉलेज से संपर्क करने के लिए धन्यवाद। विद्यालय कार्यालय जल्द उत्तर देगा।'
                    )}
                  </p>
                  <button
                    onClick={() => {
                      setIsSent(false);
                      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
                    }}
                    className="bg-navy-900 hover:bg-navy-800 text-amber-300 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all mt-4"
                  >
                    {t('Send Another Message', 'दूसरा संदेश भेजें')}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {errorMessage && (
                    <div className="bg-red-50 border border-red-300 text-red-800 p-3 rounded-xl text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {t('Your Name *', 'आपका नाम *')}
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder={t('Enter your full name', 'अपना पूरा नाम दर्ज करें')}
                        className={`w-full bg-white border px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                          errors.name ? 'border-red-500' : 'border-slate-300'
                        }`}
                      />
                      {errors.name && (
                        <p className="text-[11px] text-red-500 mt-1">{errors.name}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {t('Phone / Mobile Number *', 'फोन / मोबाइल नंबर *')}
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder={t('10-digit mobile number', 'मोबाइल नंबर दर्ज करें')}
                        className={`w-full bg-white border px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                          errors.phone ? 'border-red-500' : 'border-slate-300'
                        }`}
                      />
                      {errors.phone && (
                        <p className="text-[11px] text-red-500 mt-1">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {t('Email Address (Optional)', 'ई-मेल पता (वैकल्पिक)')}
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="example@gmail.com"
                        className="w-full bg-white border border-slate-300 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {t('Subject', 'विषय')}
                      </label>
                      <input
                        type="text"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder={t('e.g. Admission / Transport Query', 'उदा. प्रवेश / बस सुविधा पूछताछ')}
                        className="w-full bg-white border border-slate-300 px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {t('Your Message *', 'आपका संदेश *')}
                    </label>
                    <textarea
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder={t('Type your message or enquiry in detail...', 'अपना संदेश अथवा प्रश्न यहाँ लिखें...')}
                      className={`w-full bg-white border px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none ${
                        errors.message ? 'border-red-500' : 'border-slate-300'
                      }`}
                    />
                    {errors.message && (
                      <p className="text-[11px] text-red-500 mt-1">{errors.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-navy-900 hover:bg-navy-950 text-amber-300 hover:text-white font-bold py-3.5 px-6 rounded-xl text-sm sm:text-base shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>{t('Saving Enquiry to Database...', 'डेटाबेस में सहेजा जा रहा है...')}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>{t('Send Message to School Desk', 'विद्यालय को संदेश भेजें')}</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

