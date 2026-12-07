import { Type } from '@google/genai';
import crypto from 'crypto';
import { getGeminiClient } from './websiteAuditor.ts';
import type { ClientProposal, PreCallBrief, ReplyIntent } from './store.ts';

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

const INTENT_LABELS: Record<ReplyIntent, string> = {
  very_interested: 'مهتم جداً وجاهز للخطوة التالية',
  asking_price: 'يسأل عن السعر والباقات',
  later: 'مؤجل لاحقاً',
  not_interested: 'غير مهتم حالياً',
  needs_info: 'يحتاج توضيحاً أو تفاصيل إضافية',
};

export async function generateSuggestedReply(input: {
  businessName: string;
  category: string;
  customerReplyText: string;
  recommendedPackage?: string;
}): Promise<{
  subject: string;
  replyBody: string;
  replyIntent: ReplyIntent;
  replyIntentLabelAr: string;
  replyNextActionAr: string;
}> {
  const ai = getGeminiClient();

  const prompt = `أنت مدير مبيعات B2B محترف في وكالة تسويق رقمي وتطوير مواقع و SEO/GEO (سويفت مايند).
ردّ العميل "${input.businessName}" (نشاط: ${input.category}) على رسالتنا بما يلي:
"""
${input.customerReplyText.slice(0, 1200)}
"""
الباقة المقترحة له: ${input.recommendedPackage || 'باقة النمو الرقمي + SEO & GEO'}.

المطلوب بدقة:
1. تصنيف نية العميل إلى واحد فقط من:
- very_interested (مهتم جداً وجاهز لمكالمة أو بدء)
- asking_price (يسأل عن الأسعار / التكلفة / الباقات)
- later (مشغول الآن أو يطلب التواصل لاحقاً)
- not_interested (غير مهتم / يرفض)
- needs_info (يسأل عن تفاصيل فنية أو أمثلة)
2. replyNextActionAr: الخطوة التالية الموصى بها لفريق المبيعات في جملة واحدة.
3. subject و replyBody: رد عربي احترافي ومباشر يناسب نية العميل ويقترح الخطوة التالية بوضوح (حجز مكالمة 15 دقيقة أو استعراض عرض السعر أو إنهاء محترم إذا رفض).`;

  const response = await ai.models.generateContent({
    model: AUTOMATION_MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          replyIntent: { type: Type.STRING },
          replyNextActionAr: { type: Type.STRING },
          subject: { type: Type.STRING },
          replyBody: { type: Type.STRING },
        },
        required: ['replyIntent', 'replyNextActionAr', 'subject', 'replyBody'],
      },
    },
  });

  const parsed = JSON.parse(response.text || '{}') as {
    replyIntent?: string;
    replyNextActionAr?: string;
    subject?: string;
    replyBody?: string;
  };

  const validIntents: ReplyIntent[] = [
    'very_interested',
    'asking_price',
    'later',
    'not_interested',
    'needs_info',
  ];
  const intent: ReplyIntent = validIntents.includes(parsed.replyIntent as ReplyIntent)
    ? (parsed.replyIntent as ReplyIntent)
    : 'needs_info';

  return {
    replyIntent: intent,
    replyIntentLabelAr: INTENT_LABELS[intent],
    replyNextActionAr:
      parsed.replyNextActionAr?.trim() ||
      (intent === 'asking_price'
        ? 'إرسال عرض السعر التفاعلي فوراً ومتابعة خلال 24 ساعة.'
        : intent === 'very_interested'
        ? 'تأكيد موعد مكالمة 15 دقيقة عبر Google Calendar فوراً.'
        : 'إرسال الرد المقترح ومتابعة الحالة.'),
    subject: parsed.subject?.trim() || `رد: تعاوننا مع ${input.businessName}`,
    replyBody:
      parsed.replyBody?.trim() ||
      `مرحباً بكم،\n\nشكراً جزيلاً على ردكم السريع. يسعدنا مشاركة التفاصيل الكاملة وخطة العمل المقترحة لشركة ${input.businessName} في مكالمة سريعة مدتها 15 دقيقة في الوقت المناسب لكم.\n\nمع خالص التحية،\nفريق سويفت مايند`,
  };
}

export async function generateHotLeadTriggerContent(input: {
  businessName: string;
  category: string;
  city: string;
  openCount: number;
  topIssue?: string;
  reportUrl?: string;
  proposalUrl?: string;
}): Promise<{
  whatsappPitch: string;
  emailSubject: string;
  emailBody: string;
}> {
  const ai = getGeminiClient();

  const prompt = `عميل محتمل فتح الآن رابط تقرير الفحص الفني الخاص بشركته (${input.openCount} مرات) — نريد رسالة فورية ذكية ولطيفة لا تبدو وكأننا نراقبه بشكل مزعج، بل تفتح باب حوار طبيعي وتستثمر اهتمامه الحالي:
- اسم الشركة: ${input.businessName}
- النشاط: ${input.category} (${input.city})
- أبرز ثغرة مكتشفة: ${input.topIssue || 'تحسين الظهور في جوجل وجلب عملاء جدد'}
${input.reportUrl ? `- رابط التقرير: ${input.reportUrl}` : ''}
${input.proposalUrl ? `- رابط عرض السعر: ${input.proposalUrl}` : ''}

أخرج:
1. whatsappPitch: رسالة واتساب قصيرة جداً وودودة (3 أسطر) تشير لملف الفحص السريع وتعرض إرسال 3 نقاط تحسين سريعة أو مكالمة 10 دقائق.
2. emailSubject و emailBody: بريد إلكتروني مختصر ومباشر يركز على حل أبرز ثغرة بأسرع عائد.`;

  const response = await ai.models.generateContent({
    model: AUTOMATION_MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          whatsappPitch: { type: Type.STRING },
          emailSubject: { type: Type.STRING },
          emailBody: { type: Type.STRING },
        },
        required: ['whatsappPitch', 'emailSubject', 'emailBody'],
      },
    },
  });

  const parsed = JSON.parse(response.text || '{}') as {
    whatsappPitch?: string;
    emailSubject?: string;
    emailBody?: string;
  };

  return {
    whatsappPitch:
      parsed.whatsappPitch?.trim() ||
      `السلام عليكم فريق ${input.businessName}، معكم فريق سويفت مايند. جهزنا لكم ملخصاً عملياً لمعالجة (${input.topIssue || 'ظهوركم في جوجل'}) ومضاعفة الاستفسارات. هل يناسبكم استعراضه في مكالمة سريعة 10 دقائق اليوم؟`,
    emailSubject:
      parsed.emailSubject?.trim() ||
      `أسرع 3 خطوات لتحسين نتائج ${input.businessName} هذا الشهر`,
    emailBody:
      parsed.emailBody?.trim() ||
      `مرحباً فريق ${input.businessName}،\n\nبناءً على الفحص التقني الخاص بموقعكم، لاحظنا أن معالجة "${input.topIssue || 'تحسين السيو ووضوح التحويل'}" يمكن أن تضاعف استفسارات العملاء خلال أسابيع قليلة.\n\nهل يناسبكم مكالمة سريعة مدتها 10 دقائق لاستعراض خطة التنفيذ؟\n\nتحياتنا،\nفريق سويفت مايند`,
  };
}

export async function generatePreCallBrief(input: {
  businessName: string;
  category: string;
  city: string;
  country: string;
  contactName: string;
  healthScore?: number;
  criticalIssues?: string[];
  recommendedPackage?: string;
  notes?: string;
}): Promise<PreCallBrief> {
  const ai = getGeminiClient();

  const prompt = `أنت مدير مبيعات خبير في وكالة سويفت مايند. لدينا مكالمة استشارية محجوزة مع:
- الشركة: ${input.businessName} (${input.category} في ${input.city} - ${input.country})
- العميل: ${input.contactName}
- نتيجة الفحص الفني: ${typeof input.healthScore === 'number' ? `${input.healthScore}/100` : 'غير متوفرة'}
- الثغرات المكتشفة: ${(input.criticalIssues || []).join(' | ') || 'تحسين الظهور في جوجل وزيادة العملاء'}
- الباقة المرشحة: ${input.recommendedPackage || 'باقة النمو الشاملة (SEO + GEO)'}
- ملاحظات العميل عند الحجز: ${input.notes || 'لا توجد ملاحظات إضافية'}

أعد "ملف تحضير مكالمة 15 دقيقة" (Pre-Call AI Brief) باللغة العربية يشمل:
- qualificationScore: درجة تأهيل العميل من 0 إلى 100
- leadIntentSummaryAr: ملخص سريع لوضع العميل وسبب حاجته للخدمة
- talkingPointsAr: 3-4 نقاط حديث قوية للمكالمة
- likelyObjectionsAr: 2-3 اعتراضات متوقعة مع أفضل رد مقنع لكل اعتراض
- recommendedClosingOfferAr: العرض الختامي الأنسب لاقتراحه في نهاية المكالمة`;

  const response = await ai.models.generateContent({
    model: AUTOMATION_MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          qualificationScore: { type: Type.INTEGER },
          leadIntentSummaryAr: { type: Type.STRING },
          talkingPointsAr: { type: Type.ARRAY, items: { type: Type.STRING } },
          likelyObjectionsAr: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                objection: { type: Type.STRING },
                response: { type: Type.STRING },
              },
              required: ['objection', 'response'],
            },
          },
          recommendedClosingOfferAr: { type: Type.STRING },
        },
        required: [
          'qualificationScore',
          'leadIntentSummaryAr',
          'talkingPointsAr',
          'likelyObjectionsAr',
          'recommendedClosingOfferAr',
        ],
      },
    },
  });

  const parsed = JSON.parse(response.text || '{}') as Partial<PreCallBrief>;
  return {
    generatedAt: new Date().toISOString(),
    qualificationScore: Math.max(40, Math.min(99, Number(parsed.qualificationScore) || 84)),
    leadIntentSummaryAr:
      parsed.leadIntentSummaryAr?.trim() ||
      `عميل مؤهل في قطاع ${input.category} حجز مكالمة بنفسه بعد الاطلاع على الفحص الفني، ويحتاج لرفع الظهور في جوجل وتحويل الزوار إلى استفسارات.`,
    talkingPointsAr:
      Array.isArray(parsed.talkingPointsAr) && parsed.talkingPointsAr.length > 0
        ? parsed.talkingPointsAr.slice(0, 4)
        : [
            'استعراض أبرز ثغرتين تقنيتين في التقرير وتأثيرهما على خسارة العملاء اليومية.',
            'توضيح فرق الظهور في جوجل (SEO) ومحركات الذكاء الاصطناعي (GEO) مقارنة بالمنافسين.',
            'عرض خطة الـ 21 يوماً وقياس العائد من أول شهر.',
          ],
    likelyObjectionsAr:
      Array.isArray(parsed.likelyObjectionsAr) && parsed.likelyObjectionsAr.length > 0
        ? parsed.likelyObjectionsAr.slice(0, 3)
        : [
            {
              objection: 'السعر مرتفع مقارنة بميزانيتنا الحالية',
              response: 'يمكن البدء بالباقة التأسيسية أو تقسيط الدفعة الأولى على مرحلتين مع ربط التنفيذ بمؤشرات أداء واضحة.',
            },
            {
              objection: 'نحتاج وقتاً للتفكير ومناقشة الشركاء',
              response: 'نرسل عرض السعر التفاعلي مباشرة بعد المكالمة مع حجز ميزة التفعيل السريع لمدة 48 ساعة.',
            },
          ],
    recommendedClosingOfferAr:
      parsed.recommendedClosingOfferAr?.trim() ||
      `اقتراح ${input.recommendedPackage || 'باقة النمو الشاملة (SEO + GEO)'} مع خصم تفعيل أول شهر عند الاعتماد خلال 48 ساعة.`,
  };
}

export async function generateProposalNudge(input: {
  businessName: string;
  category: string;
  headlineAr: string;
  proposalUrl: string;
  openCount: number;
}): Promise<{ subject: string; body: string }> {
  const ai = getGeminiClient();

  const prompt = `عميل (${input.businessName} - ${input.category}) استلم عرض سعر تفاعلي بعنوان "${input.headlineAr}" (فتحه ${input.openCount} مرة) ولم يعتمده بعد.
رابط العرض: ${input.proposalUrl}

اكتب رسالة تذكير ذكية قصيرة باللغة العربية تركز على العائد المتوقع (ROI) وتعرض مكالمة سريعة 10 دقائق للإجابة عن أي سؤال أو تعديل الباقة قبل بدء الخطة.`;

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
      `تحديث بخصوص عرض العمل لشركة ${input.businessName}`,
    body:
      parsed.body?.trim() ||
      `مرحباً فريق ${input.businessName}،\n\nأردنا التأكد من وضوح جميع بنود عرض السعر التفاعلي المرسل لكم، وهل تفضلون البدء بباقة النمو أم تعديل أي مخرجات لتناسب أولوياتكم هذا الشهر.\n\nرابط العرض للاعتماد المباشر:\n${input.proposalUrl}\n\nمع تحياتنا،\nفريق سويفت مايند`,
  };
}

export async function generateOnboardingChecklist(input: {
  businessName: string;
  category: string;
  acceptedPackageName: string;
}): Promise<string[]> {
  return [
    `إرسال عقد البدء وفاتورة الدفعة الأولى لباقة "${input.acceptedPackageName}" لشركة ${input.businessName}`,
    'إنشاء مجموعة عمل مخصصة (WhatsApp / Slack) واستلام صلاحيات الموقع وحسابات التواصل و Google Business Profile',
    `تحديد جلسة الانطلاق (Kickoff Call) خلال 24 ساعة واعتماد الكلمات المفتاحية الأساسية لقطاع ${input.category}`,
    'تنفيذ الإصلاحات التقنية العاجلة وربط أدوات القياس (GA4 + Search Console + Pixel) في الأسبوع الأول',
  ];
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
