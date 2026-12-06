import React, { useState } from 'react';
import {
  Mail,
  Send,
  Sparkles,
  Bot,
  Layers,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  MousePointerClick,
  MessageSquareReply,
  Calendar,
  Building,
  Plus,
  Play,
  Pause,
  RefreshCw,
  Search,
  Filter,
  Check,
  Copy,
  ExternalLink,
  ChevronDown,
  ArrowRight,
  Flame,
  Zap,
  DollarSign,
  UserCheck,
  Inbox,
  ShieldCheck,
  Brain
} from 'lucide-react';
import { EmailOutreachCampaign, EmailOutreachLog, EmailDripStage } from '../../types';
import { initialEmailCampaigns, initialEmailOutreachLogs } from '../../data/mockData';

interface B2BEmailOutreachViewProps {
  onOpenAIStudio?: () => void;
}

export const B2BEmailOutreachView: React.FC<B2BEmailOutreachViewProps> = ({
  onOpenAIStudio
}) => {
  const [activeTab, setActiveTab] = useState<'campaigns' | 'live_logs' | 'smart_drip' | 'new_campaign'>('campaigns');
  const [campaigns, setCampaigns] = useState<EmailOutreachCampaign[]>(initialEmailCampaigns);
  const [logs, setLogs] = useState<EmailOutreachLog[]>(initialEmailOutreachLogs);
  const [selectedCampaign, setSelectedCampaign] = useState<EmailOutreachCampaign>(initialEmailCampaigns[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Campaign Form State
  const [newCampaignName, setNewCampaignName] = useState('حملة الشركات والمؤسسات - باقة تحسين محركات البحث والـ AI');
  const [targetIndustry, setTargetIndustry] = useState('شركات مقاولات واستثمار عقاري');
  const [targetCountry, setTargetCountry] = useState('مصر 🇪🇬 والسعودية 🇸🇦');
  const [senderAccount, setSenderAccount] = useState('growth@swiftmind.agency (Google Workspace)');
  const [serviceOffer, setServiceOffer] = useState<'seo_geo' | 'web_development' | 'meta_ads' | 'ai_chatbot' | 'all_in_one'>('seo_geo');
  const [emailSubject, setEmailSubject] = useState('فحص رقمي مجاني لظهور {company} في نتائج البحث وخرائط جوجل 🚀');
  const [emailBody, setEmailBody] = useState(`أهلاً {name}، تحياتنا من فريق سويفت مايند.
لاحظنا أن نشاط {company} يتمتع بسمعة ممتازة في مجال {industry}، ولكن هناك فرصة ضائعة لمضاعفة عملائكم من محركات البحث وخرائط جوجل ومحركات الـ AI مثل Gemini وChatGPT.

قمنا بإعداد تقرير تدقيق رقمي موجز مجاناً لشركتكم يوضح 3 ثغرات رئيسية يستغلها منافسوكم في {city}.
هل يناسبك إرسال التقرير كامل مع خطة العمل المقترحة لتصدر النتائج؟`);
  const [enableDripFollowUp, setEnableDripFollowUp] = useState(true);
  const [sendingSpeed, setSendingSpeed] = useState(30);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleToggleCampaignStatus = (campaignId: string) => {
    setCampaigns(prev => prev.map(camp => {
      if (camp.id === campaignId) {
        return {
          ...camp,
          status: camp.status === 'active' ? 'paused' : 'active'
        };
      }
      return camp;
    }));
  };

  const handleCreateCampaign = () => {
    const newCamp: EmailOutreachCampaign = {
      id: `camp-email-${Date.now()}`,
      name: newCampaignName,
      targetIndustry,
      targetCountry,
      senderAccount,
      status: 'active',
      serviceOffer,
      serviceOfferName: serviceOffer === 'seo_geo' ? 'تصدر نتائج خرائط جوجل ومحركات الـ AI (GEO)' : 'باقة النمو والتطوير الرقمي الشاملة',
      sendingSpeedPerHour: sendingSpeed,
      createdAt: 'اليوم',
      lastRunAt: 'الآن',
      stats: {
        totalRecipients: 85,
        sent: 1,
        delivered: 1,
        opened: 0,
        clicked: 0,
        replied: 0,
        bounced: 0,
        meetingsBooked: 0
      },
      dripStages: [
        {
          stageNumber: 1,
          title: 'عرض القيمة المبدئي والتدقيق الرقمي',
          delayDays: 0,
          purpose: 'initial_pitch',
          subject: emailSubject,
          body: emailBody,
          active: true
        },
        {
          stageNumber: 2,
          title: 'متابعة ذكية + دراسة حالة حقيقية (Proof)',
          delayDays: 3,
          purpose: 'proof_case_study',
          subject: 'كيف ضاعفنا اتصالات وعملاء شركة كبرى في مجال {industry}؟ (دراسة حالة)',
          body: `مرحباً {name}، أردت فقط التأكد من وصول رسالتي السابقة. أرفقت لك نموذجاً حياً لزيادة العملاء بنسبة 280% في {city}. هل يناسبك تحديد 10 دقائق لمناقشة الخطة؟`,
          active: enableDripFollowUp
        },
        {
          stageNumber: 3,
          title: 'عرض حصري + رابط حجز ديمو زووم',
          delayDays: 6,
          purpose: 'meeting_urgency',
          subject: 'خصم 25% حصري لـ {company} على باقة النمو المتكامل ⏳',
          body: `أهلاً {name}، خصصنا عرضاً لأول 5 شركات هذا الشهر يشمل روبوت رد آلي للواتساب مجاناً. يمكنك حجز موعد عبر https://swiftmind.agency/book-demo`,
          active: enableDripFollowUp
        },
        {
          stageNumber: 4,
          title: 'المتابعة الختامية المهذبة (Soft Breakup)',
          delayDays: 10,
          purpose: 'breakup_nudge',
          subject: 'هل ما زال تطوير مبيعات {company} أولوية لديكم حالياً؟',
          body: `تحياتي {name}، إذا لم يكن التوقيت مناسباً سأقوم بأرشفة الملف لنعاود التواصل لاحقاً. نتمنى لكم التوفيق الدائم!`,
          active: enableDripFollowUp
        }
      ]
    };

    setCampaigns([newCamp, ...campaigns]);
    setSelectedCampaign(newCamp);
    setActiveTab('campaigns');
  };

  // Filtered Logs
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.recipientEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.recipientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.city.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (statusFilter === 'all') return matchesSearch;
    if (statusFilter === 'replied') return matchesSearch && log.status === 'replied';
    if (statusFilter === 'opened') return matchesSearch && (log.status === 'opened' || log.status === 'clicked' || log.status === 'replied');
    if (statusFilter === 'meeting') return matchesSearch && log.status === 'meeting_booked';
    return matchesSearch;
  });

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6 animate-fadeIn text-right" dir="rtl">
      {/* Top Main Hero Header */}
      <div className="bg-gradient-to-r from-[#0d101d] via-[#121629] to-[#18112e] border border-white/[0.1] rounded-3xl p-6 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5 relative z-10">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-[0_0_25px_rgba(79,70,229,0.5)] shrink-0">
              <Mail className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  منظومة إرسال العروض للشركات ومتابعة الإيميلات الآلية
                </h1>
                <span className="px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-400/40 text-cyan-300 text-xs font-black flex items-center gap-1.5 shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  <span>Gemini Spark B2B Engine</span>
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
                  4-Stage Smart Drip
                </span>
              </div>
              <p className="text-slate-300 text-xs sm:text-sm mt-1.5 leading-relaxed max-w-3xl">
                إرسال عروض مبيعات مخصصة للشركات والأنشطة التجارية أوتوماتيكياً عبر الإيميل مع تتبع حي للفتح والنقر والردود، ومتابعة تلقائية من 4 مراحل ذكية بالذكاء الاصطناعي لإغلاق الصفقات.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
            {onOpenAIStudio && (
              <button
                onClick={onOpenAIStudio}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.15] border border-white/[0.12] text-white text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg"
              >
                <Brain className="w-4 h-4 text-cyan-400" />
                <span>فتح جيميناي Spark AI Studio</span>
              </button>
            )}
            <button
              onClick={() => setActiveTab('new_campaign')}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_20px_rgba(79,70,229,0.4)]"
            >
              <Plus className="w-4 h-4" />
              <span>إنشاء حملة عروض جديدة 🚀</span>
            </button>
          </div>
        </div>

        {/* Global Live Summary Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mt-6 pt-6 border-t border-white/[0.08]">
          <div className="bg-[#0b0d18]/70 border border-white/[0.06] p-3.5 rounded-2xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>إجمالي الإيميلات المرسلة</span>
              <Send className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-xl font-black text-white mt-1 font-mono">348</div>
            <span className="text-[10px] text-emerald-400 font-bold">تسليم ناجح 98.6%</span>
          </div>

          <div className="bg-[#0b0d18]/70 border border-white/[0.06] p-3.5 rounded-2xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>معدل الفتح (Open Rate)</span>
              <Eye className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-xl font-black text-cyan-300 mt-1 font-mono">65.5%</div>
            <span className="text-[10px] text-slate-400">228 إيميل تم فتحه</span>
          </div>

          <div className="bg-[#0b0d18]/70 border border-white/[0.06] p-3.5 rounded-2xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>معدل الردود (Replies)</span>
              <MessageSquareReply className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-emerald-400 mt-1 font-mono">22.1%</div>
            <span className="text-[10px] text-emerald-300 font-bold">77 شركة طلبت تفاصيل وأسعار 🔥</span>
          </div>

          <div className="bg-[#0b0d18]/70 border border-white/[0.06] p-3.5 rounded-2xl">
            <div className="flex items-center justify-between text-slate-400 text-xs font-semibold">
              <span>اجتماعات وديمو مؤكدة</span>
              <Calendar className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-xl font-black text-purple-300 mt-1 font-mono">23 صفقة</div>
            <span className="text-[10px] text-purple-300 font-bold">حجوزات زووم واتصال مباشر</span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3 overflow-x-auto text-xs font-bold">
        <button
          onClick={() => setActiveTab('campaigns')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
            activeTab === 'campaigns'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
              : 'bg-[#121422] text-slate-400 hover:text-white hover:bg-[#181b2e]'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>حملات العروض النشطة ({campaigns.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('live_logs')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
            activeTab === 'live_logs'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
              : 'bg-[#121422] text-slate-400 hover:text-white hover:bg-[#181b2e]'
          }`}
        >
          <Inbox className="w-4 h-4" />
          <span>سجل وتتبع الإيميلات والردود الحية ({filteredLogs.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('smart_drip')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
            activeTab === 'smart_drip'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/25'
              : 'bg-[#121422] text-slate-400 hover:text-white hover:bg-[#181b2e]'
          }`}
        >
          <Layers className="w-4 h-4 text-purple-300" />
          <span>محرك التتابع الذكي (4-Stage Drip Workflow)</span>
        </button>

        <button
          onClick={() => setActiveTab('new_campaign')}
          className={`px-4 py-2.5 rounded-2xl flex items-center gap-2 transition-all cursor-pointer shrink-0 mr-auto ${
            activeTab === 'new_campaign'
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
              : 'bg-[#121422] text-cyan-300 hover:bg-[#181b2e] border border-cyan-500/20'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء حملة جديدة</span>
        </button>
      </div>

      {/* TAB 1: ACTIVE CAMPAIGNS VIEW */}
      {activeTab === 'campaigns' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {campaigns.map((camp) => (
              <div
                key={camp.id}
                className={`bg-[#0f111e] border rounded-3xl p-5 space-y-4 transition-all ${
                  selectedCampaign.id === camp.id
                    ? 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]'
                    : 'border-white/[0.08] hover:border-white/[0.15]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                        camp.status === 'active' 
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                          : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      }`}>
                        {camp.status === 'active' ? '● تعمل أوتوماتيكياً' : '❚❚ متوقفة مؤقتاً'}
                      </span>
                      <span className="text-slate-400 text-[11px] font-bold">
                        {camp.targetCountry}
                      </span>
                    </div>
                    <h3 className="text-sm font-black text-white">{camp.name}</h3>
                    <p className="text-slate-400 text-xs">{camp.serviceOfferName}</p>
                  </div>

                  <button
                    onClick={() => handleToggleCampaignStatus(camp.id)}
                    className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                      camp.status === 'active'
                        ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300'
                        : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300'
                    }`}
                  >
                    {camp.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{camp.status === 'active' ? 'إيقاف' : 'تشغيل'}</span>
                  </button>
                </div>

                {/* Sender & Speed */}
                <div className="bg-[#151728] p-3 rounded-2xl border border-white/[0.05] flex items-center justify-between text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    <span>المرسل: <strong className="text-white">{camp.senderAccount}</strong></span>
                  </div>
                  <span className="text-blue-400 font-mono text-[11px] font-bold">
                    {camp.sendingSpeedPerHour} إيميل / ساعة
                  </span>
                </div>

                {/* Performance Metrics Bar */}
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="bg-[#151728] p-2.5 rounded-xl border border-white/[0.04]">
                    <span className="block text-[10px] text-slate-400">المرسل</span>
                    <strong className="text-white font-mono text-xs">{camp.stats.sent}</strong>
                  </div>
                  <div className="bg-[#151728] p-2.5 rounded-xl border border-white/[0.04]">
                    <span className="block text-[10px] text-slate-400">الفتح</span>
                    <strong className="text-cyan-300 font-mono text-xs">{camp.stats.opened} ({Math.round((camp.stats.opened/camp.stats.sent)*100)}%)</strong>
                  </div>
                  <div className="bg-[#151728] p-2.5 rounded-xl border border-white/[0.04]">
                    <span className="block text-[10px] text-slate-400">الردود 🔥</span>
                    <strong className="text-emerald-400 font-mono text-xs">{camp.stats.replied}</strong>
                  </div>
                  <div className="bg-[#151728] p-2.5 rounded-xl border border-white/[0.04]">
                    <span className="block text-[10px] text-slate-400">ديمو/ميتنج</span>
                    <strong className="text-purple-400 font-mono text-xs">{camp.stats.meetingsBooked}</strong>
                  </div>
                </div>

                {/* Drip Stages Overview */}
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
                    <span>مراحل المتابعة التلقائية المربوطة ({camp.dripStages.length} مراحل):</span>
                    <span className="text-cyan-400 font-mono">Drip Sequence</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {camp.dripStages.map((stage) => (
                      <div
                        key={stage.stageNumber}
                        className="bg-[#161829] border border-white/[0.05] p-2 rounded-xl text-[10px] text-center"
                      >
                        <span className="text-purple-300 font-bold block">مرحلة {stage.stageNumber}</span>
                        <span className="text-slate-400 block truncate">{stage.delayDays === 0 ? 'فوري' : `بعد ${stage.delayDays} يوم`}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-xs">
                  <span className="text-slate-500 font-mono text-[11px]">آخر إرسال: {camp.lastRunAt}</span>
                  <button
                    onClick={() => {
                      setSelectedCampaign(camp);
                      setActiveTab('smart_drip');
                    }}
                    className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <span>عرض وتعديل رسائل المتابعة</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: LIVE EMAIL LOGS & REPLIES TRACKER */}
      {activeTab === 'live_logs' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-[#0f111e] border border-white/[0.08] p-4 rounded-3xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="بحث باسم الشركة، الإيميل، المدينة، أو النشاط..."
                className="w-full bg-[#161829] border border-white/[0.08] rounded-2xl pr-10 pl-4 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto text-xs font-bold">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                  statusFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-[#161829] text-slate-400 hover:text-white'
                }`}
              >
                الكل ({logs.length})
              </button>
              <button
                onClick={() => setStatusFilter('replied')}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all flex items-center gap-1 ${
                  statusFilter === 'replied' ? 'bg-emerald-600 text-white' : 'bg-[#161829] text-emerald-400 hover:bg-[#1f2238]'
                }`}
              >
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                <span>الردود الساخنة ({logs.filter(l => l.status === 'replied').length})</span>
              </button>
              <button
                onClick={() => setStatusFilter('meeting')}
                className={`px-3 py-1.5 rounded-xl cursor-pointer transition-all ${
                  statusFilter === 'meeting' ? 'bg-purple-600 text-white' : 'bg-[#161829] text-purple-300 hover:bg-[#1f2238]'
                }`}
              >
                حجز موعد ({logs.filter(l => l.status === 'meeting_booked').length})
              </button>
            </div>
          </div>

          {/* Logs List */}
          <div className="space-y-3">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className={`bg-[#0f111e] border rounded-3xl p-4 sm:p-5 space-y-3 transition-all ${
                  log.status === 'replied'
                    ? 'border-emerald-500/40 bg-emerald-500/[0.02] shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                    : log.status === 'meeting_booked'
                    ? 'border-purple-500/40 bg-purple-500/[0.02]'
                    : 'border-white/[0.08]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#17192c] border border-white/[0.08] flex items-center justify-center text-blue-400 font-black text-sm shrink-0">
                      <Building className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-black text-white">{log.companyName}</h4>
                        <span className="text-slate-400 text-xs font-medium">({log.recipientName})</span>
                        <span className="px-2 py-0.5 rounded-lg bg-white/[0.05] text-slate-300 text-[10px] font-bold">
                          {log.country} • {log.city}
                        </span>
                      </div>
                      <div className="text-xs text-cyan-400 font-mono flex items-center gap-2 mt-0.5">
                        <span>{log.recipientEmail}</span>
                        {log.phone && <span className="text-slate-400 font-sans">• {log.phone}</span>}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <span className="px-2.5 py-1 rounded-xl bg-purple-600/15 border border-purple-500/30 text-purple-300 text-xs font-black">
                      مرحلة المتابعة: {log.currentDripStage} من {log.totalDripStages}
                    </span>

                    <span className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 ${
                      log.status === 'replied'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : log.status === 'meeting_booked'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                        : log.status === 'opened'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-slate-500/20 text-slate-300 border border-slate-500/40'
                    }`}>
                      {log.status === 'replied' && <Flame className="w-3.5 h-3.5 text-amber-300" />}
                      {log.status === 'replied' ? 'تم الرد (صفقة ساخنة 🔥)' : log.status === 'meeting_booked' ? 'تم حجز موعد ديمو' : log.status === 'opened' ? `تم الفتح (${log.openCount} مرات)` : 'تم التسليم'}
                    </span>
                  </div>
                </div>

                {/* Subject & Activity */}
                <div className="text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-slate-400">عنوان آخر إيميل:</span> <strong className="text-white">{log.lastSubject}</strong>
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    الإرسال: <span className="text-slate-200">{log.sentAt}</span>
                    {log.openedAt && <span className="mr-2">| الفتح: <span className="text-cyan-300">{log.openedAt}</span></span>}
                  </div>
                </div>

                {/* Reply Snippet if Exists */}
                {log.replySnippet && (
                  <div className="bg-[#151829] border border-emerald-500/30 p-3.5 rounded-2xl space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                        <MessageSquareReply className="w-4 h-4" />
                        <span>نص رد العميل المستلم:</span>
                      </span>
                      <span className="text-[11px] text-slate-400">تصنيف النية: استفسار عن الأسعار والتعاقد</span>
                    </div>
                    <p className="text-white text-xs leading-relaxed font-sans bg-[#0c0d16] p-2.5 rounded-xl border border-white/[0.05]">
                      "{log.replySnippet}"
                    </p>

                    {/* Gemini Spark Smart Follow Up Suggestion */}
                    {log.geminiSparkFollowUpSuggestion && (
                      <div className="bg-gradient-to-r from-blue-950/40 to-purple-950/40 border border-cyan-500/30 p-2.5 rounded-xl flex items-start gap-2 text-xs">
                        <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                        <div className="text-slate-200 text-[11px] leading-relaxed">
                          <strong className="text-cyan-300">توصية جيميناي Spark الذكية: </strong>
                          {log.geminiSparkFollowUpSuggestion}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-2 border-t border-white/[0.05] text-xs">
                  <span className="text-purple-300 text-[11px] font-bold">
                    المتابعة القادمة: {log.nextFollowUpDate}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(log.recipientEmail, log.id)}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 flex items-center gap-1 cursor-pointer font-bold"
                    >
                      {copiedId === log.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === log.id ? 'تم النسخ' : 'نسخ الإيميل'}</span>
                    </button>

                    <a
                      href={`mailto:${log.recipientEmail}`}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold flex items-center gap-1.5 shadow-md"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>إرسال رد مخصص الآن</span>
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SMART DRIP SEQUENCE WORKFLOW (4 مراحل) */}
      {activeTab === 'smart_drip' && (
        <div className="space-y-6">
          <div className="bg-[#0f111e] border border-purple-500/30 rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">سلسلة المتابعة الذكية لـ {selectedCampaign.name}</h3>
                  <p className="text-xs text-slate-400">إرسال تلقائي مبرمج بفترات زمنية محددة مع إيقاف المتابعة تلقائياً فور رد العميل أو حجز موعد</p>
                </div>
              </div>

              {onOpenAIStudio && (
                <button
                  onClick={onOpenAIStudio}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xs font-black flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>توليد صيغ تتابع جديدة بواسطة جيميناي Spark</span>
                </button>
              )}
            </div>
          </div>

          {/* 4 Drip Stages Cards */}
          <div className="space-y-4 relative">
            {selectedCampaign.dripStages.map((stage, idx) => (
              <div
                key={stage.stageNumber}
                className="bg-[#0f111e] border border-white/[0.08] rounded-3xl p-5 space-y-3.5 relative overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-black text-sm flex items-center justify-center shadow-md">
                      {stage.stageNumber}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white">{stage.title}</h4>
                      <span className="text-xs text-purple-300 font-bold">
                        {stage.delayDays === 0 ? '⚡ ترسل فوراً عند إضافة النشاط' : `⏳ ترسل بعد ${stage.delayDays} أيام (في حال عدم الرد على الإيميل السابق)`}
                      </span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 text-[11px] font-bold">
                    مفعلة وتعمل تلقائياً
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-bold mb-1">عنوان البريد (Subject Line):</label>
                  <input
                    type="text"
                    defaultValue={stage.subject}
                    className="w-full bg-[#151728] border border-white/[0.08] rounded-xl px-3 py-2 text-white font-bold text-xs focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 font-bold mb-1">محتوى البريد (Email Body):</label>
                  <textarea
                    rows={4}
                    defaultValue={stage.body}
                    className="w-full bg-[#151728] border border-white/[0.08] rounded-xl p-3 text-slate-200 text-xs leading-relaxed focus:outline-none focus:border-purple-500 font-sans"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 text-[11px] text-slate-400">
                  <span>المتغيرات المدعومة: {'{company}'}, {'{name}'}, {'{city}'}, {'{industry}'}</span>
                  <button
                    onClick={() => handleCopy(`${stage.subject}\n\n${stage.body}`, `stage-${stage.stageNumber}`)}
                    className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === `stage-${stage.stageNumber}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === `stage-${stage.stageNumber}` ? 'تم النسخ' : 'نسخ نص المرحلة'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: NEW CAMPAIGN CREATION FORM */}
      {activeTab === 'new_campaign' && (
        <div className="bg-[#0f111e] border border-white/[0.08] rounded-3xl p-6 space-y-5 max-w-3xl mx-auto shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-lg">
                <Mail className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">إطلاق حملة عروض جديدة للشركات (B2B Outreach)</h3>
                <p className="text-xs text-slate-400">صياغة العرض وتحديد الجمهور ومراحل المتابعة التلقائية</p>
              </div>
            </div>

            {onOpenAIStudio && (
              <button
                onClick={onOpenAIStudio}
                className="px-3.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>جيميناي Spark AI</span>
              </button>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 font-bold text-xs mb-1.5">اسم الحملة</label>
              <input
                type="text"
                value={newCampaignName}
                onChange={(e) => setNewCampaignName(e.target.value)}
                className="w-full bg-[#151728] border border-white/[0.08] rounded-2xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-blue-500 font-bold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-bold text-xs mb-1.5">القطاع / المجال المستهدف</label>
                <input
                  type="text"
                  value={targetIndustry}
                  onChange={(e) => setTargetIndustry(e.target.value)}
                  className="w-full bg-[#151728] border border-white/[0.08] rounded-2xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold text-xs mb-1.5">الدول والمدن المستهدفة</label>
                <input
                  type="text"
                  value={targetCountry}
                  onChange={(e) => setTargetCountry(e.target.value)}
                  className="w-full bg-[#151728] border border-white/[0.08] rounded-2xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-300 font-bold text-xs mb-1.5">حساب الإرسال والمصدر</label>
                <select
                  value={senderAccount}
                  onChange={(e) => setSenderAccount(e.target.value)}
                  className="w-full bg-[#151728] border border-white/[0.08] rounded-2xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-blue-500"
                >
                  <option value="growth@swiftmind.agency (Google Workspace)">growth@swiftmind.agency (Google Workspace)</option>
                  <option value="outreach@swiftmind.agency (Microsoft 365)">outreach@swiftmind.agency (Microsoft 365)</option>
                  <option value="sales.b2b@swiftmind.agency (SMTP Server)">sales.b2b@swiftmind.agency (SMTP Server)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold text-xs mb-1.5">نوع الخدمة المعروضة</label>
                <select
                  value={serviceOffer}
                  onChange={(e) => setServiceOffer(e.target.value as any)}
                  className="w-full bg-[#151728] border border-white/[0.08] rounded-2xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-blue-500"
                >
                  <option value="seo_geo">سيو وتصدر خرائط جوجل والـ AI (SEO & GEO)</option>
                  <option value="web_development">تصميم مواقع ومتاجر إلكترونية احترافية</option>
                  <option value="meta_ads">إدارة إعلانات ممولة وسوشيال ميديا</option>
                  <option value="ai_chatbot">شات بوت واتساب وموقع حجز آلي للعيادات</option>
                  <option value="all_in_one">باقة النمو المتكاملة (الكل في واحد)</option>
                </select>
              </div>
            </div>

            {/* Email Body & Subject */}
            <div className="space-y-3 pt-2">
              <div>
                <label className="block text-slate-300 font-bold text-xs mb-1.5">عنوان الإيميل الافتتاحي (Subject):</label>
                <input
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full bg-[#151728] border border-white/[0.08] rounded-2xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-blue-500 font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold text-xs mb-1.5">نص العرض والقيمة المقترحة (Body):</label>
                <textarea
                  rows={6}
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full bg-[#151728] border border-white/[0.08] rounded-2xl p-4 text-white text-xs focus:outline-none focus:border-blue-500 leading-relaxed font-sans"
                />
              </div>
            </div>

            {/* Drip Automation Checkbox */}
            <div className="bg-[#151728] p-4 rounded-2xl border border-purple-500/30 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black text-white">تفعيل سلاسل المتابعة التلقائية (4-Stage Drip)?</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">سيتم إرسال تذكير بدراسة حالة بعد 3 أيام وعرض سعر بعد 6 أيام تلقائياً</p>
              </div>
              <input
                type="checkbox"
                checked={enableDripFollowUp}
                onChange={(e) => setEnableDripFollowUp(e.target.checked)}
                className="w-5 h-5 accent-purple-600 rounded cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={() => setActiveTab('campaigns')}
                className="px-5 py-2.5 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleCreateCampaign}
                className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-xs font-black flex items-center gap-2 shadow-[0_0_20px_rgba(79,70,229,0.4)] cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>حفظ وبدء إطلاق الحملة الآن 🚀</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
