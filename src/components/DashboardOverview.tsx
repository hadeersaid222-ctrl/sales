import React from 'react';
import { 
  Users, 
  Target, 
  Send, 
  TrendingUp, 
  MapPin, 
  ArrowUpRight, 
  Zap, 
  Building2, 
  MessageCircle,
  ChevronLeft
} from 'lucide-react';
import { Lead, Campaign, ActivityLog, SalesAgent } from '../types';
import { generateWhatsAppUrl } from '../utils/helpers';
import { WhatsAppVerifier } from './WhatsAppVerifier';

interface DashboardOverviewProps {
  leads: Lead[];
  campaigns: Campaign[];
  salesAgents: SalesAgent[];
  activityLogs: ActivityLog[];
  onNavigateTab: (tab: any) => void;
  onOpenLeadDetail: (lead: Lead) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  leads,
  campaigns,
  salesAgents,
  activityLogs,
  onNavigateTab,
  onOpenLeadDetail
}) => {
  const hotLeadsCount = leads.filter(l => l.qualityTier === 'hot').length;
  const reviewQueueCount = leads.filter(l => l.status === 'review_queue').length;
  const wonDeals = leads.filter(l => l.status === 'won');
  const totalWonValue = wonDeals.reduce((sum, l) => sum + (l.dealValue || 0), 0);
  const totalPotentialValue = leads.reduce((sum, l) => sum + (l.dealValue || 0), 0);

  // Governorates breakdown
  const alexCount = leads.filter(l => l.governorate.includes('الإسكندرية')).length;
  const cairoCount = leads.filter(l => l.governorate.includes('القاهرة')).length;
  const deltaCount = leads.filter(l => ['البحيرة', 'الغربية', 'كفر الشيخ', 'الدقهلية'].some(g => l.governorate.includes(g))).length;
  const otherCount = leads.length - alexCount - cairoCount - deltaCount;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner / Welcome card (Immersive UI Style) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f1422] via-[#0f1014] to-[#0a0d14] border border-white/[0.08] p-6 md:p-8 shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2a6df2]/15 border border-[#2a6df2]/30 text-[#5b92f7] text-xs font-bold">
              <Zap className="w-3.5 h-3.5 fill-[#5b92f7] text-[#5b92f7]" />
              <span>نظام مبيعات وإعادة استهداف معتمد</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">
              مرحباً بك يا مصطفى 👋، لوحة تحكم إعادة استهداف المهتمين
            </h1>
            <p className="text-xs text-[#94a3b8] leading-relaxed">
              تحويل تفاعلات الإعلانات والمنشورات الرسمية إلى صفقات مؤكدة عبر التصنيف الجغرافي الذكي ومتابعة WhatsApp التلقائية.
            </p>
          </div>

          {/* Quick Stats Widget inside banner */}
          <div className="flex items-center gap-3 bg-[#16171d]/90 backdrop-blur-md p-3.5 rounded-2xl border border-white/[0.08] shadow-lg">
            <div className="p-3 rounded-xl bg-[#2a6df2]/20 border border-[#2a6df2]/30 text-[#5b92f7]">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] text-[#94a3b8] font-medium">معدل التحويل (Growth)</div>
              <div className="text-xl font-black text-white">32.4% <span className="text-xs font-semibold text-emerald-400">+5.2%</span></div>
              <div className="text-[10px] text-[#64748b]">أداء هذا الأسبوع</div>
            </div>
          </div>
        </div>

        {/* Ambient background glow */}
        <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-[#2a6df2]/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-5 relative overflow-hidden group hover:border-[#2a6df2]/50 hover:shadow-[0_4px_20px_rgba(42,109,242,0.15)] transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#94a3b8]">إجمالي العملاء المتفاعلين</span>
            <div className="p-2.5 rounded-xl bg-[#2a6df2]/15 text-[#5b92f7] border border-[#2a6df2]/25">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mb-1">
            {leads.length.toLocaleString('ar-EG')}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-[#94a3b8]">
            <span className="text-emerald-400 font-bold flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> +18 اليوم
            </span>
            <span>من إعلانات وتفاعلات فيسبوك</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div 
          onClick={() => onNavigateTab('review_queue')}
          className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-5 relative overflow-hidden group hover:border-amber-500/50 hover:shadow-[0_4px_20px_rgba(245,158,11,0.15)] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#94a3b8]">طابور المراجعة والتقييم</span>
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/25">
              <Target className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-amber-400 mb-1">
            {reviewQueueCount}
          </div>
          <div className="flex items-center gap-1 text-xs text-[#94a3b8]">
            <span className="text-amber-300 font-semibold underline">انقر للتصنيف وتعيين السيلز</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Metric 3 */}
        <div 
          onClick={() => onNavigateTab('campaigns')}
          className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-5 relative overflow-hidden group hover:border-emerald-500/50 hover:shadow-[0_4px_20px_rgba(16,185,129,0.15)] transition-all cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#94a3b8]">رسائل WhatsApp المرسلة</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <Send className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mb-1">
            299
          </div>
          <div className="flex items-center gap-1 text-xs text-emerald-400 font-semibold">
            <span>معدل استجابة 48.2% (متابعة نشطة)</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-5 relative overflow-hidden group hover:border-[#2a6df2]/50 hover:shadow-[0_4px_20px_rgba(42,109,242,0.15)] transition-all">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-[#94a3b8]">إجمالي قيمة الفرص النشطة</span>
            <div className="p-2.5 rounded-xl bg-[#2a6df2]/15 text-[#5b92f7] border border-[#2a6df2]/25">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-[#5b92f7] mb-1">
            {(totalPotentialValue / 1000000).toFixed(1)} مليون ج.م
          </div>
          <div className="text-xs text-[#94a3b8]">
            صفقات تم إغلاقها: <span className="text-emerald-400 font-bold">{(totalWonValue / 1000).toLocaleString('ar-EG')} ألف ج.م</span>
          </div>
        </div>
      </div>

      {/* The Step-by-Step Retargeting Flow visualization */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#5b92f7]" />
              <span>تدفق إعادة الاستهداف المعتمد (Authorized Retargeting Pipeline)</span>
            </h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">خطوات سريعة من مصدر التفاعل وحتى إغلاق الصفقة بنجاح</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#2a6df2]/15 text-[#5b92f7] font-semibold border border-[#2a6df2]/30">
            نظام متكامل
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 relative">
          {/* Step 1 */}
          <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] relative">
            <div className="text-[10px] font-black text-[#5b92f7] mb-1">المرحلة 01</div>
            <div className="text-xs font-bold text-white mb-1">1. مصدر رسمي / CSV</div>
            <p className="text-[11px] text-[#94a3b8]">استقبال تفاعلات Meta Lead Ads أو استيراد قائمة عملاء.</p>
          </div>

          {/* Step 2 */}
          <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] relative">
            <div className="text-[10px] font-black text-[#5b92f7] mb-1">المرحلة 02</div>
            <div className="text-xs font-bold text-white mb-1">2. طابور المراجعة</div>
            <p className="text-[11px] text-[#94a3b8]">مراجعة أرقام الهواتف وتصنيف النطاق الجغرافي للمحافظات.</p>
          </div>

          {/* Step 3 */}
          <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] relative">
            <div className="text-[10px] font-black text-[#5b92f7] mb-1">المرحلة 03</div>
            <div className="text-xs font-bold text-white mb-1">3. احتساب Lead Score</div>
            <p className="text-[11px] text-[#94a3b8]">تقييم جدية العميل (Hot / Warm / Cold) بناءً على الميزانية والاهتمام.</p>
          </div>

          {/* Step 4 */}
          <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] relative">
            <div className="text-[10px] font-black text-[#5b92f7] mb-1">المرحلة 04</div>
            <div className="text-xs font-bold text-white mb-1">4. تعيين لمندوب المبيعات</div>
            <p className="text-[11px] text-[#94a3b8]">توزيع فوري على مستشار المبيعات المسؤول لمتابعة شخصية.</p>
          </div>

          {/* Step 5 */}
          <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] relative">
            <div className="text-[10px] font-black text-[#5b92f7] mb-1">المرحلة 05</div>
            <div className="text-xs font-bold text-white mb-1">5. متابعة WhatsApp Opt-in</div>
            <p className="text-[11px] text-[#94a3b8]">إرسال بروشور وعروض مخصصة بفواصل زمنية آمنة وبموافقة مسبقة.</p>
          </div>

          {/* Step 6 */}
          <div className="bg-gradient-to-br from-[#102436] to-[#0e1d24] p-4 rounded-xl border border-emerald-500/40 relative">
            <div className="text-[10px] font-black text-emerald-400 mb-1">المرحلة 06</div>
            <div className="text-xs font-bold text-emerald-300 mb-1">6. تسجيل الرد والإغلاق</div>
            <p className="text-[11px] text-slate-300">حجز موعد أو معاينة ميدانية وتسجيل النتيجة في الـ Pipeline.</p>
          </div>
        </div>
      </div>

      {/* Main split row: Weekly Stats Chart & Geographic breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Activity and WhatsApp Performance */}
        <div className="lg:col-span-2 bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 space-y-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">إحصائيات إرسال وتفاعل WhatsApp الأسبوعية</h3>
              <p className="text-xs text-[#94a3b8]">تطور حجم الرسائل المستلمة والمردود عليها خلال الأيام السبعة الماضية</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="flex items-center gap-1 text-[#5b92f7]"><span className="w-2.5 h-2.5 rounded-full bg-[#2a6df2]"></span> الرسائل المرسلة</span>
              <span className="flex items-center gap-1 text-emerald-400"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> الردود والمهتمين</span>
            </div>
          </div>

          {/* Chart Visual Graphic (Immersive Cobalt Blue curve) */}
          <div className="h-48 w-full bg-[#16171d] rounded-xl p-4 border border-white/[0.08] flex flex-col justify-between">
            <div className="flex justify-between text-[11px] text-[#94a3b8] border-b border-white/[0.08] pb-1">
              <span>أعلى معدل تفاعل: يوم الأربعاء (2.6x)</span>
              <span>متوسط زمن الرد: 8 دقائق</span>
            </div>

            {/* Custom SVG line chart */}
            <div className="relative h-28 w-full">
              <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 700 120">
                <defs>
                  <linearGradient id="cobaltGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2a6df2" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#2a6df2" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Area Fill */}
                <path
                  d="M 0,110 Q 100,100 200,90 T 350,15 T 500,95 T 700,105 L 700,120 L 0,120 Z"
                  fill="url(#cobaltGrad)"
                />
                {/* Line */}
                <path
                  d="M 0,110 Q 100,100 200,90 T 350,15 T 500,95 T 700,105"
                  fill="none"
                  stroke="#2a6df2"
                  strokeWidth="3"
                />
                {/* Peak point node */}
                <circle cx="350" cy="15" r="6" fill="#5b92f7" stroke="#1d4ed8" strokeWidth="2" />
              </svg>
            </div>

            {/* X-axis days */}
            <div className="flex justify-between text-[11px] text-[#94a3b8] pt-2 border-t border-white/[0.08]">
              <span>السبت</span>
              <span>الأحد</span>
              <span>الاثنين</span>
              <span className="font-bold text-[#5b92f7]">الثلاثاء</span>
              <span className="font-bold text-[#5b92f7]">الأربعاء (الذروة)</span>
              <span>الخميس</span>
              <span>الجمعة</span>
            </div>
          </div>

          {/* Quick Action Campaign Bar */}
          <div className="p-4 rounded-xl bg-[#16171d] border border-[#2a6df2]/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-[#2a6df2] text-white shadow-sm">
                <MessageCircle className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">حملة إعادة استهداف عقارات الإسكندرية (قيد الإرسال)</div>
                <div className="text-[11px] text-[#94a3b8]">تم إرسال 112 من 128 جهة اتصال بنجاح • الفاصل الزمني 22 ثانية</div>
              </div>
            </div>
            <button
              onClick={() => onNavigateTab('campaigns')}
              className="px-3 py-1.5 rounded-lg bg-[#2a6df2] hover:bg-[#3b82f6] text-white text-xs font-bold transition-all shadow-[0_0_12px_rgba(42,109,242,0.3)] cursor-pointer"
            >
              متابعة الإرسال
            </button>
          </div>
        </div>

        {/* Right 1 Col: Geographic Distribution & Team leaderboard */}
        <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 space-y-5 shadow-lg">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#5b92f7]" />
              <span>التوزيع والنطاق الجغرافي</span>
            </h3>
            <span className="text-[11px] text-[#94a3b8]">مصر والوطن العربي</span>
          </div>

          {/* Governorates Bars */}
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-slate-200">الإسكندرية والساحل</span>
                <span className="text-[#5b92f7] font-bold">{alexCount} عميل ({Math.round((alexCount/leads.length)*100)}%)</span>
              </div>
              <div className="h-2 w-full bg-[#16171d] rounded-full overflow-hidden">
                <div className="h-full bg-[#2a6df2] rounded-full" style={{ width: `${(alexCount/leads.length)*100}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-slate-200">القاهرة الكبرى والتجمع</span>
                <span className="text-cyan-300 font-bold">{cairoCount} عميل ({Math.round((cairoCount/leads.length)*100)}%)</span>
              </div>
              <div className="h-2 w-full bg-[#16171d] rounded-full overflow-hidden">
                <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${(cairoCount/leads.length)*100}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-slate-200">محافظات الدلتا (البحيرة، طنطا، كفر الشيخ)</span>
                <span className="text-emerald-300 font-bold">{deltaCount} عميل ({Math.round((deltaCount/leads.length)*100)}%)</span>
              </div>
              <div className="h-2 w-full bg-[#16171d] rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${(deltaCount/leads.length)*100}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium mb-1">
                <span className="text-slate-200">مدن أخرى والخليج</span>
                <span className="text-amber-300 font-bold">{otherCount} عميل ({Math.round((otherCount/leads.length)*100)}%)</span>
              </div>
              <div className="h-2 w-full bg-[#16171d] rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: `${(otherCount/leads.length)*100}%` }}></div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.08]">
            <h4 className="text-xs font-bold text-slate-300 mb-3">أفضل مستشاري المبيعات هذا الشهر</h4>
            <div className="space-y-2.5">
              {salesAgents.slice(0, 3).map((agent) => (
                <div key={agent.id} className="flex items-center justify-between p-2 rounded-xl bg-[#16171d] border border-white/[0.08]">
                  <div className="flex items-center gap-2.5">
                    <img src={agent.avatar} alt={agent.name} className="w-7 h-7 rounded-lg object-cover" />
                    <div>
                      <div className="text-xs font-bold text-slate-200">{agent.name}</div>
                      <div className="text-[10px] text-[#94a3b8]">{agent.activeLeadsCount} عميل نشط</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-emerald-400">{agent.dealsWonCount} صفقة</div>
                    <div className="text-[10px] text-[#5b92f7]">{agent.conversionRate}% تحويل</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Hot Leads Section */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">العملاء الأعلى تقييماً (Hot Leads) المتاحين للمتابعة</h3>
            <p className="text-xs text-[#94a3b8]">عملاء جاهزون للتواصل الفوري وإرسال تفاصيل العروض</p>
          </div>
          <button
            onClick={() => onNavigateTab('leads')}
            className="text-xs font-bold text-[#5b92f7] hover:text-white flex items-center gap-1 cursor-pointer"
          >
            <span>عرض كافة العملاء</span>
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[#94a3b8] font-semibold">
                <th className="py-3 px-3">العميل</th>
                <th className="py-3 px-3">الهاتف</th>
                <th className="py-3 px-3">النطاق الجغرافي</th>
                <th className="py-3 px-3">الاهتمام والميزانية</th>
                <th className="py-3 px-3">Lead Score</th>
                <th className="py-3 px-3">المستشار المسؤول</th>
                <th className="py-3 px-3 text-center">إجراء سريع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {leads.filter(l => l.qualityTier === 'hot').slice(0, 5).map((lead) => (
                <tr key={lead.id} className="hover:bg-[#16171d] transition-colors group">
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-100 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                      {lead.name}
                    </div>
                    <div className="text-[10px] text-[#94a3b8] truncate max-w-xs">{lead.interactionSnippet}</div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5 justify-end">
                      <span className="font-mono text-slate-300 dir-ltr text-right">{lead.phone}</span>
                      <WhatsAppVerifier 
                        phone={lead.phone} 
                        categoryOrNiche={lead.interest}
                        businessName={lead.name}
                        compact={true}
                      />
                    </div>
                  </td>
                  <td className="py-3 px-3 text-slate-300">
                    <span className="px-2 py-0.5 rounded bg-[#16171d] border border-white/[0.08] text-slate-300 text-[11px]">
                      {lead.governorate}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="text-slate-200 font-medium">{lead.interest}</div>
                    <div className="text-[10px] text-[#5b92f7]">{lead.budget || 'غير محدد'}</div>
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 font-black border border-emerald-500/30">
                      {lead.leadScore}%
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-300">
                    {lead.assignedSalesName || 'غير معين'}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {lead.hasWhatsApp !== false && lead.phoneType !== 'call_only' ? (
                        <a
                          href={generateWhatsAppUrl(lead.phone, `أهلاً بك يا أستاذ ${lead.name.split(' ')[0]}، معك ${lead.assignedSalesName || 'فريق المبيعات'} بخصوص اهتمامك بـ ${lead.interest}...`)}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-300 hover:text-white font-bold text-[11px] flex items-center gap-1 transition-all"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>فتح WhatsApp</span>
                        </a>
                      ) : (
                        <a
                          href={`tel:${lead.phone}`}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-600 border border-amber-500/30 text-amber-300 hover:text-white font-bold text-[11px] flex items-center gap-1 transition-all"
                          title="الرقم مخصص للاتصال الهاتفي المباشر فقط (لا يوجد واتساب)"
                        >
                          <span>اتصال هاتف 📞</span>
                        </a>
                      )}
                      <button
                        onClick={() => onOpenLeadDetail(lead)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#16171d] hover:bg-[#20222a] border border-white/[0.08] text-slate-200 font-medium text-[11px] transition-all cursor-pointer"
                      >
                        التفاصيل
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
  );
};
