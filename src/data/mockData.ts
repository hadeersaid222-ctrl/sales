import { 
  Lead, 
  SalesAgent, 
  WhatsAppTemplate, 
  Campaign, 
  AudienceList, 
  ActivityLog,
  ProductUnit,
  ConnectedAccount,
  GooglePlaceResult
} from '../types';

export const initialSalesAgents: SalesAgent[] = [
  {
    id: 'agent-1',
    name: 'مصطفى سالم',
    role: 'استشاري SEO & GEO وتطوير الأعمال',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    phone: '+201013917789',
    email: 'mostafa.salem@swiftmind.agency',
    activeLeadsCount: 42,
    conversionRate: 28.5,
    dealsWonCount: 34
  },
  {
    id: 'agent-2',
    name: 'سارة منصور',
    role: 'أخصائية إدارة السوشيال ميديا والإعلانات الممولة',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    phone: '+201200984712',
    email: 'sara.mansour@swiftmind.agency',
    activeLeadsCount: 38,
    conversionRate: 31.2,
    dealsWonCount: 29
  },
  {
    id: 'agent-3',
    name: 'أحمد سامح',
    role: 'مهندس تصميم وتطوير المواقع والمتاجر',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    phone: '+201095846123',
    email: 'ahmed.sameh@swiftmind.agency',
    activeLeadsCount: 31,
    conversionRate: 24.8,
    dealsWonCount: 22
  },
  {
    id: 'agent-4',
    name: 'ريم الفيشاوي',
    role: 'منسقة متابعة العملاء وعروض السيو والذكاء الاصطناعي',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    phone: '+201147852369',
    email: 'reem.el@swiftmind.agency',
    activeLeadsCount: 25,
    conversionRate: 22.0,
    dealsWonCount: 18
  }
];

export const initialLeads: Lead[] = [
  {
    id: 'lead-1',
    facebookId: '10000219291950',
    name: 'أسامة منصور (شركة الخليج للخدمات)',
    phone: '+201021912895',
    email: 'osama.mansour@al-khaleej.com',
    gender: 'male',
    location: 'الكويت / حولي',
    governorate: 'الكويت',
    relationship: 'متزوج',
    work: 'الرئيس التنفيذي - شركة الخليج للخدمات اللوجستية',
    interest: 'خدمات SEO + GEO وتصدر نتائج بحث الكويت وChatGPT',
    budget: '750 د.ك / شهر',
    leadScore: 94,
    qualityTier: 'hot',
    source: 'google_maps',
    status: 'negotiating',
    serviceType: 'seo_geo',
    assignedSalesId: 'agent-1',
    assignedSalesName: 'مصطفى سالم',
    lastContactDate: '2026-08-16', // 4 days ago -> OVERDUE (Needs follow-up alert!)
    lastActivityDate: '2026-08-16',
    nextFollowUpDate: '2026-08-21',
    createdAt: '2026-08-14',
    interactionSnippet: 'مهتم جداً بتصدر نتائج البحث في الكويت والظهور في إجابات ChatGPT، لكن مر 4 أيام بدون تحديث ومطلوب إرسال التحليل السريع.',
    consentOptIn: true,
    dealValue: 75000,
    notes: [
      {
        id: 'n1',
        author: 'مصطفى سالم',
        text: 'العميل مهتم بخدمات سيو وجيو في الكويت، طلب إرسال تحليل سريع لموقع الشركة وفرص الظهور.',
        createdAt: '2026-08-16 14:30',
        tag: 'مكالمة هاتفية'
      }
    ]
  },
  {
    id: 'lead-2',
    facebookId: '100010196341708',
    name: 'رحاب عبد العزيز (براند فاشون ومستحضرات)',
    phone: '+201270061478',
    email: 'rehab.aziz92@fashion.eg',
    gender: 'female',
    location: 'القاهرة الجديدة، مصر',
    governorate: 'القاهرة',
    relationship: 'متزوجة',
    work: 'مؤسسة علامة تجارية للأزياء',
    interest: 'إدارة وتصاميم السوشيال ميديا وحملات Reels وإعلانات ممولة',
    budget: '25,000 ج.م / شهر',
    leadScore: 89,
    qualityTier: 'hot',
    source: 'meta_lead_ads',
    status: 'contacted',
    serviceType: 'social_media',
    assignedSalesId: 'agent-2',
    assignedSalesName: 'سارة منصور',
    lastContactDate: '2026-08-15', // 5 days ago -> OVERDUE (Needs follow-up alert!)
    lastActivityDate: '2026-08-15',
    nextFollowUpDate: '2026-08-20',
    createdAt: '2026-08-12',
    interactionSnippet: 'سجلت عبر إعلان فيسبوك وترغب في استلام نماذج المحتوى وباقات السوشيال ميديا، ولم تتلقى متابعة منذ 5 أيام.',
    consentOptIn: true,
    dealValue: 30000,
    notes: [
      {
        id: 'n2',
        author: 'سارة منصور',
        text: 'تم إرسال التعريف المبدئي، وبحاجة لمتابعة العرض وسابقة الأعمال.',
        createdAt: '2026-08-15 11:15',
        tag: 'عرض باقة'
      }
    ]
  },
  {
    id: 'lead-3',
    facebookId: '100003290037109',
    name: 'لؤي مراد (متجر تيك زون)',
    phone: '+201202233599',
    email: 'loie.m@techzone.eg',
    gender: 'male',
    location: 'الإسكندرية، مصر',
    governorate: 'الإسكندرية',
    relationship: 'أعزب',
    work: 'مدير التجارة الإلكترونية',
    interest: 'تصميم متجر إلكتروني احترافي + تهيئة SEO محلي',
    budget: '45,000 ج.م',
    leadScore: 92,
    qualityTier: 'hot',
    source: 'csv_import',
    status: 'won',
    serviceType: 'web_design',
    assignedSalesId: 'agent-3',
    assignedSalesName: 'أحمد سامح',
    lastContactDate: '2026-08-19',
    lastActivityDate: '2026-08-19',
    createdAt: '2026-08-10',
    interactionSnippet: 'تم التعاقد لتصميم الموقع والربط مع خدمات سويفت مايند بنجاح.',
    consentOptIn: true,
    dealValue: 45000,
    notes: [
      {
        id: 'n3',
        author: 'أحمد سامح',
        text: 'تم إتمام التعاقد وبدء تصميم الموقع وتهيئة خريطة السيو.',
        createdAt: '2026-08-19 16:45',
        tag: 'إغلاق الصفقة'
      }
    ]
  },
  {
    id: 'lead-4',
    facebookId: '100001418943682',
    name: 'أندرو نسيم (شركة النقاء للتوريدات)',
    phone: '+201281907735',
    email: 'andrew.nessem@alnaqaa.com',
    gender: 'male',
    location: 'الإسكندرية، مصر',
    governorate: 'الإسكندرية',
    interest: 'خدمة السيو والجيو (SEO + GEO) للظهور في بحث جوجل ومحركات الذكاء الاصطناعي',
    budget: '18,000 ج.م / شهر',
    leadScore: 78,
    qualityTier: 'warm',
    source: 'facebook_post',
    status: 'review_queue',
    serviceType: 'seo_geo',
    assignedSalesId: 'agent-1',
    assignedSalesName: 'مصطفى سالم',
    lastContactDate: '2026-08-14', // 6 days ago -> OVERDUE
    lastActivityDate: '2026-08-14',
    createdAt: '2026-08-14',
    interactionSnippet: 'كتب تعليق: "هل السيو بيخلينا نطلع أول نتيجة لما حد يسأل ChatGPT عن شركات التوريد بمصر؟"',
    consentOptIn: true,
    dealValue: 22000,
    notes: []
  },
  {
    id: 'lead-5',
    facebookId: '100001219808882',
    name: 'محمد غزال (مجموعة غزال للمقاولات)',
    phone: '+201117609006',
    email: 'm.ghazal@ghazal-group.com',
    gender: 'male',
    location: 'طنطا، الغربية',
    governorate: 'الغربية',
    relationship: 'متزوج',
    work: 'المدير العام',
    interest: 'باقة النمو الشاملة (تصميم موقع + إدارة سوشيال + سيو وجيو)',
    budget: '60,000 ج.م',
    leadScore: 92,
    qualityTier: 'hot',
    source: 'page_engagement',
    status: 'negotiating',
    serviceType: 'general_digital_marketing',
    assignedSalesId: 'agent-1',
    assignedSalesName: 'مصطفى سالم',
    lastContactDate: '2026-08-19', // 1 day ago -> Active
    lastActivityDate: '2026-08-19',
    nextFollowUpDate: '2026-08-21',
    createdAt: '2026-08-17',
    interactionSnippet: 'طلب استشارة لباقة تسويق شاملة لشركته وتحديث الهوية الرقمية والموقع.',
    consentOptIn: true,
    dealValue: 60000,
    notes: []
  },
  {
    id: 'lead-6',
    facebookId: '100005762053588',
    name: 'سماح يحيى (مركز أورا التعليمي)',
    phone: '+201224343152',
    email: 'samah.yahya@aura-edu.com',
    gender: 'female',
    location: 'الإسكندرية، مصر',
    governorate: 'الإسكندرية',
    relationship: 'متزوجة',
    work: 'مديرة الأكاديمية',
    interest: 'حملات إعلانات ممولة على الفيسبوك وإنستجرام لاستهداف أولياء الأمور',
    budget: '15,000 ج.م / شهر',
    leadScore: 70,
    qualityTier: 'warm',
    source: 'csv_import',
    status: 'new',
    serviceType: 'social_media',
    assignedSalesId: 'agent-2',
    assignedSalesName: 'سارة منصور',
    lastContactDate: '2026-08-16', // 4 days ago -> OVERDUE
    lastActivityDate: '2026-08-16',
    createdAt: '2026-08-16',
    interactionSnippet: 'تسجيل جديد ترغب في بدء حملة إعلانية قبل الموسم الدراسي، لم يتم التواصل معها بعد.',
    consentOptIn: true,
    dealValue: 15000,
    notes: []
  },
  {
    id: 'lead-7',
    facebookId: '10000109548480',
    name: 'د. عصام غالب (مجمع عيادات الشفاء)',
    phone: '+201090950856',
    email: 'essam.ghalep@alshifa-clinics.com',
    gender: 'male',
    location: 'دمنهور، البحيرة',
    governorate: 'البحيرة',
    work: 'طبيب استشاري ورئيس المجمع',
    interest: 'تصدر نتائج خرائط Google المحلية (GEO) في البحيرة والإسكندرية',
    budget: '20,000 ج.م / شهر',
    leadScore: 88,
    qualityTier: 'hot',
    source: 'google_maps',
    status: 'meeting_scheduled',
    serviceType: 'seo_geo',
    assignedSalesId: 'agent-1',
    assignedSalesName: 'مصطفى سالم',
    lastContactDate: '2026-08-19',
    lastActivityDate: '2026-08-19',
    createdAt: '2026-08-17',
    interactionSnippet: 'تم الاتفاق على جلسة زووم لشرح خطة تهيئة خرائط جوجل والـ Local SEO للعيادات.',
    consentOptIn: true,
    dealValue: 24000,
    notes: []
  },
  {
    id: 'lead-8',
    name: 'مكتب الصفوة للاستشارات والتجارة',
    phone: '+201004569812',
    email: 'info@alsafwa-agency.com',
    gender: 'male',
    location: 'الكويت / العاصمة',
    governorate: 'الكويت',
    work: 'مكتب استشارات تجارية',
    interest: 'حملة SEO + GEO في الكويت والظهور في ChatGPT وGoogle',
    budget: '600 د.ك / شهر',
    leadScore: 85,
    qualityTier: 'hot',
    source: 'google_maps',
    status: 'contacted',
    serviceType: 'seo_geo',
    assignedSalesId: 'agent-4',
    assignedSalesName: 'ريم الفيشاوي',
    lastContactDate: '2026-08-15', // 5 days ago -> OVERDUE (Needs follow-up alert!)
    lastActivityDate: '2026-08-15',
    createdAt: '2026-08-15',
    interactionSnippet: 'طلب مقارنة بين نتائج السيو التقليدي والـ GEO وظهور الذكاء الاصطناعي، ولم يتم إرسال المتابعة.',
    consentOptIn: true,
    dealValue: 60000,
    notes: []
  }
];

export const initialGooglePlaces: GooglePlaceResult[] = [
  {
    id: 'gp-1',
    name: 'مكتب المروة للاستشارات والتطوير العقاري',
    category: 'شركة عقارات',
    phone: '+201019882233',
    rating: 4.8,
    reviewsCount: 142,
    address: 'شارع فؤاد، محطة الرمل، الإسكندرية',
    city: 'الإسكندرية',
    website: 'https://almarwa-realestate.com',
    googleMapsUrl: 'https://maps.google.com/?q=El+Marwa+Real+Estate+Alexandria',
    isOpenNow: true,
    hasWhatsApp: true,
    phoneType: 'mobile_whatsapp',
    whatsAppStatus: 'verified',
    recommendedService: 'إدارة السوشيال ميديا وحملات Lead Generation',
    estimatedDealValue: 18000,
    dealCurrency: 'ج.م / شهر'
  },
  {
    id: 'gp-2',
    name: 'مركز النور التخصصي لطب وجراحة العيون',
    category: 'مركز طبي / عيادات',
    phone: '+2035824910',
    rating: 4.9,
    reviewsCount: 289,
    address: 'طريق الجيش، لوران، الإسكندرية',
    city: 'الإسكندرية',
    website: 'https://alnoor-eye-clinic.com',
    googleMapsUrl: 'https://maps.google.com/?q=Al+Noor+Eye+Center+Alexandria',
    isOpenNow: true,
    hasWhatsApp: false,
    phoneType: 'landline',
    whatsAppStatus: 'call_only',
    callOnlyReason: 'خط أرضي إسكندرية (03) - مخصص للحجوزات الهاتفية واستقبال المرضى ولا يدعم واتساب.',
    recommendedService: 'نظام حجز مواعيد إلكتروني وسيو خرائط GEO للعيادات',
    estimatedDealValue: 16500,
    dealCurrency: 'ج.م / شهر'
  },
  {
    id: 'gp-3',
    name: 'شركة الإسكندرية الدولية للمقاولات والمصاعد',
    category: 'مقاولات عامة',
    phone: '+201124859632',
    rating: 4.6,
    reviewsCount: 88,
    address: 'شارع 14 مايو، سموحة، الإسكندرية',
    city: 'الإسكندرية',
    website: 'https://alex-elevators-contracting.com',
    googleMapsUrl: 'https://maps.google.com/?q=Alex+Elevators+Semouha',
    isOpenNow: true,
    hasWhatsApp: true,
    phoneType: 'mobile_whatsapp',
    whatsAppStatus: 'verified',
    recommendedService: 'تطوير موقع بورتفوليو احترافي 3D وحملات جوجل سيرش',
    estimatedDealValue: 35000,
    dealCurrency: 'ج.م'
  },
  {
    id: 'gp-4',
    name: 'مجموعة صيدليات الحياة الكبرى',
    category: 'سلسلة صيدليات',
    phone: '19742',
    rating: 4.7,
    reviewsCount: 310,
    address: 'شارع جمال عبد الناصر، ميامي، الإسكندرية',
    city: 'الإسكندرية',
    website: 'https://alhayah-pharmacies.com',
    googleMapsUrl: 'https://maps.google.com/?q=Al+Hayah+Pharmacies+Alexandria',
    isOpenNow: true,
    hasWhatsApp: false,
    phoneType: 'hotline',
    whatsAppStatus: 'call_only',
    callOnlyReason: 'خط ساخن كول سنتر مختصر (19742) لطلب الأدوية والدليفري - اتصال هاتفي فقط.',
    recommendedService: 'متجر إلكتروني صيدلي وخدمة توصيل بالذكاء الاصطناعي',
    estimatedDealValue: 28000,
    dealCurrency: 'ج.م'
  },
  {
    id: 'gp-5',
    name: 'مكتب المستشار القانوني أحمد عبد الفتاح',
    category: 'استشارات قانونية',
    phone: '+201284917350',
    rating: 4.9,
    reviewsCount: 76,
    address: 'شارع سعد زغلول، المنشية، الإسكندرية',
    city: 'الإسكندرية',
    website: undefined,
    googleMapsUrl: 'https://maps.google.com/?q=Ahmed+Abdel+Fattah+Law+Firm',
    isOpenNow: true,
    hasWhatsApp: true,
    phoneType: 'mobile_whatsapp',
    whatsAppStatus: 'verified',
    recommendedService: 'تصميم موقع محاماة وتوثيق رسمي وظهور في محركات الذكاء الاصطناعي',
    estimatedDealValue: 15000,
    dealCurrency: 'ج.م'
  }
];

export const initialProducts: ProductUnit[] = [
  {
    id: 'prod-sm-1',
    title: 'باقة إدارة وتنمية السوشيال ميديا الاحترافية (Social Media Pro)',
    category: 'سوشيال ميديا وإعلانات',
    serviceType: 'social_media',
    description: 'إدارة شاملة لصفحات السوشيال ميديا مع صناعة محتوى احترافي وتصاميم وفيديوهات Reels وإعلانات ممولة مستهدفة.',
    targetAudience: 'الشركات، العيادات، المتاجر، والمكاتب الاستشارية',
    price: '18,500 ج.م',
    priceNum: 18500,
    period: 'شهرياً',
    deliveryTime: 'تفعيل فوري وخطة شهرية',
    status: 'popular',
    badge: 'الأكثر طلباً 🔥',
    image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&auto=format&fit=crop&q=80',
    features: [
      '20 تصميماً مخصصاً بهوية البراند + 8 فيديوهات Reels تفاعلية',
      'كتابة محتوى وسيناريوهات إبداعية تستهدف الجمهور الحقيقي',
      'إدارة وتوجيه الحملات الإعلانية الممولة (Meta + TikTok)',
      'الرد على الرسائل والتعليقات وتحويل المهتمين إلى مبيعات',
      'تقرير تحليلي شهري مفصل لمعدل الوصول ونمو التفاعل'
    ],
    whatsappPitch: 'مرحباً بك! بخصوص باقة إدارة وتنمية السوشيال ميديا من سويفت مايند، تشمل الباقة تصميمات احترافية، ريلز مبتكرة، إدارة إعلانات ممولة، ومتابعة نمو المبيعات شهرياً.',
    discountPrice: '15,500 ج.م (للعقود ربع السنوية)',
    deliverables: ['20 بوست وتصميم', '8 ريلز احترافي', 'خطة نشر أسبوعية', 'إدارة حملات ممولة']
  },
  {
    id: 'prod-web-1',
    title: 'تصميم وتطوير موقع إلكتروني تعريفي حديث (Corporate Web Engine)',
    category: 'تصميم مواقع ومتاجر',
    serviceType: 'web_dev',
    description: 'موقع ويب تعريفي فائق السرعة والعصرية يعكس هوية شركتك ويرفع ثقة العملاء ومعدل تحويل الزوار إلى مكالمات وصفقات.',
    targetAudience: 'الشركات والمؤسسات والأنشطة الخدمية والتجارية',
    price: '24,000 ج.م',
    priceNum: 24000,
    period: 'دفعة واحدة',
    deliveryTime: 'تسليم خلال 10 إلى 14 يوم عمل',
    status: 'featured',
    badge: 'تصميم مخصص 💻',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
    features: [
      'تصميم UI/UX حديث ومتوافق بالكامل مع جميع أحجام الشاشات والموبايل',
      'لوحة تحكم إدارية عربية سهلة لإدارة الخدمات والمقالات وتلقي الطلبات',
      'سرعة تحميل فائقة متوافقة مع معايير Google Core Web Vitals (95+)',
      'تهيئة أساسية لمحركات البحث (SEO-Ready) وسرعة الأرشفة في جوجل',
      'ربط مباشر مع زر الواتساب التفاعلي، نماذج الاتصال، وحسابات السوشيال'
    ],
    whatsappPitch: 'أهلاً بك! بخصوص باقة تصميم وتطوير المواقع من سويفت مايند: نصمم موقعاً عصرياً فائق السرعة يبرز خدماتك وتفاصيل نشاطك ويزيد من مصداقيتك ومبيعاتك.',
    discountPrice: '19,500 ج.م (لفترة محدودة)',
    deliverables: ['موقع كامل 5-8 صفحات', 'لوحة تحكم', 'دومين واستضافة سريعة سنة', 'شهادة أمان SSL']
  },
  {
    id: 'prod-store-1',
    title: 'تطوير متجر إلكتروني متكامل عالي التحويل (E-Commerce Ultra Store)',
    category: 'تصميم مواقع ومتاجر',
    serviceType: 'web_dev',
    description: 'متجر إلكتروني احترافي متكامل مجهز لبيع منتجاتك وتلقي الدفع والشحن وإعادة استهداف الزوار باحترافية.',
    targetAudience: 'تجار التجزئة، أصحاب العلامات التجارية، ومصنعي المنتجات',
    price: '36,000 ج.م',
    priceNum: 36000,
    period: 'دفعة واحدة',
    deliveryTime: 'تسليم خلال 14 إلى 21 يوم عمل',
    status: 'popular',
    badge: 'مبيعات مضاعفة 🛍️',
    image: 'https://images.unsplash.com/photo-1556742049-0a67e55722c3?w=600&auto=format&fit=crop&q=80',
    features: [
      'واجهة مستخدم احترافية وتجربة شراء سلسة بخطوات سريعة (One-Click Checkout)',
      'ربط جميع بوابات الدفع الإلكتروني (Visa, Mastercard, Meeza, KNET, Apple Pay)',
      'تكامل تلقائي مع شركات الشحن والتوصيل وطباعة البوليصات',
      'تثبيت بكسلات التتبع (Meta Pixel, TikTok Pixel, Google Analytics E-commerce)',
      'نظام إدارة المخزون، كوبونات الخصم، وتنبيهات السلات المتروكة التلقائية'
    ],
    whatsappPitch: 'مرحباً! نوفر لك متجر إلكتروني متكامل يشمل بوابات الدفع والشحن وبكسلات التتبع وسرعة خارقة لمضاعفة مبيعاتك عبر الإنترنت مع سويفت مايند.',
    discountPrice: '31,000 ج.م',
    deliverables: ['متجر إلكتروني متكامل', 'بوابات الدفع والشحن', 'لوحة تحكم للمخزون', 'تطبيق متوافق']
  },
  {
    id: 'prod-seo-1',
    title: 'تصدر نتائج بحث جوجل وخرائط الأعمال (Google SEO & Local Dominance)',
    category: 'سيو وجيو (SEO & GEO)',
    serviceType: 'seo_geo',
    description: 'خطة تحسين محركات البحث لتصدر الصفحة الأولى على جوجل في الكلمات الأكثر ربحية وتحسين ملف Google Business Profile.',
    targetAudience: 'المقاولات، العيادات، المكاتب القانونية، والمحلات المحلية',
    price: '16,000 ج.م',
    priceNum: 16000,
    period: 'شهرياً',
    deliveryTime: 'نتائج تبدأ خلال أول 30 - 60 يوماً',
    status: 'available',
    badge: 'الصفحة الأولى 🥇',
    image: 'https://images.unsplash.com/photo-1571786256017-aee7a0c009b6?w=600&auto=format&fit=crop&q=80',
    features: [
      'دراسة وبحث معمق للكلمات المفتاحية التجارية الأكثر طلباً ومبيعات',
      'تهيئة السيو الداخلي للموقع بالكامل (On-Page & Technical SEO)',
      'بناء روابط خلفية قوية وذات مصداقية عالية (High-Authority Backlinks)',
      'تحسين ملف نشاطك على خرائط Google Maps للتصدر في نتائج البحث المحلي',
      'تقارير شهرية ترصد صعود الكلمات المفتاحية وزيادة الزيارات الحقيقية'
    ],
    whatsappPitch: 'أهلاً بك! خدمة الـ SEO من سويفت مايند تضمن ظهور موقعك ونشاطك على خرائط جوجل في صدارة البحث عندما يبحث عملاؤك عن خدماتك مباشرة.',
    discountPrice: '13,500 ج.م / شهر (عند الاشتراك لـ 6 أشهر)',
    deliverables: ['تحسين 30 كلمة مفتاحية', 'باكلينكس شهرية', 'تحسين خرائط جوجل', 'تقرير أداء شهري']
  },
  {
    id: 'prod-geo-1',
    title: 'الظهور في إجابات الذكاء الاصطناعي (GEO - AI Search Ranking Engine)',
    category: 'سيو وجيو (SEO & GEO)',
    serviceType: 'seo_geo',
    description: 'تهيئة نشاطك التجاري للظهور كأول ترشيح معتمد عندما يسأل العملاء محركات الذكاء الاصطناعي (ChatGPT, Gemini, Perplexity).',
    targetAudience: 'الشركات الرائدة الباحثة عن التفوق التنافسي في عصر الذكاء الاصطناعي',
    price: '22,000 ج.م',
    priceNum: 22000,
    period: 'شهرياً',
    deliveryTime: 'تهيئة ونتائج مستمرة',
    status: 'featured',
    badge: 'تقنية حصرية 🤖',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
    features: [
      'بناء وتثبيت المخططات الدلالية العميقة (Semantic Entity Schema Markup)',
      'نشر وترسيخ بيانات النشاط كمرجع موثوق في فهارس ومصادر الـ LLM المعرفية',
      'تحسين استشهادات البراند في أدلة البيانات المعتمدة لدى نماذج الذكاء الاصطناعي',
      'اختبارات مستمرة لظهور الشركة في توصيات واستفسارات ChatGPT وGemini',
      'حماية سمعة العلامة التجارية وضمان تقديم إجابات إيجابية ودقيقة للعملاء'
    ],
    whatsappPitch: 'مرحباً! مع خدمة الـ GEO من سويفت مايند، نضمن أن يكون نشاطك هو الإجابة الأولى الموصى بها عندما يسأل عملاؤك ChatGPT أو Gemini عن أفضل شركة في مجالك.',
    discountPrice: '18,000 ج.م / شهر',
    deliverables: ['Schema دلالية كاملة', 'Entity Optimization', 'فحص دوري لإجابات الذكاء الاصطناعي']
  },
  {
    id: 'prod-all-1',
    title: 'باقة النمو الشاملة لشركة سويفت مايند (Swift Mind All-in-One Enterprise)',
    category: 'باقات النمو المتكاملة',
    serviceType: 'all_in_one',
    description: 'الحل الرقمي الأقوى المتكامل: موقع إلكتروني احترافي + إدارة سوشيال ميديا + سيو وجيو + حملات إعلانية ممولة مع مدير حساب مخصص.',
    targetAudience: 'الشركات الكبرى والمتوسطة التي ترغب في السيطرة الرقمية الكاملة',
    price: '48,000 ج.م',
    priceNum: 48000,
    period: 'شهرياً (شامل الموقع)',
    deliveryTime: 'إطلاق فوري وتطوير متزامن',
    status: 'enterprise',
    badge: 'الباقة المتكاملة 👑',
    image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=600&auto=format&fit=crop&q=80',
    features: [
      'تصميم موقع إلكتروني للشركة مجاناً ضمن اشتراك الباقة',
      'إدارة كاملة لصفحات السوشيال ميديا وصناعة 30 تصميماً و12 فيديو Reels شهرياً',
      'باقة السيو والجيو (SEO + GEO) للسيطرة على جوجل والذكاء الاصطناعي معاً',
      'إدارة الحملات الإعلانية الممولة مع تحسين مستمر لمعدل العائد على الإعلانات (ROAS)',
      'استخراج وتأهيل 500 جهة اتصال وعميل محتمل شهرياً لنشاطك مع سيناريوهات الواتساب',
      'مدير حساب مخصص واجتماعات استراتيجية أسبوعية مع تقارير أداء شاملة'
    ],
    whatsappPitch: 'مرحباً بك! باقة النمو الشاملة من سويفت مايند توفر لك كل ما يحتاجه نشاطك: موقع إلكتروني، إدارة سوشيال ميديا، سيو وجيو، إعلانات ممولة، واستخراج عملاء محتملين، كل ذلك في باقة واحدة متكاملة.',
    discountPrice: '42,000 ج.م / شهر (عند الاشتراك السنوي)',
    deliverables: ['موقع كامل', 'سوشيال ميديا كاملة', 'SEO + GEO كامل', 'قوائم عملاء B2B']
  }
];

export const initialConnectedAccounts: ConnectedAccount[] = [
  {
    id: 'acc-1',
    platform: 'facebook',
    accountName: 'King Master Real Estate Official',
    identifier: 'Page ID: 1092837461920',
    status: 'connected',
    lastSync: 'منذ دقيقتين',
    totalInteractions: 3410
  },
  {
    id: 'acc-2',
    platform: 'whatsapp',
    accountName: 'WhatsApp Business API Server (+201013917789)',
    identifier: 'WA Cloud Session: LIVE',
    status: 'connected',
    lastSync: 'متصل الآن',
    totalInteractions: 1840
  },
  {
    id: 'acc-3',
    platform: 'instagram',
    accountName: '@kingmaster_alexandria',
    identifier: 'IG Business ID: 178414028391',
    status: 'connected',
    lastSync: 'منذ 15 دقيقة',
    totalInteractions: 950
  },
  {
    id: 'acc-4',
    platform: 'telegram',
    accountName: 'Sales OS Fast Bot (@SalesOS_AlexBot)',
    identifier: 'Bot Token: 689123847:AA...',
    status: 'connected',
    lastSync: 'متصل الآن',
    totalInteractions: 412
  }
];

export const initialTemplates: WhatsAppTemplate[] = [
  {
    id: 'tpl-kw-seo-geo',
    title: '🇰🇼 سيو وجيو + ذكاء اصطناعي (السوق الكويتي - احترافي)',
    category: 'offer',
    content: `حياك الله يا {name} 🌸

هل عميلك في الكويت لما يبحث عن خدمتك… يوصلك أنت، ولا يروح لمنافسك؟ 👀
اليوم العميل ما يعتمد على Google فقط، كثير صار يبحث ويسأل أدوات الذكاء الاصطناعي مثل ChatGPT عن أفضل الخيارات.

وهذا بالضبط دور SEO + GEO نخلي نشاطك يظهر في المكان اللي عميلك يبحث فيه، ونزيد فرص تحوّل الظهور إلى زيارات، استفسارات وعملاء.

عندنا عرض خاص حاليًا، ونقدر نرسل لك تحليل سريع لموقعك يوضح فرص الظهور عندك + تفاصيل العرض.

إذا حاب، أرسله لك هنا 👌`,
    suggestedVariables: ['{name}', '{city}']
  },
  {
    id: 'tpl-eg-seo-geo',
    title: '🇪🇬 سيو وجيو + ذكاء اصطناعي (السوق المصري - عرض خاص)',
    category: 'offer',
    content: `أهلاً بحضرتك يا {name} 🌸

لما عميلك في مصر يبحث عن خدمتك على Google… هل بيوصلك أنت ولا بيروح لمنافسك؟ 👀

النهارده العميل مش بيعتمد على Google بس، لكن كمان بدأ يستخدم أدوات الذكاء الاصطناعي زي ChatGPT عشان يبحث عن أفضل الشركات والخدمات.

وهنا بييجي دور SEO + GEO: بنساعد نشاطك يظهر في المكان اللي عميلك بيدور فيه، ونزود فرص تحويل الظهور لزيارات واستفسارات وعملاء.

عندنا عرض خاص حاليًا، ونقدر نرسل لك تحليل سريع لموقعك يوضح فرص الظهور عندك + تفاصيل العرض.

لو حابب، أرسله لحضرتك هنا 👌`,
    suggestedVariables: ['{name}', '{city}']
  },
  {
    id: 'tpl-social-media',
    title: '📱 باقات إدارة وتسويق السوشيال ميديا والإعلانات الممولة',
    category: 'offer',
    content: `أهلاً بحضرتك يا {name} 🌸

معاك فريق التسويق الرقمي وإدارة السوشيال ميديا.
هل حابب تضاعف مبيعاتك وتزيد تفاعل صفحاتك على (Facebook, Instagram, TikTok, Snapchat)؟ 🚀

نقدم لحضرتك حلول تسويقية متكاملة:
✨ صناعة محتوى وتصاميم وفيديوهات Reels جذابة ومبتكرة
🎯 إدارة وحملات إعلانية ممولة دقيقة لاستهداف العملاء المهتمين فعلياً
📈 تحسين معدل التحويل وزيادة الرسائل والمبيعات

جاهزين نجهز لحضرتك خطة تسويقية مجانية وعرض أسعار مخصص لنشاطك.
لو حابب نبعتلك سابقة أعمالنا وتفاصيل الباقات؟ 👌`,
    suggestedVariables: ['{name}', '{city}']
  },
  {
    id: 'tpl-all-in-one',
    title: '🚀 باقة النمو الشاملة (Social Media + SEO + GEO + AI Search)',
    category: 'offer',
    content: `مرحباً بك يا {name} 🌸

عشان نشاطك يسيطر على مجاله في {city}:
جمعنا لك أقوى باقة تسويق رقمي متكاملة (سوشيال ميديا + تصدر نتائج جوجل وخرائط Google + الظهور في إجابات ChatGPT):

1️⃣ إدارة احترافية للسوشيال ميديا ومحتوى يحقق مبيعات
2️⃣ سيو وجيو (SEO + GEO) للظهور في صدارة بحث العملاء المحليين
3️⃣ تهيئة ظهور نشاطك في محركات الذكاء الاصطناعي الحديثة

متاح حالياً خصم خاص على الباقة الشاملة + تقرير فحص مجاني لنشاطك الرقمي.
هل يناسبك نرسل لحضرتك التفاصيل هنا؟ 💬`,
    suggestedVariables: ['{name}', '{city}']
  },
  {
    id: 'tpl-1',
    title: '💻 باقة تصميم وبرمجة المواقع والمتاجر الإلكترونية',
    category: 'offer',
    content: `أهلاً بك يا أستاذ {name}، يسعدني التواصل معك بخصوص اهتمامك بـ {interest} في {city}.

معك {agent} من فريق سويفت مايند للتطوير الرقمي. بناءً على استفسارك، جهزت لك ملف كامل يوضح:
📌 سابقة أعمالنا في تصميم وبرمجة المتاجر والمواقع الحديثة
📌 المواصفات الفنية وبوابات الدفع الإلكتروني وسرعة التحميل الخارقة
📌 عروض الخصم الحصرية المتاحة هذا الأسبوع

هل تفضل أن أرسل لك ملف الـ PDF وعرض الأسعار هنا على الواتساب، أم يناسبك اتصال هاتفي سريع لتوضيح التفاصيل؟`,
    suggestedVariables: ['{name}', '{interest}', '{city}', '{agent}']
  },
  {
    id: 'tpl-2',
    title: '🔄 إعادة تفعيل المهتمين بخدمات التسويق (Opt-in Re-engagement)',
    category: 'followup',
    content: `مرحباً أستاذ {name}، أتمنى تكون بأفضل حال 🌸
بناءً على تفاعلك واهتمامك السابق بتطوير خدماتك التسويقية بـ {city}، أطلقنا في سويفت مايند باقات نمو جديدة مع مميزات استثنائية:
✅ باقة سيو وجيو مجانية للشهر الأول عند الاشتراك
✅ إنتاج 12 فيديو Reels ومحتوى فيروسي لصفحاتك
✅ تقرير فحص مجاني شامل لموقعك وصفحاتك الحالية

إذا كنت ما زلت مهتماً، أرسل كلمة "مهتم" لنرسل لك سابقة أعمالنا وعرض الأسعار فوراً. شكراً لوقتك!`,
    suggestedVariables: ['{name}', '{interest}', '{city}']
  },
  {
    id: 'tpl-3',
    title: '📅 تأكيد موعد جلسة الاستشارة التسويقية المجانية',
    category: 'meeting',
    content: `أهلاً بك أستاذ {name}،
تم تأكيد موعد جلستنا الاستشارية معك بخصوص {interest}.
📍 المدينة: {city}
⏰ الموعد: خلال الساعات القادمة
👤 مستشار النمو المسؤول: {agent} ({phone})

يسعدنا مناقشة استراتيجية مضاعفة مبيعاتك ونمو نشاطك الرقمي وتقديم كافة الحلول المخصصة.`,
    suggestedVariables: ['{name}', '{interest}', '{city}', '{agent}', '{phone}']
  }
];

export const initialCampaigns: Campaign[] = [
  {
    id: 'camp-1',
    title: 'حملة ترويج باقة إدارة السوشيال ميديا وReels للشركات',
    channel: 'whatsapp',
    targetAudienceName: 'قائمة مديري التسويق وأصحاب الأنشطة والعيادات',
    audienceCount: 128,
    sentCount: 112,
    deliveredCount: 108,
    responseCount: 46,
    status: 'active',
    messageTemplate: `أهلاً بك يا أستاذ {name}، معك مصطفى سالم من سويفت مايند بخصوص باقة السوشيال ميديا وصناعة المحتوى...`,
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&auto=format&fit=crop&q=80',
    intervalSeconds: 22,
    senderAccount: 'Swift Mind Official - +201013917789',
    createdAt: '2026-08-19'
  },
  {
    id: 'camp-2',
    title: 'متابعة المهتمين بخدمة الـ GEO والظهور في ChatGPT وGoogle Maps',
    channel: 'whatsapp',
    targetAudienceName: 'أصحاب الشركات في الكويت ومصر والسعودية',
    audienceCount: 65,
    sentCount: 65,
    deliveredCount: 63,
    responseCount: 29,
    status: 'completed',
    messageTemplate: `مرحباً {name}، نود تذكيرك بعرض باقة الـ GEO والظهور في إجابات الذكاء الاصطناعي...`,
    mediaType: 'pdf',
    mediaUrl: 'https://swiftmind.agency/assets/seo-geo-guide-2026.pdf',
    intervalSeconds: 18,
    senderAccount: 'Swift Mind Growth VIP - +201200984712',
    createdAt: '2026-08-17'
  },
  {
    id: 'camp-3',
    title: 'إطلاق عرض تصميم المواقع والمتاجر الإلكترونية السريعة',
    channel: 'whatsapp',
    targetAudienceName: 'تجار التجزئة وأصحاب الشركات الناشئة',
    audienceCount: 84,
    sentCount: 32,
    deliveredCount: 30,
    responseCount: 14,
    status: 'active',
    messageTemplate: `أهلاً أستاذ {name}، أطلقت سويفت مايند عرضاً خاصاً لتصميم المتاجر والمواقع الاحترافية...`,
    mediaType: 'text',
    intervalSeconds: 25,
    senderAccount: 'Swift Mind Business - +201095846123',
    createdAt: '2026-08-20'
  }
];

export const initialAudienceLists: AudienceList[] = [
  {
    id: 'aud-1',
    name: 'المهتمون بإدارة السوشيال ميديا والإعلانات الممولة',
    description: 'عملاء تفاعلوا مع إعلانات ومنشورات صناعة المحتوى وزيادة التفاعل والمبيعات',
    category: 'سوشيال ميديا',
    leadCount: 145,
    leadIds: ['lead-1', 'lead-4', 'lead-6'],
    createdAt: '2026-08-15'
  },
  {
    id: 'aud-2',
    name: 'عملاء باقات النمو الشاملة وEnterprise (High-Ticket)',
    description: 'قائمة الشركات الباحثة عن حلول تسويقية متكاملة ومواقع احترافية',
    category: 'باقات متكاملة',
    leadCount: 62,
    leadIds: ['lead-2', 'lead-5'],
    createdAt: '2026-08-16'
  },
  {
    id: 'aud-3',
    name: 'أصحاب الأنشطة والعيادات المهتمون بـ SEO & GEO',
    description: 'أطباء ومحامون وشركات مقاولات يبحثون عن تصدر جوجل والذكاء الاصطناعي',
    category: 'سيو وجيو',
    leadCount: 88,
    leadIds: ['lead-7', 'lead-8'],
    createdAt: '2026-08-18'
  }
];

export const initialActivityLogs: ActivityLog[] = [
  {
    id: 'log-1',
    leadId: 'lead-1',
    leadName: 'أسامة منصور',
    type: 'message_sent',
    description: 'تم إرسال رسالة متابعة الواتساب وفيديو المشروع',
    timestamp: 'منذ 15 دقيقة',
    agentName: 'مصطفى سالم'
  },
  {
    id: 'log-2',
    leadId: 'lead-2',
    leadName: 'رحاب عبد العزيز',
    type: 'status_changed',
    description: 'تم تغيير الحالة إلى "حجز موعد معاينة"',
    timestamp: 'منذ 45 دقيقة',
    agentName: 'سارة منصور'
  },
  {
    id: 'log-3',
    leadId: 'lead-3',
    leadName: 'لؤي مراد',
    type: 'deal_won',
    description: 'تم إغلاق الصفقة بنجاح بقيمة 45,000 ج.م',
    timestamp: 'منذ ساعتين',
    agentName: 'مصطفى سالم'
  },
  {
    id: 'log-4',
    leadId: 'lead-7',
    leadName: 'د. عصام غالب',
    type: 'assigned',
    description: 'تم تعيين العميل إلى المستشار مصطفى سالم',
    timestamp: 'منذ 3 ساعات',
    agentName: 'نظام التوزيع الآلي'
  }
];

export const initialEmailCampaigns: import('../types').EmailOutreachCampaign[] = [
  {
    id: 'camp-email-1',
    name: 'حملة استهداف شركات المقاولات والتطوير العقاري - باقة SEO & GEO',
    targetIndustry: 'شركات مقاولات واستثمار عقاري',
    targetCountry: 'مصر 🇪🇬 والسعودية 🇸🇦',
    senderAccount: 'growth@swiftmind.agency (Google Workspace)',
    status: 'active',
    serviceOffer: 'seo_geo',
    serviceOfferName: 'تصدر نتائج خرائط جوجل ومحركات الذكاء الاصطناعي (GEO)',
    sendingSpeedPerHour: 35,
    createdAt: '2026-08-25',
    lastRunAt: 'اليوم 08:30 ص',
    stats: {
      totalRecipients: 240,
      sent: 218,
      delivered: 215,
      opened: 142,
      clicked: 89,
      replied: 46,
      bounced: 3,
      meetingsBooked: 14
    },
    dripStages: [
      {
        stageNumber: 1,
        title: 'عرض القيمة المبدئي + فحص مجاني لظهور الشركة على خرائط جوجل',
        delayDays: 0,
        purpose: 'initial_pitch',
        subject: 'فحص رقمي مجاني لظهور {company} في نتائج البحث وخرائط جوجل 🚀',
        body: `أهلاً {name}، تحياتنا من فريق سويفت مايند.
لاحظنا أن نشاط {company} يتمتع بسمعة ممتازة في مجال {industry}، ولكن هناك فرصة ضائعة لمضاعفة عملائكم من محركات البحث وخرائط جوجل ومحركات الـ AI مثل Gemini وChatGPT.

قمنا بإعداد تقرير تدقيق رقمي موجز مجاناً لشركتكم يوضح 3 ثغرات رئيسية يستغلها منافسوكم في {city}.
هل يناسبك إرسال التقرير كامل مع خطة العمل المقترحة؟`,
        active: true
      },
      {
        stageNumber: 2,
        title: 'متابعة ذكية + دراسة حالة حقيقية (Case Study)',
        delayDays: 3,
        purpose: 'proof_case_study',
        subject: 'كيف ضاعفنا اتصالات وعملاء شركة مقاولات كبرى في 45 يوم؟ (دراسة حالة)',
        body: `مرحباً {name}،
أردت فقط التأكد من وصول رسالتي السابقة بخصوص تقرير ظهور {company}.
أرفقت لك هنا نموذجاً حياً لإحدى الشركات الشبيهة بمجالكم: زادت طلبات المعاينة بنسبة 280% بعد تصدر الكلمات المفتاحية في {city}.

يسعدنا عقد جلسة استشارية مدتها 15 دقيقة لعرض الخطة التنفيذية لشركتكم. ما هو اليوم الأنسب لك هذا الأسبوع؟`,
        active: true
      },
      {
        stageNumber: 3,
        title: 'عرض محدود وسعر تفضيلي + رابط حجز مباشر',
        delayDays: 6,
        purpose: 'meeting_urgency',
        subject: 'خصم 25% حصري لـ {company} على باقة النمو الرقمي المتكامل ⏳',
        body: `أهلاً {name}،
نظراً لتوسعنا في دعم قطاع {industry} في {country}، خصصنا عرضاً حصرياً يشمل تحسين السيو والخرائط + روبوت رد آلي للواتساب مجاناً لأول 5 شركات فقط هذا الشهر.

يمكنك حجز موعد مباشر مع مدير الاستشارات عبر الرابط: https://swiftmind.agency/book-demo
أو الرد على هذا الإيميل لتأكيد الحجز.`,
        active: true
      },
      {
        stageNumber: 4,
        title: 'الرسالة الختامية المهذبة (Soft Breakup Email)',
        delayDays: 10,
        purpose: 'breakup_nudge',
        subject: 'هل ما زال تطوير مبيعات {company} أولوية لديكم حالياً؟',
        body: `تحياتي {name}،
أعلم مدى انشغالك بإدارة الأعمال، ولن أثقل عليك.
إذا لم تكن هذه الفترة مناسبة لبدء حملة تصدر جوجل والمبيعات الرقمية لـ {company}، سأقوم بأرشفة الملف وسنكون جاهزين لمساعدتكم متى ما قررتم التوسع.

أتمنى لك ولفريق العمل دوام النجاح والتوفيق!`,
        active: true
      }
    ]
  },
  {
    id: 'camp-email-2',
    name: 'حملة العيادات والمراكز الطبية - شات بوت المواعيد وموقع الحجز',
    targetIndustry: 'عيادات ومراكز طبية ومستشفيات',
    targetCountry: 'مصر 🇪🇬 والإمارات 🇦🇪',
    senderAccount: 'dr-outreach@swiftmind.agency (Microsoft 365)',
    status: 'active',
    serviceOffer: 'ai_chatbot',
    serviceOfferName: 'منظومة حجز المواعيد الآلية والواتساب الذكي 24/7',
    sendingSpeedPerHour: 25,
    createdAt: '2026-08-27',
    lastRunAt: 'اليوم 10:15 ص',
    stats: {
      totalRecipients: 150,
      sent: 130,
      delivered: 128,
      opened: 86,
      clicked: 54,
      replied: 31,
      bounced: 2,
      meetingsBooked: 9
    },
    dripStages: [
      {
        stageNumber: 1,
        title: 'الافتتاح: حل مشكلة الرد المتأخر وخسارة المرضى',
        delayDays: 0,
        purpose: 'initial_pitch',
        subject: 'كيف تضمن عدم خسارة أي مريض أو حجز في عيادة {company} بعد ساعات العمل؟',
        body: `أهلاً دكتور {name}،
هل تعلم أن أكثر من 40% من المرضى يبحثون ويحاولون الحجز بعد الساعة 9 مساءً؟
طوّرنا في سويفت مايند مساعد ذكاء اصطناعي طبي متخصص لـ {company} يقوم بالإجابة على استفسارات المرضى وتأكيد المواعيد وإرسال تذكيرات تلقائية عبر الواتساب فورياً وبدقة 100%.

هل ترغب في تجربة ديمو تفاعلي مجاني للمساعد الطبي الآن؟`,
        active: true
      },
      {
        stageNumber: 2,
        title: 'المتابعة: تقليل التغيب عن المواعيد بنسبة 70%',
        delayDays: 3,
        purpose: 'proof_case_study',
        subject: 'نظام تأكيد المواعيد الآلي: انخفاض حالات الـ No-Show لعيادات {city}',
        body: `مرحباً دكتور {name}،
متابعة سريعة لرسالتنا السابقة. أثبتت التجربة مع أكثر من 35 مركزاً طبياً أن التذكير الآلي يرفع نسبة حضور المرضى بنسبة 70% ويوفر أكثر من 15 ساعة أسبوعياً على موظفي الاستقبال.

متى يناسبك وقت لمكالمة سريعة لمدة 10 دقائق لتجهيز النسخة التجريبية لعيادتكم؟`,
        active: true
      }
    ]
  }
];

export const initialEmailOutreachLogs: import('../types').EmailOutreachLog[] = [
  {
    id: 'log-em-1',
    companyName: 'شركة الإسكندرية للتطوير العقاري',
    recipientEmail: 'sales.alexandria.properties@gmail.com',
    recipientName: 'م. حسام البحيري',
    phone: '+201013917789',
    country: 'مصر 🇪🇬',
    city: 'الإسكندرية',
    industry: 'تطوير عقاري ومقاولات',
    campaignName: 'حملة استهداف شركات المقاولات والتطوير العقاري',
    currentDripStage: 2,
    totalDripStages: 4,
    status: 'replied',
    sentAt: 'اليوم 09:12 ص',
    openedAt: 'اليوم 09:45 ص',
    openCount: 4,
    clickedLink: 'https://swiftmind.agency/case-studies/real-estate.pdf',
    replySnippet: 'أهلاً بك، اطلعت على ملف دراسة الحالة ومتحمس لفكرة تصدر الخرائط. كم التكلفة الشهرية للباقة وما هي المدة المتوقعة للنتائج؟',
    replySentiment: 'pricing_question',
    geminiSparkFollowUpSuggestion: 'اقتراح جيميناي: العميل في مرحلة التفاوض الساخن، أرسل له فوراً بريف الباقة الذهبية 3,500 ج.م مع رابط زووم ميتنج للمعاينة.',
    nextFollowUpDate: 'اليوم (متابعة فورية)',
    lastSubject: 'كيف ضاعفنا اتصالات وعملاء شركة مقاولات كبرى في 45 يوم؟'
  },
  {
    id: 'log-em-2',
    companyName: 'Dubai Luxury Real Estate & Investments',
    recipientEmail: 'invest.dubai.luxury@gmail.com',
    recipientName: 'سلطان المري',
    phone: '+971509182341',
    country: 'الإمارات 🇦🇪',
    city: 'دبي - الخليج التجاري',
    industry: 'عقارات فاخرة واستثمار',
    campaignName: 'حملة استهداف شركات المقاولات والتطوير العقاري',
    currentDripStage: 3,
    totalDripStages: 4,
    status: 'meeting_booked',
    sentAt: 'أمس 02:20 م',
    openedAt: 'أمس 02:35 م',
    openCount: 7,
    clickedLink: 'https://swiftmind.agency/book-demo',
    replySnippet: 'تم تأكيد موعد العرض التقديمي يوم الثلاثاء القادم الساعة 4:00 عصراً بتوقيت دبي.',
    replySentiment: 'booked_demo',
    geminiSparkFollowUpSuggestion: 'اقتراح جيميناي: العميل حجز ديمو، جهز ملف مقارنة المنافسين في دبي (Emaar & Damac keywords).',
    nextFollowUpDate: 'الثلاثاء القادم',
    lastSubject: 'خصم 25% حصري لـ Dubai Luxury Real Estate على باقة النمو الرقمي'
  },
  {
    id: 'log-em-3',
    companyName: 'مؤسسة إعمار الرياض للمقاولات العامة',
    recipientEmail: 'ceo.riyadh.builders@yahoo.com',
    recipientName: 'أبو فهد القحطاني',
    phone: '+966551829012',
    country: 'السعودية 🇸🇦',
    city: 'الرياض - حي النرجس',
    industry: 'مقاولات عامة وتشطيب فلل',
    campaignName: 'حملة استهداف شركات المقاولات والتطوير العقاري',
    currentDripStage: 1,
    totalDripStages: 4,
    status: 'opened',
    sentAt: 'اليوم 08:30 ص',
    openedAt: 'اليوم 10:05 ص',
    openCount: 3,
    clickedLink: 'https://swiftmind.agency/audit-report',
    replySentiment: 'hot_lead',
    geminiSparkFollowUpSuggestion: 'اقتراح جيميناي: تم فتح الإيميل 3 مرات دون رد بعد، سيتم إرسال Drip #2 تلقائياً بعد 48 ساعة أو إرسال واتساب موازي.',
    nextFollowUpDate: 'بعد يومين',
    lastSubject: 'فحص رقمي مجاني لظهور مؤسسة إعمار الرياض في نتائج البحث'
  },
  {
    id: 'log-em-4',
    companyName: 'مركز مصر الجديدة لجراحة القلب والأوعية',
    recipientEmail: 'dr.clinic.helio@gmail.com',
    recipientName: 'د. تامر البنا',
    phone: '+201229384710',
    country: 'مصر 🇪🇬',
    city: 'القاهرة - مصر الجديدة',
    industry: 'عيادات ومراكز طبية',
    campaignName: 'حملة العيادات والمراكز الطبية - شات بوت المواعيد',
    currentDripStage: 1,
    totalDripStages: 2,
    status: 'delivered',
    sentAt: 'اليوم 10:15 ص',
    openCount: 0,
    nextFollowUpDate: 'غداً',
    lastSubject: 'كيف تضمن عدم خسارة أي مريض أو حجز في عيادة مركز مصر الجديدة بعد ساعات العمل؟'
  },
  {
    id: 'log-em-5',
    companyName: 'مجموعة المها الهندسية للمصاعد والتشطيبات',
    recipientEmail: 'contact.eng.almaha@gmail.com',
    recipientName: 'م. سامح الشامي',
    phone: '+201088719245',
    country: 'مصر 🇪🇬',
    city: 'الجيزة - الشيخ زايد',
    industry: 'هندسة وديكور ومقاولات',
    campaignName: 'حملة استهداف شركات المقاولات والتطوير العقاري',
    currentDripStage: 2,
    totalDripStages: 4,
    status: 'replied',
    sentAt: 'منذ 3 أيام',
    openedAt: 'منذ يومين',
    openCount: 5,
    replySnippet: 'نحن بحاجة ماسة لتصدر جوجل في مناطق أكتوبر وزايد والتجمع. هل يشمل العرض كتابة مقالات السيو وتصميم الهوية؟',
    replySentiment: 'hot_lead',
    geminiSparkFollowUpSuggestion: 'اقتراح جيميناي: العميل شديد الاهتمام (Hot Lead). أكد له أن الباقة تشمل 8 مقالات سيو + تصاميم سوشيال ميديا هدية.',
    nextFollowUpDate: 'اليوم (أولوية قصوى 🔥)',
    lastSubject: 'كيف ضاعفنا اتصالات وعملاء شركة مقاولات كبرى في 45 يوم؟'
  }
];

