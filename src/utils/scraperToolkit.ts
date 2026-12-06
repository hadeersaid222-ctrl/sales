// Advanced Growth & Scraper Toolkit Utilities for Swift Mind
import { MultiPlatformListing, Lead } from '../types';
import { inspectPhoneNumber, isCallOnlyTradeOrNiche } from './phoneInspection';

export interface PhoneValidationResult {
  phone: string;
  isValid: boolean;
  type: 'mobile_personal' | 'business_mobile' | 'landline' | 'hotline' | 'call_only' | 'invalid';
  typeAr: string;
  country: string;
  countryCode: string;
  hasWhatsApp: boolean;
  isDuplicate: boolean;
  operator: string;
  score: number; // 0 - 100
}

export interface NicheCampaignPreset {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  badge: string;
  targetNiche: string;
  recommendedPlatforms: string[];
  recommendedPlatformsAr: string;
  defaultKeywords: string;
  targetLocations: string[];
  suggestedServiceAr: string;
  pitchSpintaxTemplate: string;
  followUpTemplate: string;
  dealValueEst: number;
  dealCurrency: string;
  accent: string;
}

// Spintax Resolver: {option1|option2|option3} -> random selection
export function resolveSpintax(template: string): string {
  return template.replace(/\{([^{}]+)\}/g, (_, choices) => {
    const arr = choices.split('|');
    return arr[Math.floor(Math.random() * arr.length)].trim();
  });
}

// Generate multiple Spintax variations for anti-ban
export function generateSpintaxVariations(template: string, count: number = 3): string[] {
  const variations: Set<string> = new Set();
  let attempts = 0;
  while (variations.size < count && attempts < 25) {
    variations.add(resolveSpintax(template));
    attempts++;
  }
  return Array.from(variations);
}

// Deep Personalized WhatsApp Message Creator with Spintax
export function createPersonalizedPitch(
  listing: MultiPlatformListing,
  baseTemplate?: string
): string {
  const defaultTemplate = `{أهلاً بك|مرحباً|تحياتي واحترامي لك} يا {أستاذ|م/|د/} ${listing.ownerName || 'المحترم'}،
معك فريق شركة سويفت مايند (Swift Mind) المتخصص في {تطوير المنظومات الرقمية وتصميم المواقع ومضاعفة المبيعات|حلول التسويق الرقمي وتصدر نتائج جوجل وسيو محلي|إدارة الحملات الإعلانية الممولة وإنتاج الفيديو والريلز}.

{اطلعنا باهتمام على|تابعنا باهتمام نشاط|شاهدنا تميز} ${listing.companyName} في ${listing.city} عبر منصة ${listing.platformNameAr}.

لدينا عرض عملي وحصري مصمم خصيصاً لنشاطكم لمضاعفة عدد العملاء والطلبات {عبر موقع إلكتروني متجاوب وسيو احترافي|عبر حملات إعلانية دقيقة وفانل مبيعات ذكي|عبر ربط مباشر مع الواتساب وحملات متخصصة}.

{هل يناسبك نرسل لحضرتك سابقة الأعمال والتفاصيل واتساب؟|هل تفضل الاطلاع على نموذج تجريبي وخطة العمل؟|يسعدنا ترتيب جلسة استشارية سريعة لمناقشة التفاصيل.}`;

  const rawTemplate = baseTemplate || listing.whatsappPitch || defaultTemplate;
  
  // Replace tokens
  const resolvedTokens = rawTemplate
    .replace(/\{OWNER_NAME\}/g, listing.ownerName || 'المحترم')
    .replace(/\{COMPANY_NAME\}/g, listing.companyName || 'نشاطكم التجاري')
    .replace(/\{CITY\}/g, listing.city || 'المنطقة')
    .replace(/\{PLATFORM\}/g, listing.platformNameAr || 'المنصة')
    .replace(/\{SERVICE\}/g, listing.recommendedServiceAr || 'خدمات سويفت مايند للتطوير الرقمي');

  return resolveSpintax(resolvedTokens);
}

// Phone Number Validator & WhatsApp Status Predictor
export function validatePhoneNumber(
  rawPhone: string,
  existingPhones: Set<string> = new Set(),
  categoryOrName?: string
): PhoneValidationResult {
  const isCallOnlyNiche = categoryOrName ? isCallOnlyTradeOrNiche(categoryOrName) : false;
  const insp = inspectPhoneNumber(rawPhone, categoryOrName);
  const cleanDigits = insp.cleanDigits || rawPhone.replace(/[^0-9]/g, '');
  const isDuplicate = existingPhones.has(cleanDigits) || existingPhones.has(rawPhone);

  let type: PhoneValidationResult['type'] = 'mobile_personal';
  if (insp.phoneType === 'landline') type = 'landline';
  else if (insp.phoneType === 'hotline') type = 'hotline';
  else if (insp.phoneType === 'call_only' || isCallOnlyNiche) type = 'call_only';
  else if (insp.phoneType === 'invalid') type = 'invalid';
  else if (insp.countryCode !== '+20') type = 'business_mobile';

  const hasWhatsApp = !isCallOnlyNiche && insp.hasWhatsApp && type !== 'call_only';
  let score = hasWhatsApp ? 95 : 45;
  if (isDuplicate) score = Math.max(10, score - 30);

  return {
    phone: rawPhone,
    isValid: insp.phoneType !== 'invalid',
    type,
    typeAr: isCallOnlyNiche ? 'اتصال هاتفي فقط (لا يوجد واتساب 📞)' : insp.phoneTypeAr,
    country: insp.country,
    countryCode: insp.countryCode,
    hasWhatsApp,
    isDuplicate,
    operator: insp.operator,
    score
  };
}

// 1-Click Niche Campaigns Presets
export const NICHE_CAMPAIGNS: NicheCampaignPreset[] = [
  {
    id: 'campaign_medical_clinics',
    title: 'حملة العيادات والمجمعات الطبية والأطباء 🩺',
    subtitle: 'سحب العيادات ومراكز الأسنان والجلدية وتقديم حلول الحجز الإلكتروني والسيو والريلز',
    icon: '🩺',
    badge: 'الأعلى تحويلاً 🔥',
    targetNiche: 'عيادات أسنان، جلدية وتجميل، معامل تحاليل، مراكز علاج طبيعي، أطباء تخصصات دقيقة',
    recommendedPlatforms: ['kashofat', 'vezeeta', 'altibbi', 'google_maps_global'],
    recommendedPlatformsAr: 'كشوفات، فيزيتا، منصة الطبي، خرائط Google',
    defaultKeywords: 'عيادات تجميل وأسنان ومراكز طبية',
    targetLocations: ['القاهرة (التجمع والمعادي)', 'الشيخ زايد والمهندسين', 'الإسكندرية (سموحة)', 'الرياض (العليا والنرجس)'],
    suggestedServiceAr: 'تصميم موقع حجز طبي إلكتروني + سيو محلي + تصوير ريلز وتوعية طبية',
    pitchSpintaxTemplate: `{أهلاً بك|مرحباً بحضرتك|تحياتنا وتقديرنا} يا {دكتور|د/|د. } {OWNER_NAME}،
معك فريق شركة سويفت مايند للتطوير الرقمي والتسويق الطبي.
{اطلعنا على تميز عياداتكم|شاهدنا نشاط مجمعكم الطبي|تابعنا تواجدكم} ({COMPANY_NAME}) في {CITY}.

{صممنا نظاماً متكاملاً|لدينا باقة تسويق طبي مخصصة|نقدم حلاً شاملاً} للعيادات يشمل:
1️⃣ موقع حجز إلكتروني متطور وربط المواعيد عبر الواتساب.
2️⃣ تصدر نتائج البحث في جوجل وسيو خرائط GEO لظهور عيادتكم للمرضى في منطقتكم أولاً.
3️⃣ خطة محتوى طبي مرئي وتصوير ريلز وإدارة حملات الميتا وجوجل.

{هل يناسب دكتورنا العزيز نرسل سابقة أعمالنا في القطاع الطبي ونماذج المتاجر والمواقع الطبية؟|يسعدنا إرسال الباقة الطبية والتفاصيل على الواتساب لمساعدتكم في مضاعفة الحجوزات.|هل تحب نحدد موعد مكالمة سريعة لعرض النظام الطبي؟}`,
    followUpTemplate: `{مرحباً يا دكتور|تحياتنا يا دكتور} {OWNER_NAME}، {حبينا نتابع مع حضرتك|نود تذكير حضرتك|نطمئن على وصول رسالتنا} بخصوص خطة زيادة الحجوزات الطبية لـ {COMPANY_NAME}. {هل نرسل لحضرتك دراسة حالة لعيادة حققت 3 أضعاف المواعيد معنا؟|هل في وقت مناسب للتواصل؟}`,
    dealValueEst: 14500,
    dealCurrency: 'ج.م / شهر',
    accent: 'from-rose-600 via-pink-600 to-red-600'
  },
  {
    id: 'campaign_realestate_contracting',
    title: 'حملة شركات التطوير العقاري والمقاولات والتشطيب 🏗️',
    subtitle: 'سحب المكاتب الهندسية وشركات الديكور والوساطة وعرض منصات العقارات واللاندنج بيدج',
    icon: '🏗️',
    badge: 'أعلى ميزانية تعاقد 💼',
    targetNiche: 'شركات تشطيبات وديكور، مكاتب استشارات هندسية، شركات مقاولات، شركات وساطة وتطوير عقاري',
    recommendedPlatforms: ['property_finder', 'bayut', 'aqarmap', 'boshamlan', 'google_maps_global'],
    recommendedPlatformsAr: 'بروبرتي فايندر، بيوت، عقار ماب، بوشملان، خرائط Google',
    defaultKeywords: 'شركات مقاولات وتشطيبات ومكاتب عقارات',
    targetLocations: ['القاهرة الجديدة والتجمع الخامس', 'الشيخ زايد وأكتوبر', 'الرياض والدمام', 'دبي (الخليج التجاري)'],
    suggestedServiceAr: 'تطوير منصة عقارية وبورتفوليو مشاريع + صفحات هبوط سريعة للحملات + ليد جينريشن عالي الدقة',
    pitchSpintaxTemplate: `{السلام عليكم ورحمة الله|أهلاً بك|تحياتي وتقديري} يا {م/|مهندس|أستاذ} {OWNER_NAME}،
معك فريق سويفت مايند للتطوير والبرمجيات وحلول التسويق العقاري.
{تابعنا باهتمام مشاريع ونشاط|اطلعنا على تميز شركتكم|شاهدنا أعمال} ({COMPANY_NAME}) في {CITY}.

{لدينا نظام تسويقي وبرمجي مخصص لشركات المقاولات والعقارات|نقدم باقة التطوير العقاري الذكية|صممنا منظومة كاملة لجلب عملاء ومشتريين جاهزين} تشمل:
🏢 موقع عقاري وبورتفوليو مشاريع 3D متطور يعرض سابقة أعمالكم بفخامة.
🎯 صفحات هبوط (Landing Pages) فائقة السرعة لتحويل الإعلانات الممولة إلى اتصالات مباشرة.
📈 إدارة حملات ليد جينريشن (Lead Generation) للمستثمرين وأصحاب الفيلات والشقق الفارهة.

{هل تحب نبعت لحضرتك نماذج لمواقع عقارية صممناها لشركات كبرى؟|يسعدنا إرسال البروفايل وباقات التعاقد على الواتساب.|هل يناسبك نحدد اجتماع زوم قصير مع المهندس الاستشاري لمناقشة الخطة؟}`,
    followUpTemplate: `{أهلاً يا بشمهندس|تحياتنا م/} {OWNER_NAME}، {حبينا نتابع مع حضرتك|نود التأكد من استلام العرض|نطمئن على وصول التفاصيل} بخصوص منصة وباقة التسويق لـ {COMPANY_NAME}. {هل نرسل لك نموذج موقع تفاعلي لمعاينته؟|جاهزون للتنسيق في أي وقت.}`,
    dealValueEst: 18000,
    dealCurrency: 'ج.م / شهر',
    accent: 'from-amber-600 via-orange-600 to-yellow-600'
  },
  {
    id: 'campaign_ecommerce_retail',
    title: 'حملة المتاجر الإلكترونية والبراندات والتجارة 🛍️',
    subtitle: 'سحب المتاجر الموثقة والبراندات لتقديم متاجر سريعة ومضاعفة المبيعات وإعلانات التيك توك',
    icon: '🛍️',
    badge: 'أسرع دورة مبيعات ⚡',
    targetNiche: 'متاجر أزياء، إلكترونيات، عطور، أدوات منزلية، مستحضرات تجميل، أثاث وديكور',
    recommendedPlatforms: ['maroof', 'instagram_business', 'tiktok_business', 'haraj', 'olx'],
    recommendedPlatformsAr: 'منصة معروف، إنستغرام للأعمال، تيك توك للأعمال، حراج، أوليكس',
    defaultKeywords: 'متاجر إلكترونية وبراندات ملابس وتجارة',
    targetLocations: ['القاهرة والإسكندرية', 'الرياض وجدة', 'الكويت ودبي', 'الدوحة'],
    suggestedServiceAr: 'تطوير متجر إلكتروني فائق السرعة + بوابات دفع وتقسيط + إعلانات تيك توك وميتا ROAS عالي',
    pitchSpintaxTemplate: `{أهلاً ومرحباً|تحياتي الحارة|مساء الخير} يا {أستاذ|أ/} {OWNER_NAME}،
معك فريق سويفت مايند لحلول التجارة الإلكترونية ونمو المبيعات.
{معجبين جداً بمنتجات وبراند|اطلعنا على تميز متجر|تابعنا تشكيلة منتجات} ({COMPANY_NAME}) على {PLATFORM}.

{لدينا خطة متكاملة لمضاعفة مبيعات متجركم|نقدم باقة التوسع السريع للتجارة الإلكترونية|نساعدكم في رفع العائد على الإعلانات (ROAS)} من خلال:
🛒 تصميم وتطوير متجر إلكتروني فائق السرعة يدعم الشراء بضغطة واحدة وتتبع السلات المتروكة.
📱 حملات إعلانات موجهة على تيك توك وسناب شات وإنستغرام باستهداف مهتمين بالشراء الفعلي.
📊 سيو للمنتجات للظهور في أول نتائج جوجل عند بحث العملاء عن منتجاتكم.

{هل تحب نشارك مع حضرتك دراسات حالة لمتاجر ضاعفنا مبيعاتها خلال 30 يوماً؟|يسعدنا إرسال الباقة الترويجية وعرض المتجر المجاني مع باقة التسويق.|تواصل معنا لمراجعة المتجر مجاناً وتقديم تقرير تحسين المبيعات.}`,
    followUpTemplate: `{مرحباً أستاذ|أهلاً بك أ/} {OWNER_NAME}، {حبينا نتابع مع حضرتك بخصوص تقرير تحسين متجر|نود تذكيرك بعرض مضاعفة مبيعات} {COMPANY_NAME}. {هل نرسل لك دراسة الحالة والأسعار المحدثة؟|يسعدنا الرد على أي استفسار.}`,
    dealValueEst: 13500,
    dealCurrency: 'ج.م / شهر',
    accent: 'from-pink-600 via-purple-600 to-indigo-600'
  },
  {
    id: 'campaign_b2b_corporate',
    title: 'حملة الشركات والمصانع والتوريدات B2B 🏢',
    subtitle: 'سحب المصانع والشركات التصديرية والتوريدات لبناء مواقع تعريفية وسيو دولي ولينكد إن',
    icon: '🏢',
    badge: 'عقود سنوية مستقرة 🌐',
    targetNiche: 'مصانع، شركات استيراد وتصدير، لوجستيات وشحن، توريدات عمومية، شركات أمن وتجهيزات',
    recommendedPlatforms: ['linkedin_directory', 'yellow_pages', 'google_maps_global', 'google_travel'],
    recommendedPlatformsAr: 'لينكد إن B2B، الصفحات الصفراء، خرائط Google العالمية',
    defaultKeywords: 'مصانع وشركات استيراد وتصدير وتوريدات',
    targetLocations: ['مدينة بدر والعاشر من رمضان', 'المنطقة الحرة وبرج العرب', 'الرياض الصناعية وجدة', 'دبي وجبل علي'],
    suggestedServiceAr: 'موقع تعريفي متعدد اللغات + سيو B2B وتصدر محركات البحث + حملات لينكد إن وجوجل سيرش',
    pitchSpintaxTemplate: `{تحية طيبة وبعد|أهلاً بك|تحياتنا الخالصة} يا {أستاذ|م/|د/} {OWNER_NAME}،
معك فريق سويفت مايند للاستشارات والحلول البرمجية وتطوير الأعمال الرقمية.
{اطلعنا على التاريخ المتميز لشركة|تابعنا نشاط وخدمات صرح|شاهدنا تواجد} ({COMPANY_NAME}) في {CITY}.

{نقدم منظومة رقمية متكاملة لقطاع الشركات والمصانع B2B|لدينا باقة مخصصة لشركات التوريدات والاستيراد والتصدير} تشمل:
🌐 موقع إلكتروني مؤسسي فاخر متعدد اللغات (عربي/إنجليزي) يعكس قوة الشركة ويسهل التواصل مع المستوردين.
🔍 سيو وتصدر نتائج البحث (Google Search & SEO) لكلمات التوريدات وطلبات عروض الأسعار (RFQs).
💼 إدارة التواجد المؤسسي على LinkedIn وجلب صفقات من مسؤولي المشتريات (Procurement Managers).

{يسعدنا إرسال سابقة الأعمال وملف الشركة التعريفي على الواتساب للاطلاع.|هل يناسب سيادتكم تحديد اجتماع تنسيقي عبر زوم أو زيارة لمقركم؟|جاهزون لتقديم عرض فني ومالي مفصل لمتطلبات شركتكم.}`,
    followUpTemplate: `{تحية طيبة أستاذ|أهلاً بك م/} {OWNER_NAME}، {نتابع مع سيادتكم بخصوص المقترح الفني لتطوير الموقع المؤسسي لـ|نود التأكد من وصول ملف الشركة لـ} {COMPANY_NAME}. {هل نحدد موعد الاجتماع التنسيقي هذا الأسبوع؟|في خدمتكم دائماً.}`,
    dealValueEst: 22000,
    dealCurrency: 'ج.م / شهر',
    accent: 'from-blue-600 via-indigo-600 to-slate-800'
  }
];

// VCF (vCard Contact File) Generator for 1-Click Mobile Import
export function generateVCFFile(listings: MultiPlatformListing[]): string {
  let vcfContent = '';

  listings.forEach((item, idx) => {
    const cleanPhone = item.phone.replace(/[^0-9+]/g, '');
    const formattedName = `${item.ownerName || item.companyName} [سويفت مايند - ${item.category || 'عميل مستهدف'}]`;
    const company = item.companyName || 'نشاط تجاري مستهدف';
    const email = item.email || '';
    const note = `مستخرج من: ${item.platformNameAr}\nالمدينة: ${item.city}\nالتقييم: ${item.rating} ⭐\nالخدمة المقترحة: ${item.recommendedServiceAr || 'خدمات سويفت مايند'}\nرابط العرض: ${item.listingUrl}`;

    vcfContent += 'BEGIN:VCARD\r\n';
    vcfContent += 'VERSION:3.0\r\n';
    vcfContent += `FN;CHARSET=UTF-8:${formattedName}\r\n`;
    vcfContent += `N;CHARSET=UTF-8:;${formattedName};;;\r\n`;
    vcfContent += `ORG;CHARSET=UTF-8:${company}\r\n`;
    vcfContent += `TEL;TYPE=CELL,VOICE:${cleanPhone}\r\n`;
    if (email) vcfContent += `EMAIL;TYPE=INTERNET,WORK:${email}\r\n`;
    vcfContent += `ADR;TYPE=WORK;CHARSET=UTF-8:;;${item.address || item.city};${item.city};;;\r\n`;
    vcfContent += `NOTE;CHARSET=UTF-8:${note.replace(/\n/g, '\\n')}\r\n`;
    vcfContent += `URL:${item.website || item.listingUrl || 'https://swiftmind.com'}\r\n`;
    vcfContent += 'END:VCARD\r\n\r\n';
  });

  return vcfContent;
}

// Google Sheets / Excel CSV Exporter with BOM for Arabic Support
export function generateArabicCSV(listings: MultiPlatformListing[]): string {
  const headers = [
    'اسم الشركة / النشاط',
    'اسم المسؤول / المالك',
    'رقم الهاتف',
    'رابط الموقع الإلكتروني (Website)',
    'البريد الإلكتروني',
    'المنصة المصدر',
    'الدولة',
    'المدينة والمنطقة',
    'العنوان التفصيلي',
    'التقييم',
    'عدد المراجعات',
    'التصنيف / النيتش',
    'الميزانية المقدرة',
    'الخدمة المقترحة من سويفت مايند',
    'نص رسالة الواتساب المخصصة',
    'رابط العرض / المنصة',
    'تاريخ السحب'
  ];

  const escapeCSV = (str: string | undefined | null) => {
    if (!str) return '""';
    const clean = String(str).replace(/"/g, '""');
    return `"${clean}"`;
  };

  let csvContent = '\uFEFF' + headers.join(',') + '\n';

  listings.forEach(item => {
    const row = [
      escapeCSV(item.companyName),
      escapeCSV(item.ownerName),
      escapeCSV(item.phone),
      escapeCSV(item.website || item.listingUrl || 'غير متاح'),
      escapeCSV(item.email || 'غير متاح'),
      escapeCSV(item.platformNameAr),
      escapeCSV(item.country),
      escapeCSV(item.city),
      escapeCSV(item.address),
      escapeCSV(item.rating.toString()),
      escapeCSV((item.reviewsCount || 0).toString()),
      escapeCSV(item.category),
      escapeCSV(item.price),
      escapeCSV(item.recommendedServiceAr || 'خدمات سويفت مايند المتكاملة'),
      escapeCSV(item.whatsappPitch || ''),
      escapeCSV(item.listingUrl),
      escapeCSV(item.listingTime)
    ];
    csvContent += row.join(',') + '\n';
  });

  return csvContent;
}

// Download Helper
export function downloadDataFile(filename: string, content: string, mimeType: string = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
