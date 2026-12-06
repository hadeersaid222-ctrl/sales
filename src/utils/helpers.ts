import { Lead, QualityTier } from '../types';
import { isDummyOrUnregisteredWhatsApp } from './phoneInspection';

export interface PhoneValidationResult {
  isValid: boolean;
  cleanDigits: string;
  formattedInternational: string;
  whatsappUrl: string;
  country: string;
  operator: string;
  hasWhatsApp?: boolean;
  isCallOnly?: boolean;
  phoneType?: 'mobile_whatsapp' | 'call_only' | 'landline' | 'hotline' | 'invalid';
  phoneTypeAr?: string;
  warning?: string;
}

/**
 * Converts Eastern Arabic numerals (٠-٩) and Persian numerals (۰-۹) to standard Western digits (0-9).
 */
export function convertArabicToEnglishDigits(str: string): string {
  if (!str) return '';
  return str
    .replace(/[٠۰]/g, '0')
    .replace(/[١۱]/g, '1')
    .replace(/[٢۲]/g, '2')
    .replace(/[٣۳]/g, '3')
    .replace(/[٤۴]/g, '4')
    .replace(/[٥۵]/g, '5')
    .replace(/[٦۶]/g, '6')
    .replace(/[٧۷]/g, '7')
    .replace(/[٨۸]/g, '8')
    .replace(/[٩۹]/g, '9');
}

export interface ExtractedPhoneEntity {
  rawMatch: string;
  cleanDigits: string;
  formattedInternational: string;
  whatsappUrl: string;
  isValid: boolean;
  country: string;
  operator: string;
  warning?: string;
}

/**
 * High-precision phone number extractor from raw Arabic & English text/comments.
 * Detects Egyptian (010, 011, 012, 015), Saudi (05, +9665), UAE (+9715), Kuwait (+965).
 * Never fabricates or guesses digits.
 */
export function extractPhoneNumbersFromText(text: string): ExtractedPhoneEntity[] {
  if (!text) return [];

  // Convert Arabic-Indic numerals to standard 0-9
  const normalizedText = convertArabicToEnglishDigits(text);
  const results: ExtractedPhoneEntity[] = [];
  const seenClean = new Set<string>();

  // Egyptian mobile regex:
  // Handles:
  // 1) Standard: 01012345678, +201012345678, 00201012345678, 201012345678
  // 2) Spaced / dashed / dotted: 010 1234 5678, 010-1234-5678, 010.1234.5678, 012 345 678 90
  // 3) Fully spaced digits: 0 1 0 1 2 3 4 5 6 7 8
  const egRegex = /(?:(?:\+|00)?20[\s.-]*)?0?1[0125](?:[\s.-]*\d){8}(?!\d)/g;
  let match: RegExpExecArray | null;

  while ((match = egRegex.exec(normalizedText)) !== null) {
    const rawMatch = match[0].trim();
    const digitsOnly = rawMatch.replace(/\D/g, '');

    let subscriberDigits = digitsOnly;
    if (subscriberDigits.startsWith('0020')) subscriberDigits = subscriberDigits.substring(4);
    else if (subscriberDigits.startsWith('20')) subscriberDigits = subscriberDigits.substring(2);
    if (subscriberDigits.startsWith('01')) subscriberDigits = subscriberDigits.substring(1);

    if (subscriberDigits.length === 10 && !seenClean.has(subscriberDigits)) {
      seenClean.add(subscriberDigits);
      const opPrefix = subscriberDigits.substring(0, 2);
      let operatorName = 'محمول مصري';
      if (opPrefix === '10') operatorName = 'فودافون مصر (Vodafone)';
      else if (opPrefix === '11') operatorName = 'إي آند مصر (Etisalat by e&)';
      else if (opPrefix === '12') operatorName = 'أورنج مصر (Orange)';
      else if (opPrefix === '15') operatorName = 'وي - المصرية للاتصالات (WE)';

      results.push({
        rawMatch,
        cleanDigits: `20${subscriberDigits}`,
        formattedInternational: `+20${subscriberDigits}`,
        whatsappUrl: `https://wa.me/20${subscriberDigits}`,
        isValid: true,
        country: 'مصر 🇪🇬',
        operator: operatorName
      });
    }
  }

  // Also check fully spaced digits: 0 1 0 1 2 3 4 5 6 7 8
  const spacedEgRegex = /(?:0\s*1\s*[0125](?:\s*\d){8})(?!\d)/g;
  while ((match = spacedEgRegex.exec(normalizedText)) !== null) {
    const rawMatch = match[0].trim();
    const digitsOnly = rawMatch.replace(/\D/g, '');
    let sub = digitsOnly;
    if (sub.startsWith('01')) sub = sub.substring(1);
    if (sub.length === 10 && !seenClean.has(sub)) {
      seenClean.add(sub);
      const opPrefix = sub.substring(0, 2);
      let operatorName = 'محمول مصري';
      if (opPrefix === '10') operatorName = 'فودافون مصر (Vodafone)';
      else if (opPrefix === '11') operatorName = 'إي آند مصر (Etisalat by e&)';
      else if (opPrefix === '12') operatorName = 'أورنج مصر (Orange)';
      else if (opPrefix === '15') operatorName = 'وي - المصرية للاتصالات (WE)';

      results.push({
        rawMatch,
        cleanDigits: `20${sub}`,
        formattedInternational: `+20${sub}`,
        whatsappUrl: `https://wa.me/20${sub}`,
        isValid: true,
        country: 'مصر 🇪🇬',
        operator: operatorName
      });
    }
  }

  // Gulf mobile regex (Saudi 05..., UAE 05..., Kuwait)
  const gulfRegex = /(?:\+?966|00966|\+?971|00971)?[\s.-]*0?5(?:[\s.-]*\d){8}(?!\d)/g;
  while ((match = gulfRegex.exec(normalizedText)) !== null) {
    const rawMatch = match[0].trim();
    const digitsOnly = rawMatch.replace(/\D/g, '');
    let sub = digitsOnly;
    const isUAE = rawMatch.includes('971') || rawMatch.startsWith('+971');
    if (sub.startsWith('00966') || sub.startsWith('00971')) sub = sub.substring(5);
    else if (sub.startsWith('966') || sub.startsWith('971')) sub = sub.substring(3);
    if (sub.startsWith('05')) sub = sub.substring(1);

    if (sub.length === 9 && !seenClean.has(sub)) {
      seenClean.add(sub);
      const code = isUAE ? '971' : '966';
      results.push({
        rawMatch,
        cleanDigits: `${code}${sub}`,
        formattedInternational: `+${code}${sub}`,
        whatsappUrl: `https://wa.me/${code}${sub}`,
        isValid: true,
        country: isUAE ? 'الإمارات 🇦🇪' : 'السعودية 🇸🇦',
        operator: isUAE ? 'اتصالات / دو' : 'STC / موبايلي / زين'
      });
    }
  }

  return results;
}

export interface FacebookCommentLead {
  id: string;
  author: string;
  commentText: string;
  phone: string;
  cleanPhone: string;
  operator: string;
  country: string;
  isPhoneValid: boolean;
  phoneWarning?: string;
  niche: string;
  leadScore: number;
  qualityTier: QualityTier;
  budget: string;
  suggestedAction: string;
  whatsappMessage: string;
}

/**
 * Intelligent Facebook Comments Parser:
 * Splits raw copied text/comments and extracts actual commenter, exact verified phone number, intent, and tailor-made WhatsApp message.
 */
export function parseFacebookCommentsToLeads(
  rawText: string,
  defaultTopic = 'سوشيال ميديا وإعلانات',
  defaultGov = 'الإسكندرية'
): FacebookCommentLead[] {
  if (!rawText || !rawText.trim()) return [];

  // Split lines / blocks
  const lines = rawText
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(l => l.length > 3);

  const leads: FacebookCommentLead[] = [];

  lines.forEach((line, index) => {
    // Check if line contains a phone number
    const phones = extractPhoneNumbersFromText(line);
    const hasPhone = phones.length > 0;
    const primaryPhone = hasPhone ? phones[0] : null;

    // Determine author name
    let authorName = `عميل مهتم (${index + 1})`;
    let commentBody = line;

    // Check pattern: "Name: comment" or "Name - comment"
    const splitMatch = line.match(/^([^:—\-]{2,30})[:—\-]\s*(.+)$/);
    if (splitMatch) {
      authorName = splitMatch[1].trim();
      commentBody = splitMatch[2].trim();
    } else if (line.includes('مديرة حضانة') || line.includes('مدير حضانة') || line.includes('حضانة')) {
      authorName = 'أ/ مديرة الحضانة';
    } else if (line.includes('دكتور') || line.includes('د.') || line.includes('عيادة')) {
      authorName = 'د/ صاحب العيادة';
    } else if (line.includes('مهندس') || line.includes('م.') || line.includes('شركة مقاولات')) {
      authorName = 'م/ صاحب الشركة';
    }

    // Determine Niche
    let niche = defaultTopic;
    let budget = '3,500 ج.م / شهر';
    let suggestedAction = 'عرض باقة إدارة السوشيال ميديا وتكبير الصفحة';
    let whatsappMessage = '';

    if (line.includes('حضان') || line.includes('أطفال') || line.includes('مدرسة') || line.includes('تعليم')) {
      niche = 'إدارة سوشيال ميديا وبوستات لحضانة أطفال';
      budget = '3,500 - 5,000 ج.م / شهر';
      suggestedAction = 'عرض باقة إدارة السوشيال ميديا وتصوير وتصميمات الحضانة';
      whatsappMessage = `أهلاً بحضرتك يا فندم بخصوص طلبكم لإدارة السوشيال ميديا وتصميم البوستات وفيديوهات ريلز الحضانة، يسعدنا في سويفت مايند تقديم عرض متكامل يشمل كتابة المحتوى والتصاميم وزيادة حجوزات الطلاب الجدد. هل تفضلين إرسال نماذج أعمالنا مع الحضانات؟`;
    } else if (line.includes('عياد') || line.includes('أسنان') || line.includes('تجميل') || line.includes('طبيب')) {
      niche = 'تسويق طبي وإعلانات ممولة وسيو جوجل ماب للعيادة';
      budget = '6,000 - 9,000 ج.م / شهر';
      suggestedAction = 'عرض باقة التسويق الطبي وحملات الحجوزات';
      whatsappMessage = `أهلاً دكتورنا العزيز، بخصوص استفساركم عن إدارة السوشيال ميديا وسيو جوجل ماب للعيادة، جهزنا لحضرتك في سويفت مايند خطة استقطاب مراجعين جدد وفيديوهات ريلز طبية. هل تحب نطلعك على تفاصيل الباقة؟`;
    } else if (line.includes('عقار') || line.includes('شقق') || line.includes('فيلا') || line.includes('تقسيط')) {
      niche = 'تسويق عقاري وحملات استقطاب مشترين';
      budget = '10,000 - 25,000 ج.م';
      suggestedAction = 'إرسال بروشور المشروعات وحجز موعد معاينة';
      whatsappMessage = `مرحباً بحضرتك يا فندم، بخصوص استفسارك عن المشروعات والشقق والوحدات المتاحة، جهزنا لحضرتك كافة التفاصيل والأسعار والمساحات وخطط السداد. هل تفضل التواصل هاتفياً أم نرسل الملف PDF عبر الواتساب؟`;
    } else if (line.includes('مقاول') || line.includes('تشطيب') || line.includes('ديكور')) {
      niche = 'موقع إلكتروني وحملات مقاولات وتشطيبات';
      budget = '8,000 - 15,000 ج.م';
      suggestedAction = 'عرض تصميم بورتفوليو احترافي وموقع للشركة';
      whatsappMessage = `تحياتنا باشمهندس، بخصوص طلبكم لتطوير موقع الشركة وتكبير التفاعل على السوشيال ميديا، جهزنا عرض باقة B2B الهندسية لتصدر بحث جوجل وجذب عملاء التشطيبات. يسعدنا تواصلكم!`;
    } else {
      whatsappMessage = `أهلاً بك يا فندم بخصوص تعليقكم الكريم عن ${defaultTopic}، يسعدنا في سويفت مايند تقديم الاستشارة والعرض المالي الأنسب لنشاطكم لمضاعفة المبيعات. كيف تحب نبدأ؟`;
    }

    // Lead score
    let score = 85;
    if (hasPhone) score += 10;
    if (line.includes('عايز') || line.includes('محتاج') || line.includes('بكام') || line.includes('تفاصيل')) score += 5;
    if (score > 98) score = 98;

    leads.push({
      id: `fb-parsed-${Date.now()}-${index}`,
      author: authorName,
      commentText: line,
      phone: primaryPhone ? primaryPhone.formattedInternational : '',
      cleanPhone: primaryPhone ? primaryPhone.cleanDigits : '',
      operator: primaryPhone ? primaryPhone.operator : 'غير محدد',
      country: primaryPhone ? primaryPhone.country : 'مصر 🇪🇬',
      isPhoneValid: Boolean(primaryPhone?.isValid),
      phoneWarning: !hasPhone ? '⚠️ لم يُذكر رقم هاتف في التعليق - يمكنك إدخاله يدوياً' : undefined,
      niche,
      leadScore: score,
      qualityTier: score >= 90 ? 'hot' : 'warm',
      budget,
      suggestedAction,
      whatsappMessage
    });
  });

  return leads;
}

/**
 * Validate and format Egyptian & Arab phone numbers
/**
 * Validate and format Egyptian & Arab phone numbers
 * Accurately determines if the number supports WhatsApp or is Call-Only (اتصال بس).
 * Egyptian mobiles: EXACTLY 11 digits starting with 010, 011, 012, 015
 * E.164: +2010xxxxxxxx, +2011xxxxxxxx, +2012xxxxxxxx, +2015xxxxxxxx
 * Landlines & Hotlines: Call-Only, WhatsApp URL disabled.
 */
export function validateAndFormatPhone(raw: string): PhoneValidationResult {
  if (!raw || typeof raw !== 'string' || raw.trim() === '') {
    return {
      isValid: false,
      cleanDigits: '',
      formattedInternational: '',
      whatsappUrl: '',
      country: 'غير محدد',
      operator: 'غير محدد',
      hasWhatsApp: false,
      isCallOnly: true,
      phoneType: 'invalid',
      phoneTypeAr: 'رقم غير صحيح أو فارغ',
      warning: 'لم يتم إدخال رقم هاتف'
    };
  }

  // Convert Arabic-Indic numerals (٠-٩)
  const englishText = convertArabicToEnglishDigits(raw.trim());
  let cleaned = englishText.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('00')) {
    cleaned = '+' + cleaned.substring(2);
  }

  const digitsOnly = cleaned.replace(/\D/g, '');

  // 1. Egyptian Short Hotlines (5 digits starting with 19, 16, 15, 17)
  if (digitsOnly.length === 5 && (digitsOnly.startsWith('19') || digitsOnly.startsWith('16') || digitsOnly.startsWith('15') || digitsOnly.startsWith('17'))) {
    return {
      isValid: true,
      cleanDigits: digitsOnly,
      formattedInternational: digitsOnly,
      whatsappUrl: '',
      country: 'مصر 🇪🇬',
      operator: 'المصرية للاتصالات WE (خط ساخن)',
      hasWhatsApp: false,
      isCallOnly: true,
      phoneType: 'hotline',
      phoneTypeAr: 'خط ساخن مختصَر (اتصال بس)',
      warning: 'خط ساخن مختصر لخدمة العملاء - اتصال هاتفي فقط ولا يدعم تطبيق واتساب.'
    };
  }

  // 2. Saudi Toll-Free & Unified (9200 / 800)
  if (digitsOnly.startsWith('9200') || digitsOnly.startsWith('800') || digitsOnly.startsWith('9669200') || digitsOnly.startsWith('966800')) {
    const dial = digitsOnly.startsWith('966') ? digitsOnly.substring(3) : digitsOnly;
    return {
      isValid: true,
      cleanDigits: digitsOnly,
      formattedInternational: dial,
      whatsappUrl: '',
      country: 'السعودية 🇸🇦',
      operator: 'الاتصالات السعودية STC (رقم موحد)',
      hasWhatsApp: false,
      isCallOnly: true,
      phoneType: 'hotline',
      phoneTypeAr: 'رقم موحد (9200 / 800 - اتصال بس)',
      warning: 'رقم موحد للشركات - اتصال هاتفي صوتي فقط ولا يدعم واتساب.'
    };
  }

  // 3. Egyptian Landlines (02 Cairo/Giza, 03 Alex, 040 Tanta, 050 Mansoura, 013 Banha, 055 Zagazig, 066 Port Said, etc.)
  const isEgLandline = 
    (digitsOnly.startsWith('202') && digitsOnly.length === 11) ||
    (digitsOnly.startsWith('02') && digitsOnly.length === 10) ||
    (digitsOnly.startsWith('203') && digitsOnly.length === 10) ||
    (digitsOnly.startsWith('03') && digitsOnly.length === 9) ||
    digitsOnly.startsWith('040') || digitsOnly.startsWith('2040') ||
    digitsOnly.startsWith('050') || digitsOnly.startsWith('2050') ||
    digitsOnly.startsWith('013') || digitsOnly.startsWith('2013') ||
    digitsOnly.startsWith('055') || digitsOnly.startsWith('2055') ||
    digitsOnly.startsWith('066') || digitsOnly.startsWith('2066');

  if (isEgLandline) {
    const area = (digitsOnly.includes('03') || digitsOnly.includes('203')) 
      ? 'الإسكندرية' 
      : (digitsOnly.includes('040') || digitsOnly.includes('2040'))
      ? 'طنطا'
      : (digitsOnly.includes('050') || digitsOnly.includes('2050'))
      ? 'المنصورة'
      : 'القاهرة والجيزة';
    const formattedTel = digitsOnly.startsWith('20') ? `+${digitsOnly}` : `+20${digitsOnly.replace(/^0+/, '')}`;
    return {
      isValid: true,
      cleanDigits: digitsOnly,
      formattedInternational: formattedTel,
      whatsappUrl: '',
      country: 'مصر 🇪🇬',
      operator: 'المصرية للاتصالات WE (أرضي)',
      hasWhatsApp: false,
      isCallOnly: true,
      phoneType: 'landline',
      phoneTypeAr: `خط أرضي ثابت (${area} - اتصال بس)`,
      warning: `خط أرضي بمقر الشركة في ${area} - مخصص للمكالمات الهاتفية فقط ولا يوجد عليه واتساب.`
    };
  }

  // 4. Handle Egyptian Mobile numbers (010, 011, 012, 015)
  if (
    cleaned.startsWith('+20') ||
    cleaned.startsWith('20') ||
    cleaned.startsWith('01') ||
    cleaned.startsWith('10') ||
    cleaned.startsWith('11') ||
    cleaned.startsWith('12') ||
    cleaned.startsWith('15')
  ) {
    let digits = cleaned.replace(/^\+/, '');
    if (digits.startsWith('0020')) digits = digits.substring(4);
    else if (digits.startsWith('20')) digits = digits.substring(2);
    if (digits.startsWith('01')) digits = digits.substring(1); // leaves 10xxxxxxxx, 11xxxxxxxx, etc.

    const opPrefix = digits.substring(0, 2);
    let operatorName = 'محمول مصري';
    if (opPrefix === '10') operatorName = 'فودافون مصر (Vodafone)';
    else if (opPrefix === '11') operatorName = 'إي آند مصر (Etisalat by e&)';
    else if (opPrefix === '12') operatorName = 'أورنج مصر (Orange)';
    else if (opPrefix === '15') operatorName = 'وي - المصرية للاتصالات (WE)';

    // Valid Egyptian mobile MUST have EXACTLY 10 digits after 20 (2 for operator + 8 subscriber)
    if (digits.length === 10 && ['10', '11', '12', '15'].includes(opPrefix)) {
      const fullIntl = `+20${digits}`;
      const isDummy = isDummyOrUnregisteredWhatsApp(`20${digits}`) || isDummyOrUnregisteredWhatsApp(raw);
      return {
        isValid: true,
        cleanDigits: `20${digits}`,
        formattedInternational: fullIntl,
        whatsappUrl: isDummy ? '' : `https://wa.me/20${digits}`,
        country: 'مصر 🇪🇬',
        operator: operatorName,
        hasWhatsApp: !isDummy,
        isCallOnly: isDummy,
        phoneType: isDummy ? 'call_only' : 'mobile_whatsapp',
        phoneTypeAr: isDummy ? 'اتصال هاتفي فقط (غير متاح واتس 📞)' : 'جوال محمول مصري (يدعم واتساب)',
        warning: isDummy ? 'هذا الرقم غير مسجل على واتساب / مخصص للمكالمات الهاتفية المباشرة فقط 📞.' : undefined
      };
    } else if (digits.length < 10) {
      return {
        isValid: false,
        cleanDigits: `20${digits}`,
        formattedInternational: `+20${digits}`,
        whatsappUrl: '',
        country: 'مصر 🇪🇬',
        operator: operatorName,
        hasWhatsApp: false,
        isCallOnly: true,
        phoneType: 'invalid',
        phoneTypeAr: 'رقم غير مكتمل (ناقص خانات)',
        warning: `الرقم غير مكتمل (${digits.length + 1} أرقام بدلاً من 11 رقماً). تأكد من كتابة الرقم كاملاً.`
      };
    } else {
      return {
        isValid: false,
        cleanDigits: `20${digits}`,
        formattedInternational: `+20${digits}`,
        whatsappUrl: '',
        country: 'مصر 🇪🇬',
        operator: operatorName,
        hasWhatsApp: false,
        isCallOnly: true,
        phoneType: 'invalid',
        phoneTypeAr: 'أرقام زائدة',
        warning: `الرقم يحتوي على أرقام زائدة (${digits.length + 1} أرقام بدلاً من 11 رقماً).`
      };
    }
  }

  // 5. Handle Saudi Arabia (+966)
  if (cleaned.startsWith('+966') || cleaned.startsWith('966') || (cleaned.startsWith('05') && cleaned.length === 10)) {
    let digits = cleaned.replace(/^\+/, '');
    if (digits.startsWith('966')) digits = digits.substring(3);
    else if (digits.startsWith('05')) digits = digits.substring(1);

    if (digits.startsWith('5') && digits.length === 9) {
      let saudiOp = 'STC السعودية';
      const sub = digits.substring(0, 2);
      if (sub === '50' || sub === '53' || sub === '55') saudiOp = 'الاتصالات السعودية (STC)';
      else if (sub === '54' || sub === '56') saudiOp = 'موبايلي (Mobily)';
      else if (sub === '58' || sub === '59') saudiOp = 'زين السعودية (Zain)';

      const isDummy = isDummyOrUnregisteredWhatsApp(`966${digits}`) || isDummyOrUnregisteredWhatsApp(raw) || isDummyOrUnregisteredWhatsApp(digits) || digits.includes('1234567') || /^(\d)\1+$/.test(digits);

      return {
        isValid: true,
        cleanDigits: `966${digits}`,
        formattedInternational: `+966${digits}`,
        whatsappUrl: isDummy ? '' : `https://wa.me/966${digits}`,
        country: 'السعودية 🇸🇦',
        operator: saudiOp,
        hasWhatsApp: !isDummy,
        isCallOnly: isDummy,
        phoneType: isDummy ? 'call_only' : 'mobile_whatsapp',
        phoneTypeAr: isDummy ? 'اتصال هاتفي فقط (غير متاح واتس 📞)' : 'جوال سعودي (يدعم واتساب)',
        warning: isDummy ? 'هذا الرقم غير مسجل على واتساب / مخصص للمكالمات الهاتفية المباشرة فقط 📞.' : undefined
      };
    } else {
      return {
        isValid: false,
        cleanDigits: `966${digits}`,
        formattedInternational: `+966${digits}`,
        whatsappUrl: '',
        country: 'السعودية 🇸🇦',
        operator: 'محمول سعودي',
        hasWhatsApp: false,
        isCallOnly: true,
        phoneType: 'invalid',
        phoneTypeAr: 'رقم سعودي غير مكتمل',
        warning: `رقم الجوال السعودي يجب أن يتكون من 9 أرقام بعد كود الدولة (05xxxxxxxx).`
      };
    }
  }

  // 6. Handle UAE (+971)
  if (cleaned.startsWith('+971') || cleaned.startsWith('971') || (cleaned.startsWith('05') && cleaned.length === 10)) {
    let digits = cleaned.replace(/^\+/, '');
    if (digits.startsWith('971')) digits = digits.substring(3);
    else if (digits.startsWith('05')) digits = digits.substring(1);

    if (digits.startsWith('5') && digits.length === 9) {
      const isDummy = isDummyOrUnregisteredWhatsApp(`971${digits}`) || isDummyOrUnregisteredWhatsApp(raw) || isDummyOrUnregisteredWhatsApp(digits) || digits.includes('1234567') || /^(\d)\1+$/.test(digits);

      return {
        isValid: true,
        cleanDigits: `971${digits}`,
        formattedInternational: `+971${digits}`,
        whatsappUrl: isDummy ? '' : `https://wa.me/971${digits}`,
        country: 'الإمارات 🇦🇪',
        operator: 'محمول إماراتي (e& / du)',
        hasWhatsApp: !isDummy,
        isCallOnly: isDummy,
        phoneType: isDummy ? 'call_only' : 'mobile_whatsapp',
        phoneTypeAr: isDummy ? 'اتصال هاتفي فقط (غير متاح واتس 📞)' : 'جوال إماراتي (يدعم واتساب)',
        warning: isDummy ? 'هذا الرقم غير مسجل على واتساب / مخصص للمكالمات الهاتفية المباشرة فقط 📞.' : undefined
      };
    }
  }

  // 7. Handle Kuwait (+965)
  if (cleaned.startsWith('+965') || cleaned.startsWith('965')) {
    let digits = cleaned.replace(/^\+/, '').replace(/^965/, '');
    if (digits.length === 8) {
      return {
        isValid: true,
        cleanDigits: `965${digits}`,
        formattedInternational: `+965${digits}`,
        whatsappUrl: `https://wa.me/965${digits}`,
        country: 'الكويت 🇰🇼',
        operator: 'محمول كويتي (Zain / Ooredoo / stc)',
        hasWhatsApp: true,
        isCallOnly: false,
        phoneType: 'mobile_whatsapp',
        phoneTypeAr: 'جوال كويتي (يدعم واتساب)'
      };
    }
  }

  // Default fallback
  const isLikelyCallOnly = digitsOnly.length <= 8;
  return {
    isValid: digitsOnly.length >= 8,
    cleanDigits: digitsOnly,
    formattedInternational: `+${digitsOnly}`,
    whatsappUrl: isLikelyCallOnly ? '' : `https://wa.me/${digitsOnly}`,
    country: 'دولي / عربي',
    operator: 'شبكة اتصالات',
    hasWhatsApp: !isLikelyCallOnly,
    isCallOnly: isLikelyCallOnly,
    phoneType: isLikelyCallOnly ? 'call_only' : 'mobile_whatsapp',
    phoneTypeAr: isLikelyCallOnly ? 'اتصال هاتفي فقط (بدون واتساب)' : 'رقم هاتف',
    warning: isLikelyCallOnly ? 'رقم هاتف محلي - اتصال هاتفي مباشر فقط.' : undefined
  };
}

/**
 * Format Egyptian / Arab phone number to clean international format
 * e.g. "01013917789" -> "+201013917789"
 * e.g. "201013917789" -> "+201013917789"
 */
export function normalizePhoneNumber(raw: string): string {
  const res = validateAndFormatPhone(raw);
  return res.formattedInternational || raw;
}

/**
 * Build Direct WhatsApp Web/API URL
 */
export function generateWhatsAppUrl(phone: string, text?: string): string {
  const validation = validateAndFormatPhone(phone);
  const clean = validation.cleanDigits || phone.replace(/[^\d]/g, '');
  const encodedText = text ? encodeURIComponent(text) : '';
  return `https://wa.me/${clean}${encodedText ? `?text=${encodedText}` : ''}`;
}

/**
 * Replace placeholders in template with actual lead data
 */
export function renderMessageTemplate(template: string, lead: Partial<Lead>, agentName?: string, agentPhone?: string): string {
  let output = template;
  output = output.replace(/{name}/g, lead.name?.split(' ')[0] || 'أستاذنا الفاضل');
  output = output.replace(/{full_name}/g, lead.name || 'عميلنا العزيز');
  output = output.replace(/{interest}/g, lead.interest || 'العروض العقارية والاستثمارية');
  output = output.replace(/{city}/g, lead.governorate || lead.location || 'مدينتكم الكريمة');
  output = output.replace(/{agent}/g, agentName || lead.assignedSalesName || 'فريق المبيعات');
  output = output.replace(/{phone}/g, agentPhone || '+201013917789');
  return output;
}

/**
 * Calculate Lead Score & Quality Tier
 */
export function calculateLeadScore(lead: Partial<Lead>): { score: number; tier: QualityTier } {
  let score = 50;

  // Has detailed phone
  if (lead.phone && lead.phone.length >= 10) score += 15;
  // Has interaction snippet / inquiry
  if (lead.interactionSnippet && lead.interactionSnippet.length > 10) score += 15;
  // Has explicit interest
  if (lead.interest) score += 10;
  // Has budget specified
  if (lead.budget) score += 10;
  // Has occupation / job
  if (lead.work) score += 5;

  score = Math.min(100, Math.max(10, score));

  let tier: QualityTier = 'cold';
  if (score >= 80) tier = 'hot';
  else if (score >= 60) tier = 'warm';

  return { score, tier };
}

/**
 * Export Leads to CSV
 */
export function exportLeadsToCsv(leads: Lead[], filename = 'sales_os_leads.csv') {
  const headers = ['ID', 'الاسم', 'الهاتف', 'الموقع / المحافظة', 'الاهتمام', 'الميزانية', 'التقييم (Score)', 'الحالة', 'المصدر', 'المسؤول', 'تاريخ الإضافة'];
  const rows = leads.map(l => [
    l.facebookId || l.id,
    `"${l.name.replace(/"/g, '""')}"`,
    `"${l.phone}"`,
    `"${l.governorate || l.location}"`,
    `"${(l.interest || '').replace(/"/g, '""')}"`,
    `"${l.budget || ''}"`,
    l.leadScore,
    l.status,
    l.source,
    `"${l.assignedSalesName || 'غير معين'}"`,
    l.createdAt
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Calculates inactivity days for a lead based on lastActivityDate or lastContactDate or createdAt
 */
export function getLeadInactivityDays(lead: Lead, referenceDate: Date = new Date()): number {
  if (['won', 'lost', 'unsubscribed'].includes(lead.status)) {
    return 0;
  }

  const dateStr = lead.lastActivityDate || lead.lastContactDate || lead.createdAt;
  if (!dateStr) return 0;

  const lastDate = new Date(dateStr);
  if (isNaN(lastDate.getTime())) return 0;

  const diffTime = Math.abs(referenceDate.getTime() - lastDate.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Checks if a lead requires follow-up alert (>= 3 days without activity/contact)
 */
export function isLeadFollowUpOverdue(lead: Lead, thresholdDays: number = 3): boolean {
  if (['won', 'lost', 'unsubscribed'].includes(lead.status)) {
    return false;
  }
  return getLeadInactivityDays(lead) >= thresholdDays;
}

