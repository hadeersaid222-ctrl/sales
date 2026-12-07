import { GoogleGenAI, Type } from '@google/genai';
import dns from 'dns/promises';
import net from 'net';
import crypto from 'crypto';
import type {
  ClientAuditReport,
  CompetitorGapAnalysis,
  WebsiteTechnicalCheck,
} from './store.ts';

let cachedAi: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in Settings > Secrets.');
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedAi;
}

function isPrivateOrReservedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4 || parts.some(Number.isNaN)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    if (
      lower === '::1' ||
      lower === '::' ||
      lower.startsWith('fe80:') ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('::ffff:127.') ||
      lower.startsWith('::ffff:10.') ||
      lower.startsWith('::ffff:192.168.') ||
      lower.startsWith('::ffff:169.254.')
    ) {
      return true;
    }
    return false;
  }
  return true;
}

export async function validatePublicHttpUrl(rawUrl: string): Promise<URL> {
  const trimmed = rawUrl.trim();
  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(normalized);

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are permitted.');
  }

  const host = parsed.hostname.toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.includes('metadata.google')
  ) {
    throw new Error('Restricted hostname.');
  }

  if (net.isIP(host)) {
    if (isPrivateOrReservedIp(host)) {
      throw new Error('Private or loopback IP addresses are blocked.');
    }
    return parsed;
  }

  const records = await dns.lookup(host, { all: true });
  if (!records.length) {
    throw new Error('Could not resolve domain.');
  }
  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error('Domain resolves to a private network address.');
    }
  }
  return parsed;
}

function extractFirstMatch(html: string, regex: RegExp): string | null {
  const m = html.match(regex);
  if (!m || !m[1]) return null;
  return m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().slice(0, 220) || null;
}

function extractPublicEmails(html: string): string[] {
  const matches = html.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
  const filtered = new Set<string>();
  for (const raw of matches) {
    const email = raw.toLowerCase();
    if (
      email.endsWith('.png') ||
      email.endsWith('.jpg') ||
      email.endsWith('.jpeg') ||
      email.endsWith('.svg') ||
      email.endsWith('.webp') ||
      email.includes('example.com') ||
      email.includes('sentry.io') ||
      email.includes('wixpress.com') ||
      email.includes('schema.org')
    ) {
      continue;
    }
    filtered.add(email);
    if (filtered.size >= 3) break;
  }
  return Array.from(filtered);
}

function extractSocialLink(html: string, domain: string): string | undefined {
  const regex = new RegExp(`https?:\\/\\/(?:www\\.)?${domain.replace('.', '\\.')}\\/[A-Za-z0-9._\\-\\/?=&%]+`, 'i');
  const m = html.match(regex);
  if (!m) return undefined;
  const url = m[0].replace(/["')>]+$/, '');
  if (url.includes('/sharer') || url.includes('/share') || url.includes('/intent/')) return undefined;
  return url.slice(0, 200);
}

export async function probeWebsiteTechnical(rawUrl: string): Promise<WebsiteTechnicalCheck> {
  const start = Date.now();
  let currentUrl: URL;
  try {
    currentUrl = await validatePublicHttpUrl(rawUrl);
  } catch (err) {
    return {
      checkedUrl: rawUrl,
      reachable: false,
      httpStatus: null,
      usesHttps: rawUrl.trim().startsWith('https://'),
      responseTimeMs: null,
      title: null,
      metaDescription: null,
      hasViewportMeta: false,
      hasH1: false,
      hasSchemaJsonLd: false,
      hasOpenGraph: false,
      hasContactForm: false,
      detectedEmails: [],
      detectedSocials: {},
      errorReason: err instanceof Error ? err.message : 'Invalid URL',
    };
  }

  try {
    let response: Response | null = null;
    let finalUrl = currentUrl;

    for (let hop = 0; hop < 3; hop++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6500);
      try {
        response = await fetch(finalUrl.toString(), {
          method: 'GET',
          redirect: 'manual',
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; SwiftMindAuditBot/1.0)',
            Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
          },
        });
      } finally {
        clearTimeout(timer);
      }

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get('location');
        if (!location) break;
        const resolvedNext = new URL(location, finalUrl);
        finalUrl = await validatePublicHttpUrl(resolvedNext.toString());
        continue;
      }
      break;
    }

    if (!response) {
      throw new Error('No response from server');
    }

    const elapsed = Date.now() - start;
    let html = '';
    const reader = response.body?.getReader();
    if (reader) {
      const decoder = new TextDecoder('utf-8', { fatal: false });
      let totalBytes = 0;
      const maxBytes = 240_000;
      while (totalBytes < maxBytes) {
        const { done, value } = await reader.read();
        if (done) break;
        totalBytes += value.byteLength;
        html += decoder.decode(value, { stream: true });
      }
      reader.cancel().catch(() => {});
    }

    const title = extractFirstMatch(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
    const metaDescription =
      extractFirstMatch(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
      extractFirstMatch(html, /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
    const hasViewportMeta = /<meta[^>]+name=["']viewport["']/i.test(html);
    const hasH1 = /<h1[\s>]/i.test(html);
    const hasSchemaJsonLd = /application\/ld\+json/i.test(html);
    const hasOpenGraph = /property=["']og:/i.test(html);
    const hasContactForm = /<form[\s>]/i.test(html);
    const detectedEmails = extractPublicEmails(html);
    const detectedSocials = {
      facebook: extractSocialLink(html, 'facebook.com'),
      instagram: extractSocialLink(html, 'instagram.com'),
      linkedin: extractSocialLink(html, 'linkedin.com'),
      tiktok: extractSocialLink(html, 'tiktok.com'),
    };

    return {
      checkedUrl: finalUrl.toString(),
      reachable: response.status >= 200 && response.status < 400,
      httpStatus: response.status,
      usesHttps: finalUrl.protocol === 'https:',
      responseTimeMs: elapsed,
      title,
      metaDescription,
      hasViewportMeta,
      hasH1,
      hasSchemaJsonLd,
      hasOpenGraph,
      hasContactForm,
      detectedEmails,
      detectedSocials,
    };
  } catch (err) {
    return {
      checkedUrl: currentUrl.toString(),
      reachable: false,
      httpStatus: null,
      usesHttps: currentUrl.protocol === 'https:',
      responseTimeMs: Date.now() - start,
      title: null,
      metaDescription: null,
      hasViewportMeta: false,
      hasH1: false,
      hasSchemaJsonLd: false,
      hasOpenGraph: false,
      hasContactForm: false,
      detectedEmails: [],
      detectedSocials: {},
      errorReason: err instanceof Error ? err.message : 'Website did not respond',
    };
  }
}

export async function analyzeLocalCompetitors(params: {
  businessName: string;
  category: string;
  city: string;
  country: string;
}): Promise<CompetitorGapAnalysis | null> {
  try {
    const ai = getGeminiClient();
    const searchPrompt = `ابحث في جوجل عن أبرز شركتين أو نشاطين منافسين حقيقيين في مجال "${params.category}" في "${params.city} - ${params.country}" (بخلاف "${params.businessName}").
اذكر لكل منافس حقيقي ظهر في نتائج البحث:
- اسمه الحقيقي وموقعه الإلكتروني إن وجد
- سبب تفوقه في الظهور الرقمي (تنظيم الموقع، وضوح الخدمات، وجود نموذج حجز/تواصل أو تهيئة محركات البحث)
- الفجوة مقارنة بشركة "${params.businessName}".`;

    const grounded = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: searchPrompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const groundedText = grounded.text || '';
    if (!groundedText.trim()) return null;

    const structured = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `استخرج من النص التالي تحليلاً منظماً لأبرز منافسين حقيقيين (بحد أقصى 2 منافسين) بدون اختراع أسماء أو روابط غير مذكورة:\n\n${groundedText}`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summaryAr: { type: Type.STRING },
            whyCompetitorsWinAr: { type: Type.STRING },
            competitors: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  websiteUrl: { type: Type.STRING },
                  strengthAr: { type: Type.STRING },
                  gapVsClientAr: { type: Type.STRING },
                },
                required: ['name', 'strengthAr', 'gapVsClientAr'],
              },
            },
          },
          required: ['summaryAr', 'whyCompetitorsWinAr', 'competitors'],
        },
      },
    });

    const parsed = JSON.parse(structured.text || '{}') as Partial<CompetitorGapAnalysis>;
    if (!Array.isArray(parsed.competitors) || parsed.competitors.length === 0) return null;

    return {
      summaryAr:
        parsed.summaryAr?.trim() ||
        `مقارنة مباشرة مع أبرز المنافسين الظاهرين في نتائج بحث ${params.city}.`,
      whyCompetitorsWinAr:
        parsed.whyCompetitorsWinAr?.trim() ||
        'المنافسون الأوائل يظهرون بصفحات خدمات واضحة وتهيئة أفضل لمحركات البحث وخرائط جوجل.',
      competitors: parsed.competitors.slice(0, 2).map((c) => ({
        name: String(c.name || '').trim(),
        websiteUrl: c.websiteUrl?.trim() || undefined,
        strengthAr: String(c.strengthAr || '').trim(),
        gapVsClientAr: String(c.gapVsClientAr || '').trim(),
      })),
    };
  } catch (err) {
    console.warn('Competitor gap analysis skipped:', err);
    return null;
  }
}

export async function generateBusinessAuditReport(params: {
  businessName: string;
  category: string;
  city: string;
  country: string;
  websiteUrl?: string;
  source: 'autopilot' | 'manual' | 'inbound_magnet';
  includeCompetitors?: boolean;
}): Promise<ClientAuditReport> {
  const { businessName, category, city, country, websiteUrl, source, includeCompetitors = true } = params;

  const [technicalCheck, competitorAnalysis] = await Promise.all([
    websiteUrl ? probeWebsiteTechnical(websiteUrl) : Promise.resolve(null),
    includeCompetitors
      ? analyzeLocalCompetitors({ businessName, category, city, country })
      : Promise.resolve(null),
  ]);
  const ai = getGeminiClient();

  const technicalFacts = technicalCheck
    ? JSON.stringify({
        checkedUrl: technicalCheck.checkedUrl,
        reachable: technicalCheck.reachable,
        httpStatus: technicalCheck.httpStatus,
        usesHttps: technicalCheck.usesHttps,
        responseTimeMs: technicalCheck.responseTimeMs,
        title: technicalCheck.title,
        metaDescription: technicalCheck.metaDescription,
        hasViewportMeta: technicalCheck.hasViewportMeta,
        hasH1: technicalCheck.hasH1,
        hasSchemaJsonLd: technicalCheck.hasSchemaJsonLd,
        hasOpenGraph: technicalCheck.hasOpenGraph,
        hasContactForm: technicalCheck.hasContactForm,
        errorReason: technicalCheck.errorReason,
      })
    : 'No official website URL was found for this business.';

  const prompt = `أنت مستشار نمو رقمي وخبير SEO و GEO في وكالة "سويفت مايند" (Swift Mind) المتخصصة في تصميم المواقع، تحسين محركات البحث (SEO)، الظهور في نتائج الذكاء الاصطناعي (GEO)، وإدارة الإعلانات والسوشيال ميديا.

المطلوب تحليل النشاط التجاري التالي بناءً على الفحص التقني الحقيقي فقط (لا تخترع أرقاماً وهمية، اعتمد على الحقائق التقنية المرفقة):
- اسم النشاط: ${businessName}
- المجال: ${category}
- المدينة / الدولة: ${city} - ${country}
- الموقع الإلكتروني: ${websiteUrl || 'غير متوفر'}
- نتائج الفحص التقني المباشر: ${technicalFacts}

أخرج تقريراً تنفيذياً موجزاً ومقنعاً باللغة العربية الاحترافية يشمل:
1. healthScore: درجة الجاهزية الرقمية من 0 إلى 100 بناءً على الفحص الفعلي (لو لا يوجد موقع أو الموقع لا يعمل الدرجة بين 15 و 32؛ لو يعمل وينقصه SEO/Schema/Description الدرجة بين 42 و 68؛ لو جيد الدرجة بين 70 و 88).
2. summaryAr: ملخص تنفيذي من جملتين يوضح وضع الشركة الحالي وأكبر فرصة ضائعة لجلب عملاء من جوجل والذكاء الاصطناعي.
3. criticalIssues: قائمة من 3 إلى 4 نقاط ضعف حقيقية مكتشفة (مرتبطة بالنتائج التقنية أعلاه).
4. quickWins: قائمة من 3 خطوات عملية سريعة ترفع عدد العملاء فوراً.
5. recommendedPackage: اسم الخدمة الأنسب من خدمات سويفت مايند (مثل: باقة السيو والجيو SEO + GEO، أو تصميم موقع احترافي + سيو، أو إعلانات جوجل والخرائط).
6. estimatedImpactAr: جملة واقعية توضح العائد المتوقع عند معالجة نقاط الضعف.
7. personalizedEmailSubject: عنوان إيميل جذاب وغير دعائي (يذكر اسم الشركة ونقطة الفحص لرفع نسبة الفتح).
8. personalizedEmailBody: نص إيميل B2B احترافي ومختصر باللغة العربية يذكر نقطتي ضعف حقيقيتين من الفحص ويعرض إرسال/مناقشة خطة الحل في مكالمة 10 دقائق.
9. personalizedShortPitch: رسالة قصيرة احترافية (4 أسطر) تصلح للعرض السريع أو المتابعة وتلفت نظر صاحب النشاط للتقرير المجاني المعد خصيصاً باسمه.`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          healthScore: { type: Type.INTEGER },
          summaryAr: { type: Type.STRING },
          criticalIssues: { type: Type.ARRAY, items: { type: Type.STRING } },
          quickWins: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendedPackage: { type: Type.STRING },
          estimatedImpactAr: { type: Type.STRING },
          personalizedEmailSubject: { type: Type.STRING },
          personalizedEmailBody: { type: Type.STRING },
          personalizedShortPitch: { type: Type.STRING },
        },
        required: [
          'healthScore',
          'summaryAr',
          'criticalIssues',
          'quickWins',
          'recommendedPackage',
          'estimatedImpactAr',
          'personalizedEmailSubject',
          'personalizedEmailBody',
          'personalizedShortPitch',
        ],
      },
    },
  });

  const rawText = (response.text || '{}').trim();
  const parsed = JSON.parse(rawText) as {
    healthScore: number;
    summaryAr: string;
    criticalIssues: string[];
    quickWins: string[];
    recommendedPackage: string;
    estimatedImpactAr: string;
    personalizedEmailSubject: string;
    personalizedEmailBody: string;
    personalizedShortPitch: string;
  };

  const reportId = `audit-${crypto.randomBytes(5).toString('hex')}`;
  const clampedScore = Math.max(5, Math.min(98, Number(parsed.healthScore) || 45));

  return {
    id: reportId,
    businessName,
    category,
    city,
    country,
    websiteUrl: technicalCheck?.checkedUrl || websiteUrl,
    createdAt: new Date().toISOString(),
    healthScore: clampedScore,
    summaryAr: parsed.summaryAr,
    criticalIssues: Array.isArray(parsed.criticalIssues) ? parsed.criticalIssues.slice(0, 5) : [],
    quickWins: Array.isArray(parsed.quickWins) ? parsed.quickWins.slice(0, 4) : [],
    recommendedPackage: parsed.recommendedPackage,
    estimatedImpactAr: parsed.estimatedImpactAr,
    personalizedEmailSubject: parsed.personalizedEmailSubject,
    personalizedEmailBody: parsed.personalizedEmailBody,
    personalizedShortPitch: parsed.personalizedShortPitch,
    technicalCheck,
    competitorAnalysis,
    source,
  };
}
