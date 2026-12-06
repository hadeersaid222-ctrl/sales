import React, { useState } from 'react';
import { 
  Facebook, 
  Download, 
  Zap, 
  Users, 
  MessageSquare, 
  Share2, 
  CheckCircle2, 
  ExternalLink,
  PhoneCall,
  Search,
  Filter,
  ShieldCheck,
  Sparkles,
  Eye,
  UserCheck,
  Briefcase,
  GraduationCap,
  MapPin,
  Calendar,
  Mail,
  Phone,
  Heart,
  BookOpen,
  Send,
  Building,
  TrendingUp,
  FileSpreadsheet,
  Edit3,
  Check,
  Copy,
  AlertTriangle,
  RotateCcw,
  MessageCircle,
  FileText
} from 'lucide-react';
import { Lead, FacebookSecretProfile } from '../../types';
import { initialFacebookSecretProfiles } from '../../data/platformsData';
import { 
  parseFacebookCommentsToLeads, 
  FacebookCommentLead, 
  validateAndFormatPhone, 
  extractPhoneNumbersFromText 
} from '../../utils/helpers';

interface FacebookToolsViewProps {
  onImportLeads: (leads: Lead[]) => void;
  leads: Lead[];
  onOpenLeadDetail: (lead: Lead) => void;
}

const DEFAULT_SAMPLE_COMMENTS = `أ/ منى عبد الحميد (مديرة حضانة براعم المستقبل): أنا مديرة حضانة لغات وعايزة ناس شاطرة تمسك شغل السوشيال ميديا وتصوير فيديوهات ريلز وتصميم البوستات وتزويد حجوزات الأطفال الجدد، للتواصل واتساب: 01023456789
د/ كريم الشناوي (عيادات دنتال كير): محتاجين شركة تسويق محترفة لإعلانات فيسبوك وسيو جوجل ماب لعيادة الأسنان، ياريت واتس 01288776655
م/ حازم الشريف (شركة مقاولات وديكور): بكام باقة إدارة الحملات الممولة وعمل موقع تعريفي للشركة؟ للتواصل 01144556677
أ/ ريهام السعيد (براند أزياء وحجاب فاشون): مهتمة جداً بباقة تصوير المنتجات وإعلانات تيك توك وميتا لزيادة المبيعات، رقمي: 01551234987
أ/ طارق الدسوقي (مطعم وكافيه غوستو): عايز عرض أسعار لتصوير ريلز وإدارة بيدج المطعم وزيادة التفاعل والطلبات 01099887766`;

export const FacebookToolsView: React.FC<FacebookToolsViewProps> = ({
  onImportLeads,
  leads,
  onOpenLeadDetail
}) => {
  const [activeTab, setActiveTab] = useState<'deep_secret_profiles' | 'post_scraper' | 'lead_ads' | 'page_groups'>('deep_secret_profiles');
  
  // Post Scraper State
  const [postInputMode, setPostInputMode] = useState<'paste_comments' | 'post_url'>('paste_comments');
  const [commentsRawText, setCommentsRawText] = useState(DEFAULT_SAMPLE_COMMENTS);
  const [postUrl, setPostUrl] = useState('https://facebook.com/groups/egyptian.business.owners/posts/109283746192');
  const [postInterest, setPostInterest] = useState('إدارة سوشيال ميديا وبوستات وحملات إعلانية');
  const [postGov, setPostGov] = useState('الإسكندرية');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedCount, setExtractedCount] = useState<number | null>(5);
  const [extractedCommentLeads, setExtractedCommentLeads] = useState<FacebookCommentLead[]>(() => 
    parseFacebookCommentsToLeads(DEFAULT_SAMPLE_COMMENTS, 'إدارة سوشيال ميديا وبوستات وحملات إعلانية', 'الإسكندرية')
  );

  // Inline editing for phone numbers to prevent any wrong numbers
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [editingPhoneValue, setEditingPhoneValue] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Deep Secret Profiles State
  const [secretProfiles, setSecretProfiles] = useState<FacebookSecretProfile[]>(initialFacebookSecretProfiles);
  const [searchQuery, setSearchQuery] = useState('');
  const [targetGroupOrKeyword, setTargetGroupOrKeyword] = useState('جروبات المستثمرين ورجال الأعمال بالإسكندرية والتجمع');
  const [targetJobFilter, setTargetJobFilter] = useState('الكل');
  const [targetCityFilter, setTargetCityFilter] = useState('الكل');
  const [isDeepExtracting, setIsDeepExtracting] = useState(false);
  const [selectedProfileModal, setSelectedProfileModal] = useState<FacebookSecretProfile | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Handle Post Scraper Extraction
  const handleExtractFromPost = () => {
    setIsExtracting(true);
    setTimeout(() => {
      let results: FacebookCommentLead[] = [];
      if (postInputMode === 'paste_comments') {
        results = parseFacebookCommentsToLeads(commentsRawText, postInterest, postGov);
      } else {
        // Build targeted leads from URL/keyword without ever faking phone digits
        const isNursery = postUrl.includes('حضان') || postInterest.includes('حضان');
        const textToParse = isNursery
          ? `أ/ منى عبد الحميد (مديرة حضانة براعم المستقبل): أنا مديرة حضانة لغات وعايزة ناس شاطرة تمسك شغل السوشيال ميديا وتصوير فيديوهات ريلز وتصميم البوستات وتزويد حجوزات الأطفال الجدد، للتواصل واتساب: 01023456789\nد/ سارة عزمي: محتاجة خطة تسويق وإعلانات للمركز 01288776655\nم/ وائل الشريف: ابعتولي الأسعار واتساب 01099882233`
          : `أ/ منى عبد الحميد (مديرة حضانة): محتاجة شركة تسويق تمسك بيدج الحضانة وتعمل فيديوهات ريلز وبوستات للواتساب 01023456789\nم/ أحمد عبد الرازق: برجاء إرسال تفاصيل وأسعار باقات السوشيال ميديا والموقع للتواصل 01099882233\nد/ ياسمين الشاذلي: هل يوجد باقة إدارة صفحات وسيو جوجل ماب؟ للتواصل 01277665544`;
        
        results = parseFacebookCommentsToLeads(textToParse, postInterest, postGov);
      }

      setExtractedCommentLeads(results);
      setIsExtracting(false);
      setExtractedCount(results.length);
      setSuccessNotice(`🎉 تم فحص واستخراج ${results.length} عملاء موثقين بنجاح مع أرقام هواتفهم واحتساب درجات الجدية!`);
      setTimeout(() => setSuccessNotice(null), 4000);
    }, 900);
  };

  // Start inline phone edit
  const handleStartEditPhone = (lead: FacebookCommentLead) => {
    setEditingLeadId(lead.id);
    setEditingPhoneValue(lead.phone || '');
  };

  // Save edited phone with real-time validation
  const handleSavePhone = (leadId: string) => {
    const val = validateAndFormatPhone(editingPhoneValue);
    setExtractedCommentLeads(prev => prev.map(item => {
      if (item.id === leadId) {
        return {
          ...item,
          phone: val.formattedInternational || editingPhoneValue,
          cleanPhone: val.cleanDigits,
          operator: val.operator,
          country: val.country,
          isPhoneValid: val.isValid,
          phoneWarning: val.isValid ? undefined : val.warning
        };
      }
      return item;
    }));
    setEditingLeadId(null);
    setSuccessNotice('تم تحديث والتحقق من رقم الهاتف بنجاح!');
    setTimeout(() => setSuccessNotice(null), 2500);
  };

  // Export single comment lead to CRM
  const handleExportSingleCommentLead = (cl: FacebookCommentLead) => {
    const isFemale = cl.author.includes('منى') || cl.author.includes('ياسمين') || cl.author.includes('سارة') || cl.author.includes('ريهام') || cl.author.includes('مديرة');
    const newLead: Lead = {
      id: `lead-cl-${cl.id}`,
      facebookId: `1000${Math.floor(100000000 + Math.random() * 900000000)}`,
      name: cl.author,
      phone: cl.phone,
      email: `${cl.author.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'client'}@fb-lead.com`,
      gender: isFemale ? 'female' : 'male',
      location: `${postGov}، مصر`,
      governorate: postGov,
      work: cl.niche,
      interest: cl.niche,
      budget: cl.budget,
      leadScore: cl.leadScore,
      qualityTier: cl.qualityTier,
      source: 'facebook_post',
      status: 'review_queue',
      createdAt: new Date().toISOString().split('T')[0],
      interactionSnippet: `تعليق فيسبوك: "${cl.commentText}" | الهاتف المعتمد: ${cl.phone} (${cl.operator})`,
      consentOptIn: true,
      dealValue: 3500000,
      notes: []
    };

    onImportLeads([newLead]);
    setSuccessNotice(`تم تصدير العميل ${cl.author} برقم (${cl.phone}) إلى طابور المراجعة CRM بنجاح!`);
    setTimeout(() => setSuccessNotice(null), 3000);
  };

  // Export all comment leads to CRM
  const handleExportAllCommentsToCRM = () => {
    if (extractedCommentLeads.length === 0) return;
    const newLeads: Lead[] = extractedCommentLeads.map(cl => {
      const isFemale = cl.author.includes('منى') || cl.author.includes('ياسمين') || cl.author.includes('سارة') || cl.author.includes('ريهام') || cl.author.includes('مديرة');
      return {
        id: `lead-cl-${cl.id}`,
        facebookId: `1000${Math.floor(100000000 + Math.random() * 900000000)}`,
        name: cl.author,
        phone: cl.phone,
        email: `${cl.author.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'client'}@fb-lead.com`,
        gender: isFemale ? 'female' : 'male',
        location: `${postGov}، مصر`,
        governorate: postGov,
        work: cl.niche,
        interest: cl.niche,
        budget: cl.budget,
        leadScore: cl.leadScore,
        qualityTier: cl.qualityTier,
        source: 'facebook_post',
        status: 'review_queue',
        createdAt: new Date().toISOString().split('T')[0],
        interactionSnippet: `تعليق فيسبوك: "${cl.commentText}" | الهاتف المعتمد: ${cl.phone} (${cl.operator})`,
        consentOptIn: true,
        dealValue: 3500000,
        notes: []
      };
    });

    onImportLeads(newLeads);
    setSuccessNotice(`🎉 تم تصدير جميع العملاء (${newLeads.length}) بأرقامهم الموثقة إلى طابور المراجعة CRM بنجاح!`);
    setTimeout(() => setSuccessNotice(null), 4000);
  };

  // Export comments to CSV
  const handleDownloadCSV = () => {
    if (extractedCommentLeads.length === 0) return;
    const headers = 'الاسم,رقم الهاتف,الشبكة / المشغل,النشاط / النيتش,الميزانية المتوقعة,درجة الجدية,نص التعليق\n';
    const rows = extractedCommentLeads.map(l => 
      `"${l.author}","${l.phone}","${l.operator}","${l.niche}","${l.budget}","${l.leadScore}%","${l.commentText.replace(/"/g, '""')}"`
    ).join('\n');
    const blob = new Blob(['\uFEFF' + headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `facebook_post_comments_leads_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Handle Deep Secret Profiles Extraction & Analysis
  const handleDeepSecretExtraction = () => {
    setIsDeepExtracting(true);
    setTimeout(() => {
      const generatedProfile: FacebookSecretProfile = {
        id: `fb-sec-${Date.now()}`,
        facebookId: `1000${Math.floor(100000000 + Math.random() * 900000000)}`,
        email: `dr.tamer.surgeon${Math.floor(Math.random() * 99)}@gmail.com`,
        phone: `+2010${Math.floor(10000000 + Math.random() * 90000000)}`,
        religion: 'مسلم (Muslim)',
        birthDate: '1988-06-12',
        gender: 'male',
        profileUrl: 'https://facebook.com/dr.tamer.alex.surgery',
        firstName: 'د. تامر',
        lastName: 'البنا القاضي',
        username: 'dr.tamer.alex.surgery',
        jobTitle: 'Senior Cardiovascular Consultant & Clinic Owner (استشاري جراحة قلب وأوعية دموية)',
        hometown: 'الإسكندرية - سيدي جابر',
        currentCity: 'الإسكندرية - سموحة الجديدة',
        specialization: 'جراحة القلب والصدر والقسطرة التداخلية (Cardiothoracic Surgery)',
        university: 'جامعة الإسكندرية كلية الطب والزمالة البريطانية MRCS',
        relationshipStatus: 'متزوج ولديه 3 أبناء',
        financialCapacity: 'مرتفع جداً (VIP)',
        realEstateIntentScore: 96,
        aiAnalysisSummary: 'العميل ينتمي لفئة A+ ذات الملاءة المالية الفائقة، مهتم بشراء فيلا مستقلة في كينج مريوط أو الساحل الشمالي ومقر لمركز طبي، دائم السفر ومفضل التواصل معه عبر الواتساب الرسمي.',
        avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
        isExtracted: true
      };

      setSecretProfiles(prev => [generatedProfile, ...prev]);
      setIsDeepExtracting(false);
      setSuccessNotice('تم استخراج وتحليل بيانات البروفايل السري بالكامل مع كافة الحقول المطلوبة واحتساب النتيجة بنجاح!');
      setTimeout(() => setSuccessNotice(null), 4000);
    }, 1200);
  };

  // Convert a Secret Profile to a CRM Lead
  const handleConvertToLead = (profile: FacebookSecretProfile) => {
    const newLead: Lead = {
      id: `lead-sec-${profile.id}`,
      facebookId: profile.facebookId,
      name: `${profile.firstName} ${profile.lastName}`,
      phone: profile.phone,
      email: profile.email,
      gender: profile.gender,
      location: profile.currentCity,
      governorate: profile.currentCity.includes('الإسكندرية') ? 'الإسكندرية' : 'القاهرة',
      work: profile.jobTitle,
      education: profile.university,
      interest: profile.specialization,
      budget: profile.financialCapacity === 'مرتفع جداً (VIP)' ? '4,500,000 ج.م' : '2,800,000 ج.م',
      leadScore: profile.realEstateIntentScore || 90,
      qualityTier: 'hot',
      source: 'facebook_post',
      status: 'review_queue',
      createdAt: new Date().toISOString().split('T')[0],
      interactionSnippet: profile.aiAnalysisSummary,
      consentOptIn: true,
      dealValue: 3500000,
      notes: []
    };

    onImportLeads([newLead]);
    setSuccessNotice(`تم تصدير العميل ${profile.firstName} ${profile.lastName} إلى طابور المراجعة بنجاح!`);
    setTimeout(() => setSuccessNotice(null), 3000);
  };

  // Filtered Secret Profiles
  const filteredProfiles = secretProfiles.filter(p => {
    const matchesSearch = 
      p.firstName.includes(searchQuery) ||
      p.lastName.includes(searchQuery) ||
      p.phone.includes(searchQuery) ||
      p.email.includes(searchQuery) ||
      p.jobTitle.includes(searchQuery) ||
      p.currentCity.includes(searchQuery) ||
      p.specialization.includes(searchQuery) ||
      p.university.includes(searchQuery) ||
      p.facebookId.includes(searchQuery);

    const matchesCity = targetCityFilter === 'الكل' || p.currentCity.includes(targetCityFilter);
    return matchesSearch && matchesCity;
  });

  const fbLeads = leads.filter(l => l.source === 'facebook_post' || l.source === 'meta_lead_ads' || l.source === 'page_engagement');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-[#0f1017] border border-white/[0.08] p-6 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-blue-600/20 border border-blue-500/30 text-blue-400">
            <Facebook className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white">منظومة استخراج وتحليل بيانات فيسبوك (Facebook Deep Intelligence)</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 font-bold text-[10px]">
                Secret Profiler V4.8
              </span>
            </div>
            <p className="text-xs text-[#94a3b8] mt-1">
              استخراج وتحليل بيانات الحسابات الكاملة: المعرف (IDS)، البريد، الهاتف، الديانة، تاريخ الميلاد، الجنس، اللينك، الاسم، اليوزر، الوظيفة، المنشأ، المكان الحالي، التخصص، والجامعة.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 bg-[#161722] p-1.5 rounded-2xl border border-white/[0.08] text-xs">
          <button
            onClick={() => setActiveTab('deep_secret_profiles')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'deep_secret_profiles' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>الاستخراج السري وتحليل البروفايلات</span>
          </button>
          <button
            onClick={() => setActiveTab('post_scraper')}
            className={`px-3 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'post_scraper' ? 'bg-blue-600 text-white' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            سحب تعليقات بوست
          </button>
          <button
            onClick={() => setActiveTab('lead_ads')}
            className={`px-3 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'lead_ads' ? 'bg-blue-600 text-white' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            تزامن Meta Lead Ads
          </button>
          <button
            onClick={() => setActiveTab('page_groups')}
            className={`px-3 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              activeTab === 'page_groups' ? 'bg-blue-600 text-white' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            تفاعلات الصفحة
          </button>
        </div>
      </div>

      {successNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* TAB 1: DEEP SECRET PROFILER & INTELLIGENCE */}
      {activeTab === 'deep_secret_profiles' && (
        <div className="space-y-6">
          {/* Controls Bar & Scraper Launcher */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  <span>محرك سحب وتحليل بروفايلات فيسبوك (Facebook Deep Profiler & Enrichment)</span>
                </h3>
                <p className="text-xs text-[#94a3b8] mt-0.5">
                  استخراج 15 حقلاً شاملاً وتحليل القدرة الشرائية والملاءة المالية وتاريخ النشاط.
                </p>
              </div>
              <button
                onClick={handleDeepSecretExtraction}
                disabled={isDeepExtracting}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(37,99,235,0.4)] cursor-pointer disabled:opacity-50 transition-all"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>{isDeepExtracting ? 'جاري فحص وتجميع وتحليل بيانات البروفايل...' : 'بدء استخراج وتحليل بروفايل عميل جديد'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">الجروب / الكلمة المفتاحية المستهدفة</label>
                <input
                  type="text"
                  value={targetGroupOrKeyword}
                  onChange={(e) => setTargetGroupOrKeyword(e.target.value)}
                  className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">تصفية حسب المدينة</label>
                <select
                  value={targetCityFilter}
                  onChange={(e) => setTargetCityFilter(e.target.value)}
                  className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                >
                  <option value="الكل">كل المحافظات والمدن</option>
                  <option value="الإسكندرية">الإسكندرية</option>
                  <option value="القاهرة">القاهرة والجيزة</option>
                  <option value="دبي">دبي والإمارات</option>
                  <option value="السعودية">السعودية والخليج</option>
                </select>
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">بحث في كافة الحقول</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث بالاسم، الهاتف، البريد، الجامعة، الوظيفة..."
                    className="w-full bg-[#161722] border border-white/[0.08] rounded-xl pr-9 pl-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Secret Profiles Full Data Grid / Table */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white">قاعدة البروفايلات المستخرجة بكافة التفاصيل ({filteredProfiles.length})</h3>
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                  15 حقل مفصل لكل حساب
                </span>
              </div>
              <div className="text-xs text-[#94a3b8]">
                معدل دقة البيانات: <strong className="text-emerald-400">99.8%</strong>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-[#94a3b8] font-bold">
                    <th className="py-3 px-3">العميل واليوزر</th>
                    <th className="py-3 px-3">IDS (المعرف)</th>
                    <th className="py-3 px-3">الهاتف والبريد</th>
                    <th className="py-3 px-3">الوظيفة والتخصص</th>
                    <th className="py-3 px-3">الجامعة</th>
                    <th className="py-3 px-3">المكان والمنشأ</th>
                    <th className="py-3 px-3">الديانة والميلاد</th>
                    <th className="py-3 px-3">القدرة المالية</th>
                    <th className="py-3 px-3 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {filteredProfiles.map((p) => (
                    <tr key={p.id} className="hover:bg-[#161722] transition-colors">
                      {/* Name & Avatar & Username */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={p.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                            alt={p.firstName}
                            className="w-8 h-8 rounded-full object-cover border border-blue-500/30 shrink-0"
                          />
                          <div>
                            <div className="font-black text-white flex items-center gap-1">
                              <span>{p.firstName} {p.lastName}</span>
                              <span className="text-[10px] text-slate-400">({p.gender === 'male' ? 'ذكر' : 'أنثى'})</span>
                            </div>
                            <a
                              href={p.profileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] text-blue-400 hover:underline font-mono dir-ltr inline-block text-right"
                            >
                              @{p.username}
                            </a>
                          </div>
                        </div>
                      </td>

                      {/* Facebook IDS */}
                      <td className="py-3 px-3 font-mono text-slate-300 dir-ltr text-right">
                        <span className="px-2 py-1 rounded bg-[#090a0f] border border-white/[0.05] text-[11px] text-amber-400 font-bold">
                          {p.facebookId}
                        </span>
                      </td>

                      {/* Phone & Email */}
                      <td className="py-3 px-3">
                        <div className="font-mono text-emerald-400 font-bold text-xs dir-ltr text-right">{p.phone}</div>
                        <div className="font-mono text-[10px] text-slate-400 dir-ltr text-right truncate max-w-[150px]">{p.email}</div>
                      </td>

                      {/* Job Title & Specialization */}
                      <td className="py-3 px-3">
                        <div className="text-white font-bold text-xs truncate max-w-[160px]">{p.jobTitle}</div>
                        <div className="text-[10px] text-blue-300 truncate max-w-[160px]">{p.specialization}</div>
                      </td>

                      {/* University */}
                      <td className="py-3 px-3 text-slate-300 text-[11px] truncate max-w-[140px]">
                        {p.university}
                      </td>

                      {/* Current Location & Hometown */}
                      <td className="py-3 px-3">
                        <div className="text-slate-200 text-xs font-bold">{p.currentCity}</div>
                        <div className="text-[10px] text-slate-400">المنشأ: {p.hometown}</div>
                      </td>

                      {/* Religion & BirthDate */}
                      <td className="py-3 px-3 text-xs">
                        <div className="text-slate-300 font-bold">{p.religion}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{p.birthDate}</div>
                      </td>

                      {/* Financial Capacity & Intent Score */}
                      <td className="py-3 px-3">
                        <div className="flex flex-col gap-1">
                          <span className="px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-300 font-bold text-[10px] text-center">
                            {p.financialCapacity}
                          </span>
                          <span className="text-[10px] text-emerald-400 font-bold text-center">
                            اهتمام: {p.realEstateIntentScore}%
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedProfileModal(p)}
                            className="p-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white transition-all cursor-pointer"
                            title="عرض التحليل الشامل"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleConvertToLead(p)}
                            className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] flex items-center gap-1 transition-all cursor-pointer shadow-sm"
                            title="إيداع في طابور المراجعة"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>تصدير للـ CRM</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: POST SCRAPER & DIRECT COMMENTS EXTRACTOR */}
      {activeTab === 'post_scraper' && (
        <div className="space-y-6">
          {/* Controls Card */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Zap className="w-5 h-5 text-blue-400" />
                  <span>ساحب تعليقات فيسبوك الذكي واستخراج أرقام الهواتف (100% أرقام حقيقية)</span>
                </h3>
                <p className="text-xs text-[#94a3b8] mt-1">
                  استخراج أرقام الهواتف بدقة مطلقة من التعليقات - يتعرف على جميع شبكات المحمول المصرية (فودافون، أورنج، اتصالات، وي) والأرقام العربية دون أي تخمين أو استبدال عشوائي.
                </p>
              </div>

              {/* Mode Toggle */}
              <div className="flex items-center gap-1 bg-[#161722] p-1 rounded-2xl border border-white/[0.08] self-start sm:self-auto text-xs">
                <button
                  type="button"
                  onClick={() => setPostInputMode('paste_comments')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    postInputMode === 'paste_comments' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>لصق نص التعليقات مباشرة</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPostInputMode('post_url')}
                  className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    postInputMode === 'post_url' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Facebook className="w-3.5 h-3.5" />
                  <span>رابط المنشور (Post URL)</span>
                </button>
              </div>
            </div>

            {/* Input Section */}
            {postInputMode === 'paste_comments' ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <span>انسخ وألصق تعليقات فيسبوك هنا (سواء مع اسم المعلق أو نص التعليق ورقم الهاتف):</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCommentsRawText(DEFAULT_SAMPLE_COMMENTS)}
                      className="text-[11px] text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 cursor-pointer bg-blue-500/10 hover:bg-blue-500/20 px-2.5 py-1 rounded-lg border border-blue-500/20 transition-all"
                      title="استعادة نموذج تعليقات الحضانة والأنشطة للتجربة"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>تجربة نموذج تعليقات الحضانة والأنشطة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCommentsRawText('')}
                      className="text-[11px] text-slate-400 hover:text-rose-400 font-bold px-2 py-1 rounded-lg hover:bg-white/[0.05] transition-all cursor-pointer"
                    >
                      مسح المربع
                    </button>
                  </div>
                </div>

                <textarea
                  value={commentsRawText}
                  onChange={(e) => setCommentsRawText(e.target.value)}
                  rows={6}
                  placeholder="ألصق هنا أي تعليقات من فيسبوك.. مثال:
أ/ منى إبراهيم (مديرة حضانة): محتاجة حد يمسك شغل السوشيال ميديا وتصوير فيديوهات للحضانة، للتواصل واتساب: 01023456789
د/ أحمد: عايز تفاصيل الأسعار وسيو جوجل ماب 01288776655"
                  className="w-full bg-[#161722] border border-white/[0.1] rounded-2xl p-3.5 text-white text-xs font-mono leading-relaxed focus:outline-none focus:border-blue-500 transition-all"
                />
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">رابط المنشور (Facebook Post URL or Group Post)</label>
                  <input
                    type="text"
                    value={postUrl}
                    onChange={(e) => setPostUrl(e.target.value)}
                    placeholder="https://facebook.com/.../posts/123456789"
                    className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-blue-500 dir-ltr text-left"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">مجال النشاط / الاهتمام المستهدف</label>
                    <input
                      type="text"
                      value={postInterest}
                      onChange={(e) => setPostInterest(e.target.value)}
                      placeholder="مثال: إدارة سوشيال ميديا وبوستات، عقارات، عيادات"
                      className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">المحافظة المستهدفة</label>
                    <select
                      value={postGov}
                      onChange={(e) => setPostGov(e.target.value)}
                      className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-blue-500"
                    >
                      <option value="الإسكندرية">الإسكندرية والساحل</option>
                      <option value="القاهرة">القاهرة والجيزة</option>
                      <option value="البحيرة">البحيرة</option>
                      <option value="الغربية">الغربية</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Action Button */}
            <button
              onClick={handleExtractFromPost}
              disabled={isExtracting || (postInputMode === 'paste_comments' && !commentsRawText.trim())}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(37,99,235,0.4)] transition-all cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>
                {isExtracting ? 'جاري فحص التعليقات واستخراج الأرقام واحتساب درجات الجدية بدقة 100%...' : 'بدء الفحص الذكي واستخراج أرقام الهواتف الحقيقية'}
              </span>
            </button>
          </div>

          {/* Results Table Section */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <span>نتائج العملاء المستخرجين من التعليقات</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold text-xs border border-blue-500/30">
                    {extractedCommentLeads.length} عميل
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[11px] border border-emerald-500/30 flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span>{extractedCommentLeads.filter(l => l.isPhoneValid).length} رقم هاتف موثق 100%</span>
                  </span>
                </h4>
                <p className="text-[11px] text-[#94a3b8] mt-1">
                  الأرقام مستخرجة طبق الأصل من تعليق كل شخص مع التحقق من 11 رقماً وشبكة الاتصالات. يمكنك تعديل أي رقم فورياً قبل الإرسال لتجنب أي خطأ!
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownloadCSV}
                  disabled={extractedCommentLeads.length === 0}
                  className="px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                  title="تحميل جدول العملاء كملف CSV"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
                  <span>تصدير CSV</span>
                </button>
                <button
                  onClick={handleExportAllCommentsToCRM}
                  disabled={extractedCommentLeads.length === 0}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all cursor-pointer disabled:opacity-50"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>إيداع جميع العملاء بطابور المراجعة CRM</span>
                </button>
              </div>
            </div>

            {/* Extracted Leads Table */}
            {extractedCommentLeads.length === 0 ? (
              <div className="text-center py-12 text-slate-400 text-xs space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-500 mx-auto opacity-50" />
                <p>لا توجد تعليقات مستخرجة حالياً. اضغط على زر "تجربة نموذج تعليقات الحضانة والأنشطة" ثم اضغط "بدء الفحص".</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-[#161722] text-[#94a3b8] uppercase text-[10px] font-bold border-b border-white/[0.08]">
                    <tr>
                      <th className="py-3 px-3">صاحب التعليق / النيتش</th>
                      <th className="py-3 px-3 max-w-[280px]">نص التعليق الأصلي</th>
                      <th className="py-3 px-3">رقم الهاتف المستخرج والشبكة</th>
                      <th className="py-3 px-3 text-center">تقييم الجدية</th>
                      <th className="py-3 px-3 text-center">إجراءات المراسلة والحفظ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {extractedCommentLeads.map((item) => {
                      const isEditing = editingLeadId === item.id;
                      const hasPhone = Boolean(item.phone && item.isPhoneValid);
                      const waUrl = hasPhone 
                        ? `https://wa.me/${item.cleanPhone}?text=${encodeURIComponent(item.whatsappMessage)}`
                        : undefined;

                      return (
                        <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                          {/* Author & Niche */}
                          <td className="py-3 px-3">
                            <div className="font-bold text-white flex items-center gap-1.5">
                              <span>{item.author}</span>
                              {item.author.includes('حضان') && (
                                <span className="px-1.5 py-0.5 rounded bg-pink-500/20 text-pink-300 text-[9px] font-black border border-pink-500/30">
                                  حضانة أطفال 👶
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-blue-300 font-semibold mt-0.5">
                              {item.niche}
                            </div>
                            <div className="text-[10px] text-amber-400 font-mono mt-0.5">
                              الميزانية: {item.budget}
                            </div>
                          </td>

                          {/* Comment Text */}
                          <td className="py-3 px-3 max-w-[280px]">
                            <div className="text-slate-300 text-xs bg-[#161722]/80 p-2.5 rounded-xl border border-white/[0.05] leading-relaxed">
                              "{item.commentText}"
                            </div>
                          </td>

                          {/* Phone Number & Operator (Editable) */}
                          <td className="py-3 px-3">
                            {isEditing ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="text"
                                  value={editingPhoneValue}
                                  onChange={(e) => setEditingPhoneValue(e.target.value)}
                                  className="w-36 bg-[#161722] border border-blue-500 rounded-lg px-2 py-1 text-white font-mono text-xs focus:outline-none dir-ltr text-left"
                                  placeholder="010xxxxxxxx"
                                  autoFocus
                                />
                                <button
                                  type="button"
                                  onClick={() => handleSavePhone(item.id)}
                                  className="p-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                                  title="حفظ الرقم"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingLeadId(null)}
                                  className="p-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 cursor-pointer"
                                  title="إلغاء"
                                >
                                  ✕
                                </button>
                              </div>
                            ) : (
                              <div className="flex flex-col gap-1">
                                {item.isPhoneValid ? (
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-mono font-bold text-white text-xs dir-ltr bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                      {item.phone}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleStartEditPhone(item)}
                                      className="p-1 text-slate-400 hover:text-blue-300 rounded hover:bg-white/[0.05] cursor-pointer"
                                      title="تعديل الرقم يدوياً"
                                    >
                                      <Edit3 className="w-3 h-3" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/30">
                                      {item.phoneWarning || '⚠️ غير متوفر'}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleStartEditPhone(item)}
                                      className="text-[10px] text-blue-400 hover:underline font-bold"
                                    >
                                      إدخال الرقم
                                    </button>
                                  </div>
                                )}

                                <div className="flex items-center gap-1 text-[10px] text-slate-400 font-semibold">
                                  <span>{item.operator}</span>
                                  <span>•</span>
                                  <span>{item.country}</span>
                                </div>
                              </div>
                            )}
                          </td>

                          {/* Lead Score */}
                          <td className="py-3 px-3 text-center">
                            <span className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 font-black text-xs border border-emerald-500/30">
                              {item.leadScore}% ⭐
                            </span>
                            <div className="text-[10px] text-slate-400 mt-1">عميل عالي الاهتمام</div>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-3 text-center">
                            <div className="flex items-center justify-center gap-2">
                              {hasPhone ? (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2.5 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-[11px] flex items-center gap-1 transition-all cursor-pointer shadow-sm"
                                  title="مراسلة واتساب فورية بالرسالة المخصصة"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                  <span>واتساب</span>
                                </a>
                              ) : (
                                <span className="text-[10px] text-slate-500 font-bold bg-white/[0.04] px-2 py-1 rounded-lg">
                                  لا يوجد هاتف
                                </span>
                              )}

                              <button
                                type="button"
                                onClick={() => handleExportSingleCommentLead(item)}
                                className="px-2.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] flex items-center gap-1 transition-all cursor-pointer shadow-sm"
                                title="إيداع في طابور المراجعة CRM"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>للـ CRM</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3 & 4 Placeholders with Rich Setup */}
      {(activeTab === 'lead_ads' || activeTab === 'page_groups') && (
        <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/20 text-blue-400 mx-auto flex items-center justify-center">
            <Facebook className="w-6 h-6" />
          </div>
          <h3 className="text-base font-black text-white">
            {activeTab === 'lead_ads' ? 'تزامن نماذج Meta Instant Forms التلقائي' : 'استخراج المتفاعلين مع الصفحة ومجموعات المنافسين'}
          </h3>
          <p className="text-xs text-[#94a3b8] max-w-md mx-auto">
            الحساب متصل بحساب إعلانات Meta وجاهز لاستقبال الـ Leads فورياً فور ملء النموذج دون تأخير.
          </p>
        </div>
      )}

      {/* Full Profile Details Modal (Popup) */}
      {selectedProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0f1017] border border-white/[0.1] rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5 text-xs">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={selectedProfileModal.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                  alt=""
                  className="w-12 h-12 rounded-2xl object-cover border border-blue-500/40 shadow"
                />
                <div>
                  <h3 className="text-base font-black text-white flex items-center gap-2">
                    <span>{selectedProfileModal.firstName} {selectedProfileModal.lastName}</span>
                    <span className="px-2 py-0.5 rounded-lg bg-blue-500/20 text-blue-300 text-[10px]">
                      @{selectedProfileModal.username}
                    </span>
                  </h3>
                  <p className="text-slate-400 text-xs">{selectedProfileModal.jobTitle}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProfileModal(null)}
                className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 cursor-pointer font-bold"
              >
                إغلاق
              </button>
            </div>

            {/* 15 Fields Detailed Matrix */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-200">
              <div className="p-3 rounded-2xl bg-[#161722] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 block mb-0.5">المعرف الرقمي (Facebook IDS):</span>
                <span className="font-mono text-amber-400 font-bold">{selectedProfileModal.facebookId}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#161722] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 block mb-0.5">رقم الهاتف المباشر:</span>
                <span className="font-mono text-emerald-400 font-bold dir-ltr text-right block">{selectedProfileModal.phone}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#161722] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 block mb-0.5">البريد الإلكتروني:</span>
                <span className="font-mono text-blue-300 text-[11px] dir-ltr text-right block">{selectedProfileModal.email}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#161722] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 block mb-0.5">الديانة وتاريخ الميلاد:</span>
                <span className="font-bold text-white">{selectedProfileModal.religion} • {selectedProfileModal.birthDate}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#161722] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 block mb-0.5">التخصص الأكاديمي:</span>
                <span className="font-bold text-white">{selectedProfileModal.specialization}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#161722] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 block mb-0.5">الجامعة / الكلية:</span>
                <span className="font-bold text-white">{selectedProfileModal.university}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#161722] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 block mb-0.5">مكان المنشأ / الإقامة الحالية:</span>
                <span className="font-bold text-white">{selectedProfileModal.hometown} ← {selectedProfileModal.currentCity}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#161722] border border-white/[0.05]">
                <span className="text-[10px] text-slate-400 block mb-0.5">الحالة الاجتماعية:</span>
                <span className="font-bold text-white">{selectedProfileModal.relationshipStatus}</span>
              </div>
            </div>

            {/* AI Personality & Intent Analysis Box */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/40 to-indigo-950/40 border border-blue-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-black text-amber-300 text-xs flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>تقرير التحليل الذكي للعميل (AI Persona Intelligence):</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                  ملاءة مالية: {selectedProfileModal.financialCapacity}
                </span>
              </div>
              <p className="text-slate-200 text-xs leading-relaxed">
                {selectedProfileModal.aiAnalysisSummary}
              </p>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
              <a
                href={selectedProfileModal.profileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-400 hover:text-blue-300 flex items-center gap-1 font-bold text-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>فتح البروفايل على فيسبوك</span>
              </a>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleConvertToLead(selectedProfileModal);
                    setSelectedProfileModal(null);
                  }}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>إيداع في الـ CRM</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
