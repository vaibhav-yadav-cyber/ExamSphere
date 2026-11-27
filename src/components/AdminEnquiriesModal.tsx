import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  X, Lock, ShieldCheck, 
  FileSpreadsheet, User, Phone, MessageSquare, 
  RefreshCw, Database, ArrowRight 
} from 'lucide-react';

interface AdmissionRecord {
  referenceId: string;
  studentName: string;
  parentName: string;
  mobile: string;
  classApplying: string;
  previousSchool?: string;
  message?: string;
  submittedAt: string;
}

interface ContactQueryRecord {
  id?: string;
  name: string;
  phone: string;
  email?: string | null;
  subject?: string;
  message: string;
  created_at: string;
}

interface AdminEnquiriesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminEnquiriesModal: React.FC<AdminEnquiriesModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { user, isAdmin, userRole } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'contact' | 'admission'>('contact');
  const [admissionEnquiries, setAdmissionEnquiries] = useState<AdmissionRecord[]>([]);
  const [contactQueries, setContactQueries] = useState<ContactQueryRecord[]>([]);
  const [isLoadingSupabase, setIsLoadingSupabase] = useState(false);

  // Authenticated RBAC access: Only logged in Admin or Staff
  const isAuthorized = Boolean(user && (isAdmin || userRole === 'staff'));

  useEffect(() => {
    if (isOpen && isAuthorized) {
      loadLocalRecords();
      if (isSupabaseConfigured()) {
        fetchFromSupabase();
      }
    }
  }, [isOpen, isAuthorized]);

  const loadLocalRecords = () => {
    try {
      const admissions = JSON.parse(localStorage.getItem('sb_admission_enquiries') || '[]');
      setAdmissionEnquiries(admissions);

      const localContacts = JSON.parse(localStorage.getItem('sb_contact_messages') || '[]');
      setContactQueries(localContacts.map((c: any) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        email: c.email,
        subject: c.subject,
        message: c.message,
        created_at: c.sentAt || new Date().toISOString()
      })));
    } catch {
      // Ignore parse error
    }
  };

  const fetchFromSupabase = async () => {
    if (!supabase) return;
    setIsLoadingSupabase(true);
    try {
      const { data, error } = await supabase
        .from('enquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setContactQueries(data as ContactQueryRecord[]);
      }
    } catch (err) {
      console.error('Failed to fetch from Supabase:', err);
    } finally {
      setIsLoadingSupabase(false);
    }
  };

  const exportContactCSV = () => {
    if (contactQueries.length === 0) return;

    const headers = ['ID', 'Name', 'Phone', 'Email', 'Subject', 'Message', 'Date'];
    const rows = contactQueries.map(c => [
      `"${c.id || ''}"`,
      `"${c.name || ''}"`,
      `"${c.phone || ''}"`,
      `"${c.email || ''}"`,
      `"${(c.subject || '').replace(/"/g, '""')}"`,
      `"${(c.message || '').replace(/"/g, '""')}"`,
      `"${new Date(c.created_at).toLocaleString('en-IN')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Contact_Queries_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportAdmissionCSV = () => {
    if (admissionEnquiries.length === 0) return;

    const headers = ['Reference ID', 'Student Name', 'Parent Name', 'Mobile', 'Class Applying', 'Previous School', 'Message', 'Date'];
    const rows = admissionEnquiries.map(e => [
      `"${e.referenceId || ''}"`,
      `"${e.studentName || ''}"`,
      `"${e.parentName || ''}"`,
      `"${e.mobile || ''}"`,
      `"${e.classApplying || ''}"`,
      `"${(e.previousSchool || '').replace(/"/g, '""')}"`,
      `"${(e.message || '').replace(/"/g, '""')}"`,
      `"${new Date(e.submittedAt).toLocaleString('en-IN')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Admission_Applications_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-navy-900 border border-navy-700 text-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-navy-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-white">
                {t('Staff Portal — View Submitted Enquiries', 'स्टाफ पोर्टल — प्राप्त पूछताछ व संदेश')}
              </h3>
              <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                <span className="flex items-center gap-1">
                  <Database className="w-3 h-3 text-amber-400" />
                  {isSupabaseConfigured()
                    ? t('Supabase Cloud Sync Active', 'सुपाबेस क्लाउड सिंक सक्रिय')
                    : t('Local Browser Storage Mode', 'स्थानीय ब्राउज़र स्टोरेज मोड')}
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-white bg-navy-800 hover:bg-navy-700 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {!isAuthorized ? (
          /* Authentication Required Screen */
          <div className="py-12 max-w-sm mx-auto text-center space-y-4">
            <div className="w-14 h-14 bg-navy-800 rounded-full flex items-center justify-center mx-auto text-amber-400 border border-navy-700">
              <Lock className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">
                {t('Authorized Personnel Only', 'केवल अधिकृत विद्यालय कार्मिक')}
              </h4>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {t(
                  'Viewing school contact queries and student admission applications requires signing in with an authorized Admin or Teacher account.',
                  'प्राप्त संदेश एवं छात्र प्रवेश आवेदन देखने हेतु अधिकृत एडमिन या शिक्षक खाते से लॉगिन करना अनिवार्य है।'
                )}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/admin/login');
                }}
                className="w-full bg-gradient-to-r from-saffron-500 to-amber-600 hover:from-saffron-600 hover:to-amber-700 text-slate-950 font-bold py-2.5 rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                <span>{t('Go to Staff & Admin Login', 'स्टाफ एवं एडमिन लॉगिन पर जाएं')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Enquiries List View */
          <div className="flex-1 flex flex-col overflow-hidden pt-4 space-y-4">
            {/* Tabs & Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-navy-950 p-3 rounded-2xl border border-navy-800">
              {/* Tabs */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('contact')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'contact'
                      ? 'bg-amber-500 text-navy-950 shadow-md'
                      : 'text-slate-300 hover:text-white bg-navy-900'
                  }`}
                >
                  {t('Contact Form Queries', 'संपर्क संदेश (Enquiries)')} ({contactQueries.length})
                </button>
                <button
                  onClick={() => setActiveTab('admission')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === 'admission'
                      ? 'bg-amber-500 text-navy-950 shadow-md'
                      : 'text-slate-300 hover:text-white bg-navy-900'
                  }`}
                >
                  {t('Admissions', 'प्रवेश आवेदन')} ({admissionEnquiries.length})
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                {activeTab === 'contact' && isSupabaseConfigured() && (
                  <button
                    onClick={fetchFromSupabase}
                    disabled={isLoadingSupabase}
                    className="flex items-center gap-1.5 bg-navy-800 hover:bg-navy-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium border border-navy-700 transition-all"
                    title="Refresh from Supabase"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isLoadingSupabase ? 'animate-spin' : ''}`} />
                    <span>{t('Refresh', 'रीफ्रेश')}</span>
                  </button>
                )}

                <button
                  onClick={activeTab === 'contact' ? exportContactCSV : exportAdmissionCSV}
                  disabled={(activeTab === 'contact' ? contactQueries.length : admissionEnquiries.length) === 0}
                  className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold px-3 py-1.5 rounded-lg text-xs transition-all"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>{t('Download Excel / CSV', 'एक्सेल/CSV डाउनलोड')}</span>
                </button>
              </div>
            </div>

            {/* List Content */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {activeTab === 'contact' ? (
                /* Contact Queries View */
                contactQueries.length > 0 ? (
                  contactQueries.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-navy-950/70 p-4 rounded-xl border border-navy-800 hover:border-amber-500/50 transition-all space-y-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-800/80 pb-2">
                        <span className="font-bold text-sm text-white flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-amber-400" />
                          <span>{item.name}</span>
                        </span>
                        <span className="bg-amber-500/20 text-amber-300 font-semibold px-2 py-0.5 rounded text-[11px]">
                          {item.subject || 'General Query'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-300">
                        <div>
                          <span className="text-slate-500 block text-[10px] uppercase font-bold">{t('Phone', 'फोन')}</span>
                          <a href={`tel:${item.phone}`} className="font-mono text-amber-300 hover:underline flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            <span>{item.phone}</span>
                          </a>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px] uppercase font-bold">{t('Email', 'ई-मेल')}</span>
                          <span className="text-slate-300 break-all">{item.email || '—'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px] uppercase font-bold">{t('Date', 'दिनांक')}</span>
                          <span className="text-slate-400">
                            {new Date(item.created_at).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="bg-navy-900/80 p-2.5 rounded-lg text-slate-200 text-xs border border-navy-800">
                        <span className="text-amber-400 font-bold block text-[11px] mb-0.5">{t('Message:', 'संदेश:')}</span>
                        "{item.message}"
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <MessageSquare className="w-10 h-10 text-slate-500 mx-auto opacity-40" />
                    <p className="text-sm font-semibold text-slate-300">
                      {t('No contact enquiries received yet.', 'अभी तक कोई संपर्क संदेश प्राप्त नहीं हुआ है।')}
                    </p>
                    <p className="text-xs text-slate-500">
                      {t('Queries sent via the Contact page form will appear here and in your Supabase table.', 'वेबसाइट के संपर्क फॉर्म द्वारा भेजे गए संदेश यहाँ और आपके सुपाबेस टेबल में दिखाई देंगे।')}
                    </p>
                  </div>
                )
              ) : (
                /* Admission Applications View */
                admissionEnquiries.length > 0 ? (
                  admissionEnquiries.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-navy-950/70 p-4 rounded-xl border border-navy-800 hover:border-amber-500/50 transition-all space-y-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-800/80 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-amber-400 bg-navy-900 px-2 py-0.5 rounded border border-navy-800">
                            {item.referenceId || `ENQ-${idx + 1}`}
                          </span>
                          <span className="font-bold text-sm text-white flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5 text-amber-400" />
                            <span>{item.studentName}</span>
                          </span>
                        </div>
                        <span className="bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded text-[11px]">
                          {item.classApplying}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-slate-300">
                        <div>
                          <span className="text-slate-500 block text-[10px] uppercase font-bold">{t('Parent / Guardian', 'अभिभावक')}</span>
                          <span className="font-semibold">{item.parentName}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px] uppercase font-bold">{t('Mobile Number', 'मोबाइल')}</span>
                          <a href={`tel:${item.mobile}`} className="font-mono text-amber-300 hover:underline flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            <span>{item.mobile}</span>
                          </a>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px] uppercase font-bold">{t('Date Received', 'दिनांक')}</span>
                          <span className="text-slate-400">
                            {new Date(item.submittedAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                      </div>

                      {item.previousSchool && (
                        <div className="text-[11px] text-slate-400">
                          <span className="text-slate-500 font-bold">{t('Previous School:', 'पूर्व विद्यालय:')} </span>
                          <span>{item.previousSchool}</span>
                        </div>
                      )}

                      {item.message && (
                        <div className="bg-navy-900/80 p-2.5 rounded-lg text-slate-300 text-[11px] italic border border-navy-800">
                          "{item.message}"
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <FileSpreadsheet className="w-10 h-10 text-slate-500 mx-auto opacity-40" />
                    <p className="text-sm font-semibold text-slate-300">
                      {t('No admission enquiries received yet.', 'अभी तक कोई प्रवेश पूछताछ दर्ज नहीं हुई है।')}
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
