import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const GMAIL_SCOPES = [
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/spreadsheets',
];

export const WORKSPACE_SCOPES = GMAIL_SCOPES;

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of GMAIL_SCOPES) {
  provider.addScope(scope);
}
provider.setCustomParameters({
  prompt: 'select_account consent',
});

// Strict in-memory token cache (never persisted to localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initGmailAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthFailure?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
};

export const signInWithGoogleGmail = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('تعذر الحصول على رمز الإرسال من حساب Google. يرجى إعادة المحاولة.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error(
        'تم إغلاق نافذة تسجيل الدخول قبل إتمام الربط. يرجى إعادة المحاولة واختيار حساب Google والموافقة على الصلاحيات دون إغلاق النافذة.'
      );
    }
    if (code === 'auth/popup-blocked') {
      throw new Error(
        'المتصفح منع فتح نافذة تسجيل الدخول المنبثقة. يرجى السماح بالنوافذ المنبثقة (Popups) لهذا الموقع أو فتح التطبيق في تبويب مستقل والمحاولة مرة أخرى.'
      );
    }
    if (code === 'auth/unauthorized-domain') {
      throw new Error(
        'النطاق الحالي غير مصرح به في إعدادات مصادقة Firebase. يرجى تحديث الصفحة والمحاولة من رابط التطبيق المعتمد.'
      );
    }
    throw err;
  } finally {
    isSigningIn = false;
  }
};

export const getGmailAccessToken = (): string | null => {
  return cachedAccessToken;
};

export const getCurrentGmailUser = (): User | null => {
  return auth.currentUser;
};

export const signOutGmail = async (): Promise<void> => {
  cachedAccessToken = null;
  await auth.signOut();
};

function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function utf8ToBase64Url(input: string): string {
  return utf8ToBase64(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:\s@"]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function isValidEmailAddress(email: string): boolean {
  const cleaned = email.trim();
  if (!cleaned || cleaned.length > 254 || /[\r\n]/.test(cleaned)) return false;
  return EMAIL_REGEX.test(cleaned);
}

export interface SendGmailParams {
  to: string;
  subject: string;
  body: string;
}

export interface SendGmailResult {
  messageId: string;
  threadId?: string;
}

/**
 * Sends a single UTF-8 plain-text email through the authenticated user's Gmail account.
 * Must only be invoked AFTER explicit user confirmation in the UI.
 */
export async function sendGmailEmail(params: SendGmailParams): Promise<SendGmailResult> {
  const token = cachedAccessToken;
  if (!token) {
    throw new Error('انتهت جلسة الاتصال بـ Gmail. يرجى تسجيل الدخول بحساب Google أولاً.');
  }

  const cleanTo = params.to.trim();
  if (!isValidEmailAddress(cleanTo)) {
    throw new Error(`عنوان البريد الإلكتروني غير صالح: ${cleanTo}`);
  }

  const cleanSubject = params.subject.replace(/[\r\n]+/g, ' ').trim();
  if (!cleanSubject) {
    throw new Error('يرجى كتابة عنوان الرسالة قبل الإرسال.');
  }

  const cleanBody = params.body.trim();
  if (!cleanBody) {
    throw new Error('محتوى الرسالة فارغ.');
  }

  // RFC 2047 UTF-8 encoded-word subject for full Arabic support
  const encodedSubject = `=?UTF-8?B?${utf8ToBase64(cleanSubject)}?=`;

  const mimeLines = [
    `To: ${cleanTo}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    utf8ToBase64(cleanBody),
  ];

  const raw = utf8ToBase64Url(mimeLines.join('\r\n'));

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });

  if (res.status === 401 || res.status === 403) {
    if (res.status === 401) {
      cachedAccessToken = null;
    }
    const errData = await res.json().catch(() => ({}));
    const msg =
      errData?.error?.message ||
      'صلاحية الإرسال غير مفعلة أو انتهت الجلسة. يرجى إعادة تسجيل الدخول بحساب Google.';
    throw new Error(msg);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `فشل الإرسال عبر Gmail (HTTP ${res.status})`);
  }

  return {
    messageId: data.id || '',
    threadId: data.threadId,
  };
}
