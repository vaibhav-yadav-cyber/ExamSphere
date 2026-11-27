import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import { NoticeProvider } from './context/NoticeContext';
import { GalleryProvider } from './context/GalleryContext';
import { Header } from './components/Header';
import { NoticeTicker } from './components/NoticeTicker';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { AcademicsSection } from './components/AcademicsSection';
import { FacilitiesSection } from './components/FacilitiesSection';
import { AdmissionsSection } from './components/AdmissionsSection';
import { GallerySection } from './components/GallerySection';
import { NoticesSection } from './components/NoticesSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AdmissionModal } from './components/AdmissionModal';
import { AdminEnquiriesModal } from './components/AdminEnquiriesModal';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { StaffDashboardPage } from './pages/StaffDashboardPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { GraduationCap } from 'lucide-react';

const SchoolPortalContent: React.FC = () => {
  const { t } = useLanguage();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative selection:bg-amber-500 selection:text-white">
      {/* Header with sticky navigation & language switcher */}
      <Header onOpenAdmissionModal={() => setIsModalOpen(true)} />

      {/* Real-time Notice / Circular Announcement Ticker */}
      <NoticeTicker />

      {/* Main Page Content */}
      <main className="flex-1">
        {/* 1. Hero Section */}
        <Hero onOpenAdmissionModal={() => setIsModalOpen(true)} />

        {/* 2. About Us Section (With dedicated Manager's Message subsection) */}
        <AboutSection />

        {/* 3. Academics Section (Nursery to Class 12) */}
        <AcademicsSection />

        {/* 4. Facilities Section (Configurable resources) */}
        <FacilitiesSection />

        {/* 5. Admissions Section with Validated Enquiry Form */}
        <AdmissionsSection />

        {/* 6. Photo Gallery with Lightbox & Category Filters */}
        <GallerySection />

        {/* 7. Notice Board with Search & Filters */}
        <NoticesSection />

        {/* 8. Contact Us Section with Map Placeholder & Query Form */}
        <ContactSection />
      </main>

      {/* Comprehensive Footer with discrete Staff Login link */}
      <Footer onOpenAdmin={() => setIsAdminOpen(true)} />

      {/* Quick Floating Action Button for Mobile & Desktop */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-saffron-500 via-amber-500 to-amber-600 hover:from-saffron-600 hover:to-amber-700 text-slate-950 font-extrabold px-4 sm:px-5 py-3 rounded-full shadow-2xl hover:shadow-card-hover transform hover:-translate-y-0.5 active:scale-95 transition-all border-2 border-amber-300"
          aria-label="Open admission enquiry form"
        >
          <GraduationCap className="w-5 h-5 text-slate-950 shrink-0" />
          <span className="text-xs sm:text-sm font-black tracking-wide">
            {t('Admission Enquiry', 'प्रवेश पूछताछ')}
          </span>
        </button>
      </div>

      {/* Quick Admission Modal Popup */}
      <AdmissionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

      {/* Staff Office Records / CSV Export Modal (Quick modal fallback) */}
      <AdminEnquiriesModal isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} />
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <NoticeProvider>
            <GalleryProvider>
              <Routes>
                {/* Public School Portal Route */}
                <Route path="/" element={<SchoolPortalContent />} />

                {/* Staff / Admin Login Route */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Dedicated Administrator Dashboard Route (Full Access) */}
                <Route 
                  path="/admin/dashboard" 
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  } 
                />

                {/* Dedicated Staff / Teacher Dashboard Route (Read-Only Mode) */}
                <Route 
                  path="/staff/dashboard" 
                  element={
                    <ProtectedRoute requiredRole="staff">
                      <StaffDashboardPage />
                    </ProtectedRoute>
                  } 
                />

                {/* Fallback to Home */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </GalleryProvider>
          </NoticeProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}

export default App;
