import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth, type UserRole } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { SCHOOL_INFO } from '../data/content';
import { 
  Lock, Mail, Eye, EyeOff, Loader2, 
  ArrowLeft, ShieldCheck, AlertCircle, 
  UserCheck, GraduationCap, KeyRound,
  ShieldAlert, Clock
} from 'lucide-react';
import { 
  sanitizeEmail, 
  sanitizePassword, 
  isValidEmail, 
  getAccountLockoutStatus, 
  SECURITY_CONFIG 
} from '../lib/security';

export const AdminLoginPage: React.FC = () => {
  const { user, signInWithPassword, isSupabaseActive, loading: authLoading, isAdmin } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Selected Portal Role: Admin vs Staff
  const [selectedRole, setSelectedRole] = useState<UserRole>('admin');

  // Form Fields - Strictly initialized to empty strings by default
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Security Defense: Lockout countdown and rapid-click debounce
  const [lockoutTimer, setLockoutTimer] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [lastSubmitTime, setLastSubmitTime] = useState<number>(0);

  // Switch Role & ensure inputs are cleared
  const handleRoleSwitch = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMessage(null);
    setEmail('');
    setPassword('');
  };

  // Ensure fields start completely empty on mount and role switch
  useEffect(() => {
    setEmail('');
    setPassword('');
  }, [selectedRole]);

  // Real-time progressive lockout status checker & countdown timer
  useEffect(() => {
    const checkLockout = () => {
      const status = getAccountLockoutStatus(email || '');
      if (status.isLocked) {
        setIsLocked(true);
        setLockoutTimer(status.formattedTimer);
      } else {
        if (isLocked) {
          setIsLocked(false);
          setLockoutTimer(null);
          setErrorMessage(null);
        }
      }
    };

    checkLockout();
    const intervalId = setInterval(checkLockout, 1000);
    return () => clearInterval(intervalId);
  }, [email, isLocked]);

  // If already logged in, redirect to appropriate role dashboard
  useEffect(() => {
    if (user && !authLoading) {
      if (isAdmin) {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/staff/dashboard', { replace: true });
      }
    }
  }, [user, isAdmin, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // 1. Rapid click debouncing (blocks clicks within 1.2s)
    const now = Date.now();
    if (now - lastSubmitTime < SECURITY_CONFIG.SUBMIT_DEBOUNCE_MS) {
      return;
    }
    setLastSubmitTime(now);

    // 2. Pre-check Account/Device Lockout
    const currentLockout = getAccountLockoutStatus(email || '');
    if (currentLockout.isLocked) {
      setIsLocked(true);
      setLockoutTimer(currentLockout.formattedTimer);
      setErrorMessage(
        t(
          `Too many failed attempts. Account temporarily locked. Please try again in ${currentLockout.formattedTimer}.`,
          `अत्यधिक असफल प्रयास। खाता अस्थायी रूप से 15 मिनट के लिए लॉक है। कृपया ${currentLockout.formattedTimer} बाद पुनः प्रयास करें।`
        )
      );
      return;
    }

    // 3. Client-side input sanitization
    const cleanEmail = sanitizeEmail(email);
    const cleanPassword = sanitizePassword(password);

    if (!cleanEmail || !cleanPassword) {
      setErrorMessage(t('Please enter both email address and password.', 'कृपया ईमेल और पासवर्ड दोनों दर्ज करें।'));
      return;
    }

    // 4. Strict Email Regex Validation (RFC 5322)
    if (!isValidEmail(cleanEmail)) {
      setErrorMessage(
        t(
          'Invalid email or password.',
          'अमान्य ईमेल या पासवर्ड।'
        )
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await signInWithPassword(cleanEmail, cleanPassword, selectedRole);
      if (error) {
        const errStr = error.message || String(error);

        // Check if this failure triggered a new lockout
        const postLockout = getAccountLockoutStatus(cleanEmail);
        if (postLockout.isLocked) {
          setIsLocked(true);
          setLockoutTimer(postLockout.formattedTimer);
          setErrorMessage(
            t(
              `Too many failed attempts. Account temporarily locked for 15 minutes. Please try again in ${postLockout.formattedTimer}.`,
              `अत्यधिक असफल प्रयास। खाता 15 मिनट के लिए लॉक हो गया है। कृपया ${postLockout.formattedTimer} बाद पुनः प्रयास करें।`
            )
          );
          return;
        }

        if (errStr.includes('Staff credentials cannot be used to log in as Admin')) {
          setErrorMessage(
            t(
              'Access Denied: Staff credentials cannot be used to log in as Admin. Please switch to the Staff Login tab.',
              'पहुंच अस्वीकृत: स्टाफ क्रेडेंशियल का उपयोग व्यवस्थापक (Admin) के रूप में लॉगिन करने के लिए नहीं किया जा सकता। कृपया \'शिक्षक लॉगिन\' टैब चुनें।'
            )
          );
        } else if (errStr.includes('Admin credentials cannot be used to log in via Staff portal')) {
          setErrorMessage(
            t(
              'Access Denied: Admin credentials cannot be used to log in via Staff portal. Please switch to the Admin Login tab.',
              'पहुंच अस्वीकृत: एडमिन क्रेडेंशियल का उपयोग स्टाफ पोर्टल से लॉगिन करने के लिए नहीं किया जा सकता। कृपया \'एडमिन लॉगिन\' टैब चुनें।'
            )
          );
        } else if (errStr.includes('Too many login attempts. Request rate limit exceeded')) {
          setErrorMessage(
            t(
              errStr,
              'अनुरोध सीमा पार हो गई है। कृपया कुछ सेकंड प्रतीक्षा करें।'
            )
          );
        } else if (errStr.includes('Too many failed attempts') || errStr.includes('Account is temporarily locked')) {
          setErrorMessage(
            t(
              errStr,
              'अत्यधिक असफल प्रयासों के कारण खाता अस्थायी रूप से लॉक है।'
            )
          );
        } else if (errStr.includes('Invalid email or password')) {
          setErrorMessage(
            t(
              errStr,
              'अमान्य ईमेल या पासवर्ड।'
            )
          );
        } else if (errStr.includes('Email not confirmed')) {
          setErrorMessage(t('Email is not confirmed yet. Please verify your email.', 'ईमेल अभी सत्यापित नहीं हुआ है।'));
        } else {
          setErrorMessage(
            t(
              'Invalid email or password.',
              'अमान्य ईमेल या पासवर्ड।'
            )
          );
        }
      } else {
        // Redirection based on selected role
        if (selectedRole === 'admin') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate('/staff/dashboard', { replace: true });
        }
      }
    } catch {
      setErrorMessage(
        t(
          'Invalid email or password.',
          'अमान्य ईमेल या पासवर्ड।'
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-950 via-[#071731] to-navy-950 flex flex-col justify-center items-center p-4 sm:p-6 text-white selection:bg-amber-500 selection:text-white relative">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Top Utility Nav */}
      <div className="w-full max-w-md mb-5 flex justify-between items-center z-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-amber-400 font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('Back to School Website', 'मुख्य वेबसाइट पर वापस जाएं')}</span>
        </Link>

        {isSupabaseActive && (
          <span className="inline-flex items-center gap-1 text-[11px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Supabase Cloud Sync</span>
          </span>
        )}
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-md bg-navy-900/95 backdrop-blur-xl border border-navy-700/80 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10">
        
        {/* School Branding & Seal */}
        <div className="text-center mb-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-amber-400 via-saffron-500 to-amber-300 p-0.5 shadow-xl flex items-center justify-center overflow-hidden mb-2.5">
            <img 
              src="/images/school_logo.png" 
              alt="श्री बालवर ग्रामीण इंटर कॉलेज" 
              className="w-full h-full rounded-full object-cover bg-navy-950" 
            />
          </div>

          <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">
            {t(SCHOOL_INFO.nameEn, SCHOOL_INFO.nameHi)}
          </h1>
          <p className="text-[11px] text-saffron-400 font-medium">
            {t('Karanpur, Azamgarh • Secure Portal', 'करनपुर, आज़मगढ़ • सुरक्षित पोर्टल')}
          </p>
        </div>

        {/* ROLE SWITCHER BAR (Tab style: [ Admin Login | Staff Login ]) */}
        <div className="mb-6 p-1 bg-navy-950 rounded-2xl border border-navy-800 grid grid-cols-2 gap-1 shadow-inner">
          <button
            type="button"
            onClick={() => handleRoleSwitch('admin')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              selectedRole === 'admin'
                ? 'bg-gradient-to-r from-amber-500 to-saffron-500 text-navy-950 shadow-md scale-100 font-black'
                : 'text-slate-400 hover:text-white hover:bg-navy-900/60'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t('Admin Login', 'एडमिन लॉगिन')}</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleSwitch('staff')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              selectedRole === 'staff'
                ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-md scale-100 font-black'
                : 'text-slate-400 hover:text-white hover:bg-navy-900/60'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>{t('Staff Login', 'शिक्षक लॉगिन')}</span>
          </button>
        </div>

        {/* Role Privileges Description Badge */}
        <div className={`mb-5 p-3 rounded-xl border text-xs flex items-start gap-2 ${
          selectedRole === 'admin'
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
            : 'bg-sky-500/10 border-sky-500/30 text-sky-200'
        }`}>
          <UserCheck className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="leading-tight">
            <span className="font-bold block">
              {selectedRole === 'admin' 
                ? t('Admin Full Access Mode', 'एडमिन पूर्ण विशेषाधिकार') 
                : t('Staff / Teacher View Mode', 'शिक्षक / स्टाफ मोड')}
            </span>
            <span className="text-[11px] opacity-90">
              {selectedRole === 'admin'
                ? t('Full privileges: Manage & delete notices, view all enquiries and admission data.', 'पूर्ण अधिकार: नवीन सूचनाएं प्रकाशित करें, सूचनाएं हटाएं, सभी पूछताछ और प्रवेश डेटा देखें।')
                : t('Restricted access: View circulars and enquiries. Deletion restricted to Admin.', 'सीमित अधिकार: केवल सूचनाएं और आवेदन देखने की अनुमति।')}
            </span>
          </div>
        </div>

        {/* Brute Force Lockout Banner */}
        {isLocked && lockoutTimer && (
          <div className="mb-5 p-4 rounded-2xl bg-red-950/90 border border-red-500/70 text-red-200 text-xs shadow-xl animate-fadeIn">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 shrink-0">
                <ShieldAlert className="w-5 h-5 text-red-400 animate-pulse" />
              </div>
              <div className="flex-1">
                <span className="font-bold text-sm text-red-100 block mb-1 flex items-center justify-between">
                  <span>{t('Account Temporarily Locked', 'सुरक्षा कारणों से खाता लॉक है')}</span>
                  <span className="inline-flex items-center gap-1 font-mono text-amber-300 bg-black/40 px-2 py-0.5 rounded-lg border border-red-500/30 text-xs">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    {lockoutTimer}
                  </span>
                </span>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {t(
                    `Too many failed attempts. For your security, login is locked for 15 minutes. Please wait ${lockoutTimer} before trying again.`,
                    `लगातार 5 असफल प्रयासों के कारण खाता 15 मिनट के लिए लॉक है। कृपया ${lockoutTimer} बाद पुनः प्रयास करें।`
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Error Alert Message (when not locked) */}
        {!isLocked && errorMessage && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 text-xs flex items-start gap-2.5 animate-fadeIn">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1 leading-relaxed">
              <span className="font-bold block text-red-300">
                {t('Authentication Notice', 'लॉगिन सूचना')}
              </span>
              <span>{errorMessage}</span>
            </div>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          {/* Email Input */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              {selectedRole === 'admin' ? t('Admin Email Address', 'एडमिन ईमेल') : t('Staff Email Address', 'शिक्षक ईमेल')}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                name="school_login_email"
                id="school_login_email"
                required
                disabled={isLocked}
                autoComplete="off"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('Enter your registered email', 'पंजीकृत ईमेल दर्ज करें')}
                className="w-full pl-9 pr-3 py-2.5 bg-navy-950 border border-slate-700 rounded-xl text-white text-xs sm:text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all placeholder:text-slate-500 autofill:shadow-[0_0_0_1000px_#030d1e_inset] autofill:text-white disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              {t('Password', 'पासवर्ड')}
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                name="school_login_password"
                id="school_login_password"
                required
                disabled={isLocked}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('Enter password', 'पासवर्ड दर्ज करें')}
                className="w-full pl-9 pr-10 py-2.5 bg-navy-950 border border-slate-700 rounded-xl text-white text-xs sm:text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all placeholder:text-slate-500 autofill:shadow-[0_0_0_1000px_#030d1e_inset] autofill:text-white disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <button
                type="button"
                disabled={isLocked}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Sign In Button with Lockout Protection & Live Countdown */}
          <button
            type="submit"
            disabled={isSubmitting || isLocked}
            className={`w-full mt-2 flex items-center justify-center gap-2 font-black py-3 rounded-xl text-sm shadow-lg transition-all transform active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed ${
              isLocked
                ? 'bg-slate-800 text-slate-400 border border-slate-700 cursor-not-allowed'
                : selectedRole === 'admin'
                ? 'bg-gradient-to-r from-amber-500 via-saffron-500 to-amber-600 hover:from-amber-400 hover:to-saffron-500 text-navy-950 hover:shadow-amber-500/20'
                : 'bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 hover:from-sky-400 hover:to-blue-500 text-white hover:shadow-blue-500/20'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t('Authenticating with Supabase...', 'सत्यापित हो रहा है...')}</span>
              </>
            ) : isLocked ? (
              <>
                <Lock className="w-4 h-4 text-amber-400" />
                <span>
                  {t(`Locked • Retry in ${lockoutTimer || '15:00'}`, `खाता लॉक है • ${lockoutTimer || '15:00'} में पुनः प्रयास करें`)}
                </span>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>
                  {selectedRole === 'admin'
                    ? t('Sign In as Admin', 'एडमिन लॉगिन करें')
                    : t('Sign In as Staff', 'शिक्षक लॉगिन करें')}
                </span>
              </>
            )}
          </button>
        </form>

        {/* Security Notice: Restricted Access */}
        <div className="mt-6 pt-4 border-t border-navy-800 text-center space-y-1.5">
          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{t('Restricted Portal • Authorized School Personnel Only', 'प्रतिबंधित पोर्टल • केवल अधिकृत विद्यालय कार्मिक')}</span>
          </p>
          <p className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
            <span>{t('Protected by Progressive Lockout & IP Rate Limiting', 'प्रगतिशील लॉकआउट और दर-नियंत्रण सुरक्षा से संरक्षित')}</span>
          </p>
        </div>

      </div>

      <p className="mt-5 text-xs text-slate-500 text-center">
        © {new Date().getFullYear()} {SCHOOL_INFO.nameEn} • Karanpur, Azamgarh
      </p>
    </div>
  );
};
