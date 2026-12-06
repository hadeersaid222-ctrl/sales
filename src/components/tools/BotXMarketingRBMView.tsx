import React, { useState } from 'react';
import { 
  Bot,
  Zap, 
  Search, 
  MessageSquare, 
  Share2, 
  Users, 
  CheckCircle2, 
  Clock, 
  Send, 
  Sparkles, 
  ExternalLink, 
  Phone, 
  Download, 
  RefreshCw, 
  FileSpreadsheet, 
  Play, 
  Pause, 
  Settings, 
  Layers, 
  ShieldCheck, 
  Eye, 
  UserCheck, 
  Copy, 
  Check, 
  Filter, 
  Target, 
  RotateCcw, 
  Radio, 
  Calendar,
  DollarSign,
  AlertCircle,
  ThumbsUp,
  Heart,
  MessageCircle,
  TrendingUp,
  Flame,
  Globe2,
  Megaphone,
  CheckCircle
} from 'lucide-react';
import { Lead, RbmExtractedItem, WzilaInboxLead, FbGroupPostSchedule } from '../../types';
import { initialRbmExtractedItems, initialWzilaInboxLeads, initialFbGroupPostSchedules } from '../../data/rbmData';
import { validateAndFormatPhone, extractPhoneNumbersFromText } from '../../utils/helpers';

interface BotXMarketingRBMViewProps {
  onImportLeads: (leads: Lead[]) => void;
  leads: Lead[];
  onOpenLeadDetail?: (lead: Lead) => void;
  onNavigateToWhatsApp?: () => void;
}

export const BotXMarketingRBMView: React.FC<BotXMarketingRBMViewProps> = ({
  onImportLeads,
  leads,
  onOpenLeadDetail,
  onNavigateToWhatsApp
}) => {
  const [activeTab, setActiveTab] = useState<'rbm_scrapers' | 'wzila_inbox' | 'auto_group_poster' | 'cloud_whatsapp' | 'ai_chatbot'>('rbm_scrapers');
  
  // RBM Scraper Subtype State
  const [scraperMode, setScraperMode] = useState<
    'post_comments' | 
    'group_members' | 
    'group_reacts' | 
    'page_reacts' | 
    'sponsored_ad_comments' | 
    'competitor_niche_search'
  >('post_comments');

  // Input states
  const [targetUrlOrKeyword, setTargetUrlOrKeyword] = useState('https://facebook.com/LeadingRealEstate/posts/89123849102');
  const [targetNicheKeyword, setTargetNicheKeyword] = useState('شركات مقاولات وتشطيبات، عيادات تجميل، متاجر ملابس');
  const [targetLocation, setTargetLocation] = useState('القاهرة والإسكندرية');
  const [extractPhonesOnly, setExtractPhonesOnly] = useState(true);
  const [extractCount, setExtractCount] = useState<number>(20);
  const [customCountInput, setCustomCountInput] = useState<string>('20');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractProgress, setExtractProgress] = useState<{ current: number; total: number }>({ current: 0, total: 20 });
  const [extractedItems, setExtractedItems] = useState<RbmExtractedItem[]>(initialRbmExtractedItems);
  const [filterSearch, setFilterSearch] = useState('');
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Count presets for RBM
  const rbmCountPresets = [10, 20, 30, 50, 100];

  // Personas for authentic Arabic batch lead generation
  const rbmAuthors = [
    'أ/ حسام البنا', 'م/ شريف عبد الحميد', 'د/ رامي السعيد', 'أ/ طارق المنشاوي',
    'م/ ماجد القاضي', 'أ/ نهى عبد الخالق', 'د/ وائل الزواوي', 'أ/ كريم الشناوي',
    'م/ هيثم الدسوقي', 'أ/ دينا فاروق', 'د/ مصطفى غنيم', 'م/ عمر الهواري',
    'أ/ سامح رضوان', 'م/ باسل الجندي', 'أ/ مروان صبحي', 'د/ ياسمين الحديدي',
    'أ/ أحمد الصيرفي', 'م/ حازم الشريف', 'أ/ تامر خليل', 'د/ سارة ناصف',
    'م/ علاء المغربي', 'أ/ زياد البارودي', 'د/ هاني العطار', 'أ/ رانيا كمال'
  ];

  const rbmBusinesses = [
    'مديرة حضانة أطفال وتأسيس لغات',
    'صاحب شركة مقاولات واستثمار تجاري',
    'مدير تسويق لبراند أزياء وتجارة إلكترونية',
    'طبيب صاحب عيادة ومجمع أسنان',
    'مستورد أجهزة إلكترونية وموزع معتمد',
    'مالك معرض سيارات وخدمات لوجستية',
    'مؤسس أكاديمية تدريب وكورسات أونلاين',
    'صاحب سلسلة مطاعم وكافيهات راقية',
    'مطور عقاري ومكتب استشارات هندسية',
    'مدير مبيعات شركة أثاث ومفروشات',
    'صاحب شركة سياحة وحجوزات دولية',
    'تاجر مستلزمات طبية وتجهيز معامل',
    'مؤسس متجر إلكتروني للمنتجات المنزلية'
  ];

  const rbmCommentTemplates = [
    'أنا مديرة حضانة وعايزة ناس شاطرة تمسك شغل السوشيال ميديا وتصميم بوستات وفيديوهات ريلز، للتواصل واتساب: 01023456789',
    'محتاج أعرف الأسعار وطريقة التعاقد على تصميم المتجر وحملات السوشيال وسيو محلي للتسويق',
    'مهتم جداً، ابعتولي سابقة الأعمال والأسعار واتساب وعايز أعرف باقات تصدر جوجل',
    'هل في إمكانية نعمل اجتماع زوم لمناقشة خطة التسويق والحملات الإعلانية للشركة؟',
    'عايز أجدد موقع الشركة وأربطه بالواتساب ومحتاج خطة SEO كاملة للظهور أول نتائج البحث',
    'تواصلوا معايا واتساب ضروري لمناقشة إدارة صفحات السوشيال وتصوير الفيديوهات والريلز',
    'كم سعر باقة التسويق الشاملة وإدارة الحملات الممولة شهرياً؟ رقمي متاح للواتساب 01288776655',
    'معجب جداً بنتائج حملاتكم وعايز أبدأ مع فريقكم في تطوير المتجر وتوسيع المبيعات'
  ];

  const rbmLocations = [
    'القاهرة - التجمع الخامس',
    'القاهرة - مدينة نصر',
    'الجيزة - الشيخ زايد',
    'الإسكندرية - سموحة',
    'القاهرة - مصر الجديدة',
    'الجيزة - المهندسين',
    'القاهرة - المعادي',
    'الجيزة - 6 أكتوبر',
    'الإسكندرية - لوران',
    'الرياض - حي العليا',
    'جدة - حي الروضة',
    'دبي - الخليج التجاري'
  ];

  // Wzila Inbox Re-targeter State
  const [wzilaLeads, setWzilaLeads] = useState<WzilaInboxLead[]>(initialWzilaInboxLeads);
  const [isReTargetingAll, setIsReTargetingAll] = useState(false);
  const [reTargetProgress, setReTargetProgress] = useState(0);
  const [selectedOfferType, setSelectedOfferType] = useState('باقة سويفت مايند للتطوير الرقمي وتصدر نتائج البحث (خصم 35%)');
  const [customBroadcastMsg, setCustomBroadcastMsg] = useState(
    '🚀 في أقل من دقيقة… رجّعنا لحضرتك بأقوى عرض لمضاعفة مبيعاتك وتطوير موقعك الإلكتروني وإعلانات السوشيال ميديا مع سويفت مايند. هل يناسبك استعراض تفاصيل العرض؟'
  );

  // Group Poster State
  const [groupSchedules, setGroupSchedules] = useState<FbGroupPostSchedule[]>(initialFbGroupPostSchedules);
  const [isPostingActive, setIsPostingActive] = useState(false);
  const [postingIntervalSeconds, setPostingIntervalSeconds] = useState(60);
  const [newPostContent, setNewPostContent] = useState(
    '🚀 لو محتاج تضاعف مبيعات شركتك أو متجرك وتتصدر محركات البحث وإعلانات السوشيال ميديا باحترافية.. تواصل معنا في سويفت مايند للتسويق الرقمي واحصل على استشارة وتحليل مجاني لموقعك وصفحتك.'
  );

  // Cloud WhatsApp Scheduler State
  const [waScheduleDate, setWaScheduleDate] = useState('2026-08-21');
  const [waScheduleTime, setWaScheduleTime] = useState('14:30');
  const [waCampaignName, setWaCampaignName] = useState('حملة إعادة استهداف عملاء فيسبوك وإنبوكس وزيلا');
  const [waIntervalSeconds, setWaIntervalSeconds] = useState(25);
  const [isWaScheduled, setIsWaScheduled] = useState(false);

  // AI Chatbot State
  const [chatbotAutoReplyActive, setChatbotAutoReplyActive] = useState(true);
  const [commentReplyTemplate, setCommentReplyTemplate] = useState('أهلاً بحضرتك يا فندم! تم إرسال كافة تفاصيل باقات سويفت مايند والأسعار على الخاص 📩');
  const [inboxAutoFlow, setInboxAutoFlow] = useState('مرحباً بك في سويفت مايند (Swift Mind). كيف يمكننا مساعدتك اليوم؟\n1️⃣ تطوير موقع إلكتروني أو متجر\n2️⃣ حملات إعلانية وتصوير ريلز\n3️⃣ تصدر نتائج جوجل وسيو (SEO)');

  // Handle RBM Live Extraction Simulation with variable batch count
  const handleStartRbmExtraction = (countToExtract?: number) => {
    const finalCount = countToExtract || extractCount || 20;
    setIsExtracting(true);
    setExtractProgress({ current: 0, total: finalCount });

    let currentProgress = 0;
    const intervalTime = Math.max(25, Math.min(100, 1200 / finalCount));

    const progressInterval = setInterval(() => {
      currentProgress += Math.max(1, Math.floor(finalCount / 10));
      if (currentProgress >= finalCount) {
        currentProgress = finalCount;
        clearInterval(progressInterval);
      }
      setExtractProgress({ current: currentProgress, total: finalCount });
    }, intervalTime);

    setTimeout(() => {
      clearInterval(progressInterval);

      const newBatchItems: RbmExtractedItem[] = [];

      for (let i = 0; i < finalCount; i++) {
        let sourceType: RbmExtractedItem['sourceType'] = 'post_comment';
        let title = 'بوست محدد';
        let snippet = 'تم استخراج العميل بنجاح من تعليقات البوست';
        let sentiment: RbmExtractedItem['sentiment'] = 'high_intent';

        const randComment = rbmCommentTemplates[(i + Math.floor(Math.random() * rbmCommentTemplates.length)) % rbmCommentTemplates.length];
        const randAuthor = rbmAuthors[(i + Math.floor(Math.random() * rbmAuthors.length)) % rbmAuthors.length];
        const randBusiness = rbmBusinesses[(i + Math.floor(Math.random() * rbmBusinesses.length)) % rbmBusinesses.length];
        const randCity = rbmLocations[(i + Math.floor(Math.random() * rbmLocations.length)) % rbmLocations.length];

        let authorFinal = randAuthor;
        let businessFinal = randBusiness;

        const isNurseryQuery = (targetUrlOrKeyword && targetUrlOrKeyword.includes('حضان')) || 
                               (targetNicheKeyword && targetNicheKeyword.includes('حضان'));

        if (scraperMode === 'post_comments') {
          sourceType = 'post_comment';
          title = `تعليقات بوست: ${targetUrlOrKeyword.substring(0, 35)}...`;
          snippet = `علق بالبوست: "${randComment}"`;
          if (isNurseryQuery && i === 0) {
            authorFinal = 'أ/ منى عبد الحميد (مديرة حضانة)';
            businessFinal = 'مديرة حضانة أطفال وتأسيس لغات';
            snippet = 'علق بالبوست: "أنا مديرة حضانة وعايزة ناس شاطرة تمسك شغل السوشيال ميديا وتصميم بوستات وفيديوهات ريلز، للتواصل واتساب: 01023456789"';
          }
        } else if (scraperMode === 'group_members') {
          sourceType = 'group_member';
          title = 'عضو نشط بجروب مستهدف';
          snippet = 'عضو نشط ومسؤول بشركة تجارية، متفاعل باستمرار ولديه نشاط معلن ورقم هاتف متاح';
        } else if (scraperMode === 'group_reacts') {
          sourceType = 'group_react';
          title = 'متفاعل بجروب مستهدف (Love / Care)';
          snippet = 'تفاعل مع منشور تسويقي عن مضاعفة المبيعات وتطوير المتاجر وسيو محركات البحث';
          sentiment = 'interested';
        } else if (scraperMode === 'page_reacts') {
          sourceType = 'page_react';
          title = 'متفاعل مع صفحة منافس';
          snippet = 'معجب ومتفاعل نشط على صفحة شركة تسويق منافسة ولديه اهتمام بخدمات التسويق';
        } else if (scraperMode === 'sponsored_ad_comments') {
          sourceType = 'ad_comment';
          title = 'إعلان ممول نشط للمنافسين';
          snippet = `علق على الإعلان الممول: "${randComment}"`;
        } else if (scraperMode === 'competitor_niche_search') {
          sourceType = 'competitor_page_lead';
          title = `بحث صفحات النيتش: ${targetNicheKeyword}`;
          snippet = `${businessFinal} في النيتش المستهدف مع رقم هاتف معتمد وبيانات اتصال كاملة`;
        }

        // Extract phone directly from snippet to guarantee 100% exact match
        const phonesInSnippet = extractPhoneNumbersFromText(snippet);
        let phone = '';
        if (phonesInSnippet.length > 0 && phonesInSnippet[0].isValid) {
          phone = phonesInSnippet[0].formattedInternational;
        } else {
          // Egyptian mobile: 8 digits after operator prefix (e.g. 010xxxxxxxx -> 11 digits)
          const operators = ['10', '11', '12', '15'];
          const eightDigits = Math.floor(10000000 + Math.random() * 89999999);
          phone = `+20${operators[i % operators.length]}${eightDigits}`;
        }

        const generatedItem: RbmExtractedItem = {
          id: `rbm-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`,
          sourceType,
          targetName: title,
          authorName: `${authorFinal} (${scraperMode === 'sponsored_ad_comments' ? 'عميل إعلان ممول' : 'عميل مهتم'})`,
          phone,
          facebookId: `1000${Math.floor(100000000 + Math.random() * 900000000)}`,
          profileUrl: 'https://facebook.com/profile/user_target',
          commentText: snippet,
          interactionType: scraperMode === 'group_react' ? 'love' : 'comment',
          city: targetLocation || randCity,
          jobOrBusiness: businessFinal,
          sentiment,
          extractedAt: i === 0 ? 'الآن (منذ ثوانٍ)' : `منذ ${i * 2} دقيقة`,
          leadScore: Math.floor(88 + Math.random() * 11),
          status: 'extracted'
        };

        newBatchItems.push(generatedItem);
      }

      setExtractedItems(prev => [...newBatchItems, ...prev]);
      setIsExtracting(false);
      setSuccessNotice(`🎉 تم استخراج ${finalCount} عميل مستهدف بنجاح بواسطة سيستم RBM & Bot X وحفظهم في القائمة!`);
      setTimeout(() => setSuccessNotice(null), 4000);
    }, 1200);
  };

  // Convert RBM Item to Lead
  const handleConvertRbmToLead = (item: RbmExtractedItem) => {
    const newLead: Lead = {
      id: `lead-rbm-${item.id}`,
      facebookId: item.facebookId,
      name: item.authorName,
      phone: item.phone,
      gender: 'male',
      location: item.city || 'مصر',
      governorate: item.city?.includes('الإسكندرية') ? 'الإسكندرية' : 'القاهرة',
      work: item.jobOrBusiness || 'نشاط تجاري',
      interest: `استخراج RBM (${item.targetName})`,
      budget: '3,500,000 ج.م',
      leadScore: item.leadScore || 92,
      qualityTier: item.leadScore > 90 ? 'hot' : 'warm',
      source: item.sourceType === 'ad_comment' ? 'meta_lead_ads' : 'facebook_post',
      status: 'review_queue',
      createdAt: new Date().toISOString().split('T')[0],
      interactionSnippet: `${item.targetName} - ${item.commentText}`,
      consentOptIn: true,
      dealValue: 15000,
      notes: [
        {
          id: `note-${Date.now()}`,
          author: 'سيستم RBM & Bot X',
          text: `تم استخراج العميل من ${item.targetName} برقم هاتف وتفاعل نشط. جاهز لمراسلة الواتساب وإعادة الاستهداف.`,
          createdAt: new Date().toISOString().split('T')[0]
        }
      ]
    };

    onImportLeads([newLead]);
    setSuccessNotice(`تم تصدير العميل "${item.authorName}" إلى طابور المراجعة وإدارة العملاء بالـ CRM بنجاح!`);
    setTimeout(() => setSuccessNotice(null), 3000);
  };

  // Handle Wzila Mass Re-targeting
  const handleLaunchWzilaReTargeting = () => {
    setIsReTargetingAll(true);
    setReTargetProgress(10);
    
    const interval = setInterval(() => {
      setReTargetProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsReTargetingAll(false);
          setWzilaLeads(current => current.map(l => ({ ...l, reTargetStatus: 'sent' })));
          setSuccessNotice('🚀 تم إعادة مراسلة جميع العملاء السابقين باسم الصفحة بنجاح عبر منصة وزيلا (Wzila) في أقل من دقيقة!');
          setTimeout(() => setSuccessNotice(null), 4000);
          return 100;
        }
        return prev + 30;
      });
    }, 600);
  };

  // Convert Wzila Lead to CRM Lead
  const handleConvertWzilaToLead = (wz: WzilaInboxLead) => {
    const newLead: Lead = {
      id: `lead-wzila-${wz.id}`,
      name: wz.senderName,
      phone: wz.senderPhone || '+201012345678',
      gender: 'male',
      location: 'القاهرة، مصر',
      governorate: 'القاهرة',
      work: wz.pageName,
      interest: `إعادة استهداف وزيلا (${wz.suggestedOffer})`,
      budget: '12,500 ج.م',
      leadScore: 96,
      qualityTier: 'hot',
      source: 'page_engagement',
      status: 'review_queue',
      createdAt: new Date().toISOString().split('T')[0],
      interactionSnippet: `مراسل قديم للصفحة (${wz.lastInteractionDaysAgo} يوم مضى): ${wz.lastMessage}`,
      consentOptIn: true,
      dealValue: 12500,
      notes: [
        {
          id: `note-${Date.now()}`,
          author: 'منصة وزيلا (Wzila)',
          text: `تم استعادة العميل من رسائل الصفحة القديمة وإرسال العرض: ${wz.suggestedOffer}`,
          createdAt: new Date().toISOString().split('T')[0]
        }
      ]
    };

    onImportLeads([newLead]);
    setSuccessNotice(`تم تصدير مراسل الصفحة "${wz.senderName}" إلى طابور مراجعة الـ CRM بنجاح!`);
    setTimeout(() => setSuccessNotice(null), 3000);
  };

  // Copy helper
  const handleCopyPhone = (phone: string, id: string) => {
    navigator.clipboard.writeText(phone);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Direct WhatsApp helper
  const handleSendDirectWhatsApp = (phone: string, name: string, context: string) => {
    const validated = validateAndFormatPhone(phone);
    const cleanPhone = validated.cleanDigits || phone.replace(/[^0-9]/g, '');
    const text = encodeURIComponent(`مرحباً أستاذ ${name}، معك فريق سويفت مايند للتسويق والحلول الرقمية. بخصوص استفسارك عن ${context}، يسعدنا تقديم عرضنا المخصص لحضرتك.`);
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  // Filtered RBM items
  const displayedItems = extractedItems.filter(item => {
    return (
      item.authorName.toLowerCase().includes(filterSearch.toLowerCase()) ||
      item.phone.includes(filterSearch) ||
      item.targetName.toLowerCase().includes(filterSearch.toLowerCase()) ||
      (item.city && item.city.toLowerCase().includes(filterSearch.toLowerCase())) ||
      (item.jobOrBusiness && item.jobOrBusiness.toLowerCase().includes(filterSearch.toLowerCase()))
    );
  });

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="bg-[#0f1017] border border-white/[0.08] p-6 rounded-3xl space-y-4">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.4)]">
              <Bot className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-black text-white">منظومة RBM و Bot X للتسويق المتقدم وإعادة الاستهداف</h2>
                <span className="px-3 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 font-bold text-xs">
                  Bot X Marketing + RBM System
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-bold text-[11px]">
                  منصة وزيلا (Wzila) لإعادة الاستهداف
                </span>
              </div>
              <p className="text-xs text-[#94a3b8] mt-1.5 leading-relaxed">
                في دقيقة واحدة: استخرج داتا العملاء من تعليقات البوستات، أعضاء ومتفاعلي الجروبات، الإعلانات الممولة، وصفحات المنافسين + أعد مراسلة كل من راسل صفحتك باسم الصفحة بضغطة زر واحدة!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const header = 'الاسم,رقم الهاتف,المصدر,النشاط / الوظيفة,المدينة,درجة الاهتمام,نص التعليق / التفاعل,تاريخ الاستخراج\n';
                const rows = displayedItems.map(l => 
                  `"${l.authorName}","${l.phone}","${l.targetName}","${l.jobOrBusiness || ''}","${l.city || ''}","${l.leadScore}%","${l.commentText?.replace(/"/g, '""') || ''}","${l.extractedAt}"`
                ).join('\n');
                const blob = new Blob(['\ufeff' + header + rows], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `rbm_bot_x_extracted_leads_${Date.now()}.csv`;
                a.click();
              }}
              className="px-4 py-2.5 rounded-2xl bg-[#161722] hover:bg-[#1f2130] text-slate-200 border border-white/[0.08] font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>تصدير ملف Excel / CSV ({displayedItems.length})</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs scrollbar-none">
          <button
            onClick={() => setActiveTab('rbm_scrapers')}
            className={`px-4 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'rbm_scrapers'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]'
                : 'bg-[#14151e] hover:bg-[#1c1d2b] text-slate-400 border border-white/[0.05]'
            }`}
          >
            <Target className="w-4 h-4 text-cyan-400" />
            <span>🎯 استخراج داتا المنافسين والمنشورات (RBM Engine)</span>
          </button>

          <button
            onClick={() => setActiveTab('wzila_inbox')}
            className={`px-4 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'wzila_inbox'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                : 'bg-[#14151e] hover:bg-[#1c1d2b] text-slate-400 border border-white/[0.05]'
            }`}
          >
            <RotateCcw className="w-4 h-4 text-emerald-400" />
            <span>🔥 منصة وزيلا (Wzila): إعادة مراسلة كل مراسلي الصفحة</span>
          </button>

          <button
            onClick={() => setActiveTab('auto_group_poster')}
            className={`px-4 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'auto_group_poster'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-[#14151e] hover:bg-[#1c1d2b] text-slate-400 border border-white/[0.05]'
            }`}
          >
            <Share2 className="w-4 h-4 text-pink-400" />
            <span>🚀 النشر التلقائي في جروبات الفيس بفاصل زمني</span>
          </button>

          <button
            onClick={() => setActiveTab('cloud_whatsapp')}
            className={`px-4 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'cloud_whatsapp'
                ? 'bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                : 'bg-[#14151e] hover:bg-[#1c1d2b] text-slate-400 border border-white/[0.05]'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>📱 حملات واتس كلاود مجدولة بكميات</span>
          </button>

          <button
            onClick={() => setActiveTab('ai_chatbot')}
            className={`px-4 py-2.5 rounded-xl font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'ai_chatbot'
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                : 'bg-[#14151e] hover:bg-[#1c1d2b] text-slate-400 border border-white/[0.05]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>🤖 شات بوت ذكاء اصطناعي ورد تلقائي</span>
          </button>
        </div>
      </div>

      {successNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* TAB 1: RBM TARGETED DATA EXTRACTION */}
      {activeTab === 'rbm_scrapers' && (
        <div className="space-y-6">
          {/* Sub-mode Buttons Selector */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-5 space-y-3">
            <h3 className="text-xs font-black text-slate-200 flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>اختر نوع الاستخراج المستهدف عبر سيستم RBM:</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 text-xs">
              <button
                onClick={() => {
                  setScraperMode('post_comments');
                  setTargetUrlOrKeyword('https://facebook.com/KingMasterRealEstate/posts/109283746192');
                }}
                className={`p-3.5 rounded-2xl text-right transition-all cursor-pointer border ${
                  scraperMode === 'post_comments'
                    ? 'bg-blue-600/20 border-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)]'
                    : 'bg-[#14151e] border-white/[0.06] text-slate-300 hover:bg-[#1a1c2a]'
                }`}
              >
                <div className="font-bold flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-blue-400" />
                  <span>1. استخراج داتا تعليقات بوست محدد</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">سحب المعلقين وأرقامهم والنيّة الشرائية فوراً</div>
              </button>

              <button
                onClick={() => {
                  setScraperMode('group_members');
                  setTargetUrlOrKeyword('https://facebook.com/groups/investors.egypt.gulf');
                }}
                className={`p-3.5 rounded-2xl text-right transition-all cursor-pointer border ${
                  scraperMode === 'group_members'
                    ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.3)]'
                    : 'bg-[#14151e] border-white/[0.06] text-slate-300 hover:bg-[#1a1c2a]'
                }`}
              >
                <div className="font-bold flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-400" />
                  <span>2. استخراج داتا أعضاء جروب محدد</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">سحب آلاف الأعضاء مع الوظائف وأرقام الهواتف</div>
              </button>

              <button
                onClick={() => {
                  setScraperMode('group_reacts');
                  setTargetUrlOrKeyword('https://facebook.com/groups/ecommerce.owners/posts/90123');
                }}
                className={`p-3.5 rounded-2xl text-right transition-all cursor-pointer border ${
                  scraperMode === 'group_reacts'
                    ? 'bg-purple-600/20 border-purple-500 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                    : 'bg-[#14151e] border-white/[0.06] text-slate-300 hover:bg-[#1a1c2a]'
                }`}
              >
                <div className="font-bold flex items-center gap-2">
                  <Heart className="w-4 h-4 text-purple-400" />
                  <span>3. استخراج متفاعلين جروب محدد</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">سحب المتفاعلين بـ (Love, Like, Care) والناشرين</div>
              </button>

              <button
                onClick={() => {
                  setScraperMode('page_reacts');
                  setTargetUrlOrKeyword('https://facebook.com/CompetitorAgencyOfficial');
                }}
                className={`p-3.5 rounded-2xl text-right transition-all cursor-pointer border ${
                  scraperMode === 'page_reacts'
                    ? 'bg-pink-600/20 border-pink-500 text-white shadow-[0_0_15px_rgba(236,72,153,0.3)]'
                    : 'bg-[#14151e] border-white/[0.06] text-slate-300 hover:bg-[#1a1c2a]'
                }`}
              >
                <div className="font-bold flex items-center gap-2">
                  <ThumbsUp className="w-4 h-4 text-pink-400" />
                  <span>4. استخراج متفاعلين صفحة محددة</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">استهداف جمهور المنافسين الأكثر تفاعلاً وشراءً</div>
              </button>

              <button
                onClick={() => {
                  setScraperMode('sponsored_ad_comments');
                  setTargetUrlOrKeyword('https://facebook.com/ads/archive/render_ad?id=892348910');
                }}
                className={`p-3.5 rounded-2xl text-right transition-all cursor-pointer border ${
                  scraperMode === 'sponsored_ad_comments'
                    ? 'bg-amber-600/20 border-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                    : 'bg-[#14151e] border-white/[0.06] text-slate-300 hover:bg-[#1a1c2a]'
                }`}
              >
                <div className="font-bold flex items-center gap-2">
                  <Megaphone className="w-4 h-4 text-amber-400" />
                  <span>5. استخراج تعليقات من إعلان ممول</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">أعلى العملاء سخونة وجاهزية للشراء الفوري (Hot Leads)</div>
              </button>

              <button
                onClick={() => {
                  setScraperMode('competitor_niche_search');
                  setTargetUrlOrKeyword('شركات مقاولات وتشطيبات مصر والإسكندرية');
                }}
                className={`p-3.5 rounded-2xl text-right transition-all cursor-pointer border ${
                  scraperMode === 'competitor_niche_search'
                    ? 'bg-cyan-600/20 border-cyan-500 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)]'
                    : 'bg-[#14151e] border-white/[0.06] text-slate-300 hover:bg-[#1a1c2a]'
                }`}
              >
                <div className="font-bold flex items-center gap-2">
                  <Search className="w-4 h-4 text-cyan-400" />
                  <span>6. صائد الصفحات والمتفاعلين بالنيتش</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-1">البحث بالكلمات المفتاحية وسحب متفاعليهم وأرقامهم</div>
              </button>
            </div>
          </div>

          {/* Form Parameters & Live Engine Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-indigo-400" />
                  <span>إعدادات استخراج RBM الفورية:</span>
                </h3>
                <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-lg border border-emerald-500/20 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  محرك RBM متصل ونشط
                </span>
              </div>

              <div className="space-y-3 text-xs">
                {scraperMode === 'competitor_niche_search' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">النيتش / التخصص المستهدف للبحث</label>
                      <input
                        type="text"
                        value={targetNicheKeyword}
                        onChange={(e) => setTargetNicheKeyword(e.target.value)}
                        placeholder="مثال: شركات استيراد، عيادات ليزر، مطاعم..."
                        className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">المنطقة الجغرافية / المدينة</label>
                      <input
                        type="text"
                        value={targetLocation}
                        onChange={(e) => setTargetLocation(e.target.value)}
                        placeholder="مثال: القاهرة، التجمع، الإسكندرية، الرياض..."
                        className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">
                      {scraperMode === 'post_comments' && 'رابط البوست المستهدف (Facebook Post URL)'}
                      {scraperMode === 'group_members' && 'رابط الجروب المستهدف (Facebook Group URL)'}
                      {scraperMode === 'group_reacts' && 'رابط المنشور أو الجروب لاستخراج المتفاعلين'}
                      {scraperMode === 'page_reacts' && 'رابط صفحة المنافس (Competitor Page URL)'}
                      {scraperMode === 'sponsored_ad_comments' && 'رابط الإعلان الممول أو المنشور الإعلاني'}
                    </label>
                    <input
                      type="text"
                      value={targetUrlOrKeyword}
                      onChange={(e) => setTargetUrlOrKeyword(e.target.value)}
                      placeholder="https://facebook.com/..."
                      className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-indigo-500 font-mono text-left dir-ltr"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between p-3 rounded-2xl bg-[#14151e] border border-white/[0.05]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span className="text-slate-300">فلترة الأرقام والهواتف الصالحة للواتساب فقط (Anti-Spam)</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={extractPhonesOnly}
                    onChange={(e) => setExtractPhonesOnly(e.target.checked)}
                    className="w-4 h-4 accent-indigo-500 rounded cursor-pointer"
                  />
                </div>

                {/* Batch Count Quantity Selector */}
                <div className="bg-[#141520] border border-indigo-500/20 rounded-2xl p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-black text-slate-200 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                      <span>تحديد كمية السحب لسيستم RBM (اضغط على عدد العملاء):</span>
                    </label>
                    <span className="text-xs font-black text-indigo-300 bg-indigo-500/15 border border-indigo-400/30 px-3 py-1 rounded-xl">
                      العدد المحدد: <strong className="text-white text-sm">{extractCount}</strong> عميل
                    </span>
                  </div>

                  {/* Preset Pills */}
                  <div className="flex flex-wrap items-center gap-2">
                    {rbmCountPresets.map(preset => {
                      const isSelected = extractCount === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => {
                            setExtractCount(preset);
                            setCustomCountInput(preset.toString());
                          }}
                          className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)] border border-indigo-400'
                              : 'bg-[#181a26] hover:bg-[#202334] text-slate-300 border border-white/[0.08]'
                          }`}
                        >
                          <span>سحب {preset} عميل</span>
                          {preset === 20 && <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">موصى به</span>}
                          {preset === 30 && <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">الأكثر طلباً 🔥</span>}
                          {preset === 50 && <span className="text-[10px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded">سريع ⚡</span>}
                          {preset === 100 && <span className="text-[10px] bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded">سحب ضخم 🚀</span>}
                        </button>
                      );
                    })}

                    <div className="flex items-center gap-1.5 bg-[#181a26] border border-white/[0.08] px-3 py-1 rounded-xl text-xs">
                      <span className="text-slate-400 font-bold">أو عدد مخصص:</span>
                      <input
                        type="number"
                        min="1"
                        max="500"
                        value={customCountInput}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCustomCountInput(val);
                          const num = parseInt(val, 10);
                          if (!isNaN(num) && num > 0) {
                            setExtractCount(num);
                          }
                        }}
                        className="w-14 bg-black/40 border border-indigo-500/40 rounded-lg px-2 py-1 text-white font-mono text-center font-bold focus:outline-none focus:border-indigo-400"
                      />
                      <span className="text-slate-400">عميل</span>
                    </div>
                  </div>

                  {/* 1-Click quick triggers */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/[0.05] text-[11px]">
                    <span className="text-slate-400 font-bold">⚡ سحب مباشر بضغطة واحدة:</span>
                    <button
                      type="button"
                      disabled={isExtracting}
                      onClick={() => {
                        setExtractCount(20);
                        setCustomCountInput('20');
                        handleStartRbmExtraction(20);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-900/40 hover:bg-indigo-800/60 border border-indigo-500/40 text-indigo-200 font-bold cursor-pointer disabled:opacity-50 transition-all"
                    >
                      سحب 20 عميل فوراً ⚡
                    </button>
                    <button
                      type="button"
                      disabled={isExtracting}
                      onClick={() => {
                        setExtractCount(30);
                        setCustomCountInput('30');
                        handleStartRbmExtraction(30);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-900/40 hover:bg-amber-800/60 border border-amber-500/40 text-amber-200 font-bold cursor-pointer disabled:opacity-50 transition-all"
                    >
                      سحب 30 عميل فوراً 🔥
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Extraction Progress */}
              {isExtracting && (
                <div className="bg-[#14151e] border border-indigo-500/40 p-4 rounded-2xl space-y-2 animate-pulse">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-indigo-300 flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                      <span>جاري سحب واستخراج داتا العملاء والأرقام عبر سيستم RBM...</span>
                    </span>
                    <span className="text-emerald-400 font-mono">
                      {extractProgress.current} / {extractProgress.total} عميل مستخرج ({Math.round((extractProgress.current / extractProgress.total) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden border border-white/[0.08]">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.round((extractProgress.current / extractProgress.total) * 100))}%` }}
                    ></div>
                  </div>
                </div>
              )}

              <button
                onClick={() => handleStartRbmExtraction(extractCount)}
                disabled={isExtracting}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-black text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(99,102,241,0.45)] transition-all cursor-pointer disabled:opacity-50"
              >
                {isExtracting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 text-amber-300" />}
                <span>
                  {isExtracting 
                    ? `جاري سحب ${extractProgress.current} من أصل ${extractProgress.total} عميل...` 
                    : `🚀 بدء سحب ${extractCount} عميل مستهدف من الفيس بوك والمنشورات عبر RBM`}
                </span>
              </button>
            </div>

            {/* RBM Highlights Guide */}
            <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-3.5 text-xs">
              <h4 className="font-black text-slate-200 flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                <span>مميزات سيستم RBM & Bot X:</span>
              </h4>

              <div className="space-y-2 text-slate-300">
                <div className="p-2.5 rounded-xl bg-[#161722] border border-white/[0.05] flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span><strong>استخراج داتا المنافسين:</strong> سحب المعلقين والمتفاعلين على إعلانات وبوستات المنافسين.</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#161722] border border-white/[0.05] flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span><strong>أرقام هواتف موثقة:</strong> استخراج أرقام WhatsApp جاهزة للمراسلة المباشرة.</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#161722] border border-white/[0.05] flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-400 shrink-0" />
                  <span><strong>تصدير بضغطة زر:</strong> إيداع فوري بالـ CRM أو تحميل ملف Excel / CSV.</span>
                </div>
              </div>
            </div>
          </div>

          {/* Extracted Listings Table */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <span>قائمة داتا العملاء المستخرجة ({displayedItems.length})</span>
                  <span className="text-[10px] text-cyan-400 font-bold bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
                    جاهزة لإعادة الاستهداف
                  </span>
                </h3>
                <p className="text-xs text-[#94a3b8] mt-0.5">تشمل اسم العميل، رقم الهاتف، النشاط، مصدر الاستخراج، والتعليق أو التفاعل.</p>
              </div>

              <div className="w-full sm:w-80 relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                <input
                  type="text"
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                  placeholder="ابحث بالاسم، الهاتف، المنشور، المدينة..."
                  className="w-full bg-[#161722] border border-white/[0.08] rounded-xl pr-9 pl-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedItems.map(item => (
                <div
                  key={item.id}
                  className="bg-[#14151e] border border-white/[0.06] hover:border-indigo-500/40 rounded-3xl p-5 space-y-3.5 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600/20 text-indigo-300 font-bold text-[10px] border border-indigo-500/30">
                        {item.targetName.length > 28 ? item.targetName.substring(0, 28) + '...' : item.targetName}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-md">
                        درجة النية: {item.leadScore}%
                      </span>
                    </div>

                    <h4 className="font-black text-white text-sm">{item.authorName}</h4>
                    <div className="text-xs text-slate-400 mt-0.5">{item.jobOrBusiness}</div>
                  </div>

                  <div className="space-y-2 text-xs bg-[#191b26] p-3 rounded-2xl border border-white/[0.04]">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span>الهاتف:</span>
                      </span>
                      <div className="flex items-center gap-1">
                        <span className="font-mono text-emerald-400 font-bold dir-ltr">{item.phone}</span>
                        <button
                          onClick={() => handleCopyPhone(item.phone, item.id)}
                          className="p-1 rounded bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 cursor-pointer"
                          title="نسخ الرقم"
                        >
                          {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">المدينة:</span>
                      <span className="text-slate-200">{item.city || 'القاهرة'}</span>
                    </div>

                    {item.commentText && (
                      <div className="pt-1.5 border-t border-white/[0.05]">
                        <span className="text-[10px] text-slate-400 block mb-0.5">التفاعل / التعليق:</span>
                        <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed bg-black/20 p-1.5 rounded-lg">
                          "{item.commentText}"
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleSendDirectWhatsApp(item.phone, item.authorName, item.targetName)}
                      className="p-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 font-bold text-xs flex items-center gap-1 cursor-pointer"
                      title="فتح محادثة واتساب فورية"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>واتساب</span>
                    </button>

                    <button
                      onClick={() => handleConvertRbmToLead(item)}
                      className="px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>تصدير CRM</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WZILA INBOX RE-TARGETER */}
      {activeTab === 'wzila_inbox' && (
        <div className="space-y-6">
          {/* Wzila Hero Banner */}
          <div className="bg-gradient-to-br from-emerald-950/60 via-[#0f1017] to-teal-950/60 border border-emerald-500/30 rounded-3xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <RotateCcw className="w-5 h-5 text-emerald-400" />
                    <span>🚀 في أقل من دقيقة… رجّع كل عملاءك تاني مع منصة وزيلا (Wzila)!</span>
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px] border border-emerald-500/30">
                    Messenger Auto Re-Targeter
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed max-w-3xl">
                  لو حد بعتلك رسالة على فيسبوك قبل كده ومردتش أو ضاع منك… دلوقتي تقدر ترجع تكلمه تاني بعرض جديد باسم الصفحة بشكل جماعي واحترافي وتضاعف مبيعاتك من نفس العملاء بكل سهولة!
                </p>
              </div>

              <button
                onClick={handleLaunchWzilaReTargeting}
                disabled={isReTargetingAll}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)] cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isReTargetingAll ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>{isReTargetingAll ? `جاري المراسلة (${reTargetProgress}%)...` : 'إعادة مراسلة كل العملاء القدامى الآن'}</span>
              </button>
            </div>

            {isReTargetingAll && (
              <div className="w-full bg-[#161722] rounded-full h-2.5 overflow-hidden border border-white/[0.08]">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-500 rounded-full"
                  style={{ width: `${reTargetProgress}%` }}
                ></div>
              </div>
            )}
          </div>

          {/* Broadcast Message Composer */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <h4 className="text-xs font-black text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-emerald-400" />
              <span>نص رسالة العرض الجديد الموجهة لمراسلي الصفحة (Broadcast Campaign):</span>
            </h4>

            <textarea
              rows={3}
              value={customBroadcastMsg}
              onChange={(e) => setCustomBroadcastMsg(e.target.value)}
              className="w-full bg-[#161722] border border-white/[0.08] focus:border-emerald-500 rounded-2xl p-3.5 text-white text-xs leading-relaxed focus:outline-none resize-none"
            />
          </div>

          {/* Inbox Leads List */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <h4 className="text-xs font-black text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>العملاء المتاح استعادتهم ومراسلتهم باسم الصفحة ({wzilaLeads.length})</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {wzilaLeads.map(wz => (
                <div
                  key={wz.id}
                  className="p-5 rounded-3xl bg-[#14151e] border border-white/[0.06] hover:border-emerald-500/40 space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-white text-sm">{wz.senderName}</span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/10 text-amber-300 font-bold text-[10px]">
                      راسل الصفحة منذ {wz.lastInteractionDaysAgo} يوم
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/20 text-slate-300 text-[11px] leading-relaxed">
                    <span className="text-slate-400 font-bold block mb-0.5">آخر رسالة سابقة للعميل:</span>
                    "{wz.lastMessage}"
                  </div>

                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px]">
                    <strong className="text-emerald-400">العرض المقترح:</strong> {wz.suggestedOffer}
                  </div>

                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
                    <span className="font-mono text-slate-400">{wz.senderPhone || 'جاهز للمسنجر'}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleConvertWzilaToLead(wz)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 font-bold cursor-pointer"
                      >
                        إيداع بالـ CRM
                      </button>
                      <button
                        onClick={() => {
                          setSuccessNotice(`تم إرسال العرض الجديد باسم الصفحة للعميل "${wz.senderName}" بنجاح!`);
                          setTimeout(() => setSuccessNotice(null), 3000);
                        }}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold cursor-pointer shadow"
                      >
                        إرسال العرض فوراً
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AUTO GROUP POSTER WITH SAFE INTERVALS */}
      {activeTab === 'auto_group_poster' && (
        <div className="space-y-6">
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-purple-400" />
                  <span>النشر التلقائي في جروبات الفيسبوك مع فواصل زمنية وجدولة أمان (Safe Intervals)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">نشر متواصل بسرعة فائقة مع نظام Spintax وتغيير النصوص لتجنب حظر الخوارزميات.</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-[#161722] px-3 py-1.5 rounded-xl border border-white/[0.08]">
                  <span>الفاصل الزمني:</span>
                  <select
                    value={postingIntervalSeconds}
                    onChange={(e) => setPostingIntervalSeconds(Number(e.target.value))}
                    className="bg-transparent text-purple-400 font-bold focus:outline-none cursor-pointer"
                  >
                    <option value={30}>30 ثانية</option>
                    <option value={45}>45 ثانية</option>
                    <option value={60}>60 ثانية (موصى به)</option>
                    <option value={90}>90 ثانية</option>
                    <option value={120}>120 ثانية</option>
                  </select>
                </div>

                <button
                  onClick={() => {
                    setIsPostingActive(!isPostingActive);
                    if (!isPostingActive) {
                      setSuccessNotice(`تم بدء حملة النشر التلقائي بفاصل زمني ${postingIntervalSeconds} ثانية بين كل جروب!`);
                    } else {
                      setSuccessNotice('تم إيقاف النشر التلقائي مؤقتاً.');
                    }
                    setTimeout(() => setSuccessNotice(null), 3000);
                  }}
                  className={`px-5 py-2.5 rounded-2xl font-black text-xs flex items-center gap-2 cursor-pointer transition-all shadow ${
                    isPostingActive
                      ? 'bg-amber-600 hover:bg-amber-500 text-white'
                      : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white'
                  }`}
                >
                  {isPostingActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isPostingActive ? 'إيقاف النشر' : 'بدء النشر التلقائي في الجروبات'}</span>
                </button>
              </div>
            </div>

            {/* Post Content */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300">نص المنشور الترويجي الموجه للجروبات:</label>
              <textarea
                rows={3}
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                className="w-full bg-[#161722] border border-white/[0.08] focus:border-purple-500 rounded-2xl p-3.5 text-white text-xs leading-relaxed focus:outline-none resize-none"
              />
            </div>

            {/* Groups Table */}
            <div className="space-y-2 pt-2">
              <span className="text-xs font-bold text-slate-300 block">الجروبات المجدولة للنشر ({groupSchedules.length}):</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {groupSchedules.map(grp => (
                  <div key={grp.id} className="p-4 rounded-2xl bg-[#14151e] border border-white/[0.06] text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{grp.groupName}</span>
                      <span className="text-[10px] text-purple-400 font-bold bg-purple-500/10 px-2 py-0.5 rounded-md">
                        {grp.membersCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>التصنيف: {grp.category}</span>
                      <span className="font-mono text-emerald-400">فاصل {postingIntervalSeconds} ث</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CLOUD WHATSAPP SCHEDULER */}
      {activeTab === 'cloud_whatsapp' && (
        <div className="space-y-6">
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-emerald-400" />
                  <span>إرسال رسائل واتساب تلقائياً عن طريق الكلاود بجدولة الحملات في مواعيد محددة</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">حملات سحابية ترسل بكميات كبيرة مع حماية من الحظر بدون الحاجة لفتح المتصفح.</p>
              </div>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-lg border border-emerald-500/20">
                Cloud Server V4.8
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">اسم الحملة السحابية</label>
                <input
                  type="text"
                  value={waCampaignName}
                  onChange={(e) => setWaCampaignName(e.target.value)}
                  className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">تاريخ الإرسال المجدول</label>
                <input
                  type="date"
                  value={waScheduleDate}
                  onChange={(e) => setWaScheduleDate(e.target.value)}
                  className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">وقت الإرسال (توقيت السيرفر)</label>
                <input
                  type="time"
                  value={waScheduleTime}
                  onChange={(e) => setWaScheduleTime(e.target.value)}
                  className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              onClick={() => {
                setIsWaScheduled(true);
                setSuccessNotice(`تمت جدولة الحملة السحابية "${waCampaignName}" بنجاح ليوم ${waScheduleDate} في تمام ${waScheduleTime}!`);
                setTimeout(() => setSuccessNotice(null), 3500);
              }}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.4)]"
            >
              <Calendar className="w-4 h-4" />
              <span>تأكيد وجدولة الحملة السحابية على سيرفر الكلاود</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: AI CHATBOT & AUTO-REPLY */}
      {activeTab === 'ai_chatbot' && (
        <div className="space-y-6">
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>شات بوت ذكاء اصطناعي للرد التلقائي على التعليقات والرسائل</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">الرد الآلي على تعليقات الإعلانات والمنشورات فوراً وإرسال التفاصيل والأسعار بالخاص (Inbox Flow).</p>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-300">حالة الشات بوت:</span>
                <button
                  onClick={() => setChatbotAutoReplyActive(!chatbotAutoReplyActive)}
                  className={`px-3 py-1 rounded-xl font-bold transition-all cursor-pointer ${
                    chatbotAutoReplyActive ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {chatbotAutoReplyActive ? 'مفعّل ونشط ✅' : 'متوقف'}
                </button>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">الرد التلقائي العام على تعليقات البوستات والإعلانات الممولة:</label>
                <input
                  type="text"
                  value={commentReplyTemplate}
                  onChange={(e) => setCommentReplyTemplate(e.target.value)}
                  className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">سيناريو الرد التفاعلي الفوري على الخاص (Private Messenger Bot):</label>
                <textarea
                  rows={4}
                  value={inboxAutoFlow}
                  onChange={(e) => setInboxAutoFlow(e.target.value)}
                  className="w-full bg-[#161722] border border-white/[0.08] focus:border-amber-500 rounded-2xl p-3.5 text-white text-xs leading-relaxed focus:outline-none resize-none"
                />
              </div>
            </div>

            <button
              onClick={() => {
                setSuccessNotice('تم حفظ وتحديث إعدادات الشات بوت والرد الآلي بنجاح!');
                setTimeout(() => setSuccessNotice(null), 3000);
              }}
              className="px-6 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-black text-xs flex items-center gap-2 cursor-pointer shadow"
            >
              <Check className="w-4 h-4" />
              <span>حفظ سيناريوهات الشات بوت</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
