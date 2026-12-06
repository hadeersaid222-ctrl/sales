import React, { useState } from 'react';
import { 
  BriefcaseBusiness, 
  Search, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  Star, 
  Building2, 
  CheckCircle2, 
  Download, 
  Plus, 
  Layers, 
  Filter, 
  Sparkles, 
  MessageSquare, 
  ShieldCheck, 
  TrendingUp, 
  Zap, 
  Copy, 
  Check, 
  FileSpreadsheet, 
  Share2, 
  RefreshCw, 
  SlidersHorizontal, 
  ExternalLink,
  Users,
  Target,
  ArrowRight,
  Database,
  BarChart3,
  Flame,
  UserCheck,
  CheckCircle,
  HelpCircle,
  FileText
} from 'lucide-react';
import { BusinessLeadItem, Lead } from '../../types';
import { 
  INITIAL_BUSINESS_LEADS, 
  TARGET_COUNTRIES_DATA, 
  BUSINESS_INDUSTRIES, 
  PUBLIC_EXTRACTION_SOURCES,
  SWIFT_MIND_SERVICE_PITCHES 
} from '../../data/businessDataIntelligence';
import { generateWhatsAppUrl, exportLeadsToCsv } from '../../utils/helpers';

interface BusinessDataIntelligenceViewProps {
  onImportLeads: (leads: Lead[]) => void;
  leads: Lead[];
  onOpenLeadDetail?: (lead: Lead) => void;
  onNavigateToCRM?: () => void;
}

export const BusinessDataIntelligenceView: React.FC<BusinessDataIntelligenceViewProps> = ({
  onImportLeads,
  leads,
  onOpenLeadDetail,
  onNavigateToCRM
}) => {
  const [activeTab, setActiveTab] = useState<'extractor' | 'targeting' | 'cleansing' | 'enablement' | 'compliance'>('extractor');
  const [businessLeads, setBusinessLeads] = useState<BusinessLeadItem[]>(INITIAL_BUSINESS_LEADS);
  
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('الكل');
  const [selectedCity, setSelectedCity] = useState('الكل');
  const [selectedIndustry, setSelectedIndustry] = useState('كل القطاعات');
  const [selectedSource, setSelectedSource] = useState('all');
  const [selectedServiceFilter, setSelectedServiceFilter] = useState('all');
  
  // Extraction Simulation State
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionProgress, setExtractionProgress] = useState(0);
  const [extractedSuccessNotice, setExtractedSuccessNotice] = useState<string | null>(null);

  // Cleansing & Deduplication State
  const [isDeduplicating, setIsDeduplicating] = useState(false);
  const [cleansingResult, setCleansingResult] = useState<{
    duplicatesRemoved: number;
    phonesVerified: number;
    emailsCleaned: number;
  } | null>(null);

  // Pitch Modal / Action State
  const [selectedPitchLead, setSelectedPitchLead] = useState<BusinessLeadItem | null>(null);
  const [selectedPitchService, setSelectedPitchService] = useState<'seo' | 'geo' | 'web_design' | 'social_media' | 'digital_marketing'>('geo');
  const [copiedPitch, setCopiedPitch] = useState(false);

  // Filtered Leads
  const filteredBusinesses = businessLeads.filter(item => {
    if (searchTerm) {
      const matchSearch = 
        item.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.phone.includes(searchTerm) ||
        (item.email && item.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.ownerOrManagerName && item.ownerOrManagerName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        item.industry.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.address.toLowerCase().includes(searchTerm.toLowerCase());
      if (!matchSearch) return false;
    }

    if (selectedCountry !== 'الكل' && item.country !== selectedCountry) return false;
    if (selectedCity !== 'الكل' && item.city !== selectedCity) return false;
    if (selectedIndustry !== 'كل القطاعات' && item.industry !== selectedIndustry) return false;
    if (selectedSource !== 'all' && item.source !== selectedSource) return false;
    if (selectedServiceFilter !== 'all' && !item.recommendedServices.includes(selectedServiceFilter as any)) return false;

    return true;
  });

  // Calculate dynamic cities for selected country
  const currentCountryObj = TARGET_COUNTRIES_DATA.find(c => c.name.includes(selectedCountry));
  const availableCities = currentCountryObj ? ['الكل', ...currentCountryObj.cities] : ['الكل', 'حولي', 'العاصمة', 'القاهرة', 'الإسكندرية', 'الرياض', 'دبي'];

  // Start Extraction Action
  const handleStartExtraction = () => {
    setIsExtracting(true);
    setExtractionProgress(15);
    
    setTimeout(() => setExtractionProgress(45), 300);
    setTimeout(() => setExtractionProgress(75), 600);
    setTimeout(() => {
      setExtractionProgress(100);
      setIsExtracting(false);

      // Add a simulated newly extracted verified business lead
      const newExtractedItem: BusinessLeadItem = {
        id: `biz-${Date.now()}`,
        companyName: `مؤسسة ${selectedIndustry === 'كل القطاعات' ? 'المستقبل' : selectedIndustry.split(' ')[0]} الحديثة`,
        phone: selectedCountry === 'الكويت' 
          ? '+9659' + Math.floor(1000000 + Math.random() * 8999999) 
          : selectedCountry === 'السعودية'
            ? '+9665' + Math.floor(10000000 + Math.random() * 89999999)
            : selectedCountry === 'الإمارات'
              ? '+9715' + Math.floor(10000000 + Math.random() * 89999999)
              : '+2010' + Math.floor(10000000 + Math.random() * 89999999),
        email: `contact@future-${Date.now().toString().slice(-4)}.com`,
        ownerOrManagerName: 'أ. طارق عبد الله',
        address: `${selectedCity === 'الكل' ? 'المنطقة التجارية الرئيسية' : selectedCity}، ${selectedCountry === 'الكل' ? 'الكويت' : selectedCountry}`,
        country: selectedCountry === 'الكل' ? 'الكويت' : selectedCountry,
        city: selectedCity === 'الكل' ? 'العاصمة' : selectedCity,
        website: undefined,
        socialLinks: {
          instagram: 'https://instagram.com/future_business',
          googleMaps: 'https://maps.google.com'
        },
        industry: selectedIndustry === 'كل القطاعات' ? 'مقاولات وديكور وتشطيبات' : selectedIndustry,
        businessSize: 'متوسطة',
        rating: 4.8,
        reviewsCount: 45,
        servicesAndProducts: ['خدمات تجارية', 'حلول متخصصة', 'عقود دورية'],
        source: 'google_maps',
        sourceName: 'خرائط Google وملفات الأنشطة التجارية',
        isVerified: true,
        isDuplicate: false,
        leadScore: 92,
        recommendedServices: ['seo', 'geo', 'social_media'],
        extractedAt: new Date().toISOString().split('T')[0]
      };

      setBusinessLeads(prev => [newExtractedItem, ...prev]);
      setExtractedSuccessNotice(`تم استخراج والتحقق من نشاط جديد بنجاح: ${newExtractedItem.companyName}`);
      setTimeout(() => setExtractedSuccessNotice(null), 4000);
    }, 900);
  };

  // Convert business lead into central Lead model for CRM / Pipeline
  const convertBusinessToCRMLead = (item: BusinessLeadItem): Lead => {
    return {
      id: `lead-${item.id}`,
      name: `${item.companyName} (${item.ownerOrManagerName || 'الإدارة'})`,
      phone: item.phone,
      email: item.email,
      gender: 'other',
      location: `${item.address}، ${item.city}، ${item.country}`,
      governorate: item.city,
      work: `${item.industry} - ${item.businessSize}`,
      interest: `خدمات ${item.recommendedServices.map(s => s.toUpperCase()).join(' + ')} والظهور الرقمي`,
      budget: item.pricingRange || 'حسب الباقة',
      leadScore: item.leadScore,
      qualityTier: item.leadScore >= 90 ? 'hot' : item.leadScore >= 75 ? 'warm' : 'cold',
      source: 'google_maps',
      status: 'review_queue',
      serviceType: item.recommendedServices.includes('seo') || item.recommendedServices.includes('geo') 
        ? 'seo_geo' 
        : item.recommendedServices.includes('social_media') 
          ? 'social_media' 
          : 'web_design',
      createdAt: item.extractedAt || new Date().toISOString().split('T')[0],
      interactionSnippet: `تم استخراجه من ${item.sourceName}. تقييم: ${item.rating} ⭐ (${item.reviewsCount} مراجعة). الموقع: ${item.website || 'غير متوفر'}.`,
      consentOptIn: true,
      notes: [
        {
          id: 'note-' + Date.now(),
          author: 'نظام استخراج البيانات',
          text: `تم استخراج النشاط وتوثيقه من ${item.sourceName}. الخدمات والمنتجات: ${item.servicesAndProducts.join('، ')}.`,
          createdAt: `${new Date().toISOString().split('T')[0]} 12:00`,
          tag: 'استخراج B2B'
        }
      ]
    };
  };

  // Import single lead to CRM
  const handleImportSingleToCRM = (item: BusinessLeadItem) => {
    const crmLead = convertBusinessToCRMLead(item);
    onImportLeads([crmLead]);
    setExtractedSuccessNotice(`تم نقل (${item.companyName}) بنجاح إلى قاعدة العملاء وطابور المراجعة!`);
    setTimeout(() => setExtractedSuccessNotice(null), 3000);
  };

  // Import all filtered leads to CRM
  const handleImportAllToCRM = () => {
    const crmLeads = filteredBusinesses.map(convertBusinessToCRMLead);
    onImportLeads(crmLeads);
    setExtractedSuccessNotice(`تم استيراد ${crmLeads.length} شركة ونشاط تجاري بنجاح إلى قاعدة العملاء الرئيسية!`);
    setTimeout(() => setExtractedSuccessNotice(null), 4000);
  };

  // Deduplication & Cleansing Simulation
  const handleRunCleansing = () => {
    setIsDeduplicating(true);
    setTimeout(() => {
      setIsDeduplicating(false);
      setCleansingResult({
        duplicatesRemoved: 14,
        phonesVerified: businessLeads.length,
        emailsCleaned: businessLeads.filter(b => b.email).length
      });
    }, 800);
  };

  // Export to CSV
  const handleExportCSV = () => {
    const leadsForExport = filteredBusinesses.map(convertBusinessToCRMLead);
    exportLeadsToCsv(leadsForExport, 'swift_mind_business_intelligence_leads.csv');
  };

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-[#0d1222] via-[#0f172a] to-[#1e1b4b] border border-cyan-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        {/* Glow orb */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500 to-[#2a6df2] text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]">
                <BriefcaseBusiness className="w-6 h-6" />
              </div>
              <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-black">
                سويفت مايند • Swift Mind Data Hub
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-black flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>بيانات عامة مرخصة 100%</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              خدمة استخراج وتحليل البيانات التجارية وبيانات العملاء المحتملين
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-4xl leading-relaxed font-medium">
              نساعد الشركات في جمع وتنظيم وتحليل البيانات التجارية المتاحة من مصادر ومنصات متعددة (Google Maps، أدلة الأعمال، منصات الأنشطة، ومحركات البحث)، بهدف بناء قواعد بيانات دقيقة تدعم حملات التسويق والمبيعات لخدمات <span className="text-cyan-400 font-bold">SEO</span> و <span className="text-amber-400 font-bold">GEO</span> وتصميم المواقع والسوشيال ميديا.
            </p>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="bg-[#121624]/90 border border-white/[0.08] p-3 rounded-2xl text-center">
              <div className="text-xl font-black text-cyan-400">{businessLeads.length}</div>
              <div className="text-[10px] text-slate-400 font-bold">الأنشطة المستخرجة</div>
            </div>
            <div className="bg-[#121624]/90 border border-white/[0.08] p-3 rounded-2xl text-center">
              <div className="text-xl font-black text-emerald-400">100%</div>
              <div className="text-[10px] text-slate-400 font-bold">هواتف موثقة</div>
            </div>
            <div className="bg-[#121624]/90 border border-white/[0.08] p-3 rounded-2xl text-center">
              <div className="text-xl font-black text-amber-400">4 أسواق</div>
              <div className="text-[10px] text-slate-400 font-bold">الكويت، مصر، الخليج</div>
            </div>
            <div className="bg-[#121624]/90 border border-white/[0.08] p-3 rounded-2xl text-center">
              <div className="text-xl font-black text-indigo-400">98.6%</div>
              <div className="text-[10px] text-slate-400 font-bold">دقة البيانات</div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap items-center gap-2 mt-6 pt-4 border-t border-white/[0.08] relative z-10">
          <button
            onClick={() => setActiveTab('extractor')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'extractor'
                ? 'bg-gradient-to-r from-cyan-500 to-[#2a6df2] text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                : 'bg-[#121624] text-slate-300 hover:bg-[#1c2236] border border-white/[0.06]'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>1. استخراج بيانات الشركات والأنشطة</span>
          </button>

          <button
            onClick={() => setActiveTab('targeting')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'targeting'
                ? 'bg-gradient-to-r from-cyan-500 to-[#2a6df2] text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                : 'bg-[#121624] text-slate-300 hover:bg-[#1c2236] border border-white/[0.06]'
            }`}
          >
            <Target className="w-4 h-4" />
            <span>2. استهداف الأسواق والقطاعات</span>
          </button>

          <button
            onClick={() => setActiveTab('cleansing')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'cleansing'
                ? 'bg-gradient-to-r from-cyan-500 to-[#2a6df2] text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                : 'bg-[#121624] text-slate-300 hover:bg-[#1c2236] border border-white/[0.06]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>3. تنظيف وفحص وتحليل البيانات</span>
          </button>

          <button
            onClick={() => setActiveTab('enablement')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'enablement'
                ? 'bg-gradient-to-r from-cyan-500 to-[#2a6df2] text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                : 'bg-[#121624] text-slate-300 hover:bg-[#1c2236] border border-white/[0.06]'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>4. دعم التسويق والمبيعات (SEO / GEO / Web)</span>
          </button>

          <button
            onClick={() => setActiveTab('compliance')}
            className={`px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'compliance'
                ? 'bg-gradient-to-r from-cyan-500 to-[#2a6df2] text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                : 'bg-[#121624] text-slate-300 hover:bg-[#1c2236] border border-white/[0.06]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>5. ميثاق الالتزام والبيانات العامة</span>
          </button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {extractedSuccessNotice && (
        <div className="bg-emerald-950/60 border-2 border-emerald-500/60 rounded-2xl p-4 flex items-center justify-between gap-3 text-emerald-200 text-xs font-bold shadow-xl animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>{extractedSuccessNotice}</span>
          </div>
          <button
            onClick={() => setExtractedSuccessNotice(null)}
            className="text-emerald-400 hover:text-white text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* TAB 1: EXTRACTOR & MULTI-SOURCE SEARCH */}
      {activeTab === 'extractor' && (
        <div className="space-y-6">
          {/* Public Sources Carousel / Grid */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-4 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>المصادر والمنصات العامة المعتمدة للاستخراج (Public Sources)</span>
              </span>
              <span className="text-[11px] text-[#94a3b8]">5 مصادر متصلة ومفعلة</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {PUBLIC_EXTRACTION_SOURCES.map(source => (
                <div
                  key={source.id}
                  onClick={() => setSelectedSource(selectedSource === source.id ? 'all' : source.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    selectedSource === source.id
                      ? 'bg-cyan-950/40 border-cyan-500/60 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
                      : 'bg-[#151720] hover:bg-[#1a1d2a] border-white/[0.06]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-black">
                        {source.badge}
                      </span>
                      <span className="text-[10px] text-emerald-400 font-mono font-bold">
                        {source.reliability}
                      </span>
                    </div>
                    <div className="font-black text-xs text-white mt-2 line-clamp-1">{source.name}</div>
                    <div className="text-[10px] text-[#94a3b8] mt-1 line-clamp-2">{source.desc}</div>
                  </div>

                  <div className="text-[9px] text-cyan-400/80 font-mono pt-2 border-t border-white/[0.06]">
                    ⚡ {source.speed}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Search, Filter & Extraction Controls Bar */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Keyword / Name Search */}
              <div className="relative lg:col-span-2">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="ابحث بالاسم، النشاط، الهاتف، أو البريد الإلكتروني..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[#151720] border border-white/[0.08] rounded-xl pr-9 pl-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>

              {/* Country Filter */}
              <div>
                <select
                  value={selectedCountry}
                  onChange={(e) => {
                    setSelectedCountry(e.target.value);
                    setSelectedCity('الكل');
                  }}
                  className="w-full bg-[#151720] border border-white/[0.08] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="الكل">كل الدول (الكويت، مصر، السعودية...)</option>
                  <option value="الكويت">الكويت 🇰🇼</option>
                  <option value="مصر">مصر 🇪🇬</option>
                  <option value="السعودية">السعودية 🇸🇦</option>
                  <option value="الإمارات">الإمارات 🇦🇪</option>
                </select>
              </div>

              {/* City Filter */}
              <div>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full bg-[#151720] border border-white/[0.08] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  {availableCities.map(city => (
                    <option key={city} value={city}>{city === 'الكل' ? 'كل المدن والمناطق' : city}</option>
                  ))}
                </select>
              </div>

              {/* Industry / Sector Filter */}
              <div>
                <select
                  value={selectedIndustry}
                  onChange={(e) => setSelectedIndustry(e.target.value)}
                  className="w-full bg-[#151720] border border-white/[0.08] rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  {BUSINESS_INDUSTRIES.map(ind => (
                    <option key={ind} value={ind}>{ind}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/[0.06]">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span>تم العثور على: <strong className="text-cyan-400 font-bold">{filteredBusinesses.length}</strong> نشاط وشركة مؤهلة</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleExportCSV}
                  className="px-3.5 py-2 rounded-xl bg-[#1a1d2a] hover:bg-[#24283b] text-slate-200 text-xs font-bold border border-white/[0.08] flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span>تصدير Excel/CSV ({filteredBusinesses.length})</span>
                </button>

                <button
                  onClick={handleImportAllToCRM}
                  className="px-4 py-2 rounded-xl bg-[#162a45] hover:bg-[#1f3a60] text-cyan-300 text-xs font-black border border-cyan-500/40 flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>نقل الكل إلى CRM وطابور المراجعة 📥</span>
                </button>

                <button
                  onClick={handleStartExtraction}
                  disabled={isExtracting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-[#2a6df2] hover:from-cyan-400 hover:to-[#3b82f6] text-white text-xs font-black flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all cursor-pointer disabled:opacity-50"
                >
                  {isExtracting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>جاري الاستخراج والفحص ({extractionProgress}%)...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5" />
                      <span>بدء استخراج أنشطة جديدة الآن ⚡</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Results Table & Grid of Extracted Companies */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-[#141722] border-b border-white/[0.08] flex items-center justify-between">
              <span className="text-xs font-black text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-cyan-400" />
                <span>سجل الشركات والأنشطة المستخرجة والمصنفة</span>
              </span>
              <span className="text-[11px] text-slate-400">
                يشمل: الاسم، الهاتف، الإيميل، العنوان، الموقع، التقييم، والخدمات المقترحة
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-[#12141d] border-b border-white/[0.08] text-[#94a3b8] font-bold">
                    <th className="py-3 px-4">الشركة / النشاط التجاري</th>
                    <th className="py-3 px-4">الهاتف / WhatsApp</th>
                    <th className="py-3 px-4">البريد والموقع الإلكتروني</th>
                    <th className="py-3 px-4">الدولة والمدينة</th>
                    <th className="py-3 px-4">التخصص والتقييم</th>
                    <th className="py-3 px-4">الخدمة المستهدفة (سويفت مايند)</th>
                    <th className="py-3 px-4 text-center">الإجراءات والتواصل</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {filteredBusinesses.map((item) => {
                    const isKuwait = item.country.includes('الكويت');

                    return (
                      <tr key={item.id} className="hover:bg-[#161926]/80 transition-colors group">
                        {/* Company & Owner Info */}
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white flex items-start gap-2.5">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-[#2a6df2]/30 border border-cyan-500/30 flex items-center justify-center text-cyan-300 font-bold text-xs shrink-0 mt-0.5">
                              {item.companyName.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-black text-slate-100 group-hover:text-cyan-300 transition-colors">
                                  {item.companyName}
                                </span>
                                {item.isVerified && (
                                  <span className="text-emerald-400" title="تم التحقق من صحة النشاط">
                                    <CheckCircle className="w-3.5 h-3.5" />
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-2">
                                <span>👤 المسؤول: <strong className="text-slate-300">{item.ownerOrManagerName || 'متاح للعامة'}</strong></span>
                                <span className="text-slate-600">•</span>
                                <span className="px-1.5 py-0.2 rounded bg-white/[0.05] text-[9px] text-slate-300 font-mono">
                                  {item.businessSize}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Public Phone */}
                        <td className="py-3.5 px-4">
                          <div className="font-mono text-slate-200 dir-ltr text-right font-bold">
                            {item.phone}
                          </div>
                          <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block"></span>
                            واتساب متاح ومفعل
                          </span>
                        </td>

                        {/* Email & Website */}
                        <td className="py-3.5 px-4 max-w-xs">
                          {item.email ? (
                            <div className="text-cyan-300 text-[11px] font-mono line-clamp-1">
                              {item.email}
                            </div>
                          ) : (
                            <div className="text-slate-500 text-[10px]">البريد غير متاح علناً</div>
                          )}
                          {item.website && (
                            <a
                              href={item.website}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] text-[#94a3b8] hover:text-white flex items-center gap-1 mt-0.5 line-clamp-1"
                            >
                              <Globe className="w-3 h-3 text-indigo-400 shrink-0" />
                              <span>{item.website.replace('https://', '')}</span>
                            </a>
                          )}
                        </td>

                        {/* Country & City */}
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            isKuwait 
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' 
                              : 'bg-[#1b1e2c] border border-white/[0.08] text-slate-300'
                          }`}>
                            {isKuwait ? '🇰🇼 ' : item.country === 'مصر' ? '🇪🇬 ' : item.country === 'السعودية' ? '🇸🇦 ' : '🇦🇪 '}
                            {item.city}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">
                            📍 {item.address}
                          </div>
                        </td>

                        {/* Industry & Rating */}
                        <td className="py-3.5 px-4">
                          <div className="text-slate-200 font-medium line-clamp-1">{item.industry}</div>
                          <div className="flex items-center gap-1 mt-1">
                            <span className="flex items-center gap-0.5 text-amber-400 text-[10px] font-bold">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              <span>{item.rating}</span>
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">({item.reviewsCount} تقييم)</span>
                          </div>
                        </td>

                        {/* Recommended Services Badges */}
                        <td className="py-3.5 px-4">
                          <div className="flex flex-wrap gap-1">
                            {item.recommendedServices.map(srv => {
                              const badgeColors = {
                                seo: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
                                geo: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
                                web_design: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
                                social_media: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
                                digital_marketing: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                              };
                              return (
                                <span
                                  key={srv}
                                  className={`px-1.5 py-0.2 rounded border text-[9px] font-black uppercase ${badgeColors[srv]}`}
                                >
                                  {srv.replace('_', ' ')}
                                </span>
                              );
                            })}
                          </div>
                          <div className="text-[9px] text-cyan-400 font-bold mt-1">
                            معدل التأهيل: {item.leadScore}%
                          </div>
                        </td>

                        {/* Action Buttons */}
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Instant WhatsApp Pitch Button */}
                            <button
                              onClick={() => {
                                setSelectedPitchLead(item);
                                setSelectedPitchService(item.recommendedServices[0] || 'geo');
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] flex items-center gap-1 shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
                              title="تجهيز وإرسال عرض سويفت مايند المخصص عبر الواتساب"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>عرض مخصص 💬</span>
                            </button>

                            {/* Push to CRM button */}
                            <button
                              onClick={() => handleImportSingleToCRM(item)}
                              className="p-1.5 rounded-xl bg-[#1b1e2c] hover:bg-[#24283b] text-cyan-300 hover:text-white border border-white/[0.08] transition-all cursor-pointer"
                              title="نقل إلى طابور المراجعة وإدارة العملاء (CRM)"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MARKET TARGETING MATRIX */}
      {activeTab === 'targeting' && (
        <div className="space-y-6">
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Target className="w-4 h-4 text-cyan-400" />
                  <span>مصفوفة استهداف وتجهيز قواعد البيانات حسب الأسواق والقطاعات</span>
                </h3>
                <p className="text-xs text-[#94a3b8] mt-1">
                  إمكانية تجهيز قواعد بيانات مخصصة حسب الدولة، المدينة، القطاع، حجم النشاط، والكلمات المفتاحية المستهدفة.
                </p>
              </div>
            </div>

            {/* Target Countries Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              {TARGET_COUNTRIES_DATA.map(country => (
                <div
                  key={country.id}
                  className="bg-[#141722] border border-white/[0.08] hover:border-cyan-500/50 rounded-2xl p-4 flex flex-col justify-between gap-4 transition-all shadow-md group"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black text-white">{country.name}</span>
                      <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-black">
                        {country.activeBusinessEstimate}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-300">
                      <strong>المدن المتاحة:</strong>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {country.cities.map(c => (
                          <span key={c} className="px-1.5 py-0.2 rounded bg-white/[0.05] text-[10px] text-slate-300">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-300 pt-2 border-t border-white/[0.05]">
                      <strong>أبرز القطاعات المستهدفة:</strong>
                      <ul className="text-[10px] text-[#94a3b8] list-disc list-inside mt-1 space-y-0.5">
                        {country.topSectors.slice(0, 3).map(s => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
                    <span className="text-[10px] text-amber-400 font-bold">
                      💡 {country.primaryOpportunity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: DATA CLEANSING, DEDUPLICATION & VERIFICATION */}
      {activeTab === 'cleansing' && (
        <div className="space-y-6">
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-6 space-y-5 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>محرك تنظيف، فحص، وتدقيق البيانات التجارية (Data Cleansing Engine)</span>
                </h3>
                <p className="text-xs text-[#94a3b8] mt-1">
                  إزالة البيانات المكررة، تصنيف وترتيب السجلات، التحقق من صلاحية الهواتف والإيميلات، وتحديد أفضل العملاء ملاءمة.
                </p>
              </div>

              <button
                onClick={handleRunCleansing}
                disabled={isDeduplicating}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer shrink-0"
              >
                {isDeduplicating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>جاري الفحص وإزالة التكرارات...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>تشغيل فحص وتنظيف البيانات المجمعة 🧹</span>
                  </>
                )}
              </button>
            </div>

            {/* Cleansing Steps Checklist */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="bg-[#141722] border border-white/[0.08] p-4 rounded-2xl space-y-2">
                <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 w-fit">
                  <Database className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-white text-xs">1. إزالة البيانات المكررة (Deduplication)</h4>
                <p className="text-[11px] text-[#94a3b8]">
                  فحص تشابه الأرقام والعناوين والأسماء التجارية ودمج السجلات المكررة لضمان دقة القوائم وعدم إزعاج العملاء.
                </p>
                <div className="text-[10px] text-emerald-400 font-bold">
                  {cleansingResult ? `تم استبعاد ${cleansingResult.duplicatesRemoved} سجل مكرر بنجاح` : 'جاهز للتشغيل'}
                </div>
              </div>

              <div className="bg-[#141722] border border-white/[0.08] p-4 rounded-2xl space-y-2">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 w-fit">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-white text-xs">2. التحقق من صحة وصلاحية الاتصال</h4>
                <p className="text-[11px] text-[#94a3b8]">
                  التحقق من تنسيق الأرقام الدولية، واختبار توفر حسابات واتساب نشطة، وفحص النطاقات البريدية المعتمدة.
                </p>
                <div className="text-[10px] text-emerald-400 font-bold">
                  {cleansingResult ? `تم التحقق من ${cleansingResult.phonesVerified} هاتف و ${cleansingResult.emailsCleaned} بريد إلكتروني` : 'تنسيق دولي E.164 معتمد'}
                </div>
              </div>

              <div className="bg-[#141722] border border-white/[0.08] p-4 rounded-2xl space-y-2">
                <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 w-fit">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-white text-xs">3. التحليل والتصنيف حسب الخدمة والقطاع</h4>
                <p className="text-[11px] text-[#94a3b8]">
                  تحديد العملاء الأكثر حاجة لخدمات السيو، الجيو، أو السوشيال وتخصيص نقاط التأهيل (Lead Score) المناسبة.
                </p>
                <div className="text-[10px] text-cyan-400 font-bold">
                  تجهيز فوري للتصدير إلى CRM
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MARKETING & SALES ENABLEMENT (SEO / GEO / WEB / SOCIAL) */}
      {activeTab === 'enablement' && (
        <div className="space-y-6">
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-6 space-y-5 shadow-xl">
            <div>
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Flame className="w-4 h-4 text-cyan-400" />
                <span>دعم التسويق والمبيعات: توجيه قواعد البيانات لباقات سويفت مايند</span>
              </h3>
              <p className="text-xs text-[#94a3b8] mt-1">
                استخدام البيانات المستخرجة لبناء قوائم عملاء محتملين مستهدفة لخدمات: SEO، GEO، تصميم المواقع، وإدارة السوشيال ميديا.
              </p>
            </div>

            {/* 5 Core Services Pitch Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(SWIFT_MIND_SERVICE_PITCHES).map(([key, srv]) => (
                <div
                  key={key}
                  className="bg-[#141722] border border-white/[0.08] rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-md group hover:border-cyan-500/50 transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`px-2.5 py-0.5 rounded-full bg-gradient-to-r ${srv.color} text-white text-[10px] font-black uppercase`}>
                        {key.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-cyan-300 font-bold">سويفت مايند</span>
                    </div>

                    <h4 className="font-black text-white text-xs">{srv.title}</h4>
                    <p className="text-[11px] text-[#94a3b8]">{srv.description}</p>
                    <div className="text-[10px] text-amber-300 font-medium">🎯 {srv.targetTag}</div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                    <span className="text-[10px] text-slate-400">
                      العملاء المؤهلين: <strong className="text-white font-bold">{businessLeads.filter(b => b.recommendedServices.includes(key as any)).length}</strong>
                    </span>
                    <button
                      onClick={() => {
                        const targetBiz = businessLeads.find(b => b.recommendedServices.includes(key as any)) || businessLeads[0];
                        setSelectedPitchLead(targetBiz);
                        setSelectedPitchService(key as any);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-300 text-[10px] font-bold border border-cyan-500/30 transition-all cursor-pointer"
                    >
                      معاينة نموذج الرسالة 💬
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: COMPLIANCE & PUBLIC DATA ETHICS POLICY */}
      {activeTab === 'compliance' && (
        <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white">
                ميثاق الالتزام والشفافية في جمع واستخدام البيانات التجارية
              </h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">
                السياسة المعتمدة في شركة سويفت مايند لجمع البيانات العامة المتاحة
              </p>
            </div>
          </div>

          <div className="bg-[#141722] border border-white/[0.06] rounded-2xl p-5 space-y-4 text-xs text-slate-300 leading-relaxed">
            <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/30 text-cyan-200 font-medium">
              «نلتزم بجمع البيانات التجارية المتاحة للعامة واستخدامها وفق الأنظمة وسياسات المنصات المعمول بها، دون الاعتماد على البيانات الشخصية الحساسة أو البيانات غير المصرح بجمعها.»
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="space-y-2 p-3.5 rounded-xl bg-[#1b1e2c] border border-white/[0.05]">
                <h4 className="font-bold text-white flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>البيانات المصرح بها والمستهدفة:</span>
                </h4>
                <ul className="text-[11px] text-[#94a3b8] list-disc list-inside space-y-1">
                  <li>الأسماء التجارية وأسماء الشركات والمحلات المعلنة للجمهور.</li>
                  <li>أرقام الهواتف وخطوط خدمة العملاء المنشورة رسمياً في خرائط Google والأدلة.</li>
                  <li>البريد الإلكتروني للشركات والمواقع الإلكترونية العامة.</li>
                  <li>العناوين ومواقع الأنشطة والتخصصات والتقييمات المتاحة للعامة.</li>
                </ul>
              </div>

              <div className="space-y-2 p-3.5 rounded-xl bg-[#1b1e2c] border border-white/[0.05]">
                <h4 className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-rose-400" />
                  <span>المحظورات والضوابط الصارمة:</span>
                </h4>
                <ul className="text-[11px] text-[#94a3b8] list-disc list-inside space-y-1">
                  <li>عدم جمع أو تداول أي بيانات بنكية أو مالية أو كلمات مرور شخصية.</li>
                  <li>عدم اختراق أو استخراج أي بيانات تتطلب تسجيل دخول مقفل أو حسابات خاصة.</li>
                  <li>الالتزام بحق عدم الإزعاج (Opt-out) وفحص التكرار الدوري.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INSTANT WHATSAPP PITCH MODAL */}
      {selectedPitchLead && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#12141d] border border-white/[0.1] rounded-3xl w-full max-w-xl p-6 space-y-4 shadow-2xl animate-scaleUp text-right">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">
                    تجهيز رسالة عرض سويفت مايند للعميل
                  </h3>
                  <p className="text-[11px] text-[#94a3b8]">{selectedPitchLead.companyName}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedPitchLead(null)}
                className="text-slate-400 hover:text-white text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Service Selector Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {(['geo', 'seo', 'web_design', 'social_media', 'digital_marketing'] as const).map(srvKey => (
                <button
                  key={srvKey}
                  onClick={() => setSelectedPitchService(srvKey)}
                  className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                    selectedPitchService === srvKey
                      ? 'bg-cyan-500 text-black font-black shadow-md'
                      : 'bg-[#1a1d2a] text-slate-300 hover:bg-[#24283b]'
                  }`}
                >
                  {SWIFT_MIND_SERVICE_PITCHES[srvKey].title}
                </button>
              ))}
            </div>

            {/* Rendered Pitch Preview */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300">نص الرسالة المجهز للإرسال المباشر:</label>
              <div className="p-4 rounded-2xl bg-[#0a0c13] border border-white/[0.08] text-xs text-slate-200 whitespace-pre-line leading-relaxed font-sans max-h-56 overflow-y-auto">
                {SWIFT_MIND_SERVICE_PITCHES[selectedPitchService].whatsappPitch(
                  selectedPitchLead.companyName,
                  selectedPitchLead.ownerOrManagerName,
                  selectedPitchLead.city,
                  selectedPitchLead.industry
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={() => {
                  const text = SWIFT_MIND_SERVICE_PITCHES[selectedPitchService].whatsappPitch(
                    selectedPitchLead.companyName,
                    selectedPitchLead.ownerOrManagerName,
                    selectedPitchLead.city,
                    selectedPitchLead.industry
                  );
                  navigator.clipboard.writeText(text);
                  setCopiedPitch(true);
                  setTimeout(() => setCopiedPitch(false), 2000);
                }}
                className="px-4 py-2 rounded-xl bg-[#1b1e2c] hover:bg-[#24283b] text-slate-200 text-xs font-bold border border-white/[0.08] flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {copiedPitch ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
                <span>{copiedPitch ? 'تم النسخ!' : 'نسخ الرسالة'}</span>
              </button>

              <a
                href={generateWhatsAppUrl(
                  selectedPitchLead.phone,
                  SWIFT_MIND_SERVICE_PITCHES[selectedPitchService].whatsappPitch(
                    selectedPitchLead.companyName,
                    selectedPitchLead.ownerOrManagerName,
                    selectedPitchLead.city,
                    selectedPitchLead.industry
                  )
                )}
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  handleImportSingleToCRM(selectedPitchLead);
                  setSelectedPitchLead(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>إرسال عبر الواتساب الآن 🚀</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
