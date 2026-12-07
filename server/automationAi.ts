import { Type } from '@google/genai';
import crypto from 'crypto';
import { getGeminiClient } from './websiteAuditor.ts';
import type { ClientProposal } from './store.ts';

const AUTOMATION_MODEL = 'gemini-4-hydrogen';

export async function generateFollowUpEmail(input: {
  businessName: string;
  category: string;
  city: string;
  topIssue?: string;
  step: number;
  reportUrl?: string;
}): Promise<{ subject: string; body: string }> {
  const ai = getGeminiClient();
  const angle =
    input.step <= 1
      ? 'متابعة أولى (بعد 3 أيام): تذكير لطيف وسريع بتقرير الفحص الفني وتسليط الضوء على أبرز ثغرة تضيع عملاء حالياً بدون إلحاح.'
      : 'متابعة ثانية وأخيرة (بعد 7 أيام): رسالة قصيرة جداً وعملية تعرض مكالمة سريعة 10 دقائق لعرض خطة تحسين سريعة ونتائج ملموسة، أو إغلاق الملف باحترام.';

  const prompt = `اكتب رسالة متابعة بريد إلكتروني B2B باللغة العربية الفصحى البسيطة والاحترافية لشركة:
- الاسم: ${input.businessName}
- النشاط: ${input.category}
- المدينة: ${input.city}
- أبرز نقطة ضعف مكتشفة سابقاً: ${input.topIssue || 'تحسين الظهور في نتائج جوجل والذكاء الاصطناعي'}
- نوع المتابعة: ${angle}
${input.reportUrl ? `- رابط التقرير (اذكره بشكل طبيعي): ${input.reportUrl}` : ''}

القواعد:
- قصيرة جداً (3 إلى 5 أسطر) بدون مبالغة أو حشو تسويقي.
- عنوان جذاب وبشري يبدو كمتابعة حقيقية.
- توقيع باسم "فريق النمو الرقمي - سويفت مايند".`;

  const response = await ai.models.generateContent({
    model: AUTOMATION_MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          subject: { type: Type.STRING },
          body: { type: Type.STRING },
        },
        required: ['subject', 'body'],
      },
    },
  });

  const parsed = JSON.parse(response.text || '{}') as { subject?: string; body?: string };
  return {
    subject:
      parsed.subject?.trim() ||
      `متابعة سريعة بخصوص تقرير موقع ${input.businessName}`,
    body:
      parsed.body?.trim() ||
      `مرحباً فريق ${input.businessName}،\n\nأردت فقط التأكد من وصول تقرير الفحص الفني الخاص بموقعكم. يسعدنا تخصيص 10 دقائق لمناقشة أسرع التحسينات لزيادة عملائكم.\n\nتحياتنا،\nفريق سويفت مايند`,
  };
}

export async function generateSuggestedReply(input: {
  businessName: string;
  category: string;
  customerReplyText: string;
  recommendedPackage?: string;
}): Promise<{ subject: string; replyBody: string }> {
  const ai = getGeminiClient();

  const prompt = `أنت مدير مبيعات B2B محترف في وكالة تسويق رقمي وتطوير مواقع و SEO/GEO (سويفت مايند).
ردّ العميل "${input.businessName}" (نشاط: ${input.category}) على رسالتنا بما يلي:
"""
${input.customerReplyText.slice(0, 1200)}
"""
الباقة المقترحة له: ${input.recommendedPackage || 'باقة النمو الرقمي + SEO & GEO'}.

اكتب رداً احترافياً ودوداً وواضحاً باللغة العربية يجيب على ما ذكره العميل ويقترح خطوة تالية واضحة (حجز مكالمة 15 دقيقة أو استعراض عرض السعر).`;

  const response = await ai.models.generateContent({
    model: AUTOMATION_MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          subject: { type: Type.STRING },
          replyBody: { type: Type.STRING },
        },
        required: ['subject', 'replyBody'],
      },
    },
  });

  const parsed = JSON.parse(response.text || '{}') as { subject?: string; replyBody?: string };
  return {
    subject: parsed.subject?.trim() || `رد: تعاوننا مع ${input.businessName}`,
    replyBody:
      parsed.replyBody?.trim() ||
      `مرحباً بكم،\n\nشكراً جزيلاً على ردكم السريع. يسعدنا مشاركة التفاصيل الكاملة وخطة العمل المقترحة لشركة ${input.businessName} في مكالمة سريعة مدتها 15 دقيقة في الوقت المناسب لكم.\n\nمع خالص التحية،\nفريق سويفت مايند`,
  };
}

export async function generateInteractiveProposal(input: {
  leadId?: string;
  businessName: string;
  category: string;
  city: string;
  country: string;
  healthScore?: number;
  criticalIssues?: string[];
  recommendedPackage?: string;
}): Promise<ClientProposal> {
  const ai = getGeminiClient();

  const prompt = `أنشئ عرض سعر تفاعلي (B2B Proposal) احترافي ومقنع باللغة العربية لوكالة "سويفت مايند للتسويق الرقمي وتطوير المواقع" موجّه لشركة:
- اسم الشركة: ${input.businessName}
- النشاط: ${input.category}
- المدينة والدولة: ${input.city}، ${input.country}
- نتيجة الفحص الفني الحالية: ${typeof input.healthScore === 'number' ? `${input.healthScore}/100` : 'قيد التحسين'}
- أبرز الثغرات المكتشفة: ${(input.criticalIssues || []).join(' | ') || 'تحسين الظهور في جوجل وزيادة العملاء المحتملين'}
- التوصية الأساسية: ${input.recommendedPackage || 'باقة SEO + GEO وتطوير الموقع'}

المطلوب:
- 3 باقات واضحة (الباقة التأسيسية، باقة النمو الشاملة مع recommended: true، باقة التوسع والسيطرة) بأسعار واقعية ومناسبة لسوق ${input.country} (اذكر العملة المحلية أو الدولار بوضوح).
- أهداف قابلة للقياس، ومخرجات واضحة لكل باقة، وخطة تنفيذ زمنية من 3 إلى 4 مراحل.`;

  const response = await ai.models.generateContent({
    model: AUTOMATION_MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headlineAr: { type: Type.STRING },
          executiveSummaryAr: { type: Type.STRING },
          goalsAr: { type: Type.ARRAY, items: { type: Type.STRING } },
          packages: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                priceLabel: { type: Type.STRING },
                duration: { type: Type.STRING },
                deliverables: { type: Type.ARRAY, items: { type: Type.STRING } },
                recommended: { type: Type.BOOLEAN },
              },
              required: ['name', 'priceLabel', 'duration', 'deliverables'],
            },
          },
          timelineAr: { type: Type.ARRAY, items: { type: Type.STRING } },
          callToActionAr: { type: Type.STRING },
        },
        required: [
          'headlineAr',
          'executiveSummaryAr',
          'goalsAr',
          'packages',
          'timelineAr',
          'callToActionAr',
        ],
      },
    },
  });

  const parsed = JSON.parse(response.text || '{}') as Partial<ClientProposal>;
  const id = `prop-${crypto.randomBytes(5).toString('hex')}`;

  return {
    id,
    leadId: input.leadId,
    businessName: input.businessName,
    category: input.category,
    city: input.city,
    country: input.country,
    createdAt: new Date().toISOString(),
    headlineAr:
      parsed.headlineAr || `عرض خطة النمو الرقمي ومضاعفة العملاء لشركة ${input.businessName}`,
    executiveSummaryAr:
      parsed.executiveSummaryAr ||
      `تم إعداد هذا العرض خصيصاً لشركة ${input.businessName} بناءً على الفحص التقني المباشر لرفع ظهوركم في محركات البحث وزيادة استفسارات العملاء المؤهلين.`,
    goalsAr:
      Array.isArray(parsed.goalsAr) && parsed.goalsAr.length > 0
        ? parsed.goalsAr.slice(0, 4)
        : [
            'رفع ترتيب الشركة في نتائج بحث Google و Google Maps',
            'معالجة الثغرات الفنية وتحسين سرعة التحميل وتجربة الجوال',
            'بناء مسار تحويل واضح يجلب استفسارات عملاء يومية',
          ],
    packages:
      Array.isArray(parsed.packages) && parsed.packages.length > 0
        ? parsed.packages.slice(0, 3)
        : [
            {
              name: 'الباقة التأسيسية',
              priceLabel: '9,500 ج.م / شهرياً',
              duration: 'التنفيذ خلال 14 يوماً',
              deliverables: [
                'إصلاح الثغرات التقنية الأساسية وملفات السيو',
                'تهيئة ملف النشاط التجاري على خرائط جوجل',
                'تقرير أداء شهري مفصل',
              ],
              recommended: false,
            },
            {
              name: 'باقة النمو الشاملة (SEO + GEO)',
              priceLabel: '16,500 ج.م / شهرياً',
              duration: 'التنفيذ خلال 21 يوماً',
              deliverables: [
                'تحسين شامل للظهور في جوجل ومحركات الذكاء الاصطناعي (GEO)',
                'بناء صفحات هبوط مخصصة لرفع معدل التحويل',
                'كتابة محتوى متخصص وربط أدوات تتبع العملاء',
                'اجتماع مراجعة أسبوعي وتقارير نتائج',
              ],
              recommended: true,
            },
            {
              name: 'باقة التوسع والسيطرة',
              priceLabel: '28,000 ج.م / شهرياً',
              duration: 'التنفيذ المستمر مع مدير حساب مخصص',
              deliverables: [
                'إعادة تصميم وتطوير كامل للموقع بأعلى سرعة',
                'إدارة حملات البحث والإعلانات الممولة مع SEO + GEO',
                'نظام متابعة وتأهيل عملاء أوتوماتيكي متكامل',
              ],
              recommended: false,
            },
          ],
    timelineAr:
      Array.isArray(parsed.timelineAr) && parsed.timelineAr.length > 0
        ? parsed.timelineAr.slice(0, 4)
        : [
            'الأسبوع الأول: الإصلاحات التقنية وتجهيز البنية الأساسية',
            'الأسبوع الثاني: إطلاق صفحات التحويل وتحسين المحتوى والـ Schema',
            'الأسبوع الثالث والرابع: تفعيل النمو المستمر وقياس الاستفسارات',
          ],
    callToActionAr:
      parsed.callToActionAr ||
      'اختر الباقة المناسبة لك أدناه لاعتماد البدء فوراً وسيتواصل معك مدير الحساب خلال ساعات.',
    openCount: 0,
  };
}
