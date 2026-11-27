import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { GalleryItem } from '../types';
import { GALLERY_ITEMS } from '../data/content';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { 
  validateImageUpload, 
  validateAndSanitizeInput, 
  securityLogger 
} from '../lib/security';

export interface UploadGalleryPayload {
  file: File;
  titleEn?: string;
  titleHi?: string;
  captionEn?: string;
  captionHi?: string;
  category?: 'campus' | 'classroom' | 'labs' | 'sports' | 'cultural';
}

interface GalleryContextType {
  galleryItems: GalleryItem[];
  loading: boolean;
  isTableMissing: boolean;
  uploadGalleryImage: (payload: UploadGalleryPayload) => Promise<{ success: boolean; isTableMissing?: boolean; error?: any }>;
  deleteGalleryImage: (id: string, storagePath?: string, isLocalOnly?: boolean) => Promise<{ success: boolean; isDefaultAsset?: boolean; message?: string; error?: any }>;
  refreshGallery: () => Promise<void>;
}

const GalleryContext = createContext<GalleryContextType | undefined>(undefined);

const LOCAL_GALLERY_STORAGE_KEY = 'sb_live_custom_gallery';
const DELETED_GALLERY_STORAGE_KEY = 'sb_deleted_gallery_ids';
const SYNCED_GALLERY_KEY = 'sb_gallery_synced_with_db';

// Helper to determine if an item is a static bundled asset or default local image
export const isDefaultGalleryItem = (item: { id: string; storagePath?: string; imageUrl?: string }): boolean => {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(item.id);
  // Dynamic uploaded item must have both a Supabase storagePath and a valid database UUID
  if (item.storagePath && isUuid) {
    return false;
  }
  return true;
};

// Helper to get deleted gallery IDs from localStorage
export const getDeletedGalleryIds = (): Set<string> => {
  try {
    const raw = localStorage.getItem(DELETED_GALLERY_STORAGE_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
};

// Helper to record deleted gallery ID
export const addDeletedGalleryId = (id: string) => {
  try {
    const set = getDeletedGalleryIds();
    set.add(id);
    localStorage.setItem(DELETED_GALLERY_STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch (err) {
    console.warn('Failed to save deleted gallery ID:', err);
  }
};

// Helper to convert File to base64 Data URL
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

export const GalleryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isTableMissing, setIsTableMissing] = useState<boolean>(false);
  const isSupabaseActive = isSupabaseConfigured();

  // Map Supabase DB row to GalleryItem
  const mapSupabaseRowToGallery = (row: any): GalleryItem => ({
    id: String(row.id),
    titleEn: row.title_en || row.titleEn || '',
    titleHi: row.title_hi || row.titleHi || '',
    captionEn: row.caption_en || row.captionEn || '',
    captionHi: row.caption_hi || row.captionHi || '',
    category: row.category || 'campus',
    imageUrl: row.image_url || row.imageUrl || '',
    storagePath: row.storage_path || row.storagePath || '',
    createdAt: row.created_at || row.createdAt || '',
  });

  // Local fallback loader
  const loadLocalFallbackGallery = useCallback(() => {
    const deletedIds = getDeletedGalleryIds();
    try {
      const custom: GalleryItem[] = JSON.parse(localStorage.getItem(LOCAL_GALLERY_STORAGE_KEY) || '[]');
      const combined = [...custom, ...GALLERY_ITEMS].filter(item => !deletedIds.has(item.id));
      setGalleryItems(combined);
    } catch {
      setGalleryItems(GALLERY_ITEMS.filter(item => !deletedIds.has(item.id)));
    }
  }, []);

  // Fetch gallery records from Supabase database
  const fetchGalleryFromSupabase = useCallback(async () => {
    if (!supabase || !isSupabaseActive) {
      loadLocalFallbackGallery();
      setLoading(false);
      setIsTableMissing(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('gallery')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        const errorMsg = (error.message || '').toLowerCase();
        const isMissing =
          error.code === 'PGRST204' ||
          error.code === 'PGRST205' ||
          error.code === '42P01' ||
          errorMsg.includes('schema cache') ||
          errorMsg.includes('public.gallery') ||
          errorMsg.includes('could not find the table');

        if (isMissing) {
          setIsTableMissing(true);
          console.info(
            '[GalleryContext] Supabase table "public.gallery" not found in schema cache. Safe fallback active. To initialize, run supabase/migrations/create_gallery_table.sql'
          );
        } else {
          console.warn('[GalleryContext] Supabase fetch error:', error.message || error);
        }

        loadLocalFallbackGallery();
      } else if (Array.isArray(data)) {
        setIsTableMissing(false);
        localStorage.setItem(SYNCED_GALLERY_KEY, 'true');
        const deletedIds = getDeletedGalleryIds();
        const mappedDbItems = data
          .map(mapSupabaseRowToGallery)
          .filter(item => !deletedIds.has(item.id));

        // Merge any initial photos from content.ts that haven't been deleted
        const dbUrls = new Set(mappedDbItems.map(item => item.imageUrl));
        const defaultRemaining = GALLERY_ITEMS.filter(
          item => !deletedIds.has(item.id) && !dbUrls.has(item.imageUrl)
        );

        const combined = [...mappedDbItems, ...defaultRemaining];
        setGalleryItems(combined);

        try {
          localStorage.setItem(LOCAL_GALLERY_STORAGE_KEY, JSON.stringify(mappedDbItems));
        } catch {
          // Ignore
        }
      }
    } catch (err: any) {
      console.error('[GalleryContext] Supabase fetch exception:', err);
      const errStr = String(err?.message || err).toLowerCase();
      if (errStr.includes('schema cache') || errStr.includes('gallery')) {
        setIsTableMissing(true);
      }
      loadLocalFallbackGallery();
    } finally {
      setLoading(false);
    }
  }, [isSupabaseActive, loadLocalFallbackGallery]);

  // Setup Realtime Listener & Initial Load
  useEffect(() => {
    fetchGalleryFromSupabase();

    if (supabase && isSupabaseActive) {
      try {
        const channel = supabase
          .channel('public:gallery_realtime')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'gallery' },
            (payload) => {
              console.log('[GalleryContext] Realtime postgres_change event:', payload.eventType);
              fetchGalleryFromSupabase();
            }
          )
          .subscribe();

        return () => {
          if (supabase) {
            supabase.removeChannel(channel);
          }
        };
      } catch (err) {
        console.warn('[GalleryContext] Realtime subscription error:', err);
      }
    }
  }, [fetchGalleryFromSupabase, isSupabaseActive]);

  // Upload image to Supabase Storage and create record in 'gallery' table
  const uploadGalleryImage = async (
    payload: UploadGalleryPayload
  ): Promise<{ success: boolean; isTableMissing?: boolean; error?: any }> => {
    const { file, titleEn = '', titleHi = '', captionEn = '', captionHi = '', category = 'campus' } = payload;

    // 0. OWASP A08: Validate File Size & Safe MIME Type
    const fileValidation = validateImageUpload(file);
    if (!fileValidation.valid || !fileValidation.safeFileName) {
      securityLogger.logSecurityWarning('BLOCKED_UNSAFE_FILE_UPLOAD', {
        fileName: file?.name,
        fileSize: file?.size,
        mimeType: file?.type,
        reason: fileValidation.error,
      });
      return {
        success: false,
        error: new Error(fileValidation.error || 'Invalid file format or size.'),
      };
    }

    // OWASP A03: Sanitize text metadata
    const cleanTitleEn = validateAndSanitizeInput(titleEn, 200) || 'School Moment';
    const cleanTitleHi = validateAndSanitizeInput(titleHi, 200) || 'विद्यालय झलक';
    const cleanCaptionEn = validateAndSanitizeInput(captionEn, 500);
    const cleanCaptionHi = validateAndSanitizeInput(captionHi, 500);

    // 1. If Supabase is active, try upload to Storage bucket 'gallery'
    if (supabase && isSupabaseActive) {
      try {
        // Safe randomized UUID filename eliminates directory traversal / overwriting
        const filePath = `uploads/${fileValidation.safeFileName}`;

        const { error: uploadError } = await supabase.storage
          .from('gallery')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          console.error('[GalleryContext] Supabase Storage upload error:', uploadError);
          const uploadMsg = (uploadError.message || '').toLowerCase();
          if (uploadMsg.includes('bucket not found') || uploadMsg.includes('bucket')) {
            return {
              success: false,
              error: {
                message: "Storage bucket 'gallery' not found. Please run supabase/migrations/create_gallery_table.sql to create both the table and storage bucket."
              }
            };
          }
          return { success: false, error: uploadError };
        }

        // Get public URL for the uploaded asset
        const { data: urlData } = supabase.storage
          .from('gallery')
          .getPublicUrl(filePath);

        const publicUrl = urlData?.publicUrl || '';

        // Save record into 'gallery' database table
        const { data: insertData, error: insertError } = await supabase
          .from('gallery')
          .insert({
            title_en: cleanTitleEn,
            title_hi: cleanTitleHi,
            caption_en: cleanCaptionEn,
            caption_hi: cleanCaptionHi,
            category: category,
            image_url: publicUrl,
            storage_path: filePath,
          })
          .select()
          .single();

        if (insertError) {
          console.error('[GalleryContext] Supabase gallery table insert error:', insertError);
          // Rollback storage upload if DB insert fails
          await supabase.storage.from('gallery').remove([filePath]);

          const errorMsg = (insertError.message || '').toLowerCase();
          const isMissing =
            insertError.code === 'PGRST204' ||
            insertError.code === 'PGRST205' ||
            insertError.code === '42P01' ||
            errorMsg.includes('schema cache') ||
            errorMsg.includes('public.gallery') ||
            errorMsg.includes('could not find the table');

          if (isMissing) {
            setIsTableMissing(true);
            return {
              success: false,
              isTableMissing: true,
              error: {
                message: "Database table 'public.gallery' is not yet created in Supabase. Please run supabase/migrations/create_gallery_table.sql in the Supabase SQL Editor."
              }
            };
          }

          return { success: false, error: insertError };
        }

        if (insertData) {
          setIsTableMissing(false);
          const newItem = mapSupabaseRowToGallery(insertData);
          setGalleryItems(prev => [newItem, ...prev]);

          securityLogger.logDataAccess('INSERT', 'gallery', {
            id: newItem.id,
            safeFileName: fileValidation.safeFileName,
            category,
          });

          try {
            const cached: GalleryItem[] = JSON.parse(localStorage.getItem(LOCAL_GALLERY_STORAGE_KEY) || '[]');
            localStorage.setItem(LOCAL_GALLERY_STORAGE_KEY, JSON.stringify([newItem, ...cached]));
          } catch {
            // Ignore
          }
        }

        return { success: true };
      } catch (err: any) {
        console.error('[GalleryContext] Exception during gallery upload:', err);
        return { success: false, error: err };
      }
    }

    // 2. Local Fallback Mode (e.g. Supabase unconfigured or offline demo)
    try {
      const base64Url = await fileToBase64(file);
      const localItem: GalleryItem = {
        id: `local-gal-${Date.now()}`,
        titleEn: cleanTitleEn,
        titleHi: cleanTitleHi,
        captionEn: cleanCaptionEn,
        captionHi: cleanCaptionHi,
        category: category,
        imageUrl: base64Url,
        createdAt: new Date().toISOString(),
      };

      setGalleryItems(prev => [localItem, ...prev]);

      securityLogger.logDataAccess('INSERT_LOCAL', 'gallery', {
        id: localItem.id,
        category,
      });

      try {
        const cached: GalleryItem[] = JSON.parse(localStorage.getItem(LOCAL_GALLERY_STORAGE_KEY) || '[]');
        localStorage.setItem(LOCAL_GALLERY_STORAGE_KEY, JSON.stringify([localItem, ...cached]));
      } catch {
        // Ignore
      }

      return { success: true };
    } catch (err) {
      return { success: false, error: err };
    }
  };

  // Delete image safely:
  // - For Default Assets / Static Local Images: removes from local state only (NO Supabase DB query).
  // - For dynamic photos: verifies valid database UUID before calling supabase.from('gallery').delete().
  const deleteGalleryImage = async (
    id: string,
    storagePath?: string,
    isLocalOnly?: boolean
  ): Promise<{ success: boolean; isDefaultAsset?: boolean; message?: string; error?: any }> => {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
    const isDefault = isLocalOnly || !isUuid || !storagePath;

    // 1. If it is a Default Asset / Static Local Image:
    // DO NOT run a Supabase DB delete query. Remove from local UI state and persist hidden state.
    if (isDefault) {
      securityLogger.logDataAccess('DELETE_LOCAL_VIEW', 'gallery', { id });
      console.log(`[GalleryContext] Default system asset ${id} removed from local state.`);
      setGalleryItems(prev => prev.filter(item => item.id !== id));
      addDeletedGalleryId(id);

      try {
        const cached: GalleryItem[] = JSON.parse(localStorage.getItem(LOCAL_GALLERY_STORAGE_KEY) || '[]');
        const filtered = cached.filter((item: GalleryItem) => item.id !== id);
        localStorage.setItem(LOCAL_GALLERY_STORAGE_KEY, JSON.stringify(filtered));
      } catch {
        // Ignore
      }

      return {
        success: true,
        isDefaultAsset: true,
        message: 'Default system assets cannot be deleted from database (removed from local view).'
      };
    }

    // 2. Only trigger supabase.from('gallery').delete() for dynamically uploaded photos with valid database IDs:
    if (supabase && isSupabaseActive) {
      try {
        // Remove asset from Supabase Storage if storagePath is present
        if (storagePath) {
          const { error: storageErr } = await supabase.storage
            .from('gallery')
            .remove([storagePath]);
          if (storageErr) {
            console.warn('[GalleryContext] Storage remove warning:', storageErr);
          }
        }

        // Remove row from Supabase database (strictly for valid UUIDs)
        const { error: dbErr } = await supabase
          .from('gallery')
          .delete()
          .eq('id', id);

        if (dbErr) {
          console.error('[GalleryContext] Database delete error:', dbErr);
          return { success: false, error: dbErr };
        }

        securityLogger.logDataAccess('DELETE_DB_SUCCESS', 'gallery', { id, storagePath });
      } catch (err: any) {
        console.error('[GalleryContext] Exception deleting gallery item:', err);
        return { success: false, error: err };
      }
    }

    // Update state immediately for dynamic item
    setGalleryItems(prev => prev.filter(item => item.id !== id));
    addDeletedGalleryId(id);

    try {
      const cached: GalleryItem[] = JSON.parse(localStorage.getItem(LOCAL_GALLERY_STORAGE_KEY) || '[]');
      const filtered = cached.filter((item: GalleryItem) => item.id !== id);
      localStorage.setItem(LOCAL_GALLERY_STORAGE_KEY, JSON.stringify(filtered));
    } catch {
      // Ignore
    }

    return { success: true };
  };

  return (
    <GalleryContext.Provider
      value={{
        galleryItems,
        loading,
        isTableMissing,
        uploadGalleryImage,
        deleteGalleryImage,
        refreshGallery: fetchGalleryFromSupabase,
      }}
    >
      {children}
    </GalleryContext.Provider>
  );
};

export const useGallery = (): GalleryContextType => {
  const context = useContext(GalleryContext);
  if (!context) {
    throw new Error('useGallery must be used within a GalleryProvider');
  }
  return context;
};
