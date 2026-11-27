import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotices } from '../context/NoticeContext';
import { useGallery, isDefaultGalleryItem } from '../context/GalleryContext';
import { useLanguage } from '../context/LanguageContext';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { SCHOOL_INFO } from '../data/content';
import type { GalleryItem } from '../types';
import { ToastContainer, useToast } from '../components/Toast';
import { ConfirmModal, type ConfirmVariant } from '../components/ConfirmModal';
import { 
  LogOut, Database, RefreshCw, Search, 
  Download, Mail, Phone, MessageSquare, Clock, 
  User, CheckCircle2, Plus, Trash2, 
  Bell, FileText, ExternalLink, ShieldCheck, 
  Lock, Loader2, Image as ImageIcon, Upload, Eye, X,
  Copy, Check
} from 'lucide-react';

interface ContactQueryRecord {
  id?: string;
  name: string;
  phone: string;
  email?: string | null;
  subject?: string;
  message: string;
  created_at: string;
}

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

export const AdminDashboardPage: React.FC = () => {
  const { user, loading: authLoading, signOut, isAdmin, isSupabaseActive } = useAuth();
  const { notices, publishNotice, deleteNotice, refreshNotices, isRealtimeActive } = useNotices();
  const { galleryItems, uploadGalleryImage, deleteGalleryImage, refreshGallery, isTableMissing } = useGallery();
  const { toasts, showToast, dismissToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'enquiries' | 'admissions' | 'notices' | 'gallery'>('enquiries');

  // Gallery Management State
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryPreview, setGalleryPreview] = useState<string | null>(null);
  const [galleryTitleHi, setGalleryTitleHi] = useState('');
  const [galleryTitleEn, setGalleryTitleEn] = useState('');
  const [galleryCaptionHi, setGalleryCaptionHi] = useState('');
  const [galleryCaptionEn, setGalleryCaptionEn] = useState('');
  const [galleryCategory, setGalleryCategory] = useState<'campus' | 'classroom' | 'labs' | 'sports' | 'cultural'>('campus');
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [gallerySuccessMsg, setGallerySuccessMsg] = useState(false);
  const [deletingGalleryId, setDeletingGalleryId] = useState<string | null>(null);
  const [galleryCategoryFilter, setGalleryCategoryFilter] = useState<string>('all');
  const [gallerySearchQuery, setGallerySearchQuery] = useState<string>('');
  const [previewImageModal, setPreviewImageModal] = useState<GalleryItem | null>(null);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [isRetryingGallery, setIsRetryingGallery] = useState(false);

  // Custom Confirmation Modal State (replaces native window.confirm)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    itemTitle?: string;
    message: string;
    subMessage?: string;
    variant: ConfirmVariant;
    confirmText: string;
    cancelText: string;
    isLoading: boolean;
    onConfirm: () => Promise<void> | void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    variant: 'warning',
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    isLoading: false,
    onConfirm: () => {},
  });

  const closeConfirmModal = () => {
    if (confirmModal.isLoading) return;
    setConfirmModal(prev => ({ ...prev, isOpen: false }));
  };

  // Enquiries Data
  const [contactQueries, setContactQueries] = useState<ContactQueryRecord[]>([]);
  const [admissionRecords, setAdmissionRecords] = useState<AdmissionRecord[]>([]);
  const [isLoadingEnquiries, setIsLoadingEnquiries] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEnquiry, setSelectedEnquiry] = useState<ContactQueryRecord | null>(null);

  // Notices Form
  const [newNoticeTitleEn, setNewNoticeTitleEn] = useState('');
  const [newNoticeTitleHi, setNewNoticeTitleHi] = useState('');
  const [newNoticeCategory, setNewNoticeCategory] = useState<'admission' | 'exam' | 'holiday' | 'event' | 'circular'>('circular');
  const [newNoticeDetailsEn, setNewNoticeDetailsEn] = useState('');
  const [newNoticeDetailsHi, setNewNoticeDetailsHi] = useState('');
  const [isSubmittingNotice, setIsSubmittingNotice] = useState(false);
  const [noticeSavedMsg, setNoticeSavedMsg] = useState(false);
  const [deletingNoticeId, setDeletingNoticeId] = useState<string | null>(null);

  const filteredGalleryItems = galleryItems.filter(item => {
    const matchesCategory = galleryCategoryFilter === 'all' || item.category === galleryCategoryFilter;
    const query = gallerySearchQuery.toLowerCase().trim();
    const matchesQuery = !query ||
      item.titleEn.toLowerCase().includes(query) ||
      item.titleHi.toLowerCase().includes(query) ||
      item.captionEn.toLowerCase().includes(query) ||
      item.captionHi.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  // 1. Strict RBAC Protected Route Check: Admin Only
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/admin/login', { replace: true });
      } else if (!isAdmin) {
        navigate('/staff/dashboard', { replace: true });
      }
    }
  }, [user, isAdmin, authLoading, navigate]);

  // 2. Fetch Data
  useEffect(() => {
    if (user) {
      fetchEnquiries();
      loadAdmissionRecords();
    }
  }, [user]);

  const fetchEnquiries = async () => {
    setIsLoadingEnquiries(true);

    // Try Supabase first if active
    if (supabase && isSupabaseConfigured()) {
      try {
        const { data, error } = await supabase
          .from('enquiries')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && data) {
          setContactQueries(data as ContactQueryRecord[]);
          setIsLoadingEnquiries(false);
          return;
        } else {
          console.warn('Supabase fetch failed or table empty:', error);
        }
      } catch (err) {
        console.warn('Supabase enquiries error:', err);
      }
    }

    // Fallback to local storage
    try {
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
      setContactQueries([]);
    } finally {
      setIsLoadingEnquiries(false);
    }
  };

  const loadAdmissionRecords = () => {
    try {
      const localAdmissions = JSON.parse(localStorage.getItem('sb_admission_enquiries') || '[]');
      setAdmissionRecords(localAdmissions);
    } catch {
      setAdmissionRecords([]);
    }
  };

  const handleCopyMigrationSQL = async () => {
    const sql = `-- =========================================================================
-- CREATE PUBLIC.GALLERY TABLE AND STORAGE BUCKET (IDEMPOTENT)
-- =========================================================================
CREATE TABLE IF NOT EXISTS public.gallery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    image_url TEXT NOT NULL,
    storage_path TEXT,
    title_hi TEXT DEFAULT '',
    title_en TEXT DEFAULT '',
    caption_hi TEXT DEFAULT '',
    caption_en TEXT DEFAULT '',
    category TEXT DEFAULT 'campus' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view gallery photos" ON public.gallery;
CREATE POLICY "Public can view gallery photos" ON public.gallery FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Only admin can insert gallery photos" ON public.gallery;
CREATE POLICY "Only admin can insert gallery photos" ON public.gallery FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Only admin can delete gallery photos" ON public.gallery;
CREATE POLICY "Only admin can delete gallery photos" ON public.gallery FOR DELETE TO authenticated USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Only admin can update gallery photos" ON public.gallery;
CREATE POLICY "Only admin can update gallery photos" ON public.gallery FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND schemaname = 'public' 
    AND tablename = 'gallery'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.gallery;
  END IF;
END $$;

INSERT INTO storage.buckets (id, name, public) VALUES ('gallery', 'gallery', true) ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public Read Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Public Read Access for Gallery Bucket" ON storage.objects FOR SELECT TO public USING (bucket_id = 'gallery');

DROP POLICY IF EXISTS "Only Admin Upload Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Only Admin Upload Access for Gallery Bucket" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'gallery');

DROP POLICY IF EXISTS "Only Admin Delete Access for Gallery Bucket" ON storage.objects;
CREATE POLICY "Only Admin Delete Access for Gallery Bucket" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'gallery');

NOTIFY pgrst, 'reload schema';`;

    try {
      await navigator.clipboard.writeText(sql);
      setCopiedSql(true);
      showToast(
        t('SQL migration script copied to clipboard! Paste it into your Supabase SQL Editor and click Run.', 'SQL स्क्रिप्ट क्लिपबोर्ड पर कॉपी हो गई! इसे Supabase SQL एडिटर में पेस्ट करके Run करें।'),
        'success',
        t('Copied to Clipboard', 'कॉपी हो गया')
      );
      setTimeout(() => setCopiedSql(false), 3000);
    } catch {
      showToast(
        t('Failed to copy automatically. Please click "View SQL" to copy manually.', 'कॉपी करने में त्रुटि। कृपया "View SQL" दबाकर मैनुअली कॉपी करें।'),
        'warning'
      );
    }
  };

  const handleRetryGallery = async () => {
    setIsRetryingGallery(true);
    await refreshGallery();
    setTimeout(() => {
      setIsRetryingGallery(false);
      showToast(
        t('Gallery status re-checked.', 'गैलरी स्थिति की पुनः जांच की गई।'),
        'info'
      );
    }, 600);
  };

  const handlePostNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoticeTitleHi.trim() && !newNoticeTitleEn.trim()) return;

    setIsSubmittingNotice(true);
    try {
      const res = await publishNotice({
        titleEn: newNoticeTitleEn.trim() || newNoticeTitleHi.trim(),
        titleHi: newNoticeTitleHi.trim() || newNoticeTitleEn.trim(),
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        category: newNoticeCategory,
        isNew: true,
        detailsEn: newNoticeDetailsEn.trim(),
        detailsHi: newNoticeDetailsHi.trim(),
      });

      if (!res.success) {
        console.error('[AdminDashboard] Failed to publish notice:', res.error);
        const errMsg = res.error?.message || res.error?.details || JSON.stringify(res.error);
        showToast(
          t(`Failed to publish notice to Supabase database. Error: ${errMsg}`, `सुपबेस डेटाबेस में सूचना प्रकाशित करने में त्रुटि हुई: ${errMsg}`),
          'error',
          t('Publish Failed', 'प्रकाशन विफल')
        );
        return;
      }

      setNewNoticeTitleEn('');
      setNewNoticeTitleHi('');
      setNewNoticeDetailsEn('');
      setNewNoticeDetailsHi('');
      showToast(
        t('Notice published successfully!', 'सूचना सफलतापूर्वक प्रकाशित की गई!'),
        'success',
        t('Published', 'प्रकाशित')
      );
      setNoticeSavedMsg(true);
      setTimeout(() => setNoticeSavedMsg(false), 4000);
    } catch (err: any) {
      console.error('[AdminDashboard] Unexpected post notice error:', err);
      showToast(`Error publishing notice: ${err.message || err}`, 'error');
    } finally {
      setIsSubmittingNotice(false);
    }
  };

  const handleDeleteNotice = (id: string, noticeTitle?: string) => {
    if (!isAdmin) {
      showToast(
        t('Notice deletion is restricted to Administrators only.', 'सूचनाएं केवल एडमिन द्वारा हटाई जा सकती हैं।'),
        'warning'
      );
      return;
    }

    setConfirmModal({
      isOpen: true,
      title: t('Confirm Notice Deletion', 'सूचना हटाने की पुष्टि करें'),
      itemTitle: noticeTitle,
      message: t(
        'Are you sure you want to permanently delete this notice? This action will remove it from the Supabase database and live website.',
        'क्या आप वाकई इस सूचना को स्थायी रूप से हटाना चाहते हैं? यह डेटाबेस और वेबसाइट से हट जाएगी।'
      ),
      variant: 'danger',
      confirmText: t('Delete Notice', 'सूचना हटाएं'),
      cancelText: t('Cancel', 'रद्द करें'),
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setDeletingNoticeId(id);
        try {
          const result = await deleteNotice(id);
          if (!result.success) {
            console.error('[AdminDashboard] Failed to delete notice from Supabase:', result.error);
            const errMsg = result.error?.message || result.error?.details || JSON.stringify(result.error);
            showToast(
              t(`Failed to delete notice from database. Error: ${errMsg}`, `डेटाबेस से सूचना हटाने में त्रुटि: ${errMsg}`),
              'error',
              t('Delete Failed', 'हटाना विफल')
            );
          } else {
            showToast(
              t('Notice permanently deleted.', 'सूचना स्थायी रूप से हटा दी गई।'),
              'success',
              t('Deleted', 'हटाया गया')
            );
          }
        } catch (err: any) {
          console.error('[AdminDashboard] Unexpected error deleting notice:', err);
          showToast(err.message || String(err), 'error');
        } finally {
          setDeletingNoticeId(null);
          setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
        }
      },
    });
  };

  const handleGalleryFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        showToast(
          t('Please select an image file (e.g., JPG, PNG, WEBP).', 'कृपया केवल चित्र फ़ाइल (जैसे JPG, PNG, WEBP) चुनें।'),
          'warning'
        );
        return;
      }
      setGalleryFile(file);
      const previewUrl = URL.createObjectURL(file);
      setGalleryPreview(previewUrl);
    }
  };

  const handleUploadGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryFile) {
      showToast(
        t('Please choose an image file to upload.', 'कृपया अपलोड करने हेतु एक चित्र चुनें।'),
        'warning'
      );
      return;
    }

    setIsUploadingGallery(true);
    try {
      const res = await uploadGalleryImage({
        file: galleryFile,
        titleEn: galleryTitleEn.trim(),
        titleHi: galleryTitleHi.trim(),
        captionEn: galleryCaptionEn.trim(),
        captionHi: galleryCaptionHi.trim(),
        category: galleryCategory,
      });

      if (!res.success) {
        console.error('[AdminDashboard] Gallery upload failed:', res.error);
        const errMsg = res.error?.message || res.error?.details || JSON.stringify(res.error);
        showToast(
          t(
            `Failed to upload photo.\n\n${errMsg}`,
            `चित्र अपलोड करने में त्रुटि:\n\n${errMsg}`
          ),
          'error',
          t('Upload Failed', 'अपलोड विफल')
        );
      } else {
        setGalleryFile(null);
        setGalleryPreview(null);
        setGalleryTitleHi('');
        setGalleryTitleEn('');
        setGalleryCaptionHi('');
        setGalleryCaptionEn('');
        setGallerySuccessMsg(true);
        setTimeout(() => setGallerySuccessMsg(false), 4000);
        showToast(
          t('Photo uploaded successfully to gallery!', 'चित्र सफलतापूर्वक गैलरी में अपलोड किया गया!'),
          'success',
          t('Photo Uploaded', 'चित्र अपलोड हुआ')
        );
      }
    } catch (err: any) {
      console.error('[AdminDashboard] Unexpected error uploading photo:', err);
      showToast(err.message || String(err), 'error');
    } finally {
      setIsUploadingGallery(false);
    }
  };

  const handleDeleteGalleryItem = (item: GalleryItem) => {
    if (!isAdmin) {
      showToast(
        t('Gallery photo deletion is restricted to Administrators only.', 'चित्र केवल एडमिन द्वारा हटाए जा सकते हैं।'),
        'warning'
      );
      return;
    }

    const isDefault = isDefaultGalleryItem(item);
    const itemTitle = item.titleHi || item.titleEn || item.id;

    setConfirmModal({
      isOpen: true,
      title: isDefault ? t('Confirm Removal', 'हटाने की पुष्टि करें') : t('Confirm Deletion', 'हटाने की पुष्टि करें'),
      itemTitle,
      message: isDefault
        ? t(
            `Remove '${itemTitle}' from local view?`,
            `क्या आप '${itemTitle}' को स्थानीय दृश्य से हटाना चाहते हैं?`
          )
        : t(
            `Are you sure you want to permanently delete '${itemTitle}'? This will remove the file from Supabase Storage and database.`,
            `क्या आप वाकई '${itemTitle}' को हमेशा के लिए हटाना चाहते हैं? यह Supabase स्टोरेज व डेटाबेस दोनों से हट जाएगा।`
          ),
      subMessage: isDefault
        ? t(
            'Default system assets are bundled and cannot be deleted from the database (will be hidden from display).',
            'डिफ़ॉल्ट सिस्टम चित्र डेटाबेस से नहीं हटाए जा सकते (केवल दृश्य से हटाए जाएंगे)।'
          )
        : undefined,
      variant: isDefault ? 'warning' : 'danger',
      confirmText: isDefault ? t('Remove from View', 'दृश्य से हटाएं') : t('Delete Permanently', 'स्थायी रूप से हटाएं'),
      cancelText: t('Cancel', 'रद्द करें'),
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isLoading: true }));
        setDeletingGalleryId(item.id);
        try {
          const res = await deleteGalleryImage(item.id, item.storagePath, isDefault);
          if (!res.success) {
            console.error('[AdminDashboard] Failed to delete gallery image:', res.error);
            const errMsg = res.error?.message || res.error?.details || JSON.stringify(res.error);
            showToast(
              t(`Failed to delete photo: ${errMsg}`, `चित्र हटाने में त्रुटि: ${errMsg}`),
              'error',
              t('Delete Failed', 'हटाना विफल')
            );
          } else if (res.isDefaultAsset) {
            showToast(
              t('Default system assets cannot be deleted from database (removed from local view).', 'डिफ़ॉल्ट सिस्टम चित्र डेटाबेस से नहीं हटाया जा सकता (केवल दृश्य से हटाया गया)।'),
              'info',
              t('Removed from View', 'दृश्य से हटाया गया')
            );
          } else {
            showToast(
              t('Photo permanently deleted from Supabase database.', 'चित्र डेटाबेस से सफलतापूर्वक हटा दिया गया।'),
              'success',
              t('Photo Deleted', 'चित्र हटाया गया')
            );
          }
        } catch (err: any) {
          console.error('[AdminDashboard] Unexpected error deleting gallery photo:', err);
          showToast(err.message || String(err), 'error');
        } finally {
          setDeletingGalleryId(null);
          setConfirmModal(prev => ({ ...prev, isOpen: false, isLoading: false }));
        }
      },
    });
  };

  const handleLogout = () => {
    setConfirmModal({
      isOpen: true,
      title: t('Confirm Logout', 'लॉग आउट की पुष्टि करें'),
      message: t('Are you sure you want to log out of the Administrator Portal?', 'क्या आप वाकई प्रशासक पोर्टल से लॉग आउट करना चाहते हैं?'),
      variant: 'warning',
      confirmText: t('Log Out', 'लॉग आउट'),
      cancelText: t('Cancel', 'रद्द करें'),
      isLoading: false,
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        await signOut();
        navigate('/admin/login', { replace: true });
      },
    });
  };

  // Filtered queries for search
  const filteredQueries = contactQueries.filter(item => {
    const q = searchQuery.toLowerCase();
    return (
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.phone && item.phone.toLowerCase().includes(q)) ||
      (item.email && item.email.toLowerCase().includes(q)) ||
      (item.subject && item.subject.toLowerCase().includes(q)) ||
      (item.message && item.message.toLowerCase().includes(q))
    );
  });

  // Export Enquiries to CSV
  const exportEnquiriesToCSV = () => {
    if (contactQueries.length === 0) return;
    const headers = ['Timestamp', 'Name', 'Phone', 'Email', 'Subject', 'Message'];
    const rows = contactQueries.map(item => [
      `"${new Date(item.created_at).toLocaleString()}"`,
      `"${item.name || ''}"`,
      `"${item.phone || ''}"`,
      `"${item.email || ''}"`,
      `"${item.subject || ''}"`,
      `"${(item.message || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `school_enquiries_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-navy-950 text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-amber-400 animate-spin" />
          <p className="text-sm font-semibold text-slate-300">Checking credentials...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null; // Redirecting to /admin/login or /staff/dashboard
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col selection:bg-amber-500 selection:text-white">
      {/* Top Header Controls */}
      <header className="sticky top-0 z-40 bg-navy-950 border-b border-navy-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          
          {/* Left: School Identity & Role Pill */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-400 to-saffron-500 p-0.5 overflow-hidden shrink-0">
              <img 
                src="/images/school_logo.png" 
                alt="श्री बालवर ग्रामीण इंटर कॉलेज" 
                className="w-full h-full rounded-full object-cover bg-navy-950" 
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm sm:text-base tracking-tight">
                  {t(SCHOOL_INFO.nameEn, SCHOOL_INFO.nameHi)}
                </span>
                
                <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-saffron-500 text-navy-950 text-[10px] sm:text-xs font-black uppercase px-2.5 py-0.5 rounded shadow">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t('Administrator (Full Access)', 'प्रशासक (पूर्ण अधिकार)')}</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {t('Karanpur, Azamgarh • Staff & Teacher Administration', 'करनपुर, आज़मगढ़ • प्रशासनिक डैशबोर्ड')}
              </p>
            </div>
          </div>

          {/* Right: User Status & Logout Controls */}
          <div className="flex items-center gap-3 ml-auto">
            {/* Logged in user email pill */}
            <div className="hidden sm:flex items-center gap-2 bg-navy-900 px-3 py-1.5 rounded-xl border border-navy-800 text-xs text-slate-300">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <div className="flex flex-col text-left">
                <span className="font-bold text-white text-[11px] leading-tight">
                  {isAdmin ? 'Principal / Admin' : 'Staff Teacher'}
                </span>
                <span className="text-amber-300 text-[10px] max-w-[190px] truncate" title={user.email}>
                  {user.email}
                </span>
              </div>
            </div>

            {/* View live site button */}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 bg-navy-900 hover:bg-navy-800 text-slate-300 hover:text-white px-3 py-1.5 rounded-xl border border-navy-800 text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{t('Live Website', 'वेबसाइट देखें')}</span>
            </Link>

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white px-3.5 py-1.5 rounded-xl border border-red-500/30 text-xs font-bold transition-all shadow-sm"
              title="Logout from Supabase"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('Logout', 'लॉग आउट')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        
        {/* Navigation Tabs Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="inline-flex p-1 bg-slate-950 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('enquiries')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'enquiries'
                  ? 'bg-amber-500 text-navy-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>{t('Enquiries (Supabase)', 'पूछताछ संदेश')}</span>
              <span className={`text-[11px] px-1.5 py-0.2 rounded-full font-black ${
                activeTab === 'enquiries' ? 'bg-navy-950 text-amber-300' : 'bg-slate-800 text-slate-300'
              }`}>
                {contactQueries.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('admissions')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'admissions'
                  ? 'bg-amber-500 text-navy-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>{t('Admission Enquiries', 'प्रवेश आवेदन')}</span>
              <span className={`text-[11px] px-1.5 py-0.2 rounded-full font-black ${
                activeTab === 'admissions' ? 'bg-navy-950 text-amber-300' : 'bg-slate-800 text-slate-300'
              }`}>
                {admissionRecords.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('notices')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'notices'
                  ? 'bg-amber-500 text-navy-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>{t('Manage Notices', 'सूचनाएं (Realtime)')}</span>
              <span className={`text-[11px] px-1.5 py-0.2 rounded-full font-black ${
                activeTab === 'notices' ? 'bg-navy-950 text-amber-300' : 'bg-slate-800 text-slate-300'
              }`}>
                {notices.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('gallery')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'gallery'
                  ? 'bg-amber-500 text-navy-950 shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>{t('Manage Gallery', 'चित्र-दीर्घा')}</span>
              <span className={`text-[11px] px-1.5 py-0.2 rounded-full font-black ${
                activeTab === 'gallery' ? 'bg-navy-950 text-amber-300' : 'bg-slate-800 text-slate-300'
              }`}>
                {galleryItems.length}
              </span>
            </button>
          </div>

          {/* Sync & Realtime Status Indicator */}
          <div className="flex items-center gap-2.5">
            {isRealtimeActive ? (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>Supabase Realtime Live</span>
              </span>
            ) : isSupabaseActive ? (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-lg">
                <Database className="w-3.5 h-3.5" />
                <span>Supabase Connected</span>
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-amber-400 bg-amber-950/60 border border-amber-500/30 px-3 py-1 rounded-lg">
                <Database className="w-3.5 h-3.5" />
                <span>Local Storage Mode</span>
              </span>
            )}

            <button
              onClick={() => {
                fetchEnquiries();
                refreshNotices();
                refreshGallery();
              }}
              disabled={isLoadingEnquiries}
              className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-700 transition-colors"
              title="Refresh queries, notices, and gallery"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingEnquiries ? 'animate-spin text-amber-400' : ''}`} />
              <span>{t('Refresh', 'रीफ्रेश')}</span>
            </button>
          </div>
        </div>

        {/* Role Privileges Banner */}
        {!isAdmin && (
          <div className="bg-sky-950/70 border border-sky-500/40 p-3.5 rounded-2xl flex items-center justify-between text-xs text-sky-200">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-sky-400 shrink-0" />
              <span>
                {t(
                  'Staff Access Mode: You can view enquiries, admissions, and read circulars. Notice deletion is restricted to Admin accounts.',
                  'स्टाफ मोड: आप पूछताछ व प्रवेश आवेदन देख सकते हैं। सूचनाएं हटाने का अधिकार केवल एडमिन के पास है।'
                )}
              </span>
            </div>
            <span className="bg-sky-500/20 text-sky-300 font-bold px-2 py-0.5 rounded text-[11px]">
              Staff View
            </span>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 1: ENQUIRIES VIEWER (SUPABASE ENQUIRIES TABLE)                        */}
        {/* ========================================================================= */}
        {activeTab === 'enquiries' && (
          <div className="space-y-4">
            
            {/* Search and Action Bar */}
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('Search by name, phone, email, subject, or message...', 'नाम, फोन, विषय या संदेश से खोजें...')}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-400 placeholder:text-slate-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={exportEnquiriesToCSV}
                  disabled={contactQueries.length === 0}
                  className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold px-3.5 py-2 rounded-xl text-xs shadow transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t('Export CSV', 'CSV डाउनलोड')}</span>
                </button>
              </div>
            </div>

            {/* Table / List View */}
            {isLoadingEnquiries ? (
              <div className="bg-slate-950/60 rounded-2xl p-12 text-center border border-slate-800">
                <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-300">
                  {t('Fetching live enquiry submissions from Supabase...', 'सुपबेस से डेटा लोड हो रहा है...')}
                </p>
              </div>
            ) : filteredQueries.length === 0 ? (
              <div className="bg-slate-950/60 rounded-2xl p-12 text-center border border-slate-800">
                <MessageSquare className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-300">
                  {contactQueries.length === 0
                    ? t('No enquiries received yet.', 'अभी तक कोई संदेश प्राप्त नहीं हुआ है।')
                    : t('No enquiries matched your search filter.', 'खोज परिणाम में कोई संदेश नहीं मिला।')}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  {t('Submissions from the Contact form on the homepage will appear here automatically.', 'वेबसाइट के संपर्क फॉर्म से प्राप्त संदेश यहां दिखाई देंगे।')}
                </p>
              </div>
            ) : (
              <div className="bg-slate-950/80 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm text-slate-300">
                    <thead className="bg-slate-900/90 text-amber-300 uppercase tracking-wider text-[11px] font-bold border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-4">Date / Time</th>
                        <th className="py-3 px-4">Sender Details</th>
                        <th className="py-3 px-4">Subject</th>
                        <th className="py-3 px-4">Message Preview</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {filteredQueries.map((item, idx) => (
                        <tr 
                          key={item.id || idx} 
                          className="hover:bg-slate-900/60 transition-colors cursor-pointer"
                          onClick={() => setSelectedEnquiry(item)}
                        >
                          <td className="py-3.5 px-4 whitespace-nowrap text-slate-400 text-xs">
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                              <span>{new Date(item.created_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white flex items-center gap-1.5">
                              <User className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              <span>{item.name}</span>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                              <a 
                                href={`tel:${item.phone}`} 
                                onClick={(e) => e.stopPropagation()}
                                className="text-amber-400 hover:underline flex items-center gap-1"
                              >
                                <Phone className="w-3 h-3" />
                                <span>{item.phone}</span>
                              </a>
                              {item.email && (
                                <a 
                                  href={`mailto:${item.email}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-slate-400 hover:text-white hover:underline flex items-center gap-1 truncate max-w-[150px]"
                                >
                                  <Mail className="w-3 h-3" />
                                  <span>{item.email}</span>
                                </a>
                              )}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="inline-block bg-slate-800 text-amber-200 text-xs px-2.5 py-0.5 rounded-full font-medium">
                              {item.subject || 'General Query'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 max-w-xs">
                            <p className="truncate text-slate-300 text-xs">{item.message}</p>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEnquiry(item);
                              }}
                              className="text-xs font-bold text-amber-400 hover:text-amber-300 hover:underline bg-navy-900 px-2.5 py-1 rounded-md border border-navy-800"
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: ADMISSION APPLICATIONS VIEWER                                     */}
        {/* ========================================================================= */}
        {activeTab === 'admissions' && (
          <div className="space-y-4">
            {admissionRecords.length === 0 ? (
              <div className="bg-slate-950/60 rounded-2xl p-12 text-center border border-slate-800">
                <FileText className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-300">
                  {t('No online admission applications recorded yet.', 'अभी तक कोई प्रवेश आवेदन प्राप्त नहीं हुआ है।')}
                </h3>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {admissionRecords.map((adm, idx) => (
                  <div key={adm.referenceId || idx} className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full font-bold">
                        {adm.referenceId}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(adm.submittedAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">{adm.studentName}</h4>
                      <p className="text-xs text-slate-400">Parent: {adm.parentName}</p>
                    </div>
                    <div className="pt-2 border-t border-slate-800 flex justify-between text-xs text-amber-300 font-semibold">
                      <span>Applying For: {adm.classApplying}</span>
                      <a href={`tel:${adm.mobile}`} className="hover:underline flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        <span>{adm.mobile}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: DYNAMIC REALTIME NOTICES & ANNOUNCEMENTS (SUPABASE PERSISTENCE)     */}
        {/* ========================================================================= */}
        {activeTab === 'notices' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Column: Create New Notice Form */}
            <div className="lg:col-span-5 bg-slate-950/80 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Plus className="w-5 h-5 text-amber-400" />
                  <h3 className="font-bold text-white text-base">
                    {t('Publish New Notice', 'नवीन सूचना प्रकाशित करें')}
                  </h3>
                </div>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30 font-bold">
                  Supabase Live Sync
                </span>
              </div>

              {noticeSavedMsg && (
                <div className="p-3 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-xs text-emerald-300 flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{t('Notice published! Realtime synced to Supabase & public notice board.', 'सूचना सफलतापूर्वक प्रकाशित हुई! रियल-टाइम में वेबसाइट पर लाइव है।')}</span>
                </div>
              )}

              <form onSubmit={handlePostNotice} className="space-y-3.5 text-xs">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Notice Title (Hindi) / शीर्षक (हिन्दी) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newNoticeTitleHi}
                    onChange={(e) => setNewNoticeTitleHi(e.target.value)}
                    placeholder="उदा. वार्षिक परीक्षा समय-सारणी एवं प्रवेश पत्र वितरण..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Notice Title (English) *
                  </label>
                  <input
                    type="text"
                    required
                    value={newNoticeTitleEn}
                    onChange={(e) => setNewNoticeTitleEn(e.target.value)}
                    placeholder="e.g. Annual Examination Schedule & Admit Card Notice..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Category / श्रेणी
                  </label>
                  <select
                    value={newNoticeCategory}
                    onChange={(e: any) => setNewNoticeCategory(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  >
                    <option value="circular">Circular / परिपत्र (General)</option>
                    <option value="admission">Admission / प्रवेश सूचना</option>
                    <option value="exam">Examination / परीक्षा समय-सारणी</option>
                    <option value="holiday">Holiday / अवकाश घोषणा</option>
                    <option value="event">Event / खेलकूद एवं उत्सव</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Details / विस्तृत विवरण (Hindi)
                  </label>
                  <textarea
                    rows={2}
                    value={newNoticeDetailsHi}
                    onChange={(e) => setNewNoticeDetailsHi(e.target.value)}
                    placeholder="विस्तृत विवरण अथवा छात्र-छात्राओं हेतु आवश्यक निर्देश..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Details (English - Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={newNoticeDetailsEn}
                    onChange={(e) => setNewNoticeDetailsEn(e.target.value)}
                    placeholder="Optional detailed instructions in English..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmittingNotice}
                  className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-500 to-saffron-500 hover:from-amber-400 hover:to-saffron-400 text-navy-950 font-bold py-2.5 rounded-xl text-xs shadow transition-all active:scale-95 disabled:opacity-50"
                >
                  {isSubmittingNotice ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t('Syncing to Supabase...', 'सुपबेस में सहेज रहे हैं...')}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>{t('Publish Notice (Live Realtime Sync)', 'सूचना अभी प्रकाशित करें')}</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Column: Existing Live Notices List with Admin Deletion */}
            <div className="lg:col-span-7 bg-slate-950/80 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-white text-base">
                    {t('Live Synchronized Notices', 'सक्रिय सूचनाएं (लाइव)')}
                  </h3>
                  <span className="text-xs text-amber-400 font-bold">({notices.length})</span>
                </div>
                
                <span className="text-[11px] text-slate-400">
                  {isAdmin ? t('Admin deletion enabled', 'हटाने का अधिकार सक्रिय') : t('Deletion restricted', 'हटाने की अनुमति नहीं')}
                </span>
              </div>

              <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
                {notices.map((n) => (
                  <div key={n.id} className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start justify-between gap-3 hover:border-slate-700 transition-colors">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-black uppercase">
                          {n.category}
                        </span>
                        <span className="text-[11px] text-slate-400">{n.date}</span>
                        {n.isNew && (
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-bold">NEW</span>
                        )}
                      </div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">{n.titleHi}</h4>
                      <p className="text-[11px] text-slate-400">{n.titleEn}</p>
                      {n.detailsHi && (
                        <p className="text-[11px] text-slate-300 pt-1 line-clamp-2 italic">
                          "{n.detailsHi}"
                        </p>
                      )}
                    </div>

                    {/* Deletion Control: Admin Only */}
                    <div>
                      {isAdmin ? (
                        <button
                          onClick={() => handleDeleteNotice(n.id, n.titleHi || n.titleEn)}
                          disabled={deletingNoticeId === n.id}
                          className="text-slate-400 hover:text-red-400 p-1.5 rounded-lg bg-navy-950 hover:bg-red-950 border border-slate-800 hover:border-red-500/40 transition-colors disabled:opacity-50"
                          title="Delete notice from Supabase and live site"
                        >
                          {deletingNoticeId === n.id ? (
                            <Loader2 className="w-4 h-4 text-red-400 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      ) : (
                        <div 
                          className="text-slate-600 p-1.5 cursor-not-allowed" 
                          title="Deletion restricted to Admin accounts"
                        >
                          <Lock className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: MANAGE GALLERY (SUPABASE STORAGE & DB TABLE)                       */}
        {/* ========================================================================= */}
        {activeTab === 'gallery' && (
          <div className="space-y-6">

            {/* Supabase Missing Gallery Table Banner */}
            {isTableMissing && (
              <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-amber-950/40 border border-amber-500/40 rounded-2xl p-4 sm:p-5 text-amber-200 shadow-xl space-y-3 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
                      <Database className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-white text-sm sm:text-base">
                          {t("Supabase 'public.gallery' Table Not Found", "सुपबेस 'public.gallery' टेबल उपलब्ध नहीं है")}
                        </h3>
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {t('Setup Required', 'सेटअप आवश्यक')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                        {t(
                          "The gallery database table is missing in your Supabase schema cache. The site is operating safely in local fallback mode. Run the migration script in your Supabase SQL Editor to enable dynamic cloud uploads & sync.",
                          "Supabase स्कीमा कैश में गैलरी तालिका नहीं मिली है। साइट सुरक्षित रूप से स्थानीय फ़ॉलबैक मोड में कार्य कर रही है। क्लाउड अपलोड सक्षम करने हेतु Supabase SQL एडिटर में माइग्रेशन स्क्रिप्ट चलाएं।"
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={handleCopyMigrationSQL}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold text-xs transition-colors shadow"
                    >
                      {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedSql ? t('Copied!', 'कॉपी हो गया!') : t('Copy SQL', 'SQL कॉपी करें')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSqlModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors border border-slate-700"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                      <span>{t('View SQL', 'SQL देखें')}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRetryGallery}
                      disabled={isRetryingGallery}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors border border-slate-700 disabled:opacity-50"
                      title={t('Re-check Supabase table', 'पुनः जांचें')}
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isRetryingGallery ? 'animate-spin text-amber-400' : ''}`} />
                      <span className="hidden sm:inline">{t('Re-check', 'पुनः जांचें')}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

            {/* Left Column: Upload New Photo Form */}
            <div className="lg:col-span-5 bg-slate-950/80 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">
                      {t('Upload New Photo', 'नवीन चित्र अपलोड करें')}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {t('Uploads to Supabase Storage and updates the live website gallery.', 'Supabase स्टोरेज में सहेजकर वेबसाइट पर प्रदर्शित करें।')}
                    </p>
                  </div>
                </div>
              </div>

              {gallerySuccessMsg && (
                <div className="p-3 bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{t('Photo uploaded successfully to Supabase Storage & Gallery!', 'चित्र सफलतापूर्वक अपलोड होकर गैलरी में जुड़ गया!')}</span>
                </div>
              )}

              <form onSubmit={handleUploadGallery} className="space-y-4 text-xs">
                {/* Image File Selector with Drag-and-Drop and Preview */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">
                    {t('Select Image File', 'चित्र फ़ाइल चुनें')} <span className="text-red-400">*</span>
                  </label>

                  {galleryPreview ? (
                    <div className="relative rounded-2xl overflow-hidden border border-amber-500/40 bg-slate-900 group">
                      <div className="aspect-video w-full overflow-hidden bg-black flex items-center justify-center">
                        <img
                          src={galleryPreview}
                          alt="Upload preview"
                          className="max-h-52 w-auto max-w-full object-contain"
                        />
                      </div>
                      <div className="p-3 bg-slate-950 flex items-center justify-between gap-2 border-t border-slate-800">
                        <div className="truncate">
                          <p className="text-white font-medium text-xs truncate">{galleryFile?.name}</p>
                          <p className="text-[10px] text-slate-400">
                            {galleryFile ? `${(galleryFile.size / 1024).toFixed(1)} KB` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setGalleryFile(null);
                            setGalleryPreview(null);
                          }}
                          className="px-2.5 py-1 text-xs bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg border border-red-500/30 font-medium transition-colors"
                        >
                          {t('Change', 'बदलें')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 hover:border-amber-400/60 rounded-2xl p-6 cursor-pointer bg-slate-900/50 hover:bg-slate-900 transition-all text-center group">
                      <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform text-amber-400">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                      <span className="text-white font-semibold text-xs mb-1">
                        {t('Click or drag image file here', 'चित्र चुनने हेतु यहां क्लिक करें')}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        PNG, JPG, WEBP (Max 15MB)
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleGalleryFileChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* Category Dropdown */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {t('Category / श्रेणी', 'श्रेणी (Category)')} <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={galleryCategory}
                    onChange={(e: any) => setGalleryCategory(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  >
                    <option value="campus">Campus / विद्यालय परिसर</option>
                    <option value="classroom">Classroom & Library / कक्षा एवं पुस्तकालय</option>
                    <option value="labs">Science & Computer Labs / विज्ञान एवं कंप्यूटर</option>
                    <option value="sports">Sports & Athletics / खेलकूद एवं दौड़</option>
                    <option value="cultural">Cultural Programs / सांस्कृतिक कार्यक्रम</option>
                  </select>
                </div>

                {/* Optional Title (Hindi) */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {t('Title in Hindi (Optional)', 'चित्र शीर्षक (हिन्दी - वैकल्पिक)')}
                  </label>
                  <input
                    type="text"
                    value={galleryTitleHi}
                    onChange={(e) => setGalleryTitleHi(e.target.value)}
                    placeholder="उदा. 'वार्षिक खेलकूद प्रतियोगिता 2026'..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Optional Title (English) */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {t('Title in English (Optional)', 'चित्र शीर्षक (English - Optional)')}
                  </label>
                  <input
                    type="text"
                    value={galleryTitleEn}
                    onChange={(e) => setGalleryTitleEn(e.target.value)}
                    placeholder="e.g. 'Annual Sports Day & Athletics Meet'..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Optional Caption (Hindi) */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {t('Caption / Description (Hindi - Optional)', 'विवरण या विवरणिका (हिन्दी - वैकल्पिक)')}
                  </label>
                  <textarea
                    rows={2}
                    value={galleryCaptionHi}
                    onChange={(e) => setGalleryCaptionHi(e.target.value)}
                    placeholder="चित्र के संदर्भ में संक्षिप्त जानकारी..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Optional Caption (English) */}
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {t('Caption (English - Optional)', 'विवरण (English - Optional)')}
                  </label>
                  <textarea
                    rows={2}
                    value={galleryCaptionEn}
                    onChange={(e) => setGalleryCaptionEn(e.target.value)}
                    placeholder="Optional short descriptive caption..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Submit Upload Button */}
                <button
                  type="submit"
                  disabled={isUploadingGallery || !galleryFile}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-saffron-500 hover:from-amber-400 hover:to-saffron-400 text-navy-950 font-bold py-2.5 rounded-xl text-xs shadow transition-all active:scale-95 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                >
                  {isUploadingGallery ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t('Uploading to Supabase Storage...', 'Supabase स्टोरेज में अपलोड हो रहा है...')}</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>{t('Upload Photo to Gallery', 'चित्र गैलरी में अपलोड करें')}</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right Column: Existing Photos Grid with Single-Click Delete */}
            <div className="lg:col-span-7 bg-slate-950/80 p-5 sm:p-6 rounded-2xl border border-slate-800 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-white text-base">
                    {t('Live Gallery Photos', 'सक्रिय चित्र-दीर्घा')}
                  </h3>
                  <span className="text-xs text-amber-400 font-bold">({filteredGalleryItems.length})</span>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-slate-400">
                  <span>{isAdmin ? t('Single-click deletion enabled', 'हटाने की सुविधा सक्रिय') : t('Deletion restricted', 'हटाने की अनुमति नहीं')}</span>
                </div>
              </div>

              {/* Filters & Search within Admin Gallery */}
              <div className="flex flex-col sm:flex-row gap-2.5 justify-between">
                {/* Category Pills */}
                <div className="flex flex-wrap gap-1">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'campus', label: 'Campus' },
                    { id: 'classroom', label: 'Classroom' },
                    { id: 'labs', label: 'Labs' },
                    { id: 'sports', label: 'Sports' },
                    { id: 'cultural', label: 'Cultural' },
                  ].map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setGalleryCategoryFilter(cat.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        galleryCategoryFilter === cat.id
                          ? 'bg-amber-500 text-navy-950'
                          : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Search Box */}
                <div className="relative w-full sm:w-48">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={gallerySearchQuery}
                    onChange={(e) => setGallerySearchQuery(e.target.value)}
                    placeholder="Search photos..."
                    className="w-full bg-slate-900 border border-slate-800 pl-8 pr-2.5 py-1 text-xs text-white rounded-lg focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Photos Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[580px] overflow-y-auto pr-1">
                {filteredGalleryItems.length > 0 ? (
                  filteredGalleryItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-900/90 rounded-xl border border-slate-800 hover:border-slate-700 p-2.5 flex flex-col justify-between gap-2.5 transition-all group"
                    >
                      {/* Image Thumbnail with Overlay */}
                      <div className="aspect-video w-full rounded-lg overflow-hidden bg-black relative">
                        <img
                          src={item.imageUrl}
                          alt={item.titleEn || item.titleHi}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                        <button
                          type="button"
                          onClick={() => setPreviewImageModal(item)}
                          className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 text-white text-xs font-bold transition-opacity"
                        >
                          <Eye className="w-4 h-4 text-amber-400" />
                          <span>{t('View', 'देखें')}</span>
                        </button>
                        <span className="absolute top-2 left-2 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-navy-950/80 text-amber-300 border border-amber-500/20">
                          {item.category}
                        </span>
                      </div>

                      {/* Title & Caption */}
                      <div className="space-y-0.5 flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-white truncate">
                          {item.titleHi || item.titleEn || 'School Photo'}
                        </h4>
                        {item.titleEn && item.titleEn !== item.titleHi && (
                          <p className="text-[11px] text-slate-400 truncate">{item.titleEn}</p>
                        )}
                        {(item.captionHi || item.captionEn) && (
                          <p className="text-[10px] text-slate-500 line-clamp-1 italic">
                            {item.captionHi || item.captionEn}
                          </p>
                        )}
                      </div>

                      {/* Card Action Row: Single Click Delete / Remove */}
                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                        <span className="text-[10px]">
                          {isDefaultGalleryItem(item) ? (
                            <span className="inline-flex items-center gap-1 text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-full border border-slate-700 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-500" />
                              {t('Default Asset', 'डिफ़ॉल्ट चित्र')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              {t('Supabase Cloud', 'सुपबेस क्लाउड')}
                            </span>
                          )}
                        </span>

                        {isAdmin ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteGalleryItem(item)}
                            disabled={deletingGalleryId === item.id}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-all font-semibold text-xs active:scale-95 disabled:opacity-50 ${
                              isDefaultGalleryItem(item)
                                ? 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700'
                                : 'bg-red-950/60 hover:bg-red-900/80 text-red-300 hover:text-red-100 border-red-500/30'
                            }`}
                            title={
                              isDefaultGalleryItem(item)
                                ? t('Remove from view (Default system asset cannot be deleted from database)', 'स्थानीय दृश्य से हटाएं (डिफ़ॉल्ट सिस्टम चित्र)')
                                : t('Delete photo permanently from storage & database', 'चित्र को स्टोरेज व डेटाबेस से हटाएं')
                            }
                          >
                            {deletingGalleryId === item.id ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                                <span>{t('Removing...', 'हटा रहे हैं...')}</span>
                              </>
                            ) : (
                              <>
                                <Trash2 className={`w-3.5 h-3.5 ${isDefaultGalleryItem(item) ? 'text-slate-400' : 'text-red-400'}`} />
                                <span>{isDefaultGalleryItem(item) ? t('Remove', 'हटाएं') : t('Delete', 'हटाएं')}</span>
                              </>
                            )}
                          </button>
                        ) : (
                          <div
                            className="text-slate-600 p-1"
                            title="Deletion restricted to Admin"
                          >
                            <Lock className="w-3 h-3" />
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center text-slate-500 text-xs space-y-1">
                    <ImageIcon className="w-8 h-8 text-slate-600 mx-auto" />
                    <p>{t('No photos match the selected category.', 'इस श्रेणी में कोई चित्र उपलब्ध नहीं है।')}</p>
                  </div>
                )}
              </div>
            </div>

            </div>
          </div>
        )}

      </main>

      {/* Enquiry Detail Modal */}
      {selectedEnquiry && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-navy-950 border border-navy-700 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-white space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-navy-800 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-navy-900 px-2.5 py-0.5 rounded">
                  {selectedEnquiry.subject || 'General Query'}
                </span>
                <h3 className="text-lg font-bold text-white mt-1.5">{selectedEnquiry.name}</h3>
              </div>
              <button
                onClick={() => setSelectedEnquiry(null)}
                className="text-slate-400 hover:text-white p-2 rounded-full bg-navy-900 hover:bg-navy-800"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-amber-400" />
                <a href={`tel:${selectedEnquiry.phone}`} className="text-amber-300 hover:underline font-bold text-sm">
                  {selectedEnquiry.phone}
                </a>
              </div>
              {selectedEnquiry.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-amber-400" />
                  <a href={`mailto:${selectedEnquiry.email}`} className="text-slate-300 hover:underline">
                    {selectedEnquiry.email}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-2 text-slate-400">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>Submitted: {new Date(selectedEnquiry.created_at).toLocaleString()}</span>
              </div>
            </div>

            <div className="p-4 bg-navy-900 rounded-2xl border border-navy-800">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Full Message:
              </span>
              <p className="text-xs sm:text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                {selectedEnquiry.message}
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <a
                href={`tel:${selectedEnquiry.phone}`}
                className="bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Now</span>
              </a>
              <button
                onClick={() => setSelectedEnquiry(null)}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Preview Lightbox Modal */}
      {previewImageModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setPreviewImageModal(null)}
        >
          <div 
            className="bg-navy-950 border border-slate-700 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                  {previewImageModal.category}
                </span>
                <h3 className="text-white font-bold text-sm sm:text-base">
                  {previewImageModal.titleHi || previewImageModal.titleEn}
                </h3>
              </div>
              <button
                onClick={() => setPreviewImageModal(null)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-black flex items-center justify-center max-h-[60vh] overflow-hidden">
              <img
                src={previewImageModal.imageUrl}
                alt={previewImageModal.titleEn || previewImageModal.titleHi}
                className="max-h-[60vh] w-auto max-w-full object-contain"
              />
            </div>

            <div className="p-4 sm:p-5 text-xs text-slate-300 space-y-1">
              {previewImageModal.titleEn && previewImageModal.titleEn !== previewImageModal.titleHi && (
                <p className="font-semibold text-white">{previewImageModal.titleEn}</p>
              )}
              {(previewImageModal.captionHi || previewImageModal.captionEn) && (
                <p className="text-slate-400 leading-relaxed">
                  {previewImageModal.captionHi || previewImageModal.captionEn}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SQL Migration Setup Modal */}
      {showSqlModal && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setShowSqlModal(false)}
        >
          <div
            className="bg-navy-950 border border-navy-700 rounded-3xl p-6 sm:p-7 max-w-2xl w-full text-white space-y-4 shadow-2xl relative max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-navy-800 pb-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/10 rounded-xl border border-amber-500/30 text-amber-400">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white">
                    {t('Supabase Gallery Setup Script', 'Supabase गैलरी सेटअप स्क्रिप्ट')}
                  </h3>
                  <p className="text-xs text-slate-400">
                    supabase/migrations/create_gallery_table.sql
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSqlModal(false)}
                className="text-slate-400 hover:text-white p-2 rounded-xl bg-navy-900 hover:bg-navy-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-slate-300 space-y-2 shrink-0">
              <p className="font-semibold text-amber-300">
                {t('How to apply this migration in 30 seconds:', '30 सेकंड में यह माइग्रेशन कैसे लागू करें:')}
              </p>
              <ol className="list-decimal list-inside space-y-1 text-slate-300 leading-relaxed pl-1 text-[11px] sm:text-xs">
                <li>{t('Open your project in the Supabase Dashboard.', 'Supabase डैशबोर्ड में अपना प्रोजेक्ट खोलें।')}</li>
                <li>{t('Click "SQL Editor" on the left menu bar.', 'बाएं मेनू से "SQL Editor" पर क्लिक करें।')}</li>
                <li>{t('Paste this query and click "Run" (or press Ctrl+Enter).', 'इस क्वेरी को पेस्ट करके "Run" (या Ctrl+Enter) दबाएं।')}</li>
                <li>{t('Return to this dashboard and click "Re-check".', 'डैशबोर्ड पर वापस आकर "Re-check" पर क्लिक करें।')}</li>
              </ol>
            </div>

            <div className="flex-1 overflow-hidden flex flex-col bg-slate-950 rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800 text-[11px] text-slate-400 bg-slate-900/60 shrink-0">
                <span>SQL (PostgreSQL DDL)</span>
                <button
                  type="button"
                  onClick={handleCopyMigrationSQL}
                  className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-semibold"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSql ? t('Copied!', 'कॉपी हो गया!') : t('Copy Script', 'स्क्रिप्ट कॉपी करें')}</span>
                </button>
              </div>
              <pre className="p-4 text-[11px] font-mono text-emerald-300 overflow-y-auto overflow-x-auto leading-relaxed select-all">
{`-- Create table public.gallery
CREATE TABLE IF NOT EXISTS public.gallery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    image_url TEXT NOT NULL,
    storage_path TEXT,
    title_hi TEXT DEFAULT '',
    title_en TEXT DEFAULT '',
    caption_hi TEXT DEFAULT '',
    caption_en TEXT DEFAULT '',
    category TEXT DEFAULT 'campus' NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS & strict role-based policies
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view gallery photos" ON public.gallery FOR SELECT TO public USING (true);
CREATE POLICY "Only admin can insert gallery photos" ON public.gallery FOR INSERT TO authenticated WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Only admin can delete gallery photos" ON public.gallery FOR DELETE TO authenticated USING (auth.role() = 'authenticated');
CREATE POLICY "Only admin can update gallery photos" ON public.gallery FOR UPDATE TO authenticated USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.gallery;

-- Create Storage Bucket with Admin Write/Delete
INSERT INTO storage.buckets (id, name, public) VALUES ('gallery', 'gallery', true) ON CONFLICT (id) DO UPDATE SET public = true;
CREATE POLICY "Public Read Access for Gallery Bucket" ON storage.objects FOR SELECT TO public USING (bucket_id = 'gallery');
CREATE POLICY "Only Admin Upload Access for Gallery Bucket" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'gallery');
CREATE POLICY "Only Admin Delete Access for Gallery Bucket" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'gallery');

NOTIFY pgrst, 'reload schema';`}
              </pre>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyMigrationSQL}
                className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold px-4 py-2 rounded-xl text-xs transition-colors shadow"
              >
                {copiedSql ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedSql ? t('Copied!', 'कॉपी हो गया!') : t('Copy Migration SQL', 'माइग्रेशन SQL कॉपी करें')}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSqlModal(false)}
                className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-xl text-xs font-semibold"
              >
                {t('Close', 'बंद करें')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        itemTitle={confirmModal.itemTitle}
        message={confirmModal.message}
        subMessage={confirmModal.subMessage}
        variant={confirmModal.variant}
        confirmText={confirmModal.confirmText}
        cancelText={confirmModal.cancelText}
        isLoading={confirmModal.isLoading}
        onConfirm={confirmModal.onConfirm}
        onClose={closeConfirmModal}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
