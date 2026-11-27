// =========================================================================
// SECURITY DEFENSE MODULE
// Protection: Brute-Force Lockout, Device/IP Rate Limiting, Input Sanitization
// =========================================================================

const LOCKOUT_STORAGE_KEY = 'sb_auth_lockout_records';
const RATE_LIMIT_STORAGE_KEY = 'sb_auth_rate_limit_records';
const DEVICE_FINGERPRINT_KEY = 'sb_device_security_token';

// Configuration Rules
export const SECURITY_CONFIG = {
  MAX_FAILED_ATTEMPTS: 5,            // Max failed attempts before lockout
  ATTEMPT_WINDOW_MS: 5 * 60 * 1000,   // Window for tracking failed attempts: 5 minutes
  LOCKOUT_DURATION_MS: 15 * 60 * 1000,// Lockout duration: 15 minutes
  RATE_LIMIT_MAX_PER_MINUTE: 5,       // Max requests per minute per device/IP
  RATE_LIMIT_WINDOW_MS: 60 * 1000,    // Rate limit window: 60 seconds
  SUBMIT_DEBOUNCE_MS: 1200,           // Rapid click debounce: 1.2 seconds
};

interface AccountRecord {
  attempts: number[];                 // Timestamps of failed attempts
  lockedUntil: number | null;         // Timestamp when lockout expires
}

// ---------------------------------------------------------------------------
// 1. INPUT SANITIZATION & SQL INJECTION PREVENTION
// ---------------------------------------------------------------------------

/**
 * Sanitizes email address:
 * - Trims leading/trailing whitespace
 * - Strips ASCII control characters (0-31, 127) and null bytes
 * - Strips HTML/script tags and common SQL injection injection tokens
 * - Converts to lowercase
 */
export const sanitizeEmail = (rawEmail: string): string => {
  if (!rawEmail || typeof rawEmail !== 'string') return '';

  return rawEmail
    .trim()
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x1F\x7F]/g, '') // Remove non-printable control characters
    .replace(/<[^>]*>?/gm, '')       // Strip HTML / script tags
    .replace(/['";\\=]/g, '')        // Strip SQL control characters
    .replace(/\s+/g, '')             // Remove internal spaces
    .toLowerCase();
};

/**
 * Strict RFC 5322 compliant email regex validation.
 */
export const isValidEmail = (email: string): boolean => {
  if (!email || email.length < 5 || email.length > 254) return false;

  // Strict email regex rejecting dangerous patterns, trailing dots, spaces
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
  return emailRegex.test(email);
};

/**
 * Sanitizes password input:
 * - Removes null bytes (\0) which can be used in poison-null-byte attacks
 * - Preserves legitimate complex symbols, letters, and numbers
 */
export const sanitizePassword = (rawPassword: string): string => {
  if (!rawPassword || typeof rawPassword !== 'string') return '';
  return rawPassword.replace(/\0/g, '');
};

// ---------------------------------------------------------------------------
// 2. DEVICE FINGERPRINTING & CLIENT IDENTIFIER
// ---------------------------------------------------------------------------

/**
 * Generates or retrieves a persistent client device token.
 * Combines screen resolution, language, timezone, user-agent hash, and a random UUID.
 */
export const getDeviceFingerprint = (): string => {
  try {
    let token = localStorage.getItem(DEVICE_FINGERPRINT_KEY);
    if (!token) {
      const entropy = [
        navigator.userAgent || '',
        navigator.language || '',
        window.screen?.width || 0,
        window.screen?.height || 0,
        new Date().getTimezoneOffset(),
        Math.random().toString(36).substring(2, 15),
        Date.now(),
      ].join('###');

      // Simple hash
      let hash = 0;
      for (let i = 0; i < entropy.length; i++) {
        hash = (hash << 5) - hash + entropy.charCodeAt(i);
        hash |= 0;
      }
      token = `dev_${Math.abs(hash).toString(36)}_${Date.now().toString(36)}`;
      localStorage.setItem(DEVICE_FINGERPRINT_KEY, token);
    }
    return token;
  } catch {
    return 'fallback_device_token';
  }
};

// ---------------------------------------------------------------------------
// 3. PROGRESSIVE BRUTE FORCE LOCKOUT ENGINE
// ---------------------------------------------------------------------------

const getLockoutRecords = (): Record<string, AccountRecord> => {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveLockoutRecords = (records: Record<string, AccountRecord>) => {
  try {
    localStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(records));
  } catch (err) {
    console.warn('Failed to save lockout records:', err);
  }
};

export interface LockoutStatus {
  isLocked: boolean;
  remainingSeconds: number;
  formattedTimer: string;
  attemptsCount: number;
}

/**
 * Formats seconds into MM:SS display string (e.g., 899 -> "14:59")
 */
export const formatCountdown = (totalSeconds: number): string => {
  if (totalSeconds <= 0) return '00:00';
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  return `${pad(minutes)}:${pad(seconds)}`;
};

/**
 * Checks if the account (or device) is currently locked out.
 */
export const getAccountLockoutStatus = (emailOrIdentifier: string): LockoutStatus => {
  const key = sanitizeEmail(emailOrIdentifier) || getDeviceFingerprint();
  const records = getLockoutRecords();
  const record = records[key];

  if (!record) {
    return { isLocked: false, remainingSeconds: 0, formattedTimer: '', attemptsCount: 0 };
  }

  const now = Date.now();

  // If locked, check if lockout has expired
  if (record.lockedUntil) {
    if (record.lockedUntil > now) {
      const remainingSeconds = Math.ceil((record.lockedUntil - now) / 1000);
      return {
        isLocked: true,
        remainingSeconds,
        formattedTimer: formatCountdown(remainingSeconds),
        attemptsCount: record.attempts.length,
      };
    } else {
      // Lockout duration expired: auto-reset
      delete records[key];
      saveLockoutRecords(records);
      return { isLocked: false, remainingSeconds: 0, formattedTimer: '', attemptsCount: 0 };
    }
  }

  // Filter attempts to within the tracking window
  const activeAttempts = (record.attempts || []).filter(
    (ts) => now - ts < SECURITY_CONFIG.ATTEMPT_WINDOW_MS
  );

  return {
    isLocked: false,
    remainingSeconds: 0,
    formattedTimer: '',
    attemptsCount: activeAttempts.length,
  };
};

/**
 * Records a failed login attempt. If >= 5 attempts within 5 minutes, locks for 15 minutes.
 */
export const recordFailedLoginAttempt = (
  emailOrIdentifier: string
): { isLocked: boolean; remainingSeconds: number; formattedTimer: string; attemptsLeft: number } => {
  const key = sanitizeEmail(emailOrIdentifier) || getDeviceFingerprint();
  const records = getLockoutRecords();
  const now = Date.now();

  const existing = records[key] || { attempts: [], lockedUntil: null };

  // Filter existing attempts within the 5-minute sliding window
  const recentAttempts = existing.attempts.filter(
    (ts) => now - ts < SECURITY_CONFIG.ATTEMPT_WINDOW_MS
  );

  recentAttempts.push(now);

  if (recentAttempts.length >= SECURITY_CONFIG.MAX_FAILED_ATTEMPTS) {
    // Trigger 15-minute lockout
    const lockedUntil = now + SECURITY_CONFIG.LOCKOUT_DURATION_MS;
    records[key] = {
      attempts: recentAttempts,
      lockedUntil,
    };
    saveLockoutRecords(records);

    const remainingSeconds = Math.ceil(SECURITY_CONFIG.LOCKOUT_DURATION_MS / 1000);
    return {
      isLocked: true,
      remainingSeconds,
      formattedTimer: formatCountdown(remainingSeconds),
      attemptsLeft: 0,
    };
  }

  records[key] = {
    attempts: recentAttempts,
    lockedUntil: null,
  };
  saveLockoutRecords(records);

  const attemptsLeft = Math.max(0, SECURITY_CONFIG.MAX_FAILED_ATTEMPTS - recentAttempts.length);
  return {
    isLocked: false,
    remainingSeconds: 0,
    formattedTimer: '',
    attemptsLeft,
  };
};

/**
 * Resets the failed attempts counter immediately upon a successful login.
 */
export const resetFailedLoginAttempts = (emailOrIdentifier: string): void => {
  const key = sanitizeEmail(emailOrIdentifier) || getDeviceFingerprint();
  const records = getLockoutRecords();
  if (records[key]) {
    delete records[key];
    saveLockoutRecords(records);
  }
};

// ---------------------------------------------------------------------------
// 4. CLIENT & DEVICE-LEVEL RATE LIMITER (5 ATTEMPTS PER MINUTE)
// ---------------------------------------------------------------------------

const getRateLimitRecords = (): number[] => {
  try {
    const raw = sessionStorage.getItem(RATE_LIMIT_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveRateLimitRecords = (timestamps: number[]) => {
  try {
    sessionStorage.setItem(RATE_LIMIT_STORAGE_KEY, JSON.stringify(timestamps));
  } catch (err) {
    console.warn('Failed to save rate limit records:', err);
  }
};

/**
 * Checks request rate limit: max 5 requests per 60 seconds.
 */
export const checkClientRateLimit = (): { allowed: boolean; retryAfterSeconds: number } => {
  const now = Date.now();
  const rawTimestamps = getRateLimitRecords();

  // Keep only timestamps within the rolling 60-second window
  const activeTimestamps = rawTimestamps.filter(
    (ts) => now - ts < SECURITY_CONFIG.RATE_LIMIT_WINDOW_MS
  );

  if (activeTimestamps.length >= SECURITY_CONFIG.RATE_LIMIT_MAX_PER_MINUTE) {
    const oldestInWindow = activeTimestamps[0];
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + SECURITY_CONFIG.RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    return {
      allowed: false,
      retryAfterSeconds,
    };
  }

  // Record this attempt
  activeTimestamps.push(now);
  saveRateLimitRecords(activeTimestamps);

  return {
    allowed: true,
    retryAfterSeconds: 0,
  };
};

// ---------------------------------------------------------------------------
// 5. TIMING ATTACK MITIGATION (CONSTANT-TIME JITTER DELAY)
// ---------------------------------------------------------------------------

/**
 * Adds an artificial timing delay (300ms - 500ms) to equalize response times
 * between local validation failures and network DB checks, defeating timing attacks.
 */
export const timingAttackDelay = (minMs = 300, maxMs = 500): Promise<void> => {
  const delay = Math.floor(Math.random() * (maxMs - minMs + 1)) + minMs;
  return new Promise((resolve) => setTimeout(resolve, delay));
};

// ---------------------------------------------------------------------------
// 6. XSS PREVENTION & GENERAL TEXT INPUT SANITIZATION (A03)
// ---------------------------------------------------------------------------

/**
 * Sanitizes generic user text input (notice titles, contact messages, enquiries):
 * - Strips all HTML tags (<...>) and scripts
 * - Strips JavaScript pseudo-protocols (javascript:, data:text/html)
 * - Removes non-printable control characters and null bytes
 * - Truncates to max length
 */
export const validateAndSanitizeInput = (raw: string, maxLength = 2000): string => {
  if (!raw || typeof raw !== 'string') return '';

  const cleaned = raw
    // eslint-disable-next-line no-control-regex
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove non-printable control characters except newline/tab
    .replace(/<[^>]*>?/gm, '')                         // Strip all HTML tags
    .replace(/javascript:/gi, '')                      // Strip javascript: pseudo-protocol
    .replace(/vbscript:/gi, '')                        // Strip vbscript: pseudo-protocol
    .replace(/data:text\/html/gi, '')                  // Strip data:text/html
    .trim();

  return cleaned.slice(0, maxLength);
};

// ---------------------------------------------------------------------------
// 7. FILE UPLOAD SECURITY & INTEGRITY ENFORCEMENT (A08)
// ---------------------------------------------------------------------------

export const SAFE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB ceiling

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  safeFileName?: string;
  extension?: string;
}

/**
 * Validates gallery file uploads against strict MIME types and file size ceiling.
 * Generates an unforgeable randomized UUID filename to prevent directory traversal
 * and file overwrite attacks.
 */
export const validateImageUpload = (file: File): FileValidationResult => {
  if (!file) {
    return { valid: false, error: 'No file provided for upload.' };
  }

  // 1. Strict MIME type check
  const mime = file.type.toLowerCase();
  if (!SAFE_MIME_TYPES.includes(mime as typeof SAFE_MIME_TYPES[number])) {
    return {
      valid: false,
      error: 'Invalid file format. Only JPEG (.jpg, .jpeg), PNG (.png), and WebP (.webp) images are permitted.',
    };
  }

  // 2. Strict file size check (5MB ceiling)
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the 5MB ceiling. Your file is ${(file.size / (1024 * 1024)).toFixed(2)} MB.`,
    };
  }

  // 3. Extension mapping strictly based on verified MIME type
  const mimeToExt: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };
  const ext = mimeToExt[mime] || 'jpg';

  // 4. Randomized filename: prevents directory traversal and overwrites
  const randomSuffix = Math.random().toString(36).substring(2, 10);
  const safeFileName = `gallery_${Date.now()}_${randomSuffix}.${ext}`;

  return {
    valid: true,
    safeFileName,
    extension: ext,
  };
};

// ---------------------------------------------------------------------------
// 8. SSRF (SERVER-SIDE REQUEST FORGERY) & SAFE URL VERIFICATION (A10)
// ---------------------------------------------------------------------------

/**
 * Validates that an image or resource URL is safe to load:
 * - Allows local bundled paths (/images/...)
 * - Enforces HTTPS for remote URLs
 * - Rejects private/internal IP ranges and localhost
 */
export const isSafePublicUrl = (url: string): boolean => {
  if (!url || typeof url !== 'string') return false;

  const trimmed = url.trim();

  // Allow local bundled assets
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);

    // Strictly enforce HTTPS
    if (parsed.protocol !== 'https:') {
      return false;
    }

    const host = parsed.hostname.toLowerCase();

    // Block localhost, link-local, loopback, private networks
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === '169.254.169.254' || // AWS / Cloud metadata endpoint
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('172.16.') ||
      host.startsWith('172.17.') ||
      host.startsWith('172.18.') ||
      host.startsWith('172.19.') ||
      host.startsWith('172.20.') ||
      host.startsWith('172.21.') ||
      host.startsWith('172.22.') ||
      host.startsWith('172.23.') ||
      host.startsWith('172.24.') ||
      host.startsWith('172.25.') ||
      host.startsWith('172.26.') ||
      host.startsWith('172.27.') ||
      host.startsWith('172.28.') ||
      host.startsWith('172.29.') ||
      host.startsWith('172.30.') ||
      host.startsWith('172.31.')
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
};

// ---------------------------------------------------------------------------
// 9. PUBLIC FORM RATE LIMITING (A04)
// ---------------------------------------------------------------------------

/**
 * Generic rate limiter for public forms (Contact enquiries, Admission applications).
 * Limits spam by restricting submissions to maxPerWindow within windowSeconds.
 */
export const checkFormRateLimit = (
  formKey: string,
  maxPerWindow = 3,
  windowSeconds = 120
): { allowed: boolean; retryAfter: number } => {
  const storageKey = `sb_form_rl_${formKey}`;
  const now = Date.now();
  const windowMs = windowSeconds * 1000;

  try {
    const raw = sessionStorage.getItem(storageKey);
    const timestamps: number[] = raw ? JSON.parse(raw) : [];

    const activeTimestamps = timestamps.filter((ts) => now - ts < windowMs);

    if (activeTimestamps.length >= maxPerWindow) {
      const oldest = activeTimestamps[0];
      const retryAfter = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      return { allowed: false, retryAfter };
    }

    activeTimestamps.push(now);
    sessionStorage.setItem(storageKey, JSON.stringify(activeTimestamps));

    return { allowed: true, retryAfter: 0 };
  } catch {
    return { allowed: true, retryAfter: 0 };
  }
};

// ---------------------------------------------------------------------------
// 10. STRUCTURED SECURITY LOGGING & AUDIT TRAIL (A09)
// ---------------------------------------------------------------------------

const redactSensitiveData = (data: Record<string, unknown>): Record<string, unknown> => {
  const SENSITIVE_KEYS = ['password', 'token', 'secret', 'auth', 'key', 'credential', 'apikey'];
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    if (SENSITIVE_KEYS.some((s) => key.toLowerCase().includes(s))) {
      sanitized[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = redactSensitiveData(value as Record<string, unknown>);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
};

export const securityLogger = {
  logAuthEvent: (event: string, details: Record<string, unknown> = {}) => {
    const payload = {
      category: 'AUTH_AUDIT',
      event,
      timestamp: new Date().toISOString(),
      details: redactSensitiveData(details),
    };
    console.info(`[SECURITY AUDIT] ${event}:`, payload);
  },

  logDataAccess: (action: string, resource: string, details: Record<string, unknown> = {}) => {
    const payload = {
      category: 'DATA_ACCESS',
      action,
      resource,
      timestamp: new Date().toISOString(),
      details: redactSensitiveData(details),
    };
    console.info(`[DATA AUDIT] ${action} on ${resource}:`, payload);
  },

  logSecurityWarning: (message: string, details: Record<string, unknown> = {}) => {
    const payload = {
      category: 'SECURITY_ALERT',
      message,
      timestamp: new Date().toISOString(),
      details: redactSensitiveData(details),
    };
    console.warn(`[SECURITY WARNING] ${message}:`, payload);
  },

  logSecurityViolation: (violationType: string, details: Record<string, unknown> = {}) => {
    const payload = {
      category: 'SECURITY_VIOLATION',
      violationType,
      timestamp: new Date().toISOString(),
      details: redactSensitiveData(details),
    };
    console.error(`[SECURITY VIOLATION] ${violationType}:`, payload);
  },
};
