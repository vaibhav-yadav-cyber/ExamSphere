import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { NoticeItem } from '../types';
import { NOTICES_LIST } from '../data/content';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { validateAndSanitizeInput, securityLogger } from '../lib/security';

interface NoticeContextType {
  notices: NoticeItem[];
  loading: boolean;
  isRealtimeActive: boolean;
  selectedNotice: NoticeItem | null;
  openNoticeModal: (notice: NoticeItem) => void;
  closeNoticeModal: () => void;
  publishNotice: (notice: Omit<NoticeItem, 'id'>) => Promise<{ success: boolean; error?: any }>;
  deleteNotice: (id: string) => Promise<{ success: boolean; error?: any }>;
  refreshNotices: () => Promise<void>;
}

const NoticeContext = createContext<NoticeContextType | undefined>(undefined);

const LOCAL_NOTICES_STORAGE_KEY = 'sb_live_custom_notices';
const DELETED_NOTICES_STORAGE_KEY = 'sb_deleted_notice_ids';
const SYNCED_NOTICES_KEY = 'sb_notices_synced_with_db';

// Helper to get deleted notice IDs from localStorage
const getDeletedNoticeIds = (): Set<string> => {
  try {
    const raw = localStorage.getItem(DELETED_NOTICES_STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
};

// Helper to permanently record deleted notice ID in localStorage
const addDeletedNoticeId = (id: string) => {
  try {
    const set = getDeletedNoticeIds();
    set.add(id);
    localStorage.setItem(DELETED_NOTICES_STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch (err) {
    console.warn('Failed to save deleted notice ID to localStorage:', err);
  }
};

export const NoticeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRealtimeActive, setIsRealtimeActive] = useState<boolean>(false);
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const isSupabaseActive = isSupabaseConfigured();

  const openNoticeModal = useCallback((notice: NoticeItem) => {
    setSelectedNotice(notice);
  }, []);

  const closeNoticeModal = useCallback(() => {
    setSelectedNotice(null);
  }, []);

  // Helper to map Supabase row to NoticeItem
  const mapSupabaseRowToNotice = (row: any): NoticeItem => ({
    id: String(row.id),
    titleEn: row.title_en || row.titleEn || '',
    titleHi: row.title_hi || row.titleHi || '',
    date: row.date || new Date(row.created_at || Date.now()).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    category: row.category || 'circular',
    isNew: Boolean(row.is_new ?? row.isNew ?? true),
    detailsEn: row.details_en || row.detailsEn || '',
    detailsHi: row.details_hi || row.detailsHi || '',
  });

  // Fallback loader used ONLY when Supabase is unconfigured or not yet reachable
  const loadLocalFallbackNotices = useCallback(() => {
    const deletedIds = getDeletedNoticeIds();
    try {
      const custom = JSON.parse(localStorage.getItem(LOCAL_NOTICES_STORAGE_KEY) || '[]');
      const combined = [...custom, ...NOTICES_LIST].filter(n => !deletedIds.has(n.id));
      setNotices(combined);
    } catch {
      setNotices(NOTICES_LIST.filter(n => !deletedIds.has(n.id)));
    }
  }, []);

  // Fetch notices from Supabase database
  const fetchNoticesFromSupabase = useCallback(async () => {
    if (!supabase || !isSupabaseActive) {
      loadLocalFallbackNotices();
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('notices')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('[NoticeContext] Supabase fetch error:', error.message || error);
        // If we have already synced in the past, do NOT resurrect hardcoded default notices!
        const hasSynced = localStorage.getItem(SYNCED_NOTICES_KEY) === 'true';
        if (hasSynced) {
          try {
            const cached = JSON.parse(localStorage.getItem(LOCAL_NOTICES_STORAGE_KEY) || '[]');
            const deletedIds = getDeletedNoticeIds();
            setNotices(cached.filter((n: NoticeItem) => !deletedIds.has(n.id)));
          } catch {
            setNotices([]);
          }
        } else {
          loadLocalFallbackNotices();
        }
      } else if (Array.isArray(data)) {
        // Successful response from Supabase: Database is the authoritative source
        localStorage.setItem(SYNCED_NOTICES_KEY, 'true');
        const deletedIds = getDeletedNoticeIds();
        
        // Map rows and ensure no deleted ID is ever shown
        const mapped = data
          .map(mapSupabaseRowToNotice)
          .filter(notice => !deletedIds.has(notice.id));

        setNotices(mapped);
        
        // Cache current live list to local mirror
        try {
          localStorage.setItem(LOCAL_NOTICES_STORAGE_KEY, JSON.stringify(mapped));
        } catch {
          // Ignore
        }
      }
    } catch (err) {
      console.error('[NoticeContext] Supabase fetch exception:', err);
      const hasSynced = localStorage.getItem(SYNCED_NOTICES_KEY) === 'true';
      if (!hasSynced) {
        loadLocalFallbackNotices();
      }
    } finally {
      setLoading(false);
    }
  }, [isSupabaseActive, loadLocalFallbackNotices]);

  useEffect(() => {
    fetchNoticesFromSupabase();

    // Setup Supabase Realtime Listener
    if (supabase && isSupabaseActive) {
      try {
        const channel = supabase
          .channel('public:notices_realtime')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'notices' },
            (payload) => {
              console.log('[NoticeContext] Realtime postgres_change event:', payload.eventType);
              fetchNoticesFromSupabase();
            }
          )
          .subscribe((status) => {
            if (status === 'SUBSCRIBED') {
              setIsRealtimeActive(true);
            }
          });

        return () => {
          if (supabase) {
            supabase.removeChannel(channel);
          }
        };
      } catch (err) {
        console.warn('[NoticeContext] Realtime subscription error:', err);
      }
    }
  }, [fetchNoticesFromSupabase, isSupabaseActive]);

  // Publish a new notice (Realtime & Persistent)
  const publishNotice = async (noticeData: Omit<NoticeItem, 'id'>): Promise<{ success: boolean; error?: any }> => {
    // OWASP A03: Sanitize text fields before persistence
    const cleanTitleEn = validateAndSanitizeInput(noticeData.titleEn, 250);
    const cleanTitleHi = validateAndSanitizeInput(noticeData.titleHi, 250);
    const cleanDetailsEn = noticeData.detailsEn ? validateAndSanitizeInput(noticeData.detailsEn, 5000) : null;
    const cleanDetailsHi = noticeData.detailsHi ? validateAndSanitizeInput(noticeData.detailsHi, 5000) : null;

    if (supabase && isSupabaseActive) {
      try {
        const { data, error } = await supabase
          .from('notices')
          .insert({
            title_en: cleanTitleEn,
            title_hi: cleanTitleHi,
            category: noticeData.category,
            date: noticeData.date,
            is_new: noticeData.isNew ?? true,
            details_en: cleanDetailsEn,
            details_hi: cleanDetailsHi,
          })
          .select()
          .single();

        if (error) {
          console.error('[NoticeContext] Supabase notice insert error:', error);
          return { success: false, error };
        }

        if (data) {
          const persisted = mapSupabaseRowToNotice(data);
          setNotices(prev => [persisted, ...prev]);

          securityLogger.logDataAccess('INSERT', 'notices', {
            id: persisted.id,
            category: persisted.category,
            title: cleanTitleEn,
          });

          try {
            const cached = JSON.parse(localStorage.getItem(LOCAL_NOTICES_STORAGE_KEY) || '[]');
            localStorage.setItem(LOCAL_NOTICES_STORAGE_KEY, JSON.stringify([persisted, ...cached]));
          } catch {
            // Ignore
          }
        }

        return { success: true };
      } catch (err) {
        console.error('[NoticeContext] Exception publishing notice to Supabase:', err);
        return { success: false, error: err };
      }
    }

    // Local-only mode if Supabase not configured
    const localNotice: NoticeItem = {
      ...noticeData,
      titleEn: cleanTitleEn,
      titleHi: cleanTitleHi,
      detailsEn: cleanDetailsEn || undefined,
      detailsHi: cleanDetailsHi || undefined,
      id: `notice-${Date.now()}`,
    };
    setNotices(prev => [localNotice, ...prev]);
    securityLogger.logDataAccess('INSERT_LOCAL', 'notices', { id: localNotice.id });
    try {
      const cached = JSON.parse(localStorage.getItem(LOCAL_NOTICES_STORAGE_KEY) || '[]');
      localStorage.setItem(LOCAL_NOTICES_STORAGE_KEY, JSON.stringify([localNotice, ...cached]));
    } catch {
      // Ignore
    }
    return { success: true };
  };

  // Persistent Supabase Delete with solid Error Handling & Optimistic State Update
  const deleteNotice = async (id: string): Promise<{ success: boolean; error?: any }> => {
    // 1. Execute REAL Supabase database delete query first
    if (supabase && isSupabaseActive) {
      try {
        console.log(`[NoticeContext] Executing Supabase database DELETE for notice ID: ${id}`);
        const { error } = await supabase
          .from('notices')
          .delete()
          .eq('id', id);

        if (error) {
          console.error('[NoticeContext] Supabase delete query returned error:', error);
          // Per requirement: If deletion fails (e.g., due to RLS policies or missing table),
          // return error and DO NOT remove it from UI state.
          return { success: false, error };
        }

        securityLogger.logDataAccess('DELETE', 'notices', { id });
        console.log(`[NoticeContext] Supabase database DELETE succeeded for notice ID: ${id}`);
      } catch (err) {
        console.error('[NoticeContext] Supabase delete query threw exception:', err);
        return { success: false, error: err };
      }
    } else {
      securityLogger.logDataAccess('DELETE_LOCAL', 'notices', { id });
    }

    // 2. If successful, immediately remove notice from UI state so it stays gone even after reload
    setNotices(prev => prev.filter(n => n.id !== id));

    // 3. Record in permanently deleted IDs in localStorage to guarantee it is NEVER re-injected
    addDeletedNoticeId(id);

    // 4. Update local storage cache mirror
    try {
      const cached = JSON.parse(localStorage.getItem(LOCAL_NOTICES_STORAGE_KEY) || '[]');
      const filtered = cached.filter((n: NoticeItem) => n.id !== id);
      localStorage.setItem(LOCAL_NOTICES_STORAGE_KEY, JSON.stringify(filtered));
    } catch {
      // Ignore
    }

    return { success: true };
  };

  return (
    <NoticeContext.Provider
      value={{
        notices,
        loading,
        isRealtimeActive,
        selectedNotice,
        openNoticeModal,
        closeNoticeModal,
        publishNotice,
        deleteNotice,
        refreshNotices: fetchNoticesFromSupabase,
      }}
    >
      {children}
    </NoticeContext.Provider>
  );
};

export const useNotices = (): NoticeContextType => {
  const context = useContext(NoticeContext);
  if (!context) {
    throw new Error('useNotices must be used within a NoticeProvider');
  }
  return context;
};
