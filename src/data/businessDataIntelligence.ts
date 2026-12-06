import { BusinessLeadItem } from '../types';

export const INITIAL_BUSINESS_LEADS: BusinessLeadItem[] = [
  {
    id: 'biz-1',
    companyName: 'شركة الخليج للحلول اللوجستية والتوريدات',
    phone: '+96598412793',
    email: 'info@gulf-logistics.kw',
    ownerOrManagerName: 'م. فهد السالم',
    address: 'شارع تونس، مجمع الأمل، حولي',
    country: 'الكويت',
    city: 'حولي',
    website: undefined,
    socialLinks: {
      facebook: 'https://facebook.com/gulflogistics.kw',
      instagram: 'https://instagram.com/gulf_logistics_kw',
      linkedin: 'https://linkedin.com/company/gulf-logistics',
      googleMaps: 'https://maps.google.com/?q=Gulf+Logistics+Hawally'
    },
    industry: 'خدمات لوجستية وتوريدات',
    businessSize: 'متوسطة',
    rating: 4.6,
    reviewsCount: 38,
    servicesAndProducts: ['شحن بري وبحري', 'تخليص جمركي', 'تخزين مبرد', 'توزيع محلي'],
    pricingRange: 'عقود شهرية وسنوية',
    source: 'google_maps',
    sourceName: 'خرائط Google وملفات الأعمال',
    isVerified: true,
    isDuplicate: false,
    leadScore: 95,
    recommendedServices: ['seo', 'geo', 'web_design'],
    extractedAt: '2026-08-19'
  },
  {
    id: 'biz-2',
    companyName: 'مجموعة النخبة للاستشارات القانونية والتحكيم',
    phone: '+96599381642',
    email: 'contact@al-nokhba-law.com',
    ownerOrManagerName: 'المحامي عبد الرحمن الشمري',
    address: 'برج الراية، الدور 18، العاصمة',
    country: 'الكويت',
    city: 'مدينة الكويت',
    website: undefined,
    socialLinks: {
      instagram: 'https://instagram.com/nokhba_law',
      linkedin: 'https://linkedin.com/in/al-nokhba-law',
      googleMaps: 'https://maps.google.com/?q=Al+Nokhba+Law+Kuwait'
    },
    industry: 'محاماة واستشارات قانونية',
    businessSize: 'كبرى',
    rating: 4.9,
    reviewsCount: 72,
    servicesAndProducts: ['تأسيس شركات', 'تحكيم تجاري', 'عقود واستشارات ضريبية', 'قضايا عقارية'],
    pricingRange: 'استشارات بالساعة / عقود سنوية',
    source: 'business_directory',
    sourceName: 'دليل الشركات وغرفة التجارة الكويتية',
    isVerified: true,
    isDuplicate: false,
    leadScore: 92,
    recommendedServices: ['seo', 'geo', 'social_media'],
    extractedAt: '2026-08-18'
  },
  {
    id: 'biz-3',
    companyName: 'أكاديمية ديسكفري للغات وتكنولوجيا المعلومات',
    phone: '+201095247183',
    email: 'admissions@discovery-edu.eg',
    ownerOrManagerName: 'د. هاني ممدوح',
    address: 'شارع التسعين الشمالي، التجمع الخامس',
    country: 'مصر',
    city: 'القاهرة الجديدة',
    website: undefined,
    socialLinks: {
      facebook: 'https://facebook.com/discoveryedu.eg',
      instagram: 'https://instagram.com/discovery_edu',
      tiktok: 'https://tiktok.com/@discovery_edu',
      googleMaps: 'https://maps.google.com/?q=Discovery+Academy+New+Cairo'
    },
    industry: 'تعليم وتدريب وتطوير مهارات',
    businessSize: 'متوسطة',
    rating: 4.4,
    reviewsCount: 115,
    servicesAndProducts: ['دورات برمجة للأطفال', 'لغات أجنبية', 'إعداد الـ IELTS', 'ذكاء اصطناعي'],
    pricingRange: '1,500 - 4,500 ج.م للكورس',
    source: 'social_media' as any,
    sourceName: 'منصات السوشيال ميديا وإعلانات ميتا',
    isVerified: true,
    isDuplicate: false,
    leadScore: 89,
    recommendedServices: ['social_media', 'geo', 'web_design'],
    extractedAt: '2026-08-17'
  },
  {
    id: 'biz-4',
    companyName: 'مجمع عيادات بيوتي كير لطب وجراحة التجميل',
    phone: '+96594821639',
    email: 'info@beautycare-kw.com',
    ownerOrManagerName: 'د. ليلى المطيري',
    address: 'شارع سالم المبارك، السالمية',
    country: 'الكويت',
    city: 'حولي',
    website: undefined,
    socialLinks: {
      instagram: 'https://instagram.com/beautycare_kw',
      tiktok: 'https://tiktok.com/@beautycare_kw',
      googleMaps: 'https://maps.google.com/?q=Beauty+Care+Salmiya'
    },
    industry: 'مراكز طبية وتجميل وعلاج طبيعي',
    businessSize: 'متوسطة',
    rating: 4.8,
    reviewsCount: 190,
    servicesAndProducts: ['عناية بالبشرة', 'ليزر', 'ابتسامة هوليود', 'نحت القوام'],
    pricingRange: 'باقات طبية متنوعة',
    source: 'google_maps',
    sourceName: 'خرائط Google - الكويت',
    isVerified: true,
    isDuplicate: false,
    leadScore: 96,
    recommendedServices: ['geo', 'seo', 'social_media'],
    extractedAt: '2026-08-19'
  },
  {
    id: 'biz-5',
    companyName: 'شركة الإسكندرية الحديثة للمقاولات والتشطيبات الفاخرة',
    phone: '+201228491763',
    email: 'sales@alex-modern-decor.com',
    ownerOrManagerName: 'م. مصطفى الشاذلي',
    address: 'طريق الحرية، لوران، الإسكندرية',
    country: 'مصر',
    city: 'الإسكندرية',
    website: undefined,
    socialLinks: {
      facebook: 'https://facebook.com/alexdecor.eg',
      instagram: 'https://instagram.com/alex_modern_decor',
      googleMaps: 'https://maps.google.com/?q=Alex+Modern+Decor+Loran'
    },
    industry: 'مقاولات وديكور وتشطيبات',
    businessSize: 'متوسطة',
    rating: 4.5,
    reviewsCount: 42,
    servicesAndProducts: ['تصميم داخلي', 'تشطيب شقق وفلل', 'أعمال ألوميتال وزجاج', 'أثاث مكتبي'],
    pricingRange: 'تبدأ من 4,000 ج.م للمتر',
    source: 'yellow_pages',
    sourceName: 'Yellow Pages وأدلة الشركات المصرية',
    isVerified: true,
    isDuplicate: false,
    leadScore: 91,
    recommendedServices: ['seo', 'geo', 'web_design'],
    extractedAt: '2026-08-16'
  },
  {
    id: 'biz-6',
    companyName: 'سلسلة مطاعم وشاورما كويت أورجينال',
    phone: '+96597148290',
    email: 'mgmt@kuwait-original.com',
    ownerOrManagerName: 'أحمد العنزي',
    address: 'شارع الخليج العربي، الشويخ',
    country: 'الكويت',
    city: 'العاصمة',
    website: undefined,
    socialLinks: {
      instagram: 'https://instagram.com/kuwait_original_food',
      tiktok: 'https://tiktok.com/@kuwait_original'
    },
    industry: 'مطاعم وكافيهات وأغذية',
    businessSize: 'كبرى',
    rating: 4.7,
    reviewsCount: 410,
    servicesAndProducts: ['وجبات سريعة', 'شاورما لحم ودجاج', 'تجهيز حفلات وبوفيهات'],
    pricingRange: 'أسعار متوسطة',
    source: 'classifieds',
    sourceName: 'منصات الأنشطة التجارية والإعلانات',
    isVerified: true,
    isDuplicate: false,
    leadScore: 88,
    recommendedServices: ['geo', 'social_media', 'web_design'],
    extractedAt: '2026-08-15'
  },
  {
    id: 'biz-7',
    companyName: 'براند فيفث أفينيو للأزياء والمجوهرات الفاخرة',
    phone: '+971508249163',
    email: 'vip.fifthavenue.dubai@gmail.com',
    ownerOrManagerName: 'سارة القاسمي',
    address: 'سيتي ووك، الوصل، دبي',
    country: 'الإمارات',
    city: 'دبي',
    website: undefined,
    socialLinks: {
      instagram: 'https://instagram.com/fifthavenue_dubai',
      tiktok: 'https://tiktok.com/@fifthavenue_dubai',
      facebook: 'https://facebook.com/fifthavenuedubai'
    },
    industry: 'تجارة إلكترونية وموضة وتجزئة',
    businessSize: 'متوسطة',
    rating: 4.9,
    reviewsCount: 88,
    servicesAndProducts: ['عبايات خليجية فاخرة', 'إكسسوارات ومجوهرات', 'حقائب يد'],
    pricingRange: 'فئات VIP فاخرة',
    source: 'web_search',
    sourceName: 'محركات البحث والمتاجر الإلكترونية',
    isVerified: true,
    isDuplicate: false,
    leadScore: 94,
    recommendedServices: ['social_media', 'seo', 'web_design'],
    extractedAt: '2026-08-18'
  },
  {
    id: 'biz-8',
    companyName: 'شركة الرياض للحلول البرمجية والتحول الرقمي',
    phone: '+966558419273',
    email: 'partners@riyadh-cloud.sa',
    ownerOrManagerName: 'م. خالد الدوسري',
    address: 'طريق الملك فهد، حي العليا، الرياض',
    country: 'السعودية',
    city: 'الرياض',
    website: undefined,
    socialLinks: {
      linkedin: 'https://linkedin.com/company/riyadh-cloud-sa',
      facebook: 'https://facebook.com/riyadhcloud'
    },
    industry: 'تقنية معلومات وبرمجيات',
    businessSize: 'كبرى',
    rating: 4.8,
    reviewsCount: 65,
    servicesAndProducts: ['تطبيقات جوال', 'أنظمة ERP السحابية', 'أمن سيبراني', 'حلول الفوترة الإلكترونية'],
    pricingRange: 'مشاريع مؤسسية',
    source: 'business_directory',
    sourceName: 'دليل الشركات السعودية - الرياض',
    isVerified: true,
    isDuplicate: false,
    leadScore: 93,
    recommendedServices: ['seo', 'geo', 'digital_marketing'],
    extractedAt: '2026-08-19'
  }
];

export const TARGET_COUNTRIES_DATA = [
  {
    id: 'kuwait',
    name: 'الكويت 🇰🇼',
    code: 'KW',
    cities: ['حولي', 'العاصمة', 'الفروانية', 'الأحمدي', 'الجهراء', 'مبارك الكبير'],
    activeBusinessEstimate: '45,000+ نشاط مسجل',
    topSectors: ['شركات ومكاتب استشارات', 'عيادات ومراكز طبية', 'مطاعم وتغذية', 'مقاولات وديكور', 'خدمات لوجستية'],
    primaryOpportunity: 'الظهور في بحث الذكاء الاصطناعي (GEO) وخرائط جوجل محلياً'
  },
  {
    id: 'egypt',
    name: 'مصر 🇪🇬',
    code: 'EG',
    cities: ['القاهرة', 'الجيزة', 'الإسكندرية', 'طنطا والغربية', 'المنصورة', 'دمنهور والبحيرة'],
    activeBusinessEstimate: '180,000+ نشاط تجاري',
    topSectors: ['مقاولات وتشطيبات', 'أكاديميات وتعليم', 'عيادات وأطباء', 'مصانع وتوريدات', 'متاجر تجزئة'],
    primaryOpportunity: 'إدارة السوشيال ميديا وتطوير المتاجر وتصدر نتائج Google SEO'
  },
  {
    id: 'saudi',
    name: 'السعودية 🇸🇦',
    code: 'SA',
    cities: ['الرياض', 'جدة', 'الدمام والخبر', 'مكة المكرمة', 'المدينة المنورة'],
    activeBusinessEstimate: '220,000+ منشأة تجارية',
    topSectors: ['تقنية وسحابة', 'مقاولات وعقارات', 'سياحة وترفيه', 'مطاعم وكافيهات', 'استشارات'],
    primaryOpportunity: 'حملات النمو الشاملة، السيو المؤسسي وGEO'
  },
  {
    id: 'uae',
    name: 'الإمارات 🇦🇪',
    code: 'AE',
    cities: ['دبي', 'أبوظبي', 'الشارقة', 'عجمان', 'رأس الخيمة'],
    activeBusinessEstimate: '90,000+ شركة ونشاط',
    topSectors: ['تجارة إلكترونية وفاشون', 'عقارات فاخرة', 'استشارات دولية', 'سياحة وضيافة'],
    primaryOpportunity: 'إعلانات السوشيال ميديا عالية التحويل وتطوير مواقع الويب الاحترافية'
  }
];

export const BUSINESS_INDUSTRIES = [
  'كل القطاعات',
  'شركات لوجستية وتوريدات',
  'محاماة واستشارات قانونية ومالية',
  'مراكز طبية وعيادات وتجميل',
  'مقاولات وديكور وتشطيبات',
  'تعليم وأكاديميات وتدريب',
  'مطاعم وكافيهات وأغذية',
  'تجارة إلكترونية وموضة وتجزئة',
  'تقنية معلومات وبرمجيات وأنظمة ERP',
  'سيارات وخدمات وصيانة',
  'سياحة وفنادق وسفريات'
];

export const PUBLIC_EXTRACTION_SOURCES = [
  {
    id: 'google_maps',
    name: 'خرائط Google وملفات الأنشطة التجارية (Google Business Profiles)',
    desc: 'استخراج الأنشطة، التقييمات، أرقام الهواتف المعلنة، العناوين الجغرافية والموقع الإلكتروني.',
    icon: 'MapPin',
    reliability: '99.2%',
    speed: 'فائق السرعة (Real-time)',
    badge: 'الأكثر دقة'
  },
  {
    id: 'business_directory',
    name: 'أدلة الشركات وBusiness Directories وغرف التجارة',
    desc: 'بيانات الشركات المسجلة رسمياً، التخصصات، أرقام البدالة، والبريد الإلكتروني للشركات.',
    icon: 'Building2',
    reliability: '98.5%',
    speed: 'دفعات منظمة (Batch Sync)',
    badge: 'B2B موثق'
  },
  {
    id: 'classifieds',
    name: 'منصات العقارات والإعلانات التجارية المبوبة (OLX, OpenSooq, Haraj...)',
    desc: 'استخراج أصحاب الأنشطة، المعلنين التجاريين، عروض الأسعار وبيانات الاتصال المباشرة.',
    icon: 'Layers',
    reliability: '96.8%',
    speed: 'تحديث لحظي يومي',
    badge: 'تحديث مستمر'
  },
  {
    id: 'yellow_pages',
    name: 'Yellow Pages والمواقع والخدمات المحلية',
    desc: 'استخراج دقيق للأنشطة والمهن والحرف والمكاتب والشركات المحلية في كل محافظة ومدينة.',
    icon: 'Globe2',
    reliability: '97.4%',
    speed: 'قاعدة بيانات متكاملة',
    badge: 'تغطية واسعة'
  },
  {
    id: 'web_search',
    name: 'محركات البحث (Google Dorking) وفهارس الويب العامة',
    desc: 'استخراج عناوين المواقع، البريد الإلكتروني الرسمي، والروابط والصفحات التجارية على السوشيال.',
    icon: 'Search',
    reliability: '95.0%',
    speed: 'بحث معمق ومخصص',
    badge: 'Email & Social'
  }
];

export const SWIFT_MIND_SERVICE_PITCHES = {
  seo: {
    title: 'خدمات تحسين محركات البحث (SEO)',
    targetTag: 'تصدر نتائج بحث Google',
    color: 'from-blue-600 to-cyan-600',
    description: 'مساعدة الأنشطة التجارية على الظهور في الصفحة الأولى عند بحث العملاء عن خدماتهم.',
    whatsappPitch: (bizName: string, ownerName: string = '', city: string = '', sector: string = '') => {
      const nameGreet = ownerName ? `أهلاً بحضرتك أستاذ ${ownerName} 🌸` : `أهلاً بحضراتكم في ${bizName} 🌸`;
      return `${nameGreet}

فريق سويفت مايند للتسويق الرقمي بيمسي على حضراتكم.
لما عميل في ${city || 'منطقتكم'} يبحث على Google عن ${sector || 'خدماتكم'}… هل بيوصل لموقعكم مباشرة ولا بيروح لمنافسيكم؟ 👀

خدمتنا في الـ SEO بتضمن تصدر نشاطكم في النتائج الأولى وزيادة الزيارات المؤهلة والاتصالات المباشرة من عملاء جاهزين للشراء.

عندنا تحليل سريع ومجاني لفرص ظهور موقعكم حالياً، تحبوا نشارككم التقرير والتفاصيل هنا؟ 👌`;
    }
  },
  geo: {
    title: 'خدمات الظهور الجغرافي والذكاء الاصطناعي (GEO)',
    targetTag: 'تصدر ChatGPT & خرائط Google',
    color: 'from-amber-600 to-rose-600',
    description: 'الظهور في إجابات روبوتات الذكاء الاصطناعي (ChatGPT, Gemini, Perplexity) ونتائج الخرائط المحلية.',
    whatsappPitch: (bizName: string, ownerName: string = '', city: string = '', sector: string = '') => {
      const nameGreet = ownerName ? `حياك الله أستاذ ${ownerName} 🌸` : `مرحباً فريق ${bizName} 🌸`;
      return `${nameGreet}

اليوم العميل في ${city || 'السوق'} ما صار يبحث في محركات البحث التقليدية فقط، كثير صار يسأل أدوات الذكاء الاصطناعي مثل ChatGPT وتطبيقات الملاحة عن أفضل ${sector || 'الشركات والخدمات'}.

وهذا بالضبط دور خدمة الـ GEO من سويفت مايند: تهيئة نشاطكم للظهور الفوري في إجابات الـ AI وترشيحات الخرائط الأولى.

جهزنا لحضراتكم تحليل أولي لفرص ظهور نشاطكم عبر الـ GEO والذكاء الاصطناعي، هل تحبوا نرسله لكم على الواتساب؟ 👌`;
    }
  },
  web_design: {
    title: 'تصميم وتطوير المواقع والمتاجر الإلكترونية',
    targetTag: 'مواقع سريعة متوافقة مع الجوال والمبيعات',
    color: 'from-indigo-600 to-purple-600',
    description: 'بناء مواقع تعريفية ومتاجر متطورة تعكس قوة البراند وتضاعف معدل تحويل الزوار إلى عملاء.',
    whatsappPitch: (bizName: string, ownerName: string = '', city: string = '', sector: string = '') => {
      const nameGreet = ownerName ? `أهلاً بك أستاذ ${ownerName} 🌸` : `تحياتنا لفريق عمل ${bizName} 🌸`;
      return `${nameGreet}

الموقع الإلكتروني هو واجهة نشاطكم الأولى وثقة عميلكم قبل أي تعاقد!
في سويفت مايند نصمم ونطور مواقع ومتاجر إلكترونية فائقة السرعة، متوافقة 100% مع الجوال ومجهزة بالسيو ومعدلات التحويل العالية.

حابين نرسل لكم سابقة أعمالنا في قطاع ${sector || 'الشركات'} مع عرض تصميم الموقع الخاص بنشاطكم؟ 👌`;
    }
  },
  social_media: {
    title: 'إدارة السوشيال ميديا والإعلانات الممولة',
    targetTag: 'محتوى جذاب + Reels + حملات استهداف دقيقة',
    color: 'from-pink-600 to-rose-600',
    description: 'صناعة المحتوى المرئي، تصاميم البراند، وإدارة الحملات الإعلانية الممولة على ميتا وإنستجرام وتيك توك.',
    whatsappPitch: (bizName: string, ownerName: string = '', city: string = '', sector: string = '') => {
      const nameGreet = ownerName ? `أهلاً بحضرتك يا أستاذ ${ownerName} 🌸` : `أهلاً بكم في ${bizName} 🌸`;
      return `${nameGreet}

حابين تضاعفوا تفاعل ومبيعات نشاطكم على منصات التواصل (Instagram, Facebook, TikTok)؟
في سويفت مايند نوفر إدارة متكاملة تشمل: صناعة محتوى Reels وتصاميم الهوية + إدارة الحملات الممولة بأعلى عائد استثمار (ROAS).

جاهزين نرسل لحضراتكم نماذج حملاتنا الناجحة وباقات الإدارة المتاحة لهذا الشهر، تحبوا نرسلها لحضراتكم؟ 👌`;
    }
  },
  digital_marketing: {
    title: 'باقة النمو الشاملة للتسويق الرقمي للشركات',
    targetTag: 'منظومة تسويق رقمي 360 درجة',
    color: 'from-emerald-600 to-teal-600',
    description: 'حل متكامل يجمع السيو، الجيو، السوشيال ميديا، تصميم الموقع، وأتمتة المبيعات للأنشطة الرائدة.',
    whatsappPitch: (bizName: string, ownerName: string = '', city: string = '', sector: string = '') => {
      const nameGreet = ownerName ? `تحياتنا أستاذ ${ownerName} 🌸` : `أهلاً بفريق عمل ${bizName} 🌸`;
      return `${nameGreet}

نقدم لكم من شركة سويفت مايند باقة النمو التسويقي الشاملة للشركات والأنشطة في ${city || 'المنطقة'}:
(تطوير الموقع + تصدر بحث Google وChatGPT + إدارة السوشيال ميديا وحملات المبيعات).

يسعدنا إرسال دراسة جدوى تسويقية مختصرة لنشاطكم مع تفاصيل الباقة، هل نرسلها لحضراتكم هنا؟ 👌`;
    }
  }
};
