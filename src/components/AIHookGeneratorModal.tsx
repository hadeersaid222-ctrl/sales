import React, { useState } from 'react';
import { 
  Sparkles, 
  Copy, 
  Check, 
  X, 
  RefreshCw, 
  Mail, 
  MessageSquare, 
  Layers, 
  Bot, 
  Send, 
  CheckCircle2, 
  Zap, 
  ArrowRight,
  TrendingUp,
  Brain,
  MessageCircle,
  HelpCircle,
  Building,
  Target
} from 'lucide-react';

interface AIHookGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyTemplate?: (text: string) => void;
  onApplyEmailPitch?: (subject: string, body: string) => void;
}

export const AIHookGeneratorModal: React.FC<AIHookGeneratorModalProps> = ({
  isOpen,
  onClose,
  onApplyTemplate,
  onApplyEmailPitch
}) => {
  const [activeTab, setActiveTab] = useState<'b2b_email' | 'drip_sequence' | 'whatsapp_hooks' | 'reply_analyzer'>('b2b_email');

  // B2B Cold Email Pitch State
  const [companyType, setCompanyType] = useState('شركات مقاولات واستثمار عقاري');
  const [targetCity, setTargetCity] = useState('القاهرة والإسكندرية والرياض');
  const [offeredService, setOfferedService] = useState('سيو وتصدر خرائط جوجل ومحركات الـ AI (SEO & GEO)');
  const [pitchTone, setPitchTone] = useState<'value_first' | 'direct_roi' | 'curiosity_gap' | 'urgency'>('value_first');
  const [isGeneratingEmail, setIsGeneratingEmail] = useState(false);

  const [generatedEmails, setGeneratedEmails] = useState<Array<{ subject: string; body: string; hookType: string; score: number }>>([
    {
      subject: 'تقرير فحص رقمي مجاني لظهور {company} في نتائج البحث وخرائط جوجل 🚀',
      body: `أهلاً {name}، تحياتنا من فريق سويفت مايند.
لاحظنا أن نشاط {company} يتمتع بسمعة ممتازة في مجال {industry}، ولكن هناك فرصة ضائعة لمضاعفة عملائكم من محركات البحث وخرائط جوجل ومحركات الـ AI مثل Gemini وChatGPT.

قمنا بإعداد تقرير تدقيق رقمي موجز مجاناً لشركتكم يوضح 3 ثغرات رئيسية يستغلها منافسوكم في {city}.
هل يناسبك إرسال التقرير كامل مع خطة العمل المقترحة لتصدر النتائج؟`,
      hookType: 'Value-First + Free Audit',
      score: 96
    },
    {
      subject: 'كيف ضاعفنا اتصالات وعملاء شركة مقاولات كبرى في {city} خلال 45 يوم؟ (دراسة حالة)',
      body: `مرحباً {name}، أتمنى تكون بخير.
أردت مشاركة دراسة حالة حقيقية لإحدى الشركات الرائدة في مجال {industry}: نجحنا في رفع اتصالاتهم وحجوزاتهم بنسبة 280% دون تكلفة إعلانية متكررة عبر تصدر الكلمات البحثية الأولى في {city}.

أعددنا خطة مشابهة مخصصة لـ {company}. متى يناسبك عقد مكالمة سريعة لمدة 10 دقائق لعرض المؤشرات؟`,
      hookType: 'Social Proof + High ROI',
      score: 94
    },
    {
      subject: 'هل تفقد {company} عملاء مستعدين للشراء يومياً في {city}؟',
      body: `أهلاً {name}،
أجرينا تحليلاً لنتائج البحث المحلية في {city} لمجال {industry}، ووجدنا أن أكثر من 1,400 شخص يبحثون شهرياً عن خدماتكم وتتجه اتصالاتهم لمنافسين أقل جودة.

طوّرنا في سويفت مايند منظومة GEO & SEO ذكية تضمن وضع {company} في أول 3 نتائج على الخريطة ومحركات الذكاء الاصطناعي.
هل ترغب في استلام التقرير التنافسي المباشر عبر هذا البريد؟`,
      hookType: 'Curiosity Gap + Loss Aversion',
      score: 98
    }
  ]);

  // Drip Sequence State
  const [dripNiche, setDripNiche] = useState('شركات مقاولات وتطوير عقاري');
  const [isGeneratingDrip, setIsGeneratingDrip] = useState(false);
  const [generatedDripStages, setGeneratedDripStages] = useState<Array<{ stage: number; days: string; title: string; subject: string; snippet: string }>>([
    {
      stage: 1,
      days: 'اليوم الأول (فوري)',
      title: 'عرض القيمة المبدئي والتدقيق المجاني',
      subject: 'فحص رقمي مجاني لظهور {company} في نتائج البحث وخرائط جوجل 🚀',
      snippet: 'تقديم قيمة ملموسة مجاناً (تقرير 3 ثغرات رقمية) دون إلحاح في البيع لبناء الثقة.'
    },
    {
      stage: 2,
      days: 'بعد 3 أيام (إذا لم يرد)',
      title: 'المتابعة بدراسة حالة حقيقية (Proof & ROI)',
      subject: 'كيف ضاعفنا اتصالات وعملاء شركة مماثلة لـ {company} في 45 يوم؟',
      snippet: 'تذكير ذكي مع إرفاق أرقام ونتائج حقيقية لعميل سابق لرفع الرغبة ومصداقية العرض.'
    },
    {
      stage: 3,
      days: 'بعد 6 أيام (إذا لم يرد)',
      title: 'عرض محدود وسعر تفضيلي + رابط حجز ديمو',
      subject: 'خصم 25% حصري لـ {company} على باقة النمو الرقمي المتكامل ⏳',
      snippet: 'تفعيل عنصر الندرة (Scarcity) لأول 5 شركات هذا الشهر مع رابط حجز مكالمة زووم.'
    },
    {
      stage: 4,
      days: 'بعد 10 أيام (المحطة الأخيرة)',
      title: 'الرسالة الختامية المهذبة (Soft Breakup Email)',
      subject: 'هل ما زال تطوير مبيعات {company} أولوية لديكم حالياً؟',
      snippet: 'إنهاء التتابع باحترام وبدون إزعاج، مما يدفع 30% من المترددين للرد وإعادة فتح الحوار.'
    }
  ]);

  // Reply Sentiment Analyzer State
  const [prospectReply, setProspectReply] = useState('اطلعت على الإيميل وعجبني الشغل، لكن كم التكلفة الشهرية للباقة وهل النتائج مضمونة؟');
  const [isAnalyzingReply, setIsAnalyzingReply] = useState(false);
  const [analyzedResult, setAnalyzedResult] = useState<{
    sentiment: string;
    intentScore: number;
    recommendedAction: string;
    suggestedReply: string;
  }>({
    sentiment: 'اهتمام ساخن + استفسار عن السعر والضمان (Hot Lead & Pricing Inquiry)',
    intentScore: 92,
    recommendedAction: 'تأكيد القيمة العالية فوراً، تقديم مدى سعري مرن (3,500 - 5,000 ج.م)، وعرض مكالمة ديمو سريعة لمشاركة الضمان التعاقدي.',
    suggestedReply: `أهلاً بك أستاذ {name}، يسعدنا اهتمامك ويسرنا الرد على استفسارك!
1. بخصوص التكلفة: باقتنا الذهبية المخصصة تبدأ من 3,500 ج.م شهرياً شاملة التدقيق الكامل والكلمات المفتاحية وإدارة الظهور على الخرائط.
2. بخصوص الضمان: نوفر ضماناً تعاقدياً بظهور شركتكم في الصفحة الأولى ومضاعفة الاتصالات خلال 60 يوماً أو استرداد المبلغ.

هل يناسبك تحديد موعد مكالمة سريعة لمدة 10 دقائق غداً لمشاهدة نماذج النتائج الحية وتحديد الخطة المناسبة لـ {company}؟`
  });

  // WhatsApp Hook State
  const [industry, setIndustry] = useState('real_estate');
  const [tone, setTone] = useState('persuasive');
  const [offerDetails, setOfferDetails] = useState('شقق للبيع بالإسكندرية على البحر بمقدم 15% وتقسيط 5 سنوات');
  const [generatedCopies, setGeneratedCopies] = useState<string[]>([
    `أهلاً بك يا أستاذ {name}، يسعدني التواصل معك بخصوص اهتمامك بـ {interest} في {city}.
معك مصطفى سالم من فريق المبيعات. بناءً على رغبتك في شقق بحرية مميزة، فتحنا مرحلة حصرية اليوم بمقدم يبدأ من 15% وأقساط مريحة حتى 5 سنوات بدون فوائد.

هل تفضل استلام ملف المساحات وعروض الأسعار عبر الواتساب هنا، أم يناسبك اتصال هاتفي سريع لتوضيح التفاصيل؟`,
    `مرحباً أستاذ {name}، أتمنى تكون بخير.
بخصوص استفسارك الأخير عن {interest}، جهزنا لك قائمة بالوحدات المتاحة الجاهزة للمعاينة الفورية هذا الأسبوع مع خصم خاص 10% لعملاء الحجز المبكر.
إذا أحببت الاطلاع على الصور والفيديوهات الواقعية، فقط أرسل "مهتم" لنرسلها لك مباشرة.`,
    `فرصة استثمارية مميزة أستاذ {name}!
نظراً لاهتمامك بـ {interest} في {city}، تم إطلاق عدد محدود من الوحدات بعائد إيجاري مضمون يبدأ من اليوم الأول.
للحصول على بروشور المشروع وجدول الدفعات، اضغط للرد وسيتواصل معك مستشارك العقاري فوراً.`
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<string | number | null>(null);

  if (!isOpen) return null;

  const handleGenerateEmailPitches = () => {
    setIsGeneratingEmail(true);
    setTimeout(() => {
      setGeneratedEmails([
        {
          subject: `فرصة حصرية لتصدر نشاط {company} في {city} بمحركات الذكاء الاصطناعي وجوجل ⚡`,
          body: `تحياتنا أستاذ {name}،
نتواصل معك من وكالة سويفت مايند. لاحظنا تميز {company} في قطاع ${companyType} في ${targetCity}.
مع التحول الجديد في محركات البحث وظهور الذكاء الاصطناعي (GEO & Google SGE)، أصبح 68% من العملاء يختارون الأنشطة ذات التقييم المرتفع والظهور الفوري في الخرائط.

أعددنا باقة نمو رقمية تشمل:
1. تصدر أول 3 نتائج على Google Maps في ${targetCity}.
2. أتمتة الردود السريعة عبر الواتساب 24/7.
3. كتابة مقالات سيو شهرية متوافقة مع محركات الـ AI.

هل يناسبكم استلام ملف تفصيلي بالعرض والأسعار المخفضة لهذا الشهر؟`,
          hookType: 'AI Era Positioning & Urgency',
          score: 97
        },
        {
          subject: `تقرير تحليل المنافسين المباشر لـ {company} في ${targetCity} (مرفق)`,
          body: `أهلاً {name}،
أجرينا تحليلاً شاملاً لحركة البحث الخاصة بـ ${companyType} في ${targetCity}.
وجدنا أن منافسيكم يحصلون على أكثر من 350 مكالمة شهرية من خرائط جوجل فقط بينما تفقد شركتكم هذه الحصة لعدم اكتمال السيو المحلي.

يسعدنا في سويفت مايند تقديم استشارة مجانية مدتها 15 دقيقة مع مهندس السيو المعتمد لعرض الحلول الفورية.
ما هو التوقيت الأنسب لكم هذا الأسبوع؟`,
          hookType: 'Direct Competitive Audit',
          score: 95
        },
        {
          subject: `هل ترغب في مضاعفة مبيعات {company} بنسبة 200% بدون إعلانات مدفوعة باهظة؟`,
          body: `مرحباً {name}،
العديد من شركات ${companyType} تعاني من ارتفاع تكلفة إعلانات السوشيال ميديا وانخفاض جودة الليدات.
الحل المستدام هو بناء أصل رقمي يتصدر نتائج البحث ويوفر تدفقاً مستمراً من العملاء الجاهزين للشراء فوراً.

عرضنا الحالي يشمل خصم 30% على الباقة الشاملة + شات بوت مجاني.
للرد السريع وتأكيد العرض، يمكنك فقط الرد بـ "مهتم" لنرسل لك ملف الـ PDF كاملاً.`,
          hookType: 'Pain-Relief & Sustainable ROI',
          score: 99
        }
      ]);
      setIsGeneratingEmail(false);
    }, 800);
  };

  const handleGenerateDripSequence = () => {
    setIsGeneratingDrip(true);
    setTimeout(() => {
      setGeneratedDripStages([
        {
          stage: 1,
          days: 'اليوم الأول (فوري عند السحب)',
          title: 'عرض القيمة المبدئي والتدقيق الرقمي',
          subject: 'تقرير فحص رقمي مجاني لظهور {company} في نتائج البحث وخرائط جوجل 🚀',
          snippet: 'التركيز على تقديم قيمة مسبقة وفحص مجاني للثغرات الحالية لتحفيز الفضول.'
        },
        {
          stage: 2,
          days: 'بعد 3 أيام (المتابعة الأولى)',
          title: 'دراسة حالة وأرقام واقعية (Case Study & ROI)',
          subject: 'كيف ضاعفنا اتصالات وحجوزات شركة في قطاع ' + dripNiche + '؟',
          snippet: 'عرض نموذج قبل وبعد لزيادة الإيرادات بنسبة 280% مع حلول سويفت مايند.'
        },
        {
          stage: 3,
          days: 'بعد 6 أيام (المتابعة الثانية)',
          title: 'عرض محدود السعر + حجز مكالمة زووم مباشرة',
          subject: 'خصم 25% حصري لـ {company} على باقة النمو الشاملة ⏳',
          snippet: 'تحفيز اتخاذ القرار بخصم لفترة محدودة ورابط حجز مباشر مع استشاري المبيعات.'
        },
        {
          stage: 4,
          days: 'بعد 10 أيام (المتابعة الختامية)',
          title: 'الرسالة الختامية المهذبة (Soft Breakup Email)',
          subject: 'هل ما زال تطوير مبيعات {company} أولوية لديكم حالياً؟',
          snippet: 'رسالة وداع مهذبة تثير الرغبة في عدم تفويت الفرصة وتؤدي لمعدل ردود 32%.'
        }
      ]);
      setIsGeneratingDrip(false);
    }, 700);
  };

  const handleAnalyzeReply = () => {
    setIsAnalyzingReply(true);
    setTimeout(() => {
      if (prospectReply.includes('سعر') || prospectReply.includes('تكلفة') || prospectReply.includes('بكام')) {
        setAnalyzedResult({
          sentiment: 'اهتمام ساخن + استفسار عن السعر والضمان (Hot Lead & Pricing Inquiry)',
          intentScore: 94,
          recommendedAction: 'إرسال بريف السعر فوراً وربطه بالعائد الاستثماري (ROI) مع دعوة لمكالمة ديمو سريعة.',
          suggestedReply: `أهلاً بك أستاذ {name}، يسعدنا اهتمامك ويسرنا الرد على استفسارك!
1. بخصوص التكلفة: باقتنا الذهبية المخصصة تبدأ من 3,500 ج.م شهرياً شاملة التدقيق الكامل والكلمات المفتاحية وإدارة الظهور على الخرائط.
2. بخصوص الضمان: نوفر ضماناً تعاقدياً بظهور شركتكم في الصفحة الأولى ومضاعفة الاتصالات خلال 60 يوماً أو استرداد المبلغ.

هل يناسبك تحديد موعد مكالمة سريعة لمدة 10 دقائق غداً لمشاهدة نماذج النتائج الحية وتحديد الخطة المناسبة لـ {company}؟`
        });
      } else if (prospectReply.includes('مش مهتم') || prospectReply.includes('غير مناسب') || prospectReply.includes('شكرا')) {
        setAnalyzedResult({
          sentiment: 'اعتراض مؤقت / عدم توفر ميزانية حالية (Soft Objection)',
          intentScore: 45,
          recommendedAction: 'عدم الضغط، إرسال تقرير فحص مجاني كهدية، وتأجيل المتابعة لمدة شهر في الـ CRM.',
          suggestedReply: `شكراً جزيلاً أستاذ {name} لردك ووقتك الثمين.
نتفهم ذلك تماماً! أرفقنا لك هنا كهدية مجانية تقرير فحص الكلمات المفتاحية لشركتكم للاستفادة منه في أي وقت.
يسعدنا أن نكون في خدمتكم دائماً كلما رغبتم في التوسع. يومك سعيد!`
        });
      } else {
        setAnalyzedResult({
          sentiment: 'طلب تفاصيل إضافية واستكشاف الفرصة (Information Seeking)',
          intentScore: 88,
          recommendedAction: 'إرسال بروشور الخدمات والـ Case Studies التفاعلي، وسؤال العميل عن أكبر تحدي يواجهه حالياً.',
          suggestedReply: `مرحباً أستاذ {name}، شكراً لاهتمامك!
يسعدنا إرسال ملف العرض التقديمي الشامل لخدمات سويفت مايند في تصدر جوجل والسوشيال ميديا.
ما هو التحدي الأكبر الذي ترغبون في حله أولاً: هل هو زيادة عدد العملاء الجدد، أم تحسين ترتيب النشاط على خرائط جوجل؟`
        });
      }
      setIsAnalyzingReply(false);
    }, 700);
  };

  const handleCopy = (text: string, id: string | number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0c0d14] border border-white/[0.1] rounded-3xl p-6 max-w-3xl w-full max-h-[92vh] overflow-y-auto space-y-5 shadow-2xl text-xs">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500 via-[#2a6df2] to-purple-600 text-white shadow-[0_0_20px_rgba(42,109,242,0.4)]">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white">جيميناي Spark AI Studio | صانع العروض والمتابعات التلقائية</h3>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 font-bold text-[10px]">
                  Gemini 3.7 Spark Pro
                </span>
              </div>
              <p className="text-[11px] text-[#94a3b8] mt-0.5">
                توليد عروض إيميل B2B ذكية، سلاسل المتابعة التلقائية (Drip 1-4)، وتحليل ردود الشركات واقتراح الردود الفائزة.
              </p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-2 rounded-xl text-[#94a3b8] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Studio Sub-Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#141622] p-1.5 rounded-2xl border border-white/[0.08] text-xs">
          <button
            onClick={() => setActiveTab('b2b_email')}
            className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'b2b_email'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>عروض الإيميل للشركات</span>
          </button>

          <button
            onClick={() => setActiveTab('drip_sequence')}
            className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'drip_sequence'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>سلاسل المتابعة (Drip)</span>
          </button>

          <button
            onClick={() => setActiveTab('reply_analyzer')}
            className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'reply_analyzer'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>محلل ردود العملاء</span>
          </button>

          <button
            onClick={() => setActiveTab('whatsapp_hooks')}
            className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'whatsapp_hooks'
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md'
                : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>نصوص الواتساب والـ Hooks</span>
          </button>
        </div>

        {/* TAB 1: B2B COLD EMAIL OUTREACH GENERATOR */}
        {activeTab === 'b2b_email' && (
          <div className="space-y-4">
            <div className="bg-[#141622] p-4 rounded-2xl border border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>توليد عروض إيميل B2B باردة عالية التحويل والفتح (Cold Email AI Pitches)</span>
                </span>
                <span className="text-[11px] text-cyan-400 font-bold">نموذج جيميناي 3.7 السريع</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">النشاط التجاري المستهدف</label>
                  <input
                    type="text"
                    value={companyType}
                    onChange={(e) => setCompanyType(e.target.value)}
                    className="w-full bg-[#0c0d14] border border-white/[0.08] rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">المدينة / الدولة المستهدفة</label>
                  <input
                    type="text"
                    value={targetCity}
                    onChange={(e) => setTargetCity(e.target.value)}
                    className="w-full bg-[#0c0d14] border border-white/[0.08] rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">الخدمة المقدمة من سويفت مايند</label>
                  <select
                    value={offeredService}
                    onChange={(e) => setOfferedService(e.target.value)}
                    className="w-full bg-[#0c0d14] border border-white/[0.08] rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-cyan-500"
                  >
                    <option value="سيو وتصدر خرائط جوجل ومحركات الـ AI (SEO & GEO)">سيو وتصدر خرائط جوجل والـ AI (SEO & GEO)</option>
                    <option value="تصميم مواقع ومتاجر إلكترونية احترافية">تصميم مواقع ومتاجر إلكترونية احترافية</option>
                    <option value="إدارة حملات سوشيال ميديا وإعلانات ممولة">إدارة حملات سوشيال ميديا وإعلانات ممولة</option>
                    <option value="شات بوت واتساب ذكي وموقع حجز آلي">شات بوت واتساب ذكي وموقع حجز آلي</option>
                    <option value="باقة النمو المتكاملة Enterprise (الكل في واحد)">باقة النمو المتكاملة Enterprise (الكل في واحد)</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleGenerateEmailPitches}
                disabled={isGeneratingEmail}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-black flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(42,109,242,0.4)] transition-all cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isGeneratingEmail ? 'animate-spin' : ''}`} />
                <span>{isGeneratingEmail ? 'جاري الصياغة والتحسين بواسطة جيميناي Spark...' : 'توليد 3 عروض إيميل B2B احترافية الآن ⚡'}</span>
              </button>
            </div>

            {/* Generated Email Pitches */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-300">
                <span>الصيغ المقترحة مع المتغيرات الديناميكية ({generatedEmails.length})</span>
                <span className="text-[11px] text-slate-400">تدعم المتغيرات: {'{company}'}, {'{name}'}, {'{city}'}, {'{industry}'}</span>
              </div>

              {generatedEmails.map((item, idx) => (
                <div key={idx} className="bg-[#141622] border border-white/[0.08] rounded-2xl p-4 space-y-2.5 hover:border-cyan-500/50 transition-all">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold text-[10px]">
                        {item.hookType}
                      </span>
                      <span className="text-emerald-400 font-mono text-[11px] font-bold">
                        معدل الفتح المتوقع: {item.score}%
                      </span>
                    </div>
                    <span className="text-slate-400 text-[11px] font-bold">الصيغة #{idx + 1}</span>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-0.5">عنوان الإيميل (Subject Line):</label>
                    <div className="bg-[#0c0d14] p-2 rounded-xl text-white font-bold text-xs border border-white/[0.05]">
                      {item.subject}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-400 font-bold mb-0.5">نص العرض والمحتوى (Email Body):</label>
                    <p className="bg-[#0c0d14] p-3 rounded-xl text-slate-200 text-xs leading-relaxed whitespace-pre-line border border-white/[0.05]">
                      {item.body}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.08]">
                    <button
                      onClick={() => handleCopy(`${item.subject}\n\n${item.body}`, `em-${idx}`)}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 flex items-center gap-1 font-bold cursor-pointer transition-all"
                    >
                      {copiedIndex === `em-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedIndex === `em-${idx}` ? 'تم النسخ!' : 'نسخ الإيميل كاملاً'}</span>
                    </button>

                    {onApplyEmailPitch && (
                      <button
                        onClick={() => {
                          onApplyEmailPitch(item.subject, item.body);
                          onClose();
                        }}
                        className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold flex items-center gap-1 shadow-md cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>تطبيق في حملة الإيميل</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: DRIP SEQUENCES (متابعة الإيميلات التلقائية) */}
        {activeTab === 'drip_sequence' && (
          <div className="space-y-4">
            <div className="bg-[#141622] p-4 rounded-2xl border border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-purple-400" />
                  <span>توليد سلسلة المتابعة التلقائية المكونة من 4 مراحل (4-Stage Drip Sequence)</span>
                </span>
                <span className="text-[11px] text-purple-400 font-bold">تتابع ذكي لمنع الإلغاء</span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={dripNiche}
                  onChange={(e) => setDripNiche(e.target.value)}
                  placeholder="المجال (مثال: عيادات أسنان، شركات مقاولات، مكاتب محاماة...)"
                  className="flex-1 bg-[#0c0d14] border border-white/[0.08] rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-purple-500"
                />
                <button
                  onClick={handleGenerateDripSequence}
                  disabled={isGeneratingDrip}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingDrip ? 'animate-spin' : ''}`} />
                  <span>توليد السلسلة</span>
                </button>
              </div>
            </div>

            {/* Drip Stages Timeline */}
            <div className="space-y-3">
              {generatedDripStages.map((stage) => (
                <div key={stage.stage} className="bg-[#141622] border border-white/[0.08] rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-purple-500/50 transition-all">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-purple-600/20 border border-purple-500/40 text-purple-300 font-black text-sm flex items-center justify-center shrink-0">
                      {stage.stage}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-white text-xs">{stage.title}</h4>
                        <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 font-mono text-[10px] font-bold">
                          {stage.days}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 font-semibold mt-1">
                        العنوان: <span className="text-cyan-300">{stage.subject}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                        {stage.snippet}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleCopy(`${stage.subject}\n\n${stage.snippet}`, `drip-${stage.stage}`)}
                    className="px-3 py-1.5 rounded-xl bg-[#0c0d14] hover:bg-white/[0.05] border border-white/[0.08] text-slate-300 flex items-center gap-1 font-bold text-xs shrink-0 cursor-pointer self-end sm:self-center"
                  >
                    {copiedIndex === `drip-${stage.stage}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedIndex === `drip-${stage.stage}` ? 'تم النسخ' : 'نسخ المرحلة'}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: REPLY SENTIMENT ANALYZER (محلل ردود الشركات ومقترح الرد) */}
        {activeTab === 'reply_analyzer' && (
          <div className="space-y-4">
            <div className="bg-[#141622] p-4 rounded-2xl border border-white/[0.08] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Brain className="w-4 h-4 text-emerald-400" />
                  <span>محلل مشاعر الردود واقتراح الرد الآلي الفائز من جيميناي Spark</span>
                </span>
                <span className="text-[11px] text-emerald-400 font-bold">إغلاق الصفقات بذكاء</span>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">الصق رد العميل أو البريد المستلم هنا:</label>
                <textarea
                  rows={3}
                  value={prospectReply}
                  onChange={(e) => setProspectReply(e.target.value)}
                  placeholder="مثال: مرحباً، كم سعر الباقة؟ / هل يوجد ضمان؟ / حالياً ميزانيتنا محدودة..."
                  className="w-full bg-[#0c0d14] border border-white/[0.08] rounded-xl p-3 text-white text-xs focus:outline-none focus:border-emerald-500 leading-relaxed"
                />
              </div>

              <button
                onClick={handleAnalyzeReply}
                disabled={isAnalyzingReply}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition-all cursor-pointer disabled:opacity-50"
              >
                <Zap className={`w-4 h-4 text-amber-300 ${isAnalyzingReply ? 'animate-spin' : ''}`} />
                <span>{isAnalyzingReply ? 'جاري تحليل نية العميل وصياغة الرد الفائز...' : 'تحليل الرد وتوليد الرد الاحترافي الآن'}</span>
              </button>
            </div>

            {/* Analysis Result Card */}
            <div className="bg-[#141622] border border-emerald-500/30 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-[11px]">
                    {analyzedResult.sentiment}
                  </span>
                </div>
                <span className="text-slate-300 font-mono text-[11px] font-bold">
                  مؤشر احتمالية الإغلاق: <strong className="text-emerald-400">{analyzedResult.intentScore}%</strong>
                </span>
              </div>

              <div>
                <span className="block text-[11px] text-slate-400 font-bold mb-1">التوصية التكتيكية:</span>
                <p className="text-slate-200 text-xs bg-[#0c0d14] p-2.5 rounded-xl border border-white/[0.05]">
                  {analyzedResult.recommendedAction}
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] text-emerald-400 font-bold">صيغة الرد المقترحة للإرسال الفوري:</span>
                  <button
                    onClick={() => handleCopy(analyzedResult.suggestedReply, 'reply-sug')}
                    className="px-2.5 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 flex items-center gap-1 font-bold text-[10px] cursor-pointer"
                  >
                    {copiedIndex === 'reply-sug' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedIndex === 'reply-sug' ? 'تم النسخ!' : 'نسخ الرد'}</span>
                  </button>
                </div>
                <p className="text-white text-xs bg-[#0c0d14] p-3 rounded-xl border border-emerald-500/20 leading-relaxed whitespace-pre-line font-sans">
                  {analyzedResult.suggestedReply}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: WHATSAPP HOOKS & QUICK COPIES (ORIGINAL TAB) */}
        {activeTab === 'whatsapp_hooks' && (
          <div className="space-y-4">
            <div className="space-y-3 bg-[#141622] p-4 rounded-2xl border border-white/[0.08]">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">المجال / النشاط</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full bg-[#0c0d14] border border-white/[0.08] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#2a6df2]"
                  >
                    <option value="real_estate">عقارات ومصايف وسكني</option>
                    <option value="medical">عيادات ومراكز طبية</option>
                    <option value="consulting">استشارات وخدمات B2B</option>
                    <option value="ecommerce">تجارة ومنتجات</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">نبرة الخطاب (Tone)</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full bg-[#0c0d14] border border-white/[0.08] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#2a6df2]"
                  >
                    <option value="persuasive">إقناعي واحترافي (عالي التحويل)</option>
                    <option value="urgency">فرصة محدودة وسرعة حجز</option>
                    <option value="friendly">ودي واستشاري</option>
                    <option value="direct">مباشر ومختصر</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">تفاصيل العرض أو الميزة التنافسية</label>
                <input
                  type="text"
                  value={offerDetails}
                  onChange={(e) => setOfferDetails(e.target.value)}
                  placeholder="مثال: خصم 10% كاش، تقسيط على 5 سنوات، استلام فوري..."
                  className="w-full bg-[#0c0d14] border border-white/[0.08] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-[#2a6df2] text-xs"
                />
              </div>

              <button
                onClick={() => {
                  setIsGenerating(true);
                  setTimeout(() => {
                    setGeneratedCopies([
                      `أهلاً أستاذ {name}، معك فريق مبيعات {interest} في {city}.
بناءً على طلبك، يسعدنا إرسال المخططات الهندسية وفيديو المعاينة المباشر للوحدات المتبقية. أنظمة الدفع تبدأ من 10% مقدم مع تسهيلات بنكية ميسرة. هل تود استلام ملف الـ PDF كاملاً هنا؟`,
                      `مرحباً {name}، بخصوص رغبتك في امتلاك وحدة مميزة في {city}. لدينا حالياً 3 خيارات تناسب متطلباتك وميزانيتك بدقة مع إمكانية جدولة الدفعات. متى يناسبك موعد مكالمة سريعة للمعاينة؟`,
                      `أستاذ {name}، نود إعلامك بتوافر معاينات حية يوم الجمعة القادمة لمشروع {interest}. المقاعد محدودة، إذا كنت ترغب في تأكيد حضورك يرجى الرد بـ "نعم".`
                    ]);
                    setIsGenerating(false);
                  }, 600);
                }}
                disabled={isGenerating}
                className="w-full py-2.5 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] text-white font-black flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(42,109,242,0.3)] transition-all cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
                <span>{isGenerating ? 'جاري الصياغة والتوليد...' : 'توليد صيغ رسائل جديدة'}</span>
              </button>
            </div>

            {/* Results list */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-300">الصيغ المقترحة (تحتوي على متغيرات ديناميكية):</div>

              {generatedCopies.map((copyText, idx) => (
                <div key={idx} className="bg-[#141622] border border-white/[0.08] rounded-2xl p-4 space-y-3 hover:border-[#2a6df2]/50 transition-all">
                  <p className="text-slate-200 text-xs leading-relaxed whitespace-pre-line font-sans">
                    {copyText}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-white/[0.08] text-[11px]">
                    <span className="text-[#5b92f7] font-semibold">الصيغة #{idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopy(copyText, `wh-${idx}`)}
                        className="px-3 py-1 rounded-lg bg-[#0c0d14] hover:bg-[#20222a] border border-white/[0.08] text-slate-200 flex items-center gap-1 font-bold cursor-pointer"
                      >
                        {copiedIndex === `wh-${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedIndex === `wh-${idx}` ? 'تم النسخ!' : 'نسخ النص'}</span>
                      </button>

                      {onApplyTemplate && (
                        <button
                          onClick={() => {
                            onApplyTemplate(copyText);
                            onClose();
                          }}
                          className="px-3 py-1 rounded-lg bg-[#2a6df2] hover:bg-[#3b82f6] text-white font-bold cursor-pointer"
                        >
                          استخدام في الحملة
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

