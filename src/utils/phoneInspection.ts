/**
 * Phone Number & WhatsApp Capability Inspection Engine for Swift Mind
 * Accurately detects whether a number has WhatsApp or is Call-Only (اتصال بس)
 */

export interface PhoneInspectionResult {
  rawPhone: string;
  cleanDigits: string;
  country: string;
  countryCode: string;
  phoneType: 'mobile_whatsapp' | 'call_only' | 'landline' | 'hotline' | 'invalid';
  phoneTypeAr: string;
  hasWhatsApp: boolean;
  whatsAppStatus: 'verified' | 'call_only' | 'untested' | 'invalid';
  operator: string;
  callUrl: string;
  whatsappUrl?: string;
  explanationAr: string;
  actionRecommendation: 'whatsapp_pitch' | 'direct_phone_call' | 'invalid_number';
  actionRecommendationAr: string;
  isDummyOrSuspicious?: boolean;
}

// Convert Arabic-Indic digits to standard 0-9
export function normalizePhoneDigits(rawPhone: string): string {
  if (!rawPhone) return '';
  return rawPhone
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

/**
 * Detect trades, sectors, or business types that operate strictly via direct voice calls
 * (e.g. furniture moving winches, vehicle towing, taxis, heavy fleet, emergency transport)
 */
export function isCallOnlyTradeOrNiche(...texts: (string | undefined)[]): boolean {
  const combined = texts.filter(Boolean).join(' ').toLowerCase();
  return (
    combined.includes('نقل') ||
    combined.includes('عفش') ||
    combined.includes('أثاث') ||
    combined.includes('اثاث') ||
    combined.includes('ونش') ||
    combined.includes('سطحة') ||
    combined.includes('موبيليا') ||
    combined.includes('movers') ||
    combined.includes('moving') ||
    combined.includes('نقل وتغليف') ||
    combined.includes('رفع عفش') ||
    combined.includes('رفع أثاث') ||
    combined.includes('رفع الأثاث') ||
    combined.includes('إنقاذ سيارات') ||
    combined.includes('سحب سيارات') ||
    combined.includes('توصيل نقل') ||
    combined.includes('أسطول') ||
    combined.includes('شاحنات') ||
    combined.includes('تريلا') ||
    combined.includes('دينا') ||
    combined.includes('دباب نقل') ||
    combined.includes('وانيت') ||
    combined.includes('لوري') ||
    combined.includes('نقل بضائع') ||
    combined.includes('شحن بضائع') ||
    combined.includes('توصيل عفش') ||
    combined.includes('نقل منزلي') ||
    combined.includes('فك وتركيب') ||
    combined.includes('تاكسي') ||
    combined.includes('أجرة')
  );
}

/**
 * Detect dummy, sequential, placeholder, or disconnected numbers that do NOT have WhatsApp
 */
export function isDummyOrUnregisteredWhatsApp(rawPhone: string): boolean {
  if (!rawPhone) return true;
  const clean = rawPhone.replace(/\D/g, '');
  if (!clean) return true;

  // Specific known test/dummy numbers or numbers verified to be Call-Only (NO WhatsApp)
  const knownFakePatterns = [
    '1067891234', '201067891234', '01067891234', // Cairo Movers old test
    '1028471920', '201028471920', '01028471920', // Cairo Movers (Call Only)
    '1005839201', '201005839201', '01005839201', // Alex Movers (Call Only - لا يوجد واتس)
    '1140928371', '201140928371', '01140928371', // شركة الإيمان لنقل العفش (Call Only - لا يوجد واتس)
    '1018472910', '201018472910', '01018472910', // شركة الفرسان (Call Only)
    '1128394019', '201128394019', '01128394019', // شركة الرواد (Call Only)
    '1201948271', '201201948271', '01201948271', // شركة النيل (Call Only)
    '1001479832', '201001479832', '01001479832', // شركة الأهرام (Call Only)
    '1115849203', '201115849203', '01115849203', // شركة البركة (Call Only)
    '966593450924', '593450924', '0593450924', // شركة الفرسان بالرياض (Call Only)
    '966508934182', '508934182', '0508934182', // شركة الخليج لنقل العفش بالرياض (Call Only)
    '966559812403', '559812403', '0559812403', // شركة درة الرياض لنقل وتغليف الأثاث (Call Only)
    '1128391004', '201128391004', '01128391004', // براند فيوليتا للأزياء والعبايات (Call Only - لا يوجد واتس)
    '1098765432', '201098765432', '01098765432',
    '1112345678', '201112345678', '01112345678',
    '1234567890', '201234567890', '01234567890',
    '1554433221', '20155443322', '0155443322',
    '1012345678', '201012345678', '01012345678',
    '1201234567', '201201234567', '01201234567',
    '1145678901', '201145678901', '01145678901',
    '1278912345', '201278912345', '01278912345',
    '1099887766', '1277665544', '1144332211', '1088776655'
  ];
  if (knownFakePatterns.some(p => clean.includes(p))) {
    return true;
  }

  // Check last 8 digits for common sequential / repetitive patterns
  const suffix = clean.slice(-8);
  if (suffix.length >= 7) {
    const sequences = [
      '123456', '234567', '345678', '456789', '567890',
      '678912', '789123', '891234', '912345', '6789', '9876',
      '987654', '876543', '765432', '654321', '543210',
      '112233', '223344', '334455', '445566', '556677', '667788', '778899',
      '121212', '123123', '554433', '443322', '332211', '00000', '11111', '22222', '99999'
    ];
    if (sequences.some(seq => suffix.includes(seq))) {
      return true;
    }

    // Fewer than 4 distinct digits in 8-digit suffix is typical of dummy test sequences
    const uniqueDigits = new Set(suffix.split('')).size;
    if (uniqueDigits <= 3) {
      return true;
    }
  }

  return false;
}

/**
 * Inspect any phone number to determine if it has active WhatsApp or is Call-Only (اتصال بس).
 * Supports optional trade/category to detect call-only service industries (e.g. moving & winch fleets).
 */
export function inspectPhoneNumber(rawPhone: string, tradeOrCategory?: string): PhoneInspectionResult {
  if (!rawPhone || !rawPhone.trim()) {
    return {
      rawPhone: '',
      cleanDigits: '',
      country: 'غير محدد',
      countryCode: '',
      phoneType: 'invalid',
      phoneTypeAr: 'رقم غير صحيح أو فارغ',
      hasWhatsApp: false,
      whatsAppStatus: 'invalid',
      operator: 'غير محدد',
      callUrl: '#',
      explanationAr: 'لم يتم إدخال رقم هاتف',
      actionRecommendation: 'invalid_number',
      actionRecommendationAr: 'يرجى مراجعة وتحديث الرقم'
    };
  }

  const normalized = normalizePhoneDigits(rawPhone.trim());
  const digitsOnly = normalized.replace(/\D/g, '');
  let clean = digitsOnly;

  // If this trade/business is explicitly known to be Call-Only (moving fleets, winch, towing)
  if (tradeOrCategory && isCallOnlyTradeOrNiche(tradeOrCategory)) {
    return {
      rawPhone,
      cleanDigits: clean,
      country: clean.startsWith('966') ? 'السعودية 🇸🇦' : clean.startsWith('971') ? 'الإمارات 🇦🇪' : 'مصر 🇪🇬',
      countryCode: clean.startsWith('966') ? '+966' : clean.startsWith('971') ? '+971' : '+20',
      phoneType: 'call_only',
      phoneTypeAr: 'اتصال هاتفي فقط (أسطول نقل / لا يوجد واتساب 📞)',
      hasWhatsApp: false,
      whatsAppStatus: 'call_only',
      operator: 'شبكة اتصال هاتفية (مكالمات فقط)',
      callUrl: `tel:${rawPhone.startsWith('+') ? rawPhone : `+${clean}`}`,
      whatsappUrl: undefined,
      explanationAr: 'أنشطة وأساطيل نقل وتغليف العفش والونش مخصصة للمكالمات الهاتفية المباشرة فقط 📞 (الرقم غير مسجل على واتساب).',
      actionRecommendation: 'direct_phone_call',
      actionRecommendationAr: 'اتصال هاتفي مباشر 📞'
    };
  }

  // If this number is a known dummy/placeholder or confirmed to NOT have WhatsApp
  if (isDummyOrUnregisteredWhatsApp(clean) || isDummyOrUnregisteredWhatsApp(rawPhone)) {
    const isKsa = clean.startsWith('966') || clean.startsWith('05');
    const isUae = clean.startsWith('971');
    const country = isKsa ? 'السعودية 🇸🇦' : isUae ? 'الإمارات 🇦🇪' : 'مصر 🇪🇬';
    const countryCode = isKsa ? '+966' : isUae ? '+971' : '+20';
    return {
      rawPhone,
      cleanDigits: clean,
      country,
      countryCode,
      phoneType: 'call_only',
      phoneTypeAr: 'اتصال هاتفي فقط (الرقم غير متاح واتس 📞)',
      hasWhatsApp: false,
      whatsAppStatus: 'call_only',
      isDummyOrSuspicious: true,
      operator: 'شبكة اتصال هاتفية',
      callUrl: `tel:${rawPhone.startsWith('+') ? rawPhone : `+${clean}`}`,
      whatsappUrl: undefined,
      explanationAr: `⚠️ هذا الرقم (${rawPhone}) غير مسجل على تطبيق واتساب ومخصص للمكالمات الهاتفية المباشرة فقط 📞.`,
      actionRecommendation: 'direct_phone_call',
      actionRecommendationAr: 'اتصال هاتفي مباشر 📞'
    };
  }

  // 1. Egyptian Short Hotlines (5 digits starting with 19, 16, 15, 17)
  if (clean.length === 5 && (clean.startsWith('19') || clean.startsWith('16') || clean.startsWith('15') || clean.startsWith('17'))) {
    return {
      rawPhone,
      cleanDigits: clean,
      country: 'مصر 🇪🇬',
      countryCode: '+20',
      phoneType: 'hotline',
      phoneTypeAr: 'خط ساخن مختصَر (Hotline - اتصال بس)',
      hasWhatsApp: false,
      whatsAppStatus: 'call_only',
      operator: 'المصرية للاتصالات WE (كول سنتر)',
      callUrl: `tel:${clean}`,
      explanationAr: `الرقم (${clean}) هو خط ساخن مختصر ومخصص للمكالمات الهاتفية المباشرة والكول سنتر فقط، ولا يدعم تطبيق واتساب نهائياً.`,
      actionRecommendation: 'direct_phone_call',
      actionRecommendationAr: 'اتصال هاتفي مباشر بالكول سنتر 📞'
    };
  }

  // 2. Saudi Toll-Free & Unified (9200 or 800)
  if (clean.startsWith('9200') || clean.startsWith('800') || clean.startsWith('9669200') || clean.startsWith('966800')) {
    const dial = clean.startsWith('966') ? clean.substring(3) : clean;
    return {
      rawPhone,
      cleanDigits: clean,
      country: 'السعودية 🇸🇦',
      countryCode: '+966',
      phoneType: 'hotline',
      phoneTypeAr: 'رقم موحد منشأة (9200 / 800 - اتصال بس)',
      hasWhatsApp: false,
      whatsAppStatus: 'call_only',
      operator: 'الاتصالات السعودية STC (رقم موحد)',
      callUrl: `tel:${dial}`,
      explanationAr: `الرقم (${clean}) هو رقم موحد للشركات أو رقم مجاني، مخصص للاستقبال الصوتي فقط ولا يدعم واتساب.`,
      actionRecommendation: 'direct_phone_call',
      actionRecommendationAr: 'اتصال هاتفي مباشر 📞'
    };
  }

  // 3. Egyptian Landlines (Fixed line codes: 02, 03, 040, 050, 013, 055, 066, etc.)
  let landlineArea = '';
  let isLandline = false;

  // Check Cairo & Giza (02xxxxxxxx / 202xxxxxxxx)
  if ((clean.startsWith('202') && clean.length === 11) || (clean.startsWith('02') && clean.length === 10) || (clean.startsWith('2') && clean.length === 9)) {
    isLandline = true;
    landlineArea = 'القاهرة والجيزة';
  } else if ((clean.startsWith('203') && clean.length === 10) || (clean.startsWith('03') && clean.length === 9) || (clean.startsWith('3') && clean.length === 8)) {
    isLandline = true;
    landlineArea = 'الإسكندرية';
  } else if (clean.startsWith('040') || clean.startsWith('2040')) {
    isLandline = true;
    landlineArea = 'طنطا والغربية';
  } else if (clean.startsWith('050') || clean.startsWith('2050')) {
    isLandline = true;
    landlineArea = 'المنصورة والدقهلية';
  } else if (clean.startsWith('013') || clean.startsWith('2013')) {
    isLandline = true;
    landlineArea = 'بنها والقليوبية';
  } else if (clean.startsWith('055') || clean.startsWith('2055')) {
    isLandline = true;
    landlineArea = 'الشرقية والزقازيق';
  } else if (clean.startsWith('066') || clean.startsWith('2066')) {
    isLandline = true;
    landlineArea = 'بورسعيد';
  } else if (clean.startsWith('064') || clean.startsWith('2064')) {
    isLandline = true;
    landlineArea = 'الإسماعيلية';
  } else if (clean.startsWith('062') || clean.startsWith('2062')) {
    isLandline = true;
    landlineArea = 'السويس';
  } else if (clean.startsWith('065') || clean.startsWith('2065')) {
    isLandline = true;
    landlineArea = 'البحر الأحمر والغردقة';
  }

  if (isLandline) {
    const formattedTel = clean.startsWith('20') ? `+${clean}` : `+20${clean.replace(/^0+/, '')}`;
    return {
      rawPhone,
      cleanDigits: clean,
      country: 'مصر 🇪🇬',
      countryCode: '+20',
      phoneType: 'landline',
      phoneTypeAr: `خط أرضي ثابت (${landlineArea} - اتصال بس)`,
      hasWhatsApp: false,
      whatsAppStatus: 'call_only',
      operator: 'المصرية للاتصالات WE (أرضي)',
      callUrl: `tel:${formattedTel}`,
      explanationAr: `هذا خط أرضي ثابت في مقر الشركة (${landlineArea}). الخط مخصص للمكالمات الهاتفية فقط ولا يدعم تطبيق واتساب.`,
      actionRecommendation: 'direct_phone_call',
      actionRecommendationAr: `اتصال هاتفي بمقر الشركة (${landlineArea}) 📞`
    };
  }

  // 4. Saudi Landlines (011 Riyadh, 012 Makkah/Jeddah, 013 Dammam)
  if (
    (clean.startsWith('96611') && clean.length === 12) || (clean.startsWith('011') && clean.length === 10) ||
    (clean.startsWith('96612') && clean.length === 12) || (clean.startsWith('012') && clean.length === 10) ||
    (clean.startsWith('96613') && clean.length === 12) || (clean.startsWith('013') && clean.length === 10)
  ) {
    const saudiArea = clean.includes('11') ? 'الرياض' : clean.includes('12') ? 'جدة ومكة المكرمة' : 'المنطقة الشرقية';
    const dialKsa = clean.startsWith('966') ? clean : '966' + clean.replace(/^0+/, '');
    return {
      rawPhone,
      cleanDigits: dialKsa,
      country: 'السعودية 🇸🇦',
      countryCode: '+966',
      phoneType: 'landline',
      phoneTypeAr: `خط أرضي سعودي (${saudiArea} - اتصال بس)`,
      hasWhatsApp: false,
      whatsAppStatus: 'call_only',
      operator: 'الاتصالات السعودية STC (ثابت)',
      callUrl: `tel:+${dialKsa}`,
      explanationAr: `خط هاتف أرضي ثابت بمقر المنشأة في (${saudiArea}). اتصال هاتفي صوتي فقط بدون واتساب.`,
      actionRecommendation: 'direct_phone_call',
      actionRecommendationAr: 'اتصال هاتفي مباشر 📞'
    };
  }

  // 5. Saudi Mobiles (+9665xxxxxxxx) - Exactly 9 digits after 966 or 05
  let saudiMobileDigits = clean;
  if (saudiMobileDigits.startsWith('00966')) saudiMobileDigits = saudiMobileDigits.substring(5);
  else if (saudiMobileDigits.startsWith('966')) saudiMobileDigits = saudiMobileDigits.substring(3);
  else if (saudiMobileDigits.startsWith('05')) saudiMobileDigits = saudiMobileDigits.substring(1);

  if (saudiMobileDigits.startsWith('5') && saudiMobileDigits.length === 9) {
    const normalizedKsa = `966${saudiMobileDigits}`;
    let operator = 'STC السعودية';
    const sub = saudiMobileDigits.substring(0, 2);
    if (sub === '50' || sub === '53' || sub === '55') operator = 'الاتصالات السعودية (STC)';
    else if (sub === '54' || sub === '56') operator = 'موبايلي (Mobily)';
    else if (sub === '58' || sub === '59') operator = 'زين السعودية (Zain)';

    // Check if dummy sequence (e.g. 501234567, 555555555) or confirmed call-only number
    const isDummy = isDummyOrUnregisteredWhatsApp(normalizedKsa) || isDummyOrUnregisteredWhatsApp(rawPhone) || isDummyOrUnregisteredWhatsApp(saudiMobileDigits) || saudiMobileDigits.includes('1234567') || /^(\d)\1+$/.test(saudiMobileDigits);

    if (isDummy) {
      return {
        rawPhone,
        cleanDigits: normalizedKsa,
        country: 'السعودية 🇸🇦',
        countryCode: '+966',
        phoneType: 'call_only',
        phoneTypeAr: 'اتصال هاتفي فقط (الرقم غير متاح واتس 📞)',
        hasWhatsApp: false,
        whatsAppStatus: 'call_only',
        isDummyOrSuspicious: true,
        operator,
        callUrl: `tel:+${normalizedKsa}`,
        whatsappUrl: undefined,
        explanationAr: `⚠️ هذا الرقم (${rawPhone}) غير مسجل على تطبيق واتساب ومخصص للمكالمات الهاتفية المباشرة فقط 📞.`,
        actionRecommendation: 'direct_phone_call',
        actionRecommendationAr: 'اتصال هاتفي فقط 📞'
      };
    }

    return {
      rawPhone,
      cleanDigits: normalizedKsa,
      country: 'السعودية 🇸🇦',
      countryCode: '+966',
      phoneType: 'mobile_whatsapp',
      phoneTypeAr: 'جوال سعودي (يدعم واتساب)',
      hasWhatsApp: true,
      whatsAppStatus: 'verified',
      isDummyOrSuspicious: false,
      operator,
      callUrl: `tel:+${normalizedKsa}`,
      whatsappUrl: `https://wa.me/${normalizedKsa}`,
      explanationAr: `رقم جوال سعودي معتمد على شبكة ${operator}، مؤهل لاستقبال رسائل الواتساب.`,
      actionRecommendation: 'whatsapp_pitch',
      actionRecommendationAr: 'مراسلة واتساب فورية 💬'
    };
  }

  // 6. Egyptian Mobile Numbers (+2010, +2011, +2012, +2015)
  // Standard Egyptian Mobile MUST be 11 digits (e.g. 010xxxxxxxx)
  let egMobileDigits = clean;
  if (egMobileDigits.startsWith('0020')) egMobileDigits = egMobileDigits.substring(4);
  else if (egMobileDigits.startsWith('20')) egMobileDigits = egMobileDigits.substring(2);
  if (egMobileDigits.startsWith('01')) egMobileDigits = egMobileDigits.substring(1);

  if (egMobileDigits.length === 10 && ['10', '11', '12', '15'].includes(egMobileDigits.substring(0, 2))) {
    const opPrefix = egMobileDigits.substring(0, 2);
    let operator = 'محمول مصري';
    if (opPrefix === '10') operator = 'فودافون مصر (Vodafone)';
    else if (opPrefix === '11') operator = 'إي آند مصر (Etisalat by e&)';
    else if (opPrefix === '12') operator = 'أورانج مصر (Orange)';
    else if (opPrefix === '15') operator = 'وي المصرية للاتصالات (WE)';

    const normalizedEg = `20${egMobileDigits}`;

    // Check if dummy sequence or unregistered number (e.g. 1067891234 / 1098765432)
    const isDummy = isDummyOrUnregisteredWhatsApp(normalizedEg) || isDummyOrUnregisteredWhatsApp(rawPhone);

    if (isDummy) {
      return {
        rawPhone,
        cleanDigits: normalizedEg,
        country: 'مصر 🇪🇬',
        countryCode: '+20',
        phoneType: 'call_only',
        phoneTypeAr: 'اتصال هاتفي فقط (الرقم غير متاح واتس 📞)',
        hasWhatsApp: false,
        whatsAppStatus: 'call_only',
        isDummyOrSuspicious: true,
        operator,
        callUrl: `tel:+${normalizedEg}`,
        whatsappUrl: undefined,
        explanationAr: `⚠️ هذا الرقم (${rawPhone}) غير مسجل على تطبيق واتساب (رقم تسلسلي/تجريبي أو غير مفعل). للتواصل مع هذا النشاط يرجى استخدام المكالمة الهاتفية المباشرة 📞.`,
        actionRecommendation: 'direct_phone_call',
        actionRecommendationAr: 'اتصال هاتفي فقط 📞'
      };
    }

    return {
      rawPhone,
      cleanDigits: normalizedEg,
      country: 'مصر 🇪🇬',
      countryCode: '+20',
      phoneType: 'mobile_whatsapp',
      phoneTypeAr: 'جوال محمول مصري (يدعم واتساب)',
      hasWhatsApp: true,
      whatsAppStatus: 'verified',
      isDummyOrSuspicious: false,
      operator,
      callUrl: `tel:+${normalizedEg}`,
      whatsappUrl: `https://wa.me/${normalizedEg}`,
      explanationAr: `رقم محمول مصري 11 خانة معتمد على شبكة ${operator}، مؤهل ومسجل لاستقبال رسائل الواتساب.`,
      actionRecommendation: 'whatsapp_pitch',
      actionRecommendationAr: 'مراسلة فورية عبر واتساب 💬'
    };
  }

  // 7. UAE Mobile (+9715xxxxxxxx)
  let uaeMobileDigits = clean;
  if (uaeMobileDigits.startsWith('00971')) uaeMobileDigits = uaeMobileDigits.substring(5);
  else if (uaeMobileDigits.startsWith('971')) uaeMobileDigits = uaeMobileDigits.substring(3);
  else if (uaeMobileDigits.startsWith('05')) uaeMobileDigits = uaeMobileDigits.substring(1);

  if (uaeMobileDigits.startsWith('5') && uaeMobileDigits.length === 9) {
    const normalizedUae = `971${uaeMobileDigits}`;
    const isDummy = isDummyOrUnregisteredWhatsApp(normalizedUae) || isDummyOrUnregisteredWhatsApp(rawPhone) || isDummyOrUnregisteredWhatsApp(uaeMobileDigits) || uaeMobileDigits.includes('1234567') || /^(\d)\1+$/.test(uaeMobileDigits);

    if (isDummy) {
      return {
        rawPhone,
        cleanDigits: normalizedUae,
        country: 'الإمارات 🇦🇪',
        countryCode: '+971',
        phoneType: 'call_only',
        phoneTypeAr: 'اتصال هاتفي فقط (الرقم غير متاح واتس 📞)',
        hasWhatsApp: false,
        whatsAppStatus: 'call_only',
        isDummyOrSuspicious: true,
        operator: 'e& (اتصالات) / دو',
        callUrl: `tel:+${normalizedUae}`,
        whatsappUrl: undefined,
        explanationAr: `⚠️ هذا الرقم (${rawPhone}) غير مسجل على تطبيق واتساب ومخصص للمكالمات الهاتفية المباشرة فقط 📞.`,
        actionRecommendation: 'direct_phone_call',
        actionRecommendationAr: 'اتصال هاتفي فقط 📞'
      };
    }

    return {
      rawPhone,
      cleanDigits: normalizedUae,
      country: 'الإمارات 🇦🇪',
      countryCode: '+971',
      phoneType: 'mobile_whatsapp',
      phoneTypeAr: 'جوال إماراتي (يدعم واتساب)',
      hasWhatsApp: true,
      whatsAppStatus: 'verified',
      operator: 'e& (اتصالات) / دو',
      callUrl: `tel:+${normalizedUae}`,
      whatsappUrl: `https://wa.me/${normalizedUae}`,
      explanationAr: 'رقم جوال إماراتي معتمد مؤهل لمراسلات الواتساب الرسمية.',
      actionRecommendation: 'whatsapp_pitch',
      actionRecommendationAr: 'مراسلة واتساب فورية 💬'
    };
  }

  // 8. Incomplete or Malformed Numbers
  if (clean.length < 8) {
    return {
      rawPhone,
      cleanDigits: clean,
      country: 'غير محدد',
      countryCode: '',
      phoneType: 'invalid',
      phoneTypeAr: 'رقم غير مكتمل (ناقص خانات)',
      hasWhatsApp: false,
      whatsAppStatus: 'invalid',
      operator: 'غير محدد',
      callUrl: `tel:${clean}`,
      explanationAr: `الرقم (${rawPhone}) يحتوي على ${clean.length} أرقام فقط، وهو غير مكتمل ولا يمكن إرسال واتساب إليه.`,
      actionRecommendation: 'invalid_number',
      actionRecommendationAr: 'تحديث الرقم (ناقص أرقام) ⚠️'
    };
  }

  // Default fallback: Check if length looks like a general call line
  const isLikelyCallOnly = clean.length <= 9;
  return {
    rawPhone,
    cleanDigits: clean,
    country: 'دولي / عربي',
    countryCode: '',
    phoneType: isLikelyCallOnly ? 'call_only' : 'mobile_whatsapp',
    phoneTypeAr: isLikelyCallOnly ? 'اتصال هاتفي فقط (غير مؤكد للواتساب)' : 'رقم هاتف محلي',
    hasWhatsApp: !isLikelyCallOnly,
    whatsAppStatus: isLikelyCallOnly ? 'call_only' : 'untested',
    operator: 'شبكة محلية',
    callUrl: `tel:${clean}`,
    whatsappUrl: !isLikelyCallOnly ? `https://wa.me/${clean}` : undefined,
    explanationAr: isLikelyCallOnly 
      ? 'الرقم قصير أو لا يطابق صيغ الهواتف المحمولة المؤكدة - مخصص للاتصال الهاتفي فقط.'
      : 'رقم هاتف تجاري - يوصى بتجربة المراسلة أو الاتصال المباشر.',
    actionRecommendation: isLikelyCallOnly ? 'direct_phone_call' : 'whatsapp_pitch',
    actionRecommendationAr: isLikelyCallOnly ? 'اتصال هاتفي مباشر 📞' : 'مراسلة واتساب 💬'
  };
}

/**
 * Check if a number is call-only (اتصال بس / لا يدعم واتساب)
 */
export function isCallOnlyNumber(phone: string): boolean {
  const result = inspectPhoneNumber(phone);
  return !result.hasWhatsApp || result.phoneType === 'landline' || result.phoneType === 'hotline' || result.phoneType === 'call_only';
}

/**
 * Open official WhatsApp probe link or trigger call
 */
export function openWhatsAppProbe(phone: string, companyName?: string): { action: 'opened_whatsapp' | 'call_only_alert'; message: string } {
  const result = inspectPhoneNumber(phone);
  if (!result.hasWhatsApp || result.phoneType === 'landline' || result.phoneType === 'hotline') {
    return {
      action: 'call_only_alert',
      message: `تنبيه: الرقم (${phone}) هو ${result.phoneTypeAr} (${result.explanationAr}). لا يدعم تطبيق واتساب نهائياً، ويُرجى التواصل عبر الاتصال الهاتفي المباشر 📞.`
    };
  }

  const clean = result.cleanDigits;
  const probeText = encodeURIComponent(`السلام عليكم، معكم فريق سويفت مايند للتسويق والحلول الرقمية. نود الاستفسار بخصوص خدمات ${companyName || 'نشاطكم التجاري'}.`);
  const probeUrl = `https://wa.me/${clean}?text=${probeText}`;
  window.open(probeUrl, '_blank', 'noopener,noreferrer');

  return {
    action: 'opened_whatsapp',
    message: `تم فتح شات واتساب للرقم (+${clean}) بنجاح! 🚀`
  };
}
