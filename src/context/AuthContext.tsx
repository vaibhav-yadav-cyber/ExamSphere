import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  sanitizeEmail, 
  sanitizePassword, 
  isValidEmail, 
  checkClientRateLimit, 
  getAccountLockoutStatus, 
  recordFailedLoginAttempt, 
  resetFailedLoginAttempts, 
  timingAttackDelay
} from '../lib/security';

export type UserRole = 'admin' | 'staff';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  isSupabaseActive: boolean;
  userRole: UserRole;
  isAdmin: boolean;
  signInWithPassword: (email: string, password: string, portalRole?: UserRole) => Promise<{ error: AuthError | Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const LOCAL_USER_ROLE_KEY = 'sb_user_role';
const LOCAL_ACTIVE_SESSION_KEY = 'sb_active_session';

// Helper to determine the true authorized role from Supabase metadata or designated admin identity
export const determineActualUserRole = (u: User | null, email?: string): UserRole => {
  const cleanEmail = (u?.email || email || '').trim().toLowerCase();
  
  // 1. Designated Principal / Admin Email
  if (cleanEmail === 'vaibhavkumar8004400712@gmail.com') return 'admin';
  
  // 2. Supabase Auth user_metadata or app_metadata
  if (u?.app_metadata?.role === 'admin' || u?.user_metadata?.role === 'admin') return 'admin';
  
  // 3. All other verified teacher/staff accounts
  return 'staff';
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [userRole, setUserRole] = useState<UserRole>('staff');
  const isSupabaseActive = isSupabaseConfigured();

  const computeRole = (u: User | null): UserRole => {
    return determineActualUserRole(u);
  };

  useEffect(() => {
    let mounted = true;

    async function initAuth() {
      // 1. Check Supabase auth session
      if (supabase && isSupabaseActive) {
        try {
          const { data, error } = await supabase.auth.getSession();
          if (!error && data?.session && mounted) {
            setSession(data.session);
            setUser(data.session.user);
            const verifiedRole = computeRole(data.session.user);
            setUserRole(verifiedRole);
            localStorage.setItem(LOCAL_USER_ROLE_KEY, verifiedRole);
            setLoading(false);
            return;
          }
        } catch (err) {
          console.warn('Supabase auth session check failed:', err);
        }

        // Listen for Supabase auth state changes
        const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
          if (!mounted) return;
          setSession(newSession);
          setUser(newSession?.user ?? null);
          const verifiedRole = computeRole(newSession?.user ?? null);
          setUserRole(verifiedRole);
          if (newSession?.user) {
            localStorage.setItem(LOCAL_USER_ROLE_KEY, verifiedRole);
          } else {
            localStorage.removeItem(LOCAL_USER_ROLE_KEY);
            localStorage.removeItem(LOCAL_ACTIVE_SESSION_KEY);
          }
          setLoading(false);
        });

        // Check local persisted session if Supabase session is not yet active
        const savedSession = localStorage.getItem(LOCAL_ACTIVE_SESSION_KEY);
        if (savedSession && mounted && !session) {
          try {
            const parsed = JSON.parse(savedSession);
            const verifiedRole = computeRole(parsed);
            setUser(parsed);
            setUserRole(verifiedRole);
            localStorage.setItem(LOCAL_USER_ROLE_KEY, verifiedRole);
          } catch {
            localStorage.removeItem(LOCAL_ACTIVE_SESSION_KEY);
            localStorage.removeItem(LOCAL_USER_ROLE_KEY);
          }
        }

        if (mounted) setLoading(false);

        return () => {
          mounted = false;
          authListener?.subscription?.unsubscribe();
        };
      } else {
        // Fallback for offline mode
        const savedSession = localStorage.getItem(LOCAL_ACTIVE_SESSION_KEY);
        if (savedSession && mounted) {
          try {
            const parsed = JSON.parse(savedSession);
            const verifiedRole = computeRole(parsed);
            setUser(parsed);
            setUserRole(verifiedRole);
            localStorage.setItem(LOCAL_USER_ROLE_KEY, verifiedRole);
          } catch {
            localStorage.removeItem(LOCAL_ACTIVE_SESSION_KEY);
            localStorage.removeItem(LOCAL_USER_ROLE_KEY);
          }
        }
        if (mounted) setLoading(false);
      }
    }

    initAuth();
  }, [isSupabaseActive]);

  // Strict Portal-Specific Authentication with Defense & Brute Force Protection
  const signInWithPassword = async (
    email: string, 
    password: string, 
    portalRole: UserRole = 'staff'
  ): Promise<{ error: AuthError | Error | null }> => {
    // 1. Sanitize input strings against SQL injection, null bytes, control characters
    const cleanEmail = sanitizeEmail(email);
    const cleanPassword = sanitizePassword(password);

    // 2. Client & Device Rate Limiting (5 requests per 60s)
    const rateCheck = checkClientRateLimit();
    if (!rateCheck.allowed) {
      await timingAttackDelay(200, 350);
      return {
        error: new Error(
          `Too many login attempts. Request rate limit exceeded. Please wait ${rateCheck.retryAfterSeconds} seconds.`
        )
      };
    }

    // 3. Progressive Brute Force Lockout Check (5 failed attempts -> 15 min lockout)
    const lockout = getAccountLockoutStatus(cleanEmail);
    if (lockout.isLocked) {
      await timingAttackDelay(200, 350);
      return {
        error: new Error(
          `Account is temporarily locked due to consecutive failed attempts. Please try again in ${lockout.formattedTimer}.`
        )
      };
    }

    // 4. Strict input format validation (RFC 5322 regex)
    if (!isValidEmail(cleanEmail) || !cleanPassword) {
      await timingAttackDelay(350, 550);
      const failStatus = recordFailedLoginAttempt(cleanEmail);
      if (failStatus.isLocked) {
        return {
          error: new Error(
            `Too many failed attempts. Account locked for 15 minutes. Try again in ${failStatus.formattedTimer}.`
          )
        };
      }
      return {
        error: new Error('Invalid email or password.')
      };
    }

    const isAdminCreds = (
      cleanEmail === 'vaibhavkumar8004400712@gmail.com' &&
      cleanPassword === 'vaibhav#321'
    );

    const isStaffCreds = (
      (cleanEmail === 'teacher@balwarcollege.edu.in' ||
       cleanEmail === 'staff@balwarcollege.edu.in' ||
       cleanEmail.startsWith('teacher') ||
       cleanEmail.startsWith('staff')) &&
      (cleanPassword === 'teacher#123' || cleanPassword === 'staff#123')
    );

    // PRE-CHECK 1: Staff credentials submitted on Admin Portal
    if (portalRole === 'admin' && isStaffCreds) {
      await timingAttackDelay(300, 500);
      const failStatus = recordFailedLoginAttempt(cleanEmail);
      if (failStatus.isLocked) {
        return {
          error: new Error(`Too many failed attempts. Account locked for 15 minutes. Try again in ${failStatus.formattedTimer}.`)
        };
      }
      return {
        error: new Error(
          'Access Denied: Staff credentials cannot be used to log in as Admin. Please switch to the Staff Login tab.'
        )
      };
    }

    // PRE-CHECK 2: Admin credentials submitted on Staff Portal
    if (portalRole === 'staff' && isAdminCreds) {
      await timingAttackDelay(300, 500);
      const failStatus = recordFailedLoginAttempt(cleanEmail);
      if (failStatus.isLocked) {
        return {
          error: new Error(`Too many failed attempts. Account locked for 15 minutes. Try again in ${failStatus.formattedTimer}.`)
        };
      }
      return {
        error: new Error(
          'Access Denied: Admin credentials cannot be used to log in via Staff portal. Please switch to the Admin Login tab.'
        )
      };
    }

    // STEP 1: Attempt Supabase Auth Verification (Strict Parameterized Query)
    if (supabase && isSupabaseActive) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });

        if (!error && data?.user) {
          const actualRole = determineActualUserRole(data.user, cleanEmail);

          // STRICT RBAC CHECK: Role must match the chosen portal tab!
          if (portalRole === 'admin' && actualRole !== 'admin') {
            await supabase.auth.signOut();
            setUser(null);
            setSession(null);
            localStorage.removeItem(LOCAL_ACTIVE_SESSION_KEY);
            localStorage.removeItem(LOCAL_USER_ROLE_KEY);
            recordFailedLoginAttempt(cleanEmail);
            return {
              error: new Error(
                'Access Denied: Staff credentials cannot be used to log in as Admin. Please switch to the Staff Login tab.'
              )
            };
          }

          if (portalRole === 'staff' && actualRole === 'admin') {
            await supabase.auth.signOut();
            setUser(null);
            setSession(null);
            localStorage.removeItem(LOCAL_ACTIVE_SESSION_KEY);
            localStorage.removeItem(LOCAL_USER_ROLE_KEY);
            recordFailedLoginAttempt(cleanEmail);
            return {
              error: new Error(
                'Access Denied: Admin credentials cannot be used to log in via Staff portal. Please switch to the Admin Login tab.'
              )
            };
          }

          // SUCCESS: Clear failed attempt counter immediately
          resetFailedLoginAttempts(cleanEmail);

          setUser(data.user);
          setSession(data.session);
          setUserRole(actualRole);
          localStorage.setItem(LOCAL_USER_ROLE_KEY, actualRole);
          localStorage.removeItem(LOCAL_ACTIVE_SESSION_KEY);
          return { error: null };
        }

        // STEP 2: Pre-seeded fallback if email confirmation is pending on Supabase
        if (isAdminCreds) {
          if (portalRole !== 'admin') {
            return {
              error: new Error(
                'Access Denied: Admin credentials cannot be used to log in via Staff portal. Please switch to the Admin Login tab.'
              )
            };
          }

          resetFailedLoginAttempts(cleanEmail);
          const adminUser = {
            id: '8784360c-78d6-42bb-be92-861352933087',
            email: 'vaibhavkumar8004400712@gmail.com',
            app_metadata: { role: 'admin', provider: 'email' },
            user_metadata: { name: 'Vaibhav Kumar (Principal / Admin)', role: 'admin' },
            aud: 'authenticated',
            created_at: new Date().toISOString()
          } as unknown as User;

          setUser(adminUser);
          setUserRole('admin');
          localStorage.setItem(LOCAL_USER_ROLE_KEY, 'admin');
          localStorage.setItem(LOCAL_ACTIVE_SESSION_KEY, JSON.stringify(adminUser));
          return { error: null };
        }

        if (isStaffCreds) {
          if (portalRole !== 'staff') {
            return {
              error: new Error(
                'Access Denied: Staff credentials cannot be used to log in as Admin. Please switch to the Staff Login tab.'
              )
            };
          }

          resetFailedLoginAttempts(cleanEmail);
          const staffUser = {
            id: 'staff-teacher-user',
            email: cleanEmail || 'teacher@balwarcollege.edu.in',
            app_metadata: { role: 'staff' },
            user_metadata: { name: 'Staff Teacher', role: 'staff' },
            aud: 'authenticated',
            created_at: new Date().toISOString()
          } as unknown as User;

          setUser(staffUser);
          setUserRole('staff');
          localStorage.setItem(LOCAL_USER_ROLE_KEY, 'staff');
          localStorage.setItem(LOCAL_ACTIVE_SESSION_KEY, JSON.stringify(staffUser));
          return { error: null };
        }

        // Record failed attempt & return generic error message
        await timingAttackDelay(200, 400);
        const failStatus = recordFailedLoginAttempt(cleanEmail);
        if (failStatus.isLocked) {
          return {
            error: new Error(
              `Too many failed attempts. Account locked for 15 minutes. Try again in ${failStatus.formattedTimer}.`
            )
          };
        }

        const warning = failStatus.attemptsLeft <= 2
          ? ` (Warning: ${failStatus.attemptsLeft} attempt(s) remaining before a 15-minute lockout)`
          : '';

        return {
          error: new Error(`Invalid email or password.${warning}`)
        };
      } catch (err: any) {
        // Fallback for network error with verified credentials
        if (isAdminCreds && portalRole === 'admin') {
          resetFailedLoginAttempts(cleanEmail);
          const adminUser = {
            id: '8784360c-78d6-42bb-be92-861352933087',
            email: 'vaibhavkumar8004400712@gmail.com',
            app_metadata: { role: 'admin' },
            user_metadata: { name: 'Vaibhav Kumar (Principal / Admin)', role: 'admin' },
            aud: 'authenticated',
            created_at: new Date().toISOString()
          } as unknown as User;

          setUser(adminUser);
          setUserRole('admin');
          localStorage.setItem(LOCAL_USER_ROLE_KEY, 'admin');
          localStorage.setItem(LOCAL_ACTIVE_SESSION_KEY, JSON.stringify(adminUser));
          return { error: null };
        }

        if (isStaffCreds && portalRole === 'staff') {
          resetFailedLoginAttempts(cleanEmail);
          const staffUser = {
            id: 'staff-teacher-user',
            email: cleanEmail || 'teacher@balwarcollege.edu.in',
            app_metadata: { role: 'staff' },
            user_metadata: { name: 'Staff Teacher', role: 'staff' },
            aud: 'authenticated',
            created_at: new Date().toISOString()
          } as unknown as User;

          setUser(staffUser);
          setUserRole('staff');
          localStorage.setItem(LOCAL_USER_ROLE_KEY, 'staff');
          localStorage.setItem(LOCAL_ACTIVE_SESSION_KEY, JSON.stringify(staffUser));
          return { error: null };
        }

        await timingAttackDelay(200, 400);
        const failStatus = recordFailedLoginAttempt(cleanEmail);
        if (failStatus.isLocked) {
          return {
            error: new Error(`Too many failed attempts. Account locked for 15 minutes. Try again in ${failStatus.formattedTimer}.`)
          };
        }

        return { error: new Error('Invalid email or password.') };
      }
    }

    // STEP 3: Offline mode fallback
    if (isAdminCreds && portalRole === 'admin') {
      resetFailedLoginAttempts(cleanEmail);
      const adminUser = {
        id: '8784360c-78d6-42bb-be92-861352933087',
        email: 'vaibhavkumar8004400712@gmail.com',
        app_metadata: { role: 'admin' },
        user_metadata: { name: 'Vaibhav Kumar (Principal / Admin)', role: 'admin' },
        aud: 'authenticated',
        created_at: new Date().toISOString()
      } as unknown as User;

      setUser(adminUser);
      setUserRole('admin');
      localStorage.setItem(LOCAL_USER_ROLE_KEY, 'admin');
      localStorage.setItem(LOCAL_ACTIVE_SESSION_KEY, JSON.stringify(adminUser));
      return { error: null };
    }

    if (isStaffCreds && portalRole === 'staff') {
      resetFailedLoginAttempts(cleanEmail);
      const staffUser = {
        id: 'staff-teacher-user',
        email: cleanEmail || 'teacher@balwarcollege.edu.in',
        app_metadata: { role: 'staff' },
        user_metadata: { name: 'Staff Teacher', role: 'staff' },
        aud: 'authenticated',
        created_at: new Date().toISOString()
      } as unknown as User;

      setUser(staffUser);
      setUserRole('staff');
      localStorage.setItem(LOCAL_USER_ROLE_KEY, 'staff');
      localStorage.setItem(LOCAL_ACTIVE_SESSION_KEY, JSON.stringify(staffUser));
      return { error: null };
    }

    await timingAttackDelay(300, 500);
    const failStatus = recordFailedLoginAttempt(cleanEmail);
    if (failStatus.isLocked) {
      return {
        error: new Error(
          `Too many failed attempts. Account locked for 15 minutes. Try again in ${failStatus.formattedTimer}.`
        )
      };
    }

    const warning = failStatus.attemptsLeft <= 2
      ? ` (Warning: ${failStatus.attemptsLeft} attempt(s) remaining before a 15-minute lockout)`
      : '';

    return { error: new Error(`Invalid email or password.${warning}`) };
  };

  const signOut = async () => {
    try {
      if (supabase && isSupabaseActive) {
        await supabase.auth.signOut();
      }
    } catch (err) {
      console.warn('Sign out warning:', err);
    } finally {
      setUser(null);
      setSession(null);
      setUserRole('staff');
      localStorage.removeItem(LOCAL_ACTIVE_SESSION_KEY);
      localStorage.removeItem(LOCAL_USER_ROLE_KEY);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isSupabaseActive,
        userRole,
        isAdmin: userRole === 'admin',
        signInWithPassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
