import { Type } from '@google/genai';
import crypto from 'crypto';
import { getGeminiClient } from './websiteAuditor.ts';
import type { AutoDiscoveredLead } from './store.ts';

export interface LiveDiscoveryParams {
  industry: string;
  city: string;
  country: string;
  count: number;
  excludeNames?: string[];
  scheduleId?: string;
  scheduleName?: string;
}

function sanitizeHttpUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'N/A' || trimmed === 'غير متوفر') return undefined;
  try {
    const parsed = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return undefined;
    // Reject Google redirect or generic search URLs as official company websites
    const host = parsed.hostname.toLowerCase();
    if (
      host.includes('google.com') ||
      host.includes('vertexaisearch.cloud.google.com') ||
      host.includes('facebook.com') ||
      host.includes('instagram.com') ||
      host.includes('youtube.com') ||
      host.includes('wikipedia.org')
    ) {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export async function discoverLiveBusinesses(params: LiveDiscoveryParams): Promise<{
  leads: AutoDiscoveredLead[];
  groundingSources: { title: string; uri: string }[];
}> {
  const { industry, city, country, count, excludeNames = [], scheduleId, scheduleName } = params;
  const safeCount = Math.max(2, Math.min(12, count));
  const ai = getGeminiClient();

  const excludeClause =
    excludeNames.length > 0
      ? `\nتجنب تكرار هذه الشركات الموجودة بالفعل: ${excludeNames.slice(0, 30).join('، ')}.`
      : '';

  // Step 1: Grounded Live Web Search using Google Search tool
  const searchPrompt = `ابحث في الويب الحقيقي عن ${safeCount} شركات أو أنشطة تجارية حقيقية وموجودة فعلياً تعمل في مجال "${industry}" في مدينة "${city}" - "${country}".${excludeClause}

لكل شركة حقيقية تجدها في نتائج البحث، اذكر بدقة:
- الاسم الرسمي الحقيقي للشركة
- المجال أو التخصص الدقيق
- الحي أو العنوان (إن توفر في النتائج)
- الموقع الإلكتروني الرسمي الحقيقي للشركة (فقط إذا ظهر فعلاً في البحث، وإلا اكتب: غير متوفر)
- البريد الإلكتروني العام للتواصل (فقط إذا ظهر في البحث، وإلا اكتب: غير متوفر)
- نبذة مختصرة عن خدمات الشركة من واقع موقعها أو ملفها

التزم بالشركات الحقيقية التي ظهرت في بحث جوجل فقط ولا تخترع شركات أو نطاقات غير موجودة.`;

  const groundedResponse = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: searchPrompt,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  const groundedText = groundedResponse.text || '';
  const rawChunks = groundedResponse.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
  const groundingSources: { title: string; uri: string }[] = [];
  const seenUris = new Set<string>();

  for (const chunk of rawChunks) {
    const web = chunk?.web;
    if (web?.uri && !seenUris.has(web.uri)) {
      seenUris.add(web.uri);
      groundingSources.push({
        title: (web.title || web.uri).slice(0, 120),
        uri: web.uri,
      });
    }
  }

  // Step 2: Parse grounded search findings into clean structured JSON
  const extractionPrompt = `حول نتائج البحث الحقيقية التالية إلى قائمة JSON منظمة من الشركات فقط دون اختراع أي بيانات إضافية غير موجودة في النص:

نتائج البحث:
${groundedText}

المصادر المرجعية من البحث:
${groundingSources.map((s, idx) => `${idx + 1}. ${s.title} -> ${s.uri}`).join('\n')}

شروط صارمة:
- أرجع فقط الشركات الحقيقية المذكورة في النص أعلاه.
- ضع websiteUrl فقط لو كان موقعاً رسمياً حقيقياً للشركة (وليس رابط فيسبوك أو رابط بحث جوجل)، وإلا اتركه فارغاً "".
- ضع email فقط لو ذُكر فعلياً في النص، وإلا اتركه فارغاً "".
- لا تكرر أي شركة.`;

  const structuredResponse = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: extractionPrompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          businesses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                businessName: { type: Type.STRING },
                category: { type: Type.STRING },
                address: { type: Type.STRING },
                websiteUrl: { type: Type.STRING },
                email: { type: Type.STRING },
                notes: { type: Type.STRING },
              },
              required: ['businessName', 'category'],
            },
          },
        },
        required: ['businesses'],
      },
    },
  });

  const parsed = JSON.parse((structuredResponse.text || '{"businesses":[]}').trim()) as {
    businesses?: Array<{
      businessName?: string;
      category?: string;
      address?: string;
      websiteUrl?: string;
      email?: string;
      notes?: string;
    }>;
  };

  const nowIso = new Date().toISOString();
  const leads: AutoDiscoveredLead[] = [];

  for (const b of parsed.businesses || []) {
    const name = (b.businessName || '').trim();
    if (!name || name.length < 2) continue;

    const cleanWebsite = sanitizeHttpUrl(b.websiteUrl);
    const cleanEmail =
      b.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email.trim()) ? b.email.trim().toLowerCase() : undefined;

    const mapsQuery = encodeURIComponent(`${name} ${city} ${country}`);
    leads.push({
      id: `auto-${crypto.randomBytes(5).toString('hex')}`,
      scheduleId,
      scheduleName,
      businessName: name,
      category: (b.category || industry).trim(),
      city,
      country,
      address: b.address?.trim() || `${city}، ${country}`,
      websiteUrl: cleanWebsite,
      email: cleanEmail,
      googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
      sourceUrls: groundingSources.slice(0, 4),
      discoveredAt: nowIso,
      source: 'autopilot_search',
      auditStatus: 'pending',
      importedToCrm: false,
      outreachStatus: 'new',
      notes: b.notes?.trim() || undefined,
    });
  }

  return { leads, groundingSources };
}
