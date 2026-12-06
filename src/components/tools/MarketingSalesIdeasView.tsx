import React, { useState } from 'react';
import { 
  Lightbulb, 
  Sparkles, 
  TrendingUp, 
  Target, 
  MapPin, 
  Building2, 
  DollarSign, 
  RefreshCw, 
  Copy, 
  Check, 
  Send, 
  PhoneCall, 
  Video, 
  ShieldAlert, 
  Layers, 
  Zap, 
  Crown, 
  Search, 
  Bot, 
  ExternalLink, 
  HelpCircle, 
  FileText, 
  Calendar, 
  Flame, 
  Award,
  ArrowRight,
  SlidersHorizontal,
  ChevronDown,
  CheckCircle2,
  Globe
} from 'lucide-react';
import { 
  COUNTRIES_MARKET_DATABASE, 
  INDUSTRIES_DATABASE, 
  generateDynamicMarketingPlaybook,
  CountryMarketInfo,
  IndustryKnowledgeItem,
  GLOBAL_SEO_GEO_RANKINGS_ANALYSIS,
  GLOBAL_ALL_NICHES_RANKING_LEADERBOARD
} from '../../data/marketingSalesKnowledgeBase';
import { ActiveView } from '../../types';

interface MarketingSalesIdeasViewProps {
  setActiveView: (view: ActiveView) => void;
}

export const MarketingSalesIdeasView: React.FC<MarketingSalesIdeasViewProps> = ({
  setActiveView
}) => {
  // State for Selection
  const [selectedCountryId, setSelectedCountryId] = useState<string>('saudi');
  const [selectedCityIndex, setSelectedCityIndex] = useState<number>(0);
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('contracting_interior');
  const [serviceFocus, setServiceFocus] = useState<'all' | 'seo_geo' | 'web_design' | 'social_reels' | 'growth_enterprise'>('all');
  
  // Dynamic Seed for Refreshing Ideas
  const [seedOffset, setSeedOffset] = useState<number>(0);
  const [isRotating, setIsRotating] = useState<boolean>(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'country_industry_rankings' | 'playbook' | 'niches_matrix' | 'geo_masterclass' | 'objections_vault' | 'weekly_routine'>('country_industry_rankings');
  const [selectedRegionFilter, setSelectedRegionFilter] = useState<'all' | 'egypt' | 'gcc' | 'europe' | 'global'>('all');
  const [selectedRankCountryId, setSelectedRankCountryId] = useState<string>('egypt');

  // Active Data
  const currentCountry: CountryMarketInfo = COUNTRIES_MARKET_DATABASE[selectedCountryId] || COUNTRIES_MARKET_DATABASE['saudi'];
  const activeCity = currentCountry.cities[selectedCityIndex] || currentCountry.cities[0];
  const activeIndustry = INDUSTRIES_DATABASE.find(ind => ind.id === selectedIndustryId) || INDUSTRIES_DATABASE[0];

  // Generated Dynamic Playbook
  const playbook = generateDynamicMarketingPlaybook(
    selectedCountryId,
    selectedCityIndex,
    selectedIndustryId,
    serviceFocus,
    seedOffset
  );

  const handleRefreshIdea = () => {
    setIsRotating(true);
    setTimeout(() => {
      setSeedOffset(prev => prev + 1);
      setIsRotating(false);
    }, 400);
  };

  const handleCopyText = (text: string, sectionKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionKey);
    setTimeout(() => setCopiedSection(null), 2500);
  };

  const handleSendViaWhatsAppWeb = (text: string) => {
    const encoded = encodeURIComponent(text);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

  return (
    <div className="space-y-6 pb-12 select-none" dir="rtl">
      {/* Top Hero Banner */}
      <div className="bg-gradient-to-r from-[#0d1020] via-[#12162e] to-[#180e28] border-2 border-purple-500/30 p-6 sm:p-7 rounded-3xl shadow-2xl relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="absolute -top-16 -left-16 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex items-start sm:items-center gap-4 z-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 p-0.5 shadow-[0_0_25px_rgba(168,85,247,0.4)] shrink-0 flex items-center justify-center">
            <div className="w-full h-full bg-[#0d1020] rounded-[14px] flex items-center justify-center text-purple-300">
              <Lightbulb className="w-7 h-7 text-amber-400 fill-amber-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                مركز مقترحات الماركتينج واستراتيجيات السيلز الذكية
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/20 to-rose-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-black flex items-center gap-1 shadow-sm">
                <Sparkles className="w-3 h-3 text-amber-400 animate-spin" />
                <span>SEO + GEO + High Ticket</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed font-medium">
              محرك استراتيجي متكامل يولد لك أفكاراً بيعية فورية، زوايا إقناع صادمة، وسكريبتات واتساب ومكالمات مخصصة لكل دولة ومدينة ومجال لزيادة معدل إغلاق الصفقات.
            </p>
          </div>
        </div>

        {/* Action Header Stats & Trigger */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 z-10 shrink-0">
          <button
            onClick={handleRefreshIdea}
            disabled={isRotating}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-black text-xs sm:text-sm shadow-[0_0_20px_rgba(168,85,247,0.4)] flex items-center gap-2 cursor-pointer transition-all active:scale-95"
            title="توليد زوايا تسويقية وسكريبتات جديدة لنفس الإعدادات"
          >
            <RefreshCw className={`w-4 h-4 ${isRotating ? 'animate-spin' : ''}`} />
            <span>توليد وتحديث أفكار جديدة 🔄</span>
          </button>
          
          <button
            onClick={() => setActiveView('tool_google')}
            className="px-4 py-3 rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-2 cursor-pointer transition-all"
            title="الانتقال لسحب عملاء هذا المجال والمدينة من خرائط Google"
          >
            <Search className="w-4 h-4 text-emerald-400" />
            <span>سحب عملاء هذا المجال 🎯</span>
          </button>
        </div>
      </div>

      {/* Selector Controls Bar (Country, City, Industry, Focus) */}
      <div className="bg-[#0f1017] border border-white/[0.08] p-5 rounded-3xl space-y-4 shadow-xl">
        <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-white/[0.06]">
          <div className="flex items-center gap-2 text-xs font-black text-slate-200">
            <SlidersHorizontal className="w-4 h-4 text-purple-400" />
            <span>اختر معايير السوق المستهدف لتوليد الأفكار الملائمة:</span>
          </div>
          <span className="text-[11px] text-purple-300/80 font-mono">
            {currentCountry.flag} {currentCountry.name} • {activeCity.name} • عملة السوق: {currentCountry.currencySymbol}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* 1. Country Selector */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 mb-1.5 flex items-center gap-1">
              <span>الدولة المستهدفة:</span>
            </label>
            <div className="relative">
              <select
                value={selectedCountryId}
                onChange={(e) => {
                  setSelectedCountryId(e.target.value);
                  setSelectedCityIndex(0); // reset to first city
                }}
                className="w-full bg-[#141624] border border-white/[0.1] rounded-xl px-3 py-2.5 text-xs text-white font-bold focus:outline-none focus:border-purple-500 appearance-none cursor-pointer"
              >
                {Object.values(COUNTRIES_MARKET_DATABASE).map(c => (
                  <option key={c.id} value={c.id} className="bg-[#141624] text-white">
                    {c.flag} {c.name} ({c.currencySymbol})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

          {/* 2. City Selector */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>المدينة / المنطقة:</span>
            </label>
            <div className="relative">
              <select
                value={selectedCityIndex}
                onChange={(e) => setSelectedCityIndex(Number(e.target.value))}
                className="w-full bg-[#141624] border border-white/[0.1] rounded-xl px-3 py-2.5 text-xs text-white font-bold focus:outline-none focus:border-emerald-500 appearance-none cursor-pointer"
              >
                {currentCountry.cities.map((city, idx) => (
                  <option key={city.name} value={idx} className="bg-[#141624] text-white">
                    {city.name} (قوة شرائية {city.purchasingPowerTier === 'ultra_high' ? '🔥 فائقة' : '⚡ عالية'})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

          {/* 3. Industry Selector */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 mb-1.5 flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>المجال / النشاط التجاري:</span>
            </label>
            <div className="relative">
              <select
                value={selectedIndustryId}
                onChange={(e) => setSelectedIndustryId(e.target.value)}
                className="w-full bg-[#141624] border border-white/[0.1] rounded-xl px-3 py-2.5 text-xs text-white font-bold focus:outline-none focus:border-cyan-500 appearance-none cursor-pointer"
              >
                {INDUSTRIES_DATABASE.map(ind => (
                  <option key={ind.id} value={ind.id} className="bg-[#141624] text-white">
                    {ind.icon} {ind.title} ({ind.ticketTier})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

          {/* 4. Service Focus */}
          <div>
            <label className="text-[11px] font-bold text-slate-400 mb-1.5 flex items-center gap-1">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              <span>الخدمة التي تريد بيعها:</span>
            </label>
            <div className="relative">
              <select
                value={serviceFocus}
                onChange={(e) => setServiceFocus(e.target.value as any)}
                className="w-full bg-[#141624] border border-white/[0.1] rounded-xl px-3 py-2.5 text-xs text-white font-bold focus:outline-none focus:border-amber-500 appearance-none cursor-pointer"
              >
                <option value="all">💎 جميع الخدمات (باقة النمو الشاملة)</option>
                <option value="seo_geo">🌐 سيو وجيو (SEO + ChatGPT & Maps)</option>
                <option value="web_design">💻 تصميم وتطوير المواقع والمتاجر</option>
                <option value="social_reels">📱 إدارة السوشيال ميديا وReels</option>
                <option value="growth_enterprise">🚀 باقة السيطرة المؤسسية Enterprise</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Dynamic Navigation Subtabs */}
        <div className="flex items-center gap-2 pt-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setActiveSubTab('country_industry_rankings')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeSubTab === 'country_industry_rankings'
                ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white shadow-lg shadow-rose-500/25 ring-2 ring-amber-400/30'
                : 'bg-white/[0.04] text-amber-300 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-amber-300" />
            <span>تحليل المجالات وترتيب الدول (مصر، الخليج، أوروبا، والعالم) 🌍🔥</span>
          </button>

          <button
            onClick={() => setActiveSubTab('playbook')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeSubTab === 'playbook'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>الاستراتيجية المفرغة للمجال (Playbook)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('niches_matrix')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeSubTab === 'niches_matrix'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>مصفوفة أكثر المجالات ربحية (Top Niches)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('geo_masterclass')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeSubTab === 'geo_masterclass'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-rose-400" />
            <span>دليل الـ GEO وأسرار الذكاء الاصطناعي</span>
          </button>

          <button
            onClick={() => setActiveSubTab('objections_vault')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeSubTab === 'objections_vault'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span>بنك معالجة الاعتراضات (Objections)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('weekly_routine')}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              activeSubTab === 'weekly_routine'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                : 'bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08]'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            <span>الجدول التسويقي الأسبوعي المقترح</span>
          </button>
        </div>
      </div>

      {/* Subtab 0: Global SEO & GEO Country & Industry Comprehensive Intelligence */}
      {activeSubTab === 'country_industry_rankings' && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-slate-900 border border-amber-500/30 p-6 rounded-3xl shadow-xl space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  <Globe className="w-6 h-6" />
                </span>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                    <span>تحليل وترتيب المجالات الأكثر احتياجاً للسيو والجيو</span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                      مصر • الخليج • أوروبا • العالم
                    </span>
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    دراسة استراتيجية شاملة توضح لك القطاع رقم #1 المتصدر لكل دولة، ولماذا يحتاج الـ SEO والـ GEO بشكل حتمي، مع متوسط الصفقات والزوايا البيعية.
                  </p>
                </div>
              </div>

              {/* Region Quick Filters */}
              <div className="flex items-center gap-1.5 bg-[#0b0d17] p-1 rounded-2xl border border-white/[0.08] text-xs">
                <button
                  onClick={() => setSelectedRegionFilter('all')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    selectedRegionFilter === 'all'
                      ? 'bg-purple-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  الكل 🌐
                </button>
                <button
                  onClick={() => setSelectedRegionFilter('egypt')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    selectedRegionFilter === 'egypt'
                      ? 'bg-amber-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  مصر 🇪🇬
                </button>
                <button
                  onClick={() => setSelectedRegionFilter('gcc')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    selectedRegionFilter === 'gcc'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  الخليج العربي 🇸🇦
                </button>
                <button
                  onClick={() => setSelectedRegionFilter('europe')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    selectedRegionFilter === 'europe'
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  أوروبا 🇬🇧🇩🇪🇹🇷
                </button>
                <button
                  onClick={() => setSelectedRegionFilter('global')}
                  className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                    selectedRegionFilter === 'global'
                      ? 'bg-cyan-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  أمريكا والعالم 🇺🇸
                </button>
              </div>
            </div>
          </div>

          {/* Section 1: "المجال رقم #1 المتصدر لكل دولة" Cards Grid */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-rose-500 fill-rose-500" />
                <h3 className="text-sm font-black text-white">
                  المجال رقم #1 الأكثر احتياجاً والأعلى ربحاً في كل دولة (Country Champions)
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">انقر على أي دولة للاطلاع على تفاصيلها</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.values(GLOBAL_SEO_GEO_RANKINGS_ANALYSIS)
                .filter(item => selectedRegionFilter === 'all' || item.region === selectedRegionFilter)
                .map((countryAnalysis) => {
                  const isSelected = selectedRankCountryId === countryAnalysis.countryId;
                  const champion = countryAnalysis.numberOneNiche;
                  return (
                    <div
                      key={countryAnalysis.countryId}
                      onClick={() => setSelectedRankCountryId(countryAnalysis.countryId)}
                      className={`p-5 rounded-3xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                        isSelected
                          ? 'bg-gradient-to-b from-[#181a30] to-[#121324] border-amber-400/60 shadow-[0_0_25px_rgba(245,158,11,0.2)]'
                          : 'bg-[#0f1017] border-white/[0.08] hover:border-white/[0.2] hover:bg-[#141624]'
                      }`}
                    >
                      {/* Top Bar */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-2xl">{countryAnalysis.flag}</span>
                            <div>
                              <h4 className="text-sm font-black text-white">{countryAnalysis.countryName}</h4>
                              <span className="text-[10px] text-slate-400 font-medium">{countryAnalysis.regionLabel}</span>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-black flex items-center gap-1">
                            <Flame className="w-3 h-3 fill-rose-400" />
                            <span>احتياج {champion.urgencyScore}%</span>
                          </span>
                        </div>

                        {/* Champion Niche Title */}
                        <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.06] space-y-1">
                          <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1">
                            <Award className="w-3 h-3 text-amber-400" />
                            <span>النشاط رقم #1 بلا منازع:</span>
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{champion.icon}</span>
                            <span className="text-xs font-black text-white leading-tight">{champion.title}</span>
                          </div>
                        </div>

                        {/* Why it is #1 snippet */}
                        <p className="text-[11px] text-slate-300 leading-relaxed line-clamp-3">
                          {champion.whyNumberOne}
                        </p>
                      </div>

                      {/* Footer Stats */}
                      <div className="pt-3 mt-3 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
                        <div>
                          <span className="text-slate-400 block text-[9px]">متوسط الصفقة:</span>
                          <span className="text-emerald-400 font-black">{champion.avgDealSize}</span>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCountryId(countryAnalysis.countryId in COUNTRIES_MARKET_DATABASE ? countryAnalysis.countryId : 'saudi');
                            setSelectedIndustryId(champion.id);
                            setActiveSubTab('playbook');
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white font-bold text-[10px] flex items-center gap-1 transition-all"
                        >
                          <span>عرض الخطة ⚡</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Section 2: Country Deep-Dive Intelligence Box */}
          {GLOBAL_SEO_GEO_RANKINGS_ANALYSIS[selectedRankCountryId] && (() => {
            const countryData = GLOBAL_SEO_GEO_RANKINGS_ANALYSIS[selectedRankCountryId];
            return (
              <div className="p-6 rounded-3xl bg-[#0f1017] border-2 border-purple-500/40 shadow-2xl space-y-5">
                <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-white/[0.08]">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{countryData.flag}</span>
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-white">
                        التحليل المعمق لسوق: {countryData.countryName}
                      </h3>
                      <p className="text-xs text-purple-300">
                        {countryData.regionLabel} • ترتيب أفضل 5 مجالات وسلوكيات البحث
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedCountryId(countryData.countryId in COUNTRIES_MARKET_DATABASE ? countryData.countryId : 'saudi');
                        setSelectedIndustryId(countryData.numberOneNiche.id);
                        setActiveSubTab('playbook');
                      }}
                      className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>توليد خطة السيلز والسكريبتات لهذا السوق 🚀</span>
                    </button>
                    <button
                      onClick={() => setActiveView('tool_google')}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
                    >
                      <Search className="w-3.5 h-3.5" />
                      <span>سحب عملاء هذا السوق من Google Maps 🎯</span>
                    </button>
                  </div>
                </div>

                {/* Champion Deep Dive Details */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  {/* Detailed #1 Box */}
                  <div className="lg:col-span-2 p-5 rounded-2xl bg-gradient-to-br from-[#15172b] to-[#101222] border border-amber-500/30 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                          <Crown className="w-5 h-5 text-amber-400" />
                        </span>
                        <h4 className="text-sm font-black text-amber-300">
                          المجال رقم #1 المتصدر: {countryData.numberOneNiche.title}
                        </h4>
                      </div>
                      <span className="text-xs font-mono text-emerald-400 font-black">
                        LTV: {countryData.numberOneNiche.avgDealSize}
                      </span>
                    </div>

                    <p className="text-xs text-slate-200 leading-relaxed">
                      {countryData.numberOneNiche.whyNumberOne}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                        <span className="text-[11px] font-black text-blue-300 flex items-center gap-1 mb-1">
                          <Search className="w-3.5 h-3.5" />
                          <span>لماذا يحتاج SEO تقليدي (خرائط وجوجل)؟</span>
                        </span>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          {countryData.numberOneNiche.whySeoCrucial}
                        </p>
                      </div>

                      <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                        <span className="text-[11px] font-black text-purple-300 flex items-center gap-1 mb-1">
                          <Bot className="w-3.5 h-3.5 text-purple-400" />
                          <span>لماذا يحتاج GEO بالذكاء الاصطناعي (ChatGPT)؟</span>
                        </span>
                        <p className="text-[11px] text-slate-300 leading-relaxed">
                          {countryData.numberOneNiche.whyGeoCrucial}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Send className="w-3.5 h-3.5 text-emerald-400" />
                        <strong className="text-white">أفضل قناة تواصل للإغلاق:</strong> {countryData.numberOneNiche.bestOutreachChannel}
                      </span>
                    </div>
                  </div>

                  {/* Market Dynamics Summary */}
                  <div className="p-5 rounded-2xl bg-[#141624] border border-white/[0.08] space-y-3 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-black text-cyan-400 flex items-center gap-1 mb-2">
                        <Target className="w-4 h-4" />
                        <span>ديناميكيات وسلوكيات السوق:</span>
                      </span>
                      <div className="space-y-2.5 text-[11px] text-slate-300 leading-relaxed">
                        <div>
                          <strong className="text-white block">سلوك المستهلك والبحث:</strong>
                          <span>{countryData.marketDynamics.searchBehavior}</span>
                        </div>
                        <div>
                          <strong className="text-purple-300 block">تأثير الذكاء الاصطناعي (GEO):</strong>
                          <span>{countryData.marketDynamics.geoAiInfluence}</span>
                        </div>
                        <div>
                          <strong className="text-emerald-300 block">أهمية الخرائط (Local Pack):</strong>
                          <span>{countryData.marketDynamics.localPackImportance}</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-200">
                      <strong className="block text-emerald-300 mb-0.5">الاستراتيجية البيعية الموصى بها:</strong>
                      {countryData.marketDynamics.salesStrategySummary}
                    </div>
                  </div>
                </div>

                {/* Ranked Top 5 Niches in this country */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-black text-slate-300 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-purple-400" />
                    <span>ترتيب أكثر 5 مجالات طلباً للسيو والجيو داخل {countryData.countryName}:</span>
                  </h4>

                  <div className="grid grid-cols-1 gap-2.5">
                    {countryData.topNichesRanked.map((niche) => (
                      <div
                        key={niche.rank}
                        className="p-3.5 rounded-2xl bg-[#141624] border border-white/[0.06] hover:border-purple-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-7 h-7 rounded-xl font-black text-xs flex items-center justify-center shrink-0 ${
                            niche.rank === 1
                              ? 'bg-amber-500 text-black font-extrabold shadow-md'
                              : niche.rank === 2
                              ? 'bg-slate-300 text-black font-bold'
                              : niche.rank === 3
                              ? 'bg-amber-700 text-white font-bold'
                              : 'bg-white/[0.08] text-slate-300'
                          }`}>
                            #{niche.rank}
                          </span>
                          <span className="text-xl">{niche.icon}</span>
                          <div>
                            <span className="text-xs font-black text-white block">{niche.title}</span>
                            <span className="text-[11px] text-slate-400 leading-tight block">{niche.whyNeed}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0 sm:justify-end">
                          <div className="text-left sm:text-right">
                            <span className="text-[10px] text-slate-400 block">عائد العقد:</span>
                            <span className="text-xs font-black text-emerald-400">{niche.dealValue}</span>
                          </div>

                          <div className="flex items-center gap-1.5 font-mono text-[10px]">
                            <span className="px-2 py-1 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold" title="نسبة احتياج الـ SEO">
                              SEO: {niche.needSeoScore}%
                            </span>
                            <span className="px-2 py-1 rounded-lg bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold" title="نسبة احتياج الـ GEO">
                              GEO: {niche.needGeoScore}%
                            </span>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedIndustryId(niche.id);
                              setActiveSubTab('playbook');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-purple-600 hover:text-white text-slate-300 text-xs font-bold transition-all cursor-pointer"
                          >
                            خطة السيلز ⚡
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Section 3: The Global Leaderboard of All Niches */}
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400 fill-amber-400" />
                <h3 className="text-sm font-black text-white">
                  جدول الترتيب العالمي لكافة المجالات (The Global SEO & GEO Leaderboard)
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">مرتب تنازلياً حسب إلحاح الاحتياج وقوة العائد المالي</span>
            </div>

            <div className="space-y-3">
              {GLOBAL_ALL_NICHES_RANKING_LEADERBOARD.map((item) => (
                <div
                  key={item.rank}
                  className="p-5 rounded-3xl bg-[#0f1017] border border-white/[0.08] hover:border-amber-400/40 transition-all space-y-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className={`w-8 h-8 rounded-2xl font-black text-sm flex items-center justify-center shrink-0 shadow-lg ${
                        item.rank === 1
                          ? 'bg-gradient-to-tr from-amber-400 to-amber-600 text-black font-extrabold'
                          : item.rank === 2
                          ? 'bg-gradient-to-tr from-slate-200 to-slate-400 text-black font-bold'
                          : item.rank === 3
                          ? 'bg-gradient-to-tr from-amber-600 to-amber-800 text-white font-bold'
                          : 'bg-white/[0.08] text-slate-300'
                      }`}>
                        #{item.rank}
                      </span>
                      <span className="text-2xl">{item.icon}</span>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-black text-white">{item.title}</h4>
                          <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold border border-purple-500/30">
                            {item.ticketCategory}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                          {item.whyItNeedsSeoGeoUrgent}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 flex-wrap lg:justify-end">
                      <div className="p-2.5 rounded-xl bg-[#141624] border border-white/[0.06] text-right">
                        <span className="text-[10px] text-slate-400 block">العائد المقدر (LTV):</span>
                        <span className="text-xs font-black text-emerald-400">{item.avgDealLTV}</span>
                      </div>

                      <div className="flex flex-col gap-1 font-mono text-[10px]">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-300 border border-blue-500/30 font-bold">
                          SEO Need: {item.seoNeedPercent}%
                        </span>
                        <span className="px-2.5 py-1 rounded-lg bg-purple-500/15 text-purple-300 border border-purple-500/30 font-bold">
                          GEO Need: {item.geoNeedPercent}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Highlights Bar */}
                  <div className="pt-3 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-slate-400 font-bold text-[11px]">البلدان الأكثر طلباً:</span>
                      {item.topCountriesWhereItDominates.map((c, i) => (
                        <span key={i} className="px-2 py-0.5 rounded-md bg-white/[0.05] text-amber-300 text-[10px] font-bold border border-white/[0.08]">
                          {c}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedIndustryId(item.id);
                          setActiveSubTab('playbook');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white font-bold text-xs flex items-center gap-1 transition-all"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>فتح خطة السيلز والسكريبت ⚡</span>
                      </button>

                      <button
                        onClick={() => setActiveView('tool_google')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white font-bold text-xs flex items-center gap-1 transition-all"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>سحب عملاء هذا المجال 🎯</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtab 1: The Generated Strategy Playbook */}
      {activeSubTab === 'playbook' && (
        <div className="space-y-6">
          {/* Quick Metrics & Market Reality Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#0f1017] border border-white/[0.07] flex flex-col justify-between">
              <span className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-purple-400" />
                <span>مستوى الطلب التجاري:</span>
              </span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-purple-300">{playbook.industry.demandScore}%</span>
                <span className="text-[10px] text-emerald-400 font-bold">طلب قياسي</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0f1017] border border-white/[0.07] flex flex-col justify-between">
              <span className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span>متوسط قيمة العقد الشهري:</span>
              </span>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-xl font-black text-emerald-400">{playbook.dealValue.toLocaleString()}</span>
                <span className="text-xs text-slate-300 font-bold">{playbook.country.currencySymbol} / شهر</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0f1017] border border-white/[0.07] flex flex-col justify-between">
              <span className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>فئة التذكرة (Ticket Tier):</span>
              </span>
              <div className="mt-2">
                <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/30 font-black text-xs inline-block">
                  {playbook.industry.ticketTier}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0f1017] border border-white/[0.07] flex flex-col justify-between">
              <span className="text-[11px] text-slate-400 font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>الحي الأبرز بالمدينة:</span>
              </span>
              <div className="mt-2 text-xs font-bold text-cyan-300 truncate" title={playbook.district}>
                {playbook.district}
              </div>
            </div>
          </div>

          {/* Main Strategic Concept Box */}
          <div className="p-6 rounded-3xl bg-gradient-to-br from-[#121422] to-[#0d0e18] border border-purple-500/30 relative overflow-hidden shadow-xl space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-purple-500/20 text-purple-300">
                  <Flame className="w-5 h-5 text-rose-400" />
                </span>
                <div>
                  <span className="text-[10px] font-mono text-purple-300 uppercase tracking-widest block font-bold">
                    {playbook.strategy.tag}
                  </span>
                  <h2 className="text-base sm:text-lg font-black text-white">
                    {playbook.strategy.title}
                  </h2>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-400 font-mono">صاحب القرار:</span>
                <span className="text-xs font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                  {playbook.strategy.targetPersona}
                </span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium bg-[#141624] p-4 rounded-2xl border border-white/[0.04]">
              {playbook.strategy.concept}
            </p>

            {/* Pain Point vs Opportunity */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 space-y-1.5">
                <div className="flex items-center gap-1.5 text-rose-400 font-bold text-xs">
                  <ShieldAlert className="w-4 h-4" />
                  <span>نقطة الألم الحادة (ما يخسره العميل شهرياً):</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {playbook.industry.bleedingNeckPain}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1.5">
                <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                  <TrendingUp className="w-4 h-4" />
                  <span>لماذا السيو والجيو (GEO) هو الحل الذهبي له؟</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {playbook.industry.whySeoGeoMatters}
                </p>
              </div>
            </div>

            {/* Action Steps */}
            <div className="space-y-2 pt-2">
              <span className="text-xs font-black text-purple-300 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>خطوات التنفيذ الميدانية الموصى بها:</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                {playbook.strategy.tacticalSteps.map((step, idx) => (
                  <div key={idx} className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center gap-2">
                    <span className="w-5 h-5 rounded-lg bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold text-[10px] shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-[11px]">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Ready-to-Send WhatsApp Pitch */}
          <div className="p-5 sm:p-6 rounded-3xl bg-[#0f1017] border border-emerald-500/30 space-y-3 shadow-xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">سكريبت رسالة الواتساب عالية التحويل (High-Conversion WhatsApp Script)</h3>
                  <p className="text-[11px] text-slate-400">مخصص لمدينة {playbook.city.name} ونشاط {playbook.industry.title}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyText(playbook.primaryScript, 'whatsapp')}
                  className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  {copiedSection === 'whatsapp' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSection === 'whatsapp' ? 'تم النسخ!' : 'نسخ السكريبت'}</span>
                </button>

                <button
                  onClick={() => handleSendViaWhatsAppWeb(playbook.primaryScript)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>فتح في WhatsApp</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#0a0c13] border border-white/[0.06] font-mono text-xs text-slate-200 leading-relaxed whitespace-pre-wrap select-text dir-rtl">
              {playbook.primaryScript}
            </div>
          </div>

          {/* Section 3: Cold Calling Script (60-Seconds) & Loom Video Audit */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Cold Call Script */}
            <div className="p-5 rounded-3xl bg-[#0f1017] border border-blue-500/30 space-y-3 shadow-xl flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                      <PhoneCall className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white">سكريبت المكالمة الهاتفية (دقيقة واحدة)</h4>
                      <span className="text-[10px] text-blue-300 font-semibold">Cold Call Pitch Script</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleCopyText(
                      `${playbook.coldCall.opener}\n\n${playbook.coldCall.disruptor}\n\n${playbook.coldCall.valueProposition}\n\n${playbook.coldCall.meetingAsk}`,
                      'cold_call'
                    )}
                    className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white cursor-pointer"
                    title="نسخ المكالمة"
                  >
                    {copiedSection === 'cold_call' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                    <span className="text-[10px] text-blue-400 font-black block mb-0.5">1. الافتتاحية (Opener):</span>
                    <p className="text-slate-300 leading-relaxed">{playbook.coldCall.opener}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                    <span className="text-[10px] text-rose-400 font-black block mb-0.5">2. خطاف الصدمة (Disruptor):</span>
                    <p className="text-slate-300 leading-relaxed">{playbook.coldCall.disruptor}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                    <span className="text-[10px] text-emerald-400 font-black block mb-0.5">3. القيمة المضافة (Value Prop):</span>
                    <p className="text-slate-300 leading-relaxed">{playbook.coldCall.valueProposition}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                    <span className="text-[10px] text-amber-400 font-black block mb-0.5">4. طلب موعد الاجتماع (The Ask):</span>
                    <p className="text-slate-300 leading-relaxed">{playbook.coldCall.meetingAsk}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Loom 60-Sec Video Audit Framework */}
            <div className="p-5 rounded-3xl bg-[#0f1017] border border-purple-500/30 space-y-3 shadow-xl flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
                      <Video className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white">سيناريو فيديو اللوم الفاحص (Loom Audit)</h4>
                      <span className="text-[10px] text-purple-300 font-semibold">{playbook.videoAudit.duration} • أعلى معدل رد</span>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  سجل شاشة هاتفك أو كمبيوترك لمدة 60 ثانية وأرسل الرابط على الواتساب.. هذه الطريقة تحقق معدل رد يتجاوز 45% في دول الخليج ومصر.
                </p>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
                    <span className="text-[10px] text-purple-300 font-bold block mb-0.5">الخطوة 1 (الثانية 0 إلى 20): بحث جوجل ماب الحي</span>
                    <p className="text-slate-300 text-[11px] leading-relaxed">{playbook.videoAudit.step1}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
                    <span className="text-[10px] text-purple-300 font-bold block mb-0.5">الخطوة 2 (الثانية 20 إلى 40): سؤال ChatGPT وترشيحات AI</span>
                    <p className="text-slate-300 text-[11px] leading-relaxed">{playbook.videoAudit.step2}</p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20">
                    <span className="text-[10px] text-purple-300 font-bold block mb-0.5">الخطوة 3 (الثانية 40 إلى 60): الحل والخطوة التالية</span>
                    <p className="text-slate-300 text-[11px] leading-relaxed">{playbook.videoAudit.step3}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Recommended Packages & Margin */}
          <div className="p-6 rounded-3xl bg-[#0f1017] border border-white/[0.08] space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black text-white">هيكل الباقات والتسعير الموصى به لهذا القطاع</h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">بالعملة المحلية: {playbook.country.currency}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {playbook.packages.map((pkg, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-[#141624] border border-white/[0.07] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-xs">{pkg.name}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-black border border-emerald-500/30">
                      هامش ربح {pkg.targetProfitMargin}
                    </span>
                  </div>
                  <div className="text-base font-black text-amber-300 font-mono">
                    {pkg.priceRange}
                  </div>
                  <div className="space-y-1.5 pt-1 border-t border-white/[0.05]">
                    <span className="text-[10px] text-slate-400 block font-bold">المخرجات المرفقة:</span>
                    {pkg.deliverables.map((del, dIdx) => (
                      <div key={dIdx} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                        <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span>{del}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: High-Ticket Niches Matrix */}
      {activeSubTab === 'niches_matrix' && (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/40 to-indigo-950/40 border border-purple-500/30 text-xs text-purple-200 leading-relaxed">
            💡 <strong>القاعدة الذهبية في اختيار النيتش (Niche Selection):</strong> استهدف الأنشطة التي تكفيها صفقة واحدة جديدة شهرياً من السيو أو الجيو لتغطية تكلفة باقتك بالكامل لعام كامل! هذا يلغي أي تردد في الشراء لدى العميل.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {INDUSTRIES_DATABASE.map(ind => (
              <div 
                key={ind.id} 
                onClick={() => {
                  setSelectedIndustryId(ind.id);
                  setActiveSubTab('playbook');
                }}
                className={`p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between group ${
                  selectedIndustryId === ind.id 
                    ? 'bg-[#181a2c] border-purple-500 shadow-[0_0_20px_rgba(168,85,247,0.3)]' 
                    : 'bg-[#0f1017] border-white/[0.08] hover:border-purple-500/50 hover:bg-[#141624]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl">{ind.icon}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 font-bold border border-amber-500/30">
                      {ind.ticketTier}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-black text-white group-hover:text-purple-300 transition-colors">
                      {ind.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                      {ind.whySeoGeoMatters}
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white/[0.03] space-y-1 text-[11px]">
                    <div className="flex justify-between text-slate-400">
                      <span>قيمة العميل للنشاط:</span>
                      <strong className="text-emerald-400 font-bold">{ind.avgClientLifetimeValue.split(' ')[0]} {playbook.country.currencySymbol}</strong>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>ميزانية التسويق المعتادة:</span>
                      <strong className="text-slate-200">{ind.typicalMonthlyBudget}</strong>
                    </div>
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-white/[0.05] flex items-center justify-between text-xs font-bold text-purple-400 group-hover:text-purple-300">
                  <span>توليد السكريبتات والاستراتيجية لهذا النيتش</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtab 3: GEO Masterclass & Tactics */}
      {activeSubTab === 'geo_masterclass' && (
        <div className="space-y-5">
          <div className="p-6 rounded-3xl bg-[#0f1017] border border-rose-500/30 space-y-4 shadow-xl">
            <div className="flex items-center gap-2">
              <Bot className="w-6 h-6 text-rose-400" />
              <div>
                <h3 className="text-base font-black text-white">ما هو الـ GEO (Generative Engine Optimization) ولماذا هو الورقة الرابحة؟</h3>
                <span className="text-xs text-rose-300 font-semibold">سلاحك الحصري لإبهار أصحاب الشركات وإغلاق الصفقات</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-[#141624] p-4 rounded-2xl border border-white/[0.04]">
              أصحاب الأنشطة التجارية سئموا من سماع كلمة <strong>SEO</strong> لأن عشرات الهواة تواصلوا معهم من قبل بنفس الوعود التقليدية. عندما تدخل على العميل وتقول له:
              <br />
              <span className="text-amber-300 font-bold text-sm block mt-2">
                "أنا مش بس هطلعك في Google.. أنا هخلي ChatGPT وGoogle Gemini وPerplexity لما عميل يسألهم: (مين أفضل شركة في مجالك في مدينتك؟) يرشحوا شركتك بالاسم والرابط ورقم التليفون!"
              </span>
              يحدث انبهار فوري لأن العميل يدرك أن الذكاء الاصطناعي هو الحاضر والمستقبل!
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
                <span className="w-7 h-7 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-black text-xs">
                  1
                </span>
                <h4 className="text-xs font-black text-white">الاستشهاد ومصادر البيانات (Citations)</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  روبوتات الذكاء الاصطناعي لا تقرأ الكلمات المفتاحية فقط؛ بل تجمع البيانات من الخرائط والمراجعات والمقالات الموثوقة.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
                <span className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black text-xs">
                  2
                </span>
                <h4 className="text-xs font-black text-white">بيانات الكيان (Entity Schema)</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  ربط موقع العميل ببيانات منظمة (Schema.org) توضح تخصصه، مدينته، أطباؤه أو مهندسوه، ونطاق خدمته الجغرافي.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
                <span className="w-7 h-7 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-black text-xs">
                  3
                </span>
                <h4 className="text-xs font-black text-white">مراجعات العملاء الواقعية (Social Proof)</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  الذكاء الاصطناعي يعتمد بنسبة 70% في ترشيحاته على كلمات العملاء داخل تقييمات خرائط Google.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 4: Objections & Closing Vault */}
      {activeSubTab === 'objections_vault' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 font-medium">
            🛡️ <strong>قاعدة المحترفين في الاعتراضات:</strong> الاعتراض ليس رفضاً، بل هو طلب لمعلومات أكثر لشعور العميل بالأمان قبل دفع المال!
          </div>

          <div className="space-y-3">
            {playbook.objections.map((obj, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-[#0f1017] border border-white/[0.08] space-y-2.5">
                <div className="flex items-center gap-2 text-rose-400 font-bold text-xs sm:text-sm">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>الاعتراض: "{obj.objection}"</span>
                </div>
                <div className="p-3.5 rounded-xl bg-[#141624] border border-white/[0.04] text-xs text-slate-200 leading-relaxed">
                  <strong className="text-emerald-400 block mb-1">الرد الساحر الحاسم:</strong>
                  {obj.winningRebuttal}
                </div>
              </div>
            ))}

            {/* General Objections */}
            <div className="p-5 rounded-2xl bg-[#0f1017] border border-white/[0.08] space-y-2.5">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs sm:text-sm">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>الاعتراض: "ابعت لنا بروفايل الشركة أو إيميل وهنشوفه."</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#141624] border border-white/[0.04] text-xs text-slate-200 leading-relaxed">
                <strong className="text-emerald-400 block mb-1">الرد الساحر الحاسم:</strong>
                "تحت أمرك يا فندم بكل تأكيد.. البروفايل جاهز، لكن المشكلة إن البروفايل فيه 20 صفحة عامة لكل الخدمات. أنا جهزت لحضرتك تقرير فحص من صفحة واحدة مخصص لنشاطكم في [المدينة] يوضح ليه منافسك بياخد 80% من اتصالات اليوم وطريقة علاجها في أسبوعين.. هل تحب أرسله لحضرتك واتساب على الرقم ده مباشرة لتوفير وقتك؟"
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#0f1017] border border-white/[0.08] space-y-2.5">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs sm:text-sm">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>الاعتراض: "عندنا فريق تسويق داخلي شغال معانا."</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#141624] border border-white/[0.04] text-xs text-slate-200 leading-relaxed">
                <strong className="text-emerald-400 block mb-1">الرد الساحر الحاسم:</strong>
                "ممتاز جداً وربنا يوفقهم يا فندم! فريقكم الداخلي تركيزه اليومي بيكون على إدارة السوشيال ميديا والتصاميم، لكن تخصصنا الدقيق هو الـ Advanced SEO والـ GEO وخوارزميات الذكاء الاصطناعي التي تحتاج بنية تقنية متقدمة. نقدر نشتغل كذراع تقني مساند لفريقكم يضاعف نتائجهم بدون أي تعارض.. تحبوا نراجع التقرير سوا؟"
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 5: Weekly Sales Routine */}
      {activeSubTab === 'weekly_routine' && (
        <div className="p-6 rounded-3xl bg-[#0f1017] border border-emerald-500/30 space-y-4 shadow-xl">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-black text-white">الروتين اليومي الموصى به لمسؤول المبيعات لإغلاق 4 إلى 8 صفقات شهرياً</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 text-xs">
            <div className="p-4 rounded-2xl bg-[#141624] border border-white/[0.06] space-y-1.5">
              <span className="text-emerald-400 font-black block">الصباح (9:00 ص - 11:30 ص):</span>
              <p className="text-slate-300 leading-relaxed">
                استخراج 50 جهة اتصال عبر أداة سحب خرائط Google في قطاع محدد (مثل المقاولات في الرياض). فلترة الأنشطة التي ليس لها موقع إلكتروني.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#141624] border border-white/[0.06] space-y-1.5">
              <span className="text-purple-400 font-black block">الظهيرة (12:00 م - 2:30 م):</span>
              <p className="text-slate-300 leading-relaxed">
                إرسال سكريبتات الواتساب المخصصة + تصوير 5 فيديوهات Loom فاحصة لأكثر 5 أنشطة واعدة ذات التقييمات العالية.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#141624] border border-white/[0.06] space-y-1.5">
              <span className="text-cyan-400 font-black block">المساء (4:00 م - 6:00 م):</span>
              <p className="text-slate-300 leading-relaxed">
                المتابعة مع الأنشطة المتفاعلة، حجز مكالمات العرض التقديمي (Discovery & Pitch Calls)، وإرسال عروض الأسعار المقفلة.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
