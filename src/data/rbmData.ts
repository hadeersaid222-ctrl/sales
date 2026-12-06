import { RbmExtractedItem, WzilaInboxLead, FbGroupPostSchedule } from '../types';

export const initialRbmExtractedItems: RbmExtractedItem[] = [
  {
    id: 'rbm-1',
    sourceType: 'ad_comment',
    targetName: 'إعلان ممول: عروض تصميم المتاجر والتسويق الإلكتروني',
    authorName: 'أ/ محمود الهواري',
    phone: '+201099884411',
    facebookId: '1000849201948',
    profileUrl: 'https://facebook.com/m.elhawary.biz',
    commentText: 'مهتم جداً، محتاج تفاصيل باقة المتاجر الإلكترونية وتكلفة الحملات الإعلانية الشهرية 01099884411',
    interactionType: 'comment',
    city: 'القاهرة - التجمع الخامس',
    jobOrBusiness: 'صاحب براند ملابس وأحذية رجالي',
    sentiment: 'high_intent',
    extractedAt: 'منذ 3 دقائق',
    leadScore: 98,
    status: 'extracted'
  },
  {
    id: 'rbm-2',
    sourceType: 'post_comment',
    targetName: 'بوست صفحة منافس: شركة الدلتا للتسويق والبرمجيات',
    authorName: 'د. سارة عزمي',
    phone: '+201288776655',
    facebookId: '1000938210924',
    profileUrl: 'https://facebook.com/dr.sarah.azmy',
    commentText: 'بكام تكلفة إدارة صفحة العيادة وعمل فيديوهات ريلز وسيو جوجل ماب؟ ياريت واتساب 01288776655',
    interactionType: 'comment',
    city: 'الإسكندرية - سموحة',
    jobOrBusiness: 'مديرة مركز تجميل وليزر',
    sentiment: 'asking_price',
    extractedAt: 'منذ 7 دقائق',
    leadScore: 95,
    status: 'extracted'
  },
  {
    id: 'rbm-3',
    sourceType: 'group_member',
    targetName: 'جروب: أصحاب المصانع والشركات الاستثمارية بمصر والخليج',
    authorName: 'م/ خالد عبد المنعم',
    phone: '+966551239876',
    facebookId: '1000729104821',
    profileUrl: 'https://facebook.com/eng.khaled.sa',
    commentText: 'عضو نشط ناشر استفسار عن أفضل شركات تحسين نتائج البحث SEO وإدارة الإعلانات',
    interactionType: 'member',
    city: 'الرياض / القاهرة',
    jobOrBusiness: 'الرئيس التنفيذي لمجموعة توريدات صناعية',
    sentiment: 'high_intent',
    extractedAt: 'منذ 12 دقيقة',
    leadScore: 93,
    status: 'extracted'
  },
  {
    id: 'rbm-4',
    sourceType: 'group_react',
    targetName: 'جروب: رواد الأعمال وملاك المتاجر الإلكترونية',
    authorName: 'أ/ كريم الشناوي',
    phone: '+201144558899',
    facebookId: '1000884920194',
    profileUrl: 'https://facebook.com/kareem.shenawy',
    commentText: 'تفاعل بـ Love وشارك منشور عن مشاكل إعلانات فيسبوك وانخفاض المبيعات',
    interactionType: 'love',
    city: 'الجيزة - الشيخ زايد',
    jobOrBusiness: 'مؤسس متجر إلكتروني لمستحضرات التجميل',
    sentiment: 'interested',
    extractedAt: 'منذ 20 دقيقة',
    leadScore: 88,
    status: 'extracted'
  },
  {
    id: 'rbm-5',
    sourceType: 'page_react',
    targetName: 'صفحة منافس: وكالة بروفيشنال ميديا للتسويق',
    authorName: 'أ/ نورهان خليل',
    phone: '+971509988776',
    facebookId: '1000629401829',
    profileUrl: 'https://facebook.com/nourhan.khalil.dubai',
    commentText: 'تفاعل مستمر على بوستات أسعار باقات السوشيال ميديا وتطوير المواقع',
    interactionType: 'like',
    city: 'دبي - Business Bay',
    jobOrBusiness: 'Marketing Director - Real Estate Brokerage',
    sentiment: 'interested',
    extractedAt: 'منذ 35 دقيقة',
    leadScore: 91,
    status: 'extracted'
  },
  {
    id: 'rbm-6',
    sourceType: 'competitor_page_lead',
    targetName: 'بحث الصفحات: شركات المقاولات والديكور بالمعادي والتجمع',
    authorName: 'م/ إبراهيم فوزي',
    phone: '+201011223344',
    facebookId: '1000558192039',
    profileUrl: 'https://facebook.com/eng.ibrahim.fawzy',
    commentText: 'سأل عن تصميم موقع تعريفي للشركة متوافق مع محركات البحث وتجهيز بورتفوليو احترافي',
    interactionType: 'comment',
    city: 'القاهرة - المعادي',
    jobOrBusiness: 'مدير عام شركة هندسية للمقاولات والتشطيبات',
    sentiment: 'high_intent',
    extractedAt: 'منذ 45 دقيقة',
    leadScore: 96,
    status: 'extracted'
  }
];

export const initialWzilaInboxLeads: WzilaInboxLead[] = [
  {
    id: 'wz-1',
    conversationId: 'conv-9028341',
    senderName: 'أحمد نبيل (صاحب معرض أثاث)',
    senderPhone: '+201023456789',
    lastMessage: 'تمام هفكر وأرد عليكم بخصوص باقة إعلانات الفيسبوك وتصوير المنتجات',
    lastInteractionDaysAgo: 14,
    reTargetStatus: 'pending',
    pageName: 'سويفت مايند للتسويق الرقمي',
    suggestedOffer: 'خصم 35% على باقة إدارة السوشيال ميديا وتصوير المنتجات + فيديو ريلز إعلاني هدية',
    customPitch: 'أهلاً بك يا أستاذ أحمد! بنفكرك بعرض سويفت مايند الحصري لمضاعفة مبيعات معرض الأثاث، جهزنالك خصم خاص 35% وباقة تصوير وفيديو ريلز مجاناً مع حملات فيسبوك. تحب نفعل لحضرتك العرض اليوم؟'
  },
  {
    id: 'wz-2',
    conversationId: 'conv-8910245',
    senderName: 'د. طارق السعدني (عيادات أسنان)',
    senderPhone: '+201198765432',
    lastMessage: 'كنت بسأل على موقع الحجز الإلكتروني وسيو جوجل ماب بس كنت مسافر',
    lastInteractionDaysAgo: 28,
    reTargetStatus: 'pending',
    pageName: 'سويفت مايند للتسويق الرقمي',
    suggestedOffer: 'باقة سيو جوجل ماب والعيادات + إطلاق موقع حجز تفاعلي بأقساط ميسرة',
    customPitch: 'حمداً لله على السلامة د. طارق! حبينا نطمن على حضرتك ونبلغك بإطلاق نظام الحجز الآلي وتصدر جوجل ماب الجديد بخصم 40% للأطباء. جاهزين نحدد موعد مكالمة لمناقشة التفاصيل؟'
  },
  {
    id: 'wz-3',
    conversationId: 'conv-7761029',
    senderName: 'م/ ريهام الشريف (شركة مقاولات)',
    senderPhone: '+201234567890',
    lastMessage: 'ابعتولي سابقة الأعمال والأسعار على الإيميل',
    lastInteractionDaysAgo: 21,
    reTargetStatus: 'pending',
    pageName: 'سويفت مايند للبرمجيات والمواقع',
    suggestedOffer: 'عرض تصميم بورتفوليو وتطوير موقع الشركة وتصدر نتائج بحث جوجل (SEO)',
    customPitch: 'مرحباً باشمهندسة ريهام! أرسلنا لحضرتك أحدث نماذج سابقة أعمالنا في قطاع المقاولات، ومعنا اليوم عرض استثنائي يشمل تصميم الموقع وتصدر جوجل SEO مجاناً للشهر الأول. يسعدنا تواصلكم!'
  },
  {
    id: 'wz-4',
    conversationId: 'conv-6549012',
    senderName: 'يوسف العوضي (متجر كوزمتكس)',
    senderPhone: '+966540192837',
    lastMessage: 'السعر كان غالي شوية، هل عندكم باقة بداية أصغر؟',
    lastInteractionDaysAgo: 35,
    reTargetStatus: 'pending',
    pageName: 'سويفت مايند لحلول المتاجر',
    suggestedOffer: 'باقة المتاجر الإلكترونية الاقتصادية لرواد الأعمال + إعداد إعلانات تيك توك وسناب',
    customPitch: 'أهلاً بك أستاذ يوسف! استجابة لطلبك وفرنا باقة رواد الأعمال الاقتصادية بسعر يبدأ من 199$ فقط تشمل تهيئة المتجر وإطلاق أول حملة تيك توك وسناب شات ناجحة. هل تفضل تفاصيل الباقة؟'
  }
];

export const initialFbGroupPostSchedules: FbGroupPostSchedule[] = [
  {
    id: 'grp-1',
    groupName: 'جروب تجار الجملة والمستوردين بمصر',
    groupId: 'fb-grp-901823901',
    membersCount: '185,000 عضو',
    category: 'تجارة ومبيعات',
    postContent: '🚀 لو عندك متجر أو نشاط تجاري ومحتاج تضاعف مبيعاتك وتتصدر محركات البحث وإعلانات السوشيال ميديا باحترافية مع سويفت مايند.. علق بـ "تفاصيل" أو تواصل معنا واتساب للحصول على استشارة مجانية.',
    status: 'queued',
    delaySeconds: 45,
    scheduledTime: 'اليوم 03:30 م'
  },
  {
    id: 'grp-2',
    groupName: 'ملتقى المقاولات والاستثمار العقاري بالتجمع والشيخ زايد',
    groupId: 'fb-grp-882710394',
    membersCount: '94,000 عضو',
    category: 'عقارات ومقاولات',
    postContent: '🏗️ لأصحاب شركات المقاولات والمكاتب الاستشارية: صمم موقعك التعريفي وتصدر نتائج البحث الأولى على Google مع باقات سويفت مايند الهندسية. احجز جلستك الآن.',
    status: 'queued',
    delaySeconds: 90,
    scheduledTime: 'اليوم 04:15 م'
  },
  {
    id: 'grp-3',
    groupName: 'أطباء مصر والعيادات والمراكز الطبية التخصصية',
    groupId: 'fb-grp-772619024',
    membersCount: '62,000 عضو',
    category: 'طب وصحة',
    postContent: '🩺 للأطباء وملاك المراكز الطبية: احصل على نظام حجز مواعيد إلكتروني متكامل مع تحسين ظهور عيادتك على خرائط جوجل وزيادة المراجعين يومياً.',
    status: 'queued',
    delaySeconds: 60,
    scheduledTime: 'اليوم 05:00 م'
  },
  {
    id: 'grp-4',
    groupName: 'مجتمع رواد الأعمال وأصحاب المتاجر الإلكترونية بالخليج',
    groupId: 'fb-grp-665190283',
    membersCount: '210,000 عضو',
    category: 'متاجر وإعلانات',
    postContent: '🔥 حقق أعلى عائد على الإنفاق الإعلاني (ROAS) لمتجرك مع حملات تيك توك وميتا وسناب شات المدارة بخبرة سويفت مايند للتسويق الرقمي.',
    status: 'queued',
    delaySeconds: 120,
    scheduledTime: 'اليوم 06:00 م'
  }
];
