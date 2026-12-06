import React, { useState } from 'react';
import { 
  Users, 
  Send, 
  TrendingUp, 
  Rocket, 
  Crown, 
  Calendar, 
  PlayCircle, 
  ArrowUpRight, 
  Zap, 
  Facebook, 
  MessageSquare, 
  Globe, 
  ChevronLeft,
  Coins,
  ShieldCheck,
  CheckCircle2,
  BarChart3,
  Layers,
  Bot,
  Lightbulb,
  Sparkles,
  Lock,
  Copy,
  Check,
  ExternalLink
} from 'lucide-react';
import { Lead, Campaign, SalesAgent, ActivityLog, ActiveView } from '../types';

interface MainHeroDashboardProps {
  leads: Lead[];
  campaigns: Campaign[];
  salesAgents: SalesAgent[];
  activityLogs: ActivityLog[];
  setActiveView: (view: ActiveView) => void;
  onOpenPlanModal: () => void;
  onOpenTutorialsModal: () => void;
  onOpenImportModal: () => void;
  onOpenLeadDetail: (lead: Lead) => void;
}

export const MainHeroDashboard: React.FC<MainHeroDashboardProps> = ({
  leads,
  campaigns,
  salesAgents,
  activityLogs,
  setActiveView,
  onOpenPlanModal,
  onOpenTutorialsModal,
  onOpenImportModal,
  onOpenLeadDetail
}) => {
  const [chartMode, setChartMode] = useState<'daily' | 'hourly'>('daily');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const totalWonValue = leads.filter(l => l.status === 'won').reduce((sum, l) => sum + (l.dealValue || 0), 0);
  const totalPotentialValue = leads.reduce((sum, l) => sum + (l.dealValue || 0), 0);

  const liveUrl = window.location.origin || 'https://ais-pre-etxinhrn4k3dqfalsoueoz-685256037813.europe-west2.run.app';

  const handleCopyLiveUrl = () => {
    navigator.clipboard.writeText(liveUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  return (
    <div className="space-y-6 pb-12 select-none">
      {/* Direct Dashboard Link & System Intro Banner */}
      <div className="bg-gradient-to-r from-[#0d1226] via-[#16122d] to-[#0d1b26] border-2 border-cyan-500/40 rounded-3xl p-4 sm:p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs sm:text-sm font-black text-white">رابط تسجيل الدخول المباشر للداش بورد والسيستم</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                Live Portal Link
              </span>
            </div>
            <p className="text-[11px] text-slate-300 font-medium mt-0.5">
              يمكنك استخدام هذا الرابط ومشاركته لفتح لوحة التحكم وصفحة التعريف بالسيستم مباشرة من أي جهاز.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
          <button
            onClick={handleCopyLiveUrl}
            className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            {copiedUrl ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400 stroke-[3]" />
                <span>تم نسخ الرابط! 📋</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>نسخ رابط الداش بورد</span>
              </>
            )}
          </button>

          <button
            onClick={() => setActiveView('login_portal')}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-black shadow-lg shadow-purple-500/25 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>عرض صفحة التعريف والدخول 🔐</span>
          </button>
        </div>
      </div>

      {/* Top Split Section: Welcome Hero Card + Weekly Messages Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Hero Card: 3D Funnel & Growth Plan (lg: 7 cols) */}
        <div className="lg:col-span-7 bg-gradient-to-br from-[#131522] via-[#10121d] to-[#0c0d16] border border-white/[0.08] rounded-3xl p-6 relative overflow-hidden shadow-2xl flex flex-col justify-between">
          {/* Top header row inside Hero Card */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 z-10">
            <div className="flex items-center gap-4">
              {/* Funnel Vector 3D Graphic */}
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 flex items-center justify-center">
                {/* Glow ring */}
                <div className="absolute inset-0 bg-gradient-to-tr from-purple-600/30 to-blue-600/30 rounded-full blur-xl animate-pulse"></div>
                
                {/* 3D Funnel SVG Illustration */}
                <svg className="w-full h-full drop-shadow-[0_10px_20px_rgba(42,109,242,0.4)]" viewBox="0 0 120 120" fill="none">
                  <defs>
                    <linearGradient id="funnelGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#7c3aed" />
                      <stop offset="50%" stopColor="#2a6df2" />
                      <stop offset="100%" stopColor="#38bdf8" />
                    </linearGradient>
                    <linearGradient id="goldCoinGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#fbbf24" />
                      <stop offset="100%" stopColor="#d97706" />
                    </linearGradient>
                  </defs>
                  {/* Outer Funnel Cone */}
                  <path d="M20 30 L100 30 L72 80 L72 100 L48 100 L48 80 Z" fill="url(#funnelGrad)" opacity="0.95" />
                  {/* Top Funnel Rim */}
                  <ellipse cx="60" cy="30" rx="40" ry="10" fill="#a855f7" />
                  <ellipse cx="60" cy="30" rx="32" ry="7" fill="#1e1b4b" />
                  {/* Rockets & Coins popping out */}
                  <circle cx="85" cy="20" r="10" fill="url(#goldCoinGrad)" />
                  <text x="81" y="24" fontSize="12" fontWeight="bold" fill="#78350f">%</text>
                  {/* Mini rocket */}
                  <path d="M40 18 L48 8 L54 18 L47 24 Z" fill="#38bdf8" />
                  <circle cx="35" cy="45" r="7" fill="url(#goldCoinGrad)" />
                  <circle cx="90" cy="70" r="8" fill="url(#goldCoinGrad)" />
                  {/* Growth Bars */}
                  <rect x="15" y="75" width="8" height="25" rx="3" fill="#6366f1" />
                  <rect x="25" y="65" width="8" height="35" rx="3" fill="#818cf8" />
                  <rect x="35" y="55" width="8" height="45" rx="3" fill="#a5b4fc" />
                </svg>
              </div>

              {/* Title & Greeting */}
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
                  مرحباً بك في سويفت مايند
                </h1>
                <p className="text-xs text-[#94a3b8] mt-1 font-medium">
                  منظومة إدارة العملاء، وحملات SEO & GEO، والسوشيال ميديا، وأتمتة مبيعات WhatsApp
                </p>
              </div>
            </div>

            {/* Badges Stack */}
            <div className="flex flex-wrap sm:flex-col items-end gap-2 shrink-0">
              {/* Growth Plan Badge */}
              <div className="px-3 py-1 rounded-xl bg-purple-950/60 border border-purple-500/40 text-purple-200 text-xs font-black flex items-center gap-1.5 shadow-sm">
                <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>الباقة: Growth</span>
              </div>
              {/* Expiry Badge */}
              <div className="px-3 py-1 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 font-mono shadow-sm">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                <span>ينتهي في: 2028-01-19</span>
              </div>
            </div>
          </div>

          {/* Action Buttons Row */}
          <div className="flex flex-wrap items-center gap-2.5 mt-6 pt-4 border-t border-white/[0.06] z-10">
            <button
              onClick={() => setActiveView('tool_business')}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-[#2a6df2] hover:from-cyan-400 hover:to-[#3b82f6] text-white font-black text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-white" />
              <span>استخراج وتحليل بيانات الشركات ⚡</span>
            </button>

            <button
              onClick={onOpenPlanModal}
              className="px-4 py-2.5 rounded-xl bg-[#161722] hover:bg-[#1f202e] border border-white/[0.08] text-slate-300 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <span>عرض التفاصيل والباقات</span>
            </button>

            <button
              onClick={onOpenTutorialsModal}
              className="px-4 py-2.5 rounded-xl bg-[#1a1c28] hover:bg-[#232638] border border-white/[0.1] text-slate-200 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <PlayCircle className="w-4 h-4 text-purple-400" />
              <span>شاهد الشروحات</span>
            </button>

            <button
              onClick={onOpenImportModal}
              className="px-3.5 py-2.5 rounded-xl bg-[#161722] hover:bg-[#1f202e] border border-white/[0.08] text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all mr-auto cursor-pointer"
            >
              <Facebook className="w-3.5 h-3.5 text-blue-400" />
              <span>سحب فوري</span>
            </button>
          </div>

          {/* Ambient background glows */}
          <div className="absolute -right-20 -top-20 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
        </div>

        {/* Right Card: Weekly Messages Stats Chart (lg: 5 cols) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#131522] via-[#10121d] to-[#0c0d16] border border-white/[0.08] rounded-3xl p-6 relative overflow-hidden shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#5b92f7]" />
                <h3 className="text-sm font-black text-white">إحصائيات رسائل الاسبوع</h3>
              </div>
              <span className="text-[11px] text-[#94a3b8] font-medium">إحصائيات الرسائل اليومية</span>
            </div>

            {/* Custom SVG Line Chart matching screenshot with Peak at Wednesday */}
            <div className="relative h-36 w-full mt-3 bg-[#0d0e15] rounded-2xl p-3 border border-white/[0.05]">
              {/* Y-Axis guide lines */}
              <div className="absolute inset-x-3 top-3 bottom-8 flex flex-col justify-between pointer-events-none opacity-20">
                <div className="border-b border-dashed border-white text-[9px] text-slate-400">2.0</div>
                <div className="border-b border-dashed border-white text-[9px] text-slate-400">1.5</div>
                <div className="border-b border-dashed border-white text-[9px] text-slate-400">1.0</div>
                <div className="border-b border-dashed border-white text-[9px] text-slate-400">0.5</div>
                <div className="border-b border-white text-[9px] text-slate-400">0.0</div>
              </div>

              {/* Curve Chart */}
              <svg className="w-full h-24 overflow-visible" preserveAspectRatio="none" viewBox="0 0 600 100">
                <defs>
                  <linearGradient id="neonWeeklyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2a6df2" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#2a6df2" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Area under line */}
                <path
                  d="M 30,90 Q 120,90 200,90 T 320,90 T 420,10 T 500,90 T 570,90 L 570,100 L 30,100 Z"
                  fill="url(#neonWeeklyGrad)"
                />

                {/* Glowing Line */}
                <path
                  d="M 30,90 L 120,90 L 210,90 L 300,90 L 420,10 L 500,90 L 570,90"
                  fill="none"
                  stroke="#5b92f7"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Data Points */}
                <circle cx="30" cy="90" r="3.5" fill="#3b82f6" />
                <circle cx="120" cy="90" r="3.5" fill="#3b82f6" />
                <circle cx="210" cy="90" r="3.5" fill="#3b82f6" />
                <circle cx="300" cy="90" r="3.5" fill="#3b82f6" />
                {/* Peak Node at Wednesday (420, 10) */}
                <circle cx="420" cy="10" r="6" fill="#60a5fa" stroke="#1d4ed8" strokeWidth="2" className="animate-pulse" />
                <circle cx="500" cy="90" r="3.5" fill="#3b82f6" />
                <circle cx="570" cy="90" r="3.5" fill="#3b82f6" />
              </svg>

              {/* Days X-axis labels */}
              <div className="flex justify-between text-[10px] text-[#94a3b8] font-bold mt-1 px-1 border-t border-white/[0.08] pt-1">
                <span>السبت</span>
                <span>الأحد</span>
                <span>الاثنين</span>
                <span>الثلاثاء</span>
                <span className="text-[#5b92f7] font-black">الأربعاء (2.0x)</span>
                <span>الخميس</span>
                <span>الجمعة</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-[#94a3b8] mt-3">
            <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>معدل تسليم 99.4%</span>
            </span>
            <button
              onClick={() => setActiveView('campaigns')}
              className="text-[#5b92f7] hover:text-white font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>تفاصيل الحملات</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom KPI Metrics Cards Row (Matching the screenshot layout) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Metric 1: إجمالي الحملات */}
        <div 
          onClick={() => setActiveView('campaigns')}
          className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-4 relative overflow-hidden group hover:border-[#2a6df2]/50 hover:shadow-[0_4px_20px_rgba(42,109,242,0.2)] transition-all cursor-pointer flex flex-col items-center text-center"
        >
          <div className="w-10 h-10 rounded-2xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-[#5b92f7] mb-2 group-hover:scale-110 transition-transform">
            <Send className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-white mb-0.5">299</div>
          <div className="text-xs font-bold text-[#94a3b8]">إجمالي الحملات</div>
        </div>

        {/* Metric 2: إجمالي الاستخراجات */}
        <div 
          onClick={() => setActiveView('tool_facebook')}
          className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-4 relative overflow-hidden group hover:border-emerald-500/50 hover:shadow-[0_4px_20px_rgba(16,185,129,0.2)] transition-all cursor-pointer flex flex-col items-center text-center"
        >
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-2 group-hover:scale-110 transition-transform">
            <Zap className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-white mb-0.5">12,410</div>
          <div className="text-xs font-bold text-[#94a3b8]">إجمالي الاستخراجات</div>
        </div>

        {/* Metric 3: أعضاء الفريق */}
        <div 
          onClick={() => setActiveView('admin_accounts')}
          className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-4 relative overflow-hidden group hover:border-amber-500/50 hover:shadow-[0_4px_20px_rgba(245,158,11,0.2)] transition-all cursor-pointer flex flex-col items-center text-center"
        >
          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-2 group-hover:scale-110 transition-transform">
            <Users className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-white mb-0.5">{salesAgents.length}</div>
          <div className="text-xs font-bold text-[#94a3b8]">أعضاء الفريق</div>
        </div>

        {/* Metric 4: النقاط المكتسبة */}
        <div 
          onClick={() => setActiveView('admin_wallet')}
          className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-4 relative overflow-hidden group hover:border-purple-500/50 hover:shadow-[0_4px_20px_rgba(168,85,247,0.2)] transition-all cursor-pointer flex flex-col items-center text-center"
        >
          <div className="w-10 h-10 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 mb-2 group-hover:scale-110 transition-transform">
            <Coins className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-purple-300 mb-0.5">+320</div>
          <div className="text-xs font-bold text-[#94a3b8]">النقاط المكتسبة هذا الشهر</div>
        </div>

        {/* Metric 5: رسائل نصية / واتساب */}
        <div 
          onClick={() => setActiveView('tool_whatsapp')}
          className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-4 relative overflow-hidden group hover:border-cyan-500/50 hover:shadow-[0_4px_20px_rgba(6,182,212,0.2)] transition-all cursor-pointer flex flex-col items-center text-center col-span-2 md:col-span-1"
        >
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-2 group-hover:scale-110 transition-transform">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-cyan-300 mb-0.5">1,840</div>
          <div className="text-xs font-bold text-[#94a3b8]">رسائل WhatsApp ناجحة</div>
        </div>
      </div>

      {/* High-Impact Feature Banner: مركز مقترحات الماركتينج واستراتيجيات السيلز الذكية */}
      <div 
        onClick={() => setActiveView('tool_marketing_ideas')}
        className="bg-gradient-to-r from-purple-950/70 via-indigo-950/60 to-[#0e101d] border-2 border-purple-500/40 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden group hover:border-purple-400 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4 z-10">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-purple-600 p-0.5 shadow-[0_0_20px_rgba(245,158,11,0.4)] shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#0a0c16] rounded-[14px] flex items-center justify-center text-amber-400">
              <Lightbulb className="w-6 h-6 fill-amber-400 text-amber-400 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-white group-hover:text-amber-300 transition-colors">
                مركز مقترحات الماركتينج واستراتيجيات السيلز الذكية (SEO + GEO)
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-black flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>محدث دورياً لكل دولة ومجال</span>
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              توليد سكريبتات واتساب ومكالمات بارزة، أفكار صدمة الذكاء الاصطناعي (GEO)، وحساب أرباح الصفقات بحسب السعودية، الإمارات، الكويت، مصر وكافة القطاعات.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 z-10">
          <span className="text-xs font-black text-purple-300 group-hover:text-white transition-colors">
            استعراض وتوليد الأفكار الآن
          </span>
          <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-300 flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-all">
            <ChevronLeft className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Quick Launch Power Tools Grid */}
      <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Rocket className="w-4 h-4 text-purple-400" />
            <h3 className="text-sm font-black text-white">الأدوات الأكثر استخداماً للإطلاق السريع</h3>
          </div>
          <span className="text-xs text-[#94a3b8]">اختر أداة لبدء العمل فوراً</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Quick Tool 0: Bot X & RBM System */}
          <button
            onClick={() => setActiveView('tool_bot_x')}
            className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/60 to-purple-950/60 hover:from-indigo-900/80 hover:to-purple-900/80 border border-indigo-500/40 text-right transition-all group cursor-pointer shadow-[0_0_15px_rgba(99,102,241,0.2)]"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
                <Bot className="w-5 h-5" />
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/30 text-indigo-300 font-bold border border-indigo-500/30">جديد RBM</span>
            </div>
            <div className="text-xs font-black text-white group-hover:text-indigo-300">Bot X & RBM + وزيلا</div>
            <p className="text-[11px] text-[#94a3b8] mt-1">استخراج متفاعلي المنشورات وإعادة استهداف مراسلي الصفحة.</p>
          </button>

          {/* Quick Tool 1: Facebook Post Comments */}
          <button
            onClick={() => setActiveView('tool_facebook')}
            className="p-4 rounded-2xl bg-[#141622] hover:bg-[#1c1e30] border border-blue-500/30 text-right transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400">
                <Facebook className="w-5 h-5" />
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 font-bold">شائع</span>
            </div>
            <div className="text-xs font-black text-white group-hover:text-blue-300">سحب تفاعلات بوست فيسبوك</div>
            <p className="text-[11px] text-[#94a3b8] mt-1">استخراج أرقام الهواتف والاستفسارات من التعليقات تلقائياً.</p>
          </button>

          {/* Quick Tool 2: WhatsApp Bulk Sender */}
          <button
            onClick={() => setActiveView('tool_whatsapp')}
            className="p-4 rounded-2xl bg-[#141622] hover:bg-[#1c1e30] border border-emerald-500/30 text-right transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                <MessageSquare className="w-5 h-5" />
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">نشط</span>
            </div>
            <div className="text-xs font-black text-white group-hover:text-emerald-300">إرسال WhatsApp الجماعي الآمن</div>
            <p className="text-[11px] text-[#94a3b8] mt-1">إرسال البروشورات والعروض بفواصل أمان ضد الحظر.</p>
          </button>

          {/* Quick Tool 3: Google Maps Places */}
          <button
            onClick={() => setActiveView('tool_google')}
            className="p-4 rounded-2xl bg-[#141622] hover:bg-[#1c1e30] border border-amber-500/30 text-right transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                <Globe className="w-5 h-5" />
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">خرائط</span>
            </div>
            <div className="text-xs font-black text-white group-hover:text-amber-300">سحب بيانات خرائط Google</div>
            <p className="text-[11px] text-[#94a3b8] mt-1">استخراج أرقام الشركات والعيادات والمحلات بحسب المدينة.</p>
          </button>

          {/* Quick Tool 4: CRM Pipeline */}
          <button
            onClick={() => setActiveView('pipeline')}
            className="p-4 rounded-2xl bg-[#141622] hover:bg-[#1c1e30] border border-purple-500/30 text-right transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold">Kanban</span>
            </div>
            <div className="text-xs font-black text-white group-hover:text-purple-300">مسار الصفقات والمبيعات</div>
            <p className="text-[11px] text-[#94a3b8] mt-1">متابعة العملاء من طابور المراجعة حتى توقيع العقد.</p>
          </button>
        </div>
      </div>
    </div>
  );
};
