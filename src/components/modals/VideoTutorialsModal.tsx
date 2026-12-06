import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  PlayCircle, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  Sparkles, 
  Facebook, 
  MessageSquare, 
  Globe2, 
  Mail, 
  Layers, 
  Volume2, 
  VolumeX, 
  Zap, 
  ArrowRight, 
  MousePointer, 
  Check, 
  Download, 
  Search, 
  ShieldCheck, 
  ExternalLink,
  FastForward,
  UserCheck,
  Send,
  Building2,
  PhoneCall,
  Flame,
  FileSpreadsheet,
  CheckCheck,
  TrendingUp,
  MapPin,
  Calendar,
  Briefcase
} from 'lucide-react';
import { ActiveView } from '../../types';

interface VideoTutorialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTool?: (view: ActiveView) => void;
}

interface StepItem {
  stepNumber: number;
  timeSec: number;
  title: string;
  narration: string;
  actionText: string;
  uiView: 'facebook_profile' | 'platforms_olx' | 'email_hunter' | 'whatsapp_campaign' | 'crm_pipeline' | 'full_cycle';
}

interface TutorialData {
  id: number;
  toolView: ActiveView;
  title: string;
  duration: string;
  totalSeconds: number;
  category: string;
  icon: any;
  iconColor: string;
  description: string;
  steps: StepItem[];
}

export const VideoTutorialsModal: React.FC<VideoTutorialsModalProps> = ({
  isOpen,
  onClose,
  onNavigateToTool
}) => {
  const [selectedTutorial, setSelectedTutorial] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isVoiceMuted, setIsVoiceMuted] = useState<boolean>(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  const speechSynthRef = useRef<SpeechSynthesisUtterance | null>(null);

  const tutorials: TutorialData[] = [
    {
      id: 0,
      toolView: 'tool_facebook',
      title: 'مثال عملي 1: استخراج بروفايل فيسبوك سري وتحليل ملاءته وتصديره',
      duration: '00:30 ثانية',
      totalSeconds: 30,
      category: 'فيسبوك والذكاء الاصطناعي',
      icon: Facebook,
      iconColor: 'text-blue-400',
      description: 'مثال واقعي: استهداف أطباء واستشاريين ومستثمري عقارات الإسكندرية وسحب الهاتف والوظيفة وتحديد الملاءة وتصديره للـ CRM.',
      steps: [
        {
          stepNumber: 1,
          timeSec: 0,
          title: 'الخطوة 1: الدخول لأداة فيسبوك والبحث السري',
          narration: 'الخطوة الأولى: نفتح أداة فيسبوك ونحدد محرك استخراج البروفايلات السرية.',
          actionText: 'تم تحديد أداة استخراج البروفايلات السرية 15 حقل',
          uiView: 'facebook_profile'
        },
        {
          stepNumber: 2,
          timeSec: 8,
          title: 'الخطوة 2: كتابة الكلمة المفتاحية (أطباء ومستثمرين)',
          narration: 'الخطوة الثانية: نكتب الكلمة المفتاحية أطباء واستشاريين ونحدد المحافظة الإسكندرية.',
          actionText: 'تم البحث: أطباء ومستثمرو عقارات - الإسكندرية',
          uiView: 'facebook_profile'
        },
        {
          stepNumber: 3,
          timeSec: 16,
          title: 'الخطوة 3: استخراج 15 حقلاً وتحليل الملاءة المالية',
          narration: 'الخطوة الثالثة: سحب د. تامر البنا - هاتف 01099882233 - ملاءة فائقة A+.',
          actionText: 'تم سحب الهاتف +201099882233 والوظيفة والبريد وتقييم الجدية 96%',
          uiView: 'facebook_profile'
        },
        {
          stepNumber: 4,
          timeSec: 24,
          title: 'الخطوة 4: تصدير العميل فورياً للـ CRM والواتساب',
          narration: 'الخطوة الرابعة: نضغط تصدير للـ CRM لإيداع العميل في طابور المراجعة وبدء المتابعة.',
          actionText: 'تم تصدير العميل بنجاح إلى قاعدة بيانات CRM المبيعات!',
          uiView: 'facebook_profile'
        }
      ]
    },
    {
      id: 1,
      toolView: 'tool_platforms',
      title: 'مثال عملي 2: سحب إعلانات OLX و 24 منصة وتصدير Excel',
      duration: '00:30 ثانية',
      totalSeconds: 30,
      category: 'المنصات الشاملة (24 موقعاً)',
      icon: Globe2,
      iconColor: 'text-purple-400',
      description: 'مثال واقعي: سحب شقق وفلل التجمع والقاهرة من OLX وحراج وبيوت مع أسعار الوحدات وأرقام الملاك وتصدير ملف Excel كامل.',
      steps: [
        {
          stepNumber: 1,
          timeSec: 0,
          title: 'الخطوة 1: اختيار المنصة (OLX / بيوت / عقار ماب)',
          narration: 'الخطوة الأولى: نحدد منصة أوليكس من قائمة المنصات الـ 24 المتاحة.',
          actionText: 'تم اختيار منصة أوليكس OLX العقارية',
          uiView: 'platforms_olx'
        },
        {
          stepNumber: 2,
          timeSec: 8,
          title: 'الخطوة 2: تحديد نوع العقار والموقع المستهدف',
          narration: 'الخطوة الثانية: نحدد شقق وفلل تمليك - التجمع الخامس والقاهرة الجديدة.',
          actionText: 'تم ضبط الفلتر: شقق وفلل تمليك - التجمع الخامس',
          uiView: 'platforms_olx'
        },
        {
          stepNumber: 3,
          timeSec: 16,
          title: 'الخطوة 3: سحب بطاقات العروض وأرقام الهواتف',
          narration: 'الخطوة الثالثة: استخراج عروض مؤسسة الصاوي بسعر 3.7 مليون وهاتف المالك المباشر.',
          actionText: 'تم سحب رقم المالك: 01013917789 - السعر: 3,750,000 ج.م',
          uiView: 'platforms_olx'
        },
        {
          stepNumber: 4,
          timeSec: 24,
          title: 'الخطوة 4: تنزيل ملف Excel وتصدير العميل للـ CRM',
          narration: 'الخطوة الرابعة: نضغط تصدير Excel لتنزيل قاعدة البيانات أو إرسالها لفريق السيلز.',
          actionText: 'تم تحميل ملف Excel بجميع البيانات الكاملة بنجاح!',
          uiView: 'platforms_olx'
        }
      ]
    },
    {
      id: 2,
      toolView: 'tool_whatsapp',
      title: 'مثال عملي 3: إطلاق حملة WhatsApp مخصصة ضد الحظر',
      duration: '00:30 ثانية',
      totalSeconds: 30,
      category: 'واتساب والمبيعات الآلية',
      icon: MessageSquare,
      iconColor: 'text-emerald-400',
      description: 'مثال واقعي: اختيار قائمة المهتمين، تخصيص الرسالة باسم {name} والمشروع، وضبط فاصل 20 ثانية لحماية الرقم.',
      steps: [
        {
          stepNumber: 1,
          timeSec: 0,
          title: 'الخطوة 1: اختيار قائمة العملاء المستهدفين',
          narration: 'الخطوة الأولى: نحدد قائمة المستثمرين المستخرجين من طابور المراجعة.',
          actionText: 'تم تحديد 45 عميلاً مستهدفاً لحملة الواتساب',
          uiView: 'whatsapp_campaign'
        },
        {
          stepNumber: 2,
          timeSec: 8,
          title: 'الخطوة 2: كتابة القالب مع متغيرات الاسم والمشروع',
          narration: 'الخطوة الثانية: نكتب مرحباً أستاذ {name}، بخصوص اهتمامك بمشروع {project}...',
          actionText: 'الرسالة: مرحباً {name}، متاح وحدات استلام فوري في {project}...',
          uiView: 'whatsapp_campaign'
        },
        {
          stepNumber: 3,
          timeSec: 16,
          title: 'الخطوة 3: ضبط الفاصل الزمني الآمن (20 ثانية)',
          narration: 'الخطوة الثالثة: نضبط الفاصل الزمني الآمن لتفادي الحظر وحماية شريحة الهاتف.',
          actionText: 'تم تفعيل الحماية: فاصل زمني 20 ثانية بين كل رسالة',
          uiView: 'whatsapp_campaign'
        },
        {
          stepNumber: 4,
          timeSec: 24,
          title: 'الخطوة 4: إطلاق الإرسال ومتابعة علامات التسليم',
          narration: 'الخطوة الرابعة: نضغط إطلاق الحملة ونتابع تسليم الرسائل الحية بنجاح.',
          actionText: 'تم تسليم الرسائل بنجاح مع ظهور علامتي الصح الخضراء ✓✓',
          uiView: 'whatsapp_campaign'
        }
      ]
    },
    {
      id: 3,
      toolView: 'tool_business',
      title: 'مثال عملي 4: إدارة مسار البيع Kanban وإغلاق الصفقة',
      duration: '00:30 ثانية',
      totalSeconds: 30,
      category: 'إدارة المبيعات وإغلاق الصفقات',
      icon: Layers,
      iconColor: 'text-indigo-400',
      description: 'مثال واقعي: تحريك العميل من عمود (جديد) ⬅️ (تم التواصل) ⬅️ (تحديد معاينة) ⬅️ (إغلاق الصفقة بقيمة 2.8 مليون).',
      steps: [
        {
          stepNumber: 1,
          timeSec: 0,
          title: 'الخطوة 1: استلام العميل في عمود (عملاء جدد)',
          narration: 'الخطوة الأولى: م. أحمد عبد الرازق في عمود العملاء الجدد مهتم بشقة بلوران.',
          actionText: 'العميل: م. أحمد عبد الرازق - مهتم بشقة لوران 180م',
          uiView: 'crm_pipeline'
        },
        {
          stepNumber: 2,
          timeSec: 8,
          title: 'الخطوة 2: توزيع العميل على مستشار المبيعات',
          narration: 'الخطوة الثانية: إسناد العميل للمبيعات كريم طارق للتواصل الفوري.',
          actionText: 'تم إسناد العميل إلى مستشار المبيعات: كريم طارق',
          uiView: 'crm_pipeline'
        },
        {
          stepNumber: 3,
          timeSec: 16,
          title: 'الخطوة 3: تحديد موعد المعاينة والتفاوض',
          narration: 'الخطوة الثالثة: نقل كارت العميل إلى عمود تحديد موعد المعاينة يوم الجمعة.',
          actionText: 'تم حجز موعد المعاينة: الجمعة القادمة 4 عصراً',
          uiView: 'crm_pipeline'
        },
        {
          stepNumber: 4,
          timeSec: 24,
          title: 'الخطوة 4: إغلاق الصفقة بنجاح وتحصيل العمولة',
          narration: 'الخطوة الرابعة: نقل العميل إلى تم إغلاق الصفقة بنجاح بقيمة 2.8 مليون جنيه.',
          actionText: 'تم إغلاق الصفقة بنجاح بقيمة 2,800,000 ج.م 🏆',
          uiView: 'crm_pipeline'
        }
      ]
    },
    {
      id: 4,
      toolView: 'tool_email_hunter',
      title: 'مثال عملي 5: صائد الإيميلات والزحف داخل المواقع',
      duration: '00:30 ثانية',
      totalSeconds: 30,
      category: 'صائد الإيميلات ومحركات البحث',
      icon: Mail,
      iconColor: 'text-pink-400',
      description: 'مثال واقعي: صيد إيميلات شركات المقاولات والتشطيبات عبر تقنية Google Search Dorking وتصديرها.',
      steps: [
        {
          stepNumber: 1,
          timeSec: 0,
          title: 'الخطوة 1: اختيار محرك البحث ونطاق البريد',
          narration: 'الخطوة الأولى: نحدد محرك البحث جوجل ونطاق الإيميل جيميل.',
          actionText: 'تم ضبط محرك Google Search والنطاق @gmail.com',
          uiView: 'email_hunter'
        },
        {
          stepNumber: 2,
          timeSec: 8,
          title: 'الخطوة 2: كتابة النشاط (شركات مقاولات)',
          narration: 'الخطوة الثانية: نكتب شركات مقاولات واستثمار عقاري وتشطيبات.',
          actionText: 'الكلمة المفتاحية: شركات مقاولات وتشطيبات راقية',
          uiView: 'email_hunter'
        },
        {
          stepNumber: 3,
          timeSec: 16,
          title: 'الخطوة 3: صيد الإيميلات وأرقام الهواتف',
          narration: 'الخطوة الثالثة: استخراج 8 إيميلات للشركات مع أرقام هواتف أصحاب القرار.',
          actionText: 'تم استخراج 8 إيميلات وأرقام هواتف موثقة',
          uiView: 'email_hunter'
        },
        {
          stepNumber: 4,
          timeSec: 24,
          title: 'الخطوة 4: نسخ الإيميلات وتصديرها للحملات',
          narration: 'الخطوة الرابعة: ننسخ الإيميلات أو نصدرها لقاعدة CRM لإطلاق الحملة البريدية.',
          actionText: 'تم تصدير الإيميلات بنجاح لإطلاق الحملات البريدية!',
          uiView: 'email_hunter'
        }
      ]
    }
  ];

  const activeTutorial = tutorials[selectedTutorial];
  const totalSec = activeTutorial.totalSeconds;

  // Speak narration when step changes
  const speakNarration = (text: string) => {
    if (isVoiceMuted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 1.0;
      speechSynthRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.log('TTS Error', e);
    }
  };

  // Video timer loop
  useEffect(() => {
    let interval: any = null;
    if (isOpen && isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          if (prev >= totalSec) {
            return 0; // loop
          }
          return prev + 1;
        });
      }, 1000 / playbackSpeed);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isOpen, isPlaying, playbackSpeed, totalSec]);

  // Determine active step based on currentTime
  useEffect(() => {
    const steps = activeTutorial.steps;
    let currentIdx = 0;
    for (let i = steps.length - 1; i >= 0; i--) {
      if (currentTime >= steps[i].timeSec) {
        currentIdx = i;
        break;
      }
    }
    if (currentIdx !== activeStepIndex) {
      setActiveStepIndex(currentIdx);
      speakNarration(steps[currentIdx].narration);
    }
  }, [currentTime, activeTutorial]);

  // When changing tutorial reset timer
  const handleSelectTutorial = (idx: number) => {
    setSelectedTutorial(idx);
    setCurrentTime(0);
    setActiveStepIndex(0);
    setIsPlaying(true);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setTimeout(() => {
      speakNarration(tutorials[idx].steps[0].narration);
    }, 200);
  };

  const handleJumpToStep = (stepSec: number) => {
    setCurrentTime(stepSec);
    setIsPlaying(true);
  };

  const handleReplay = () => {
    setCurrentTime(0);
    setActiveStepIndex(0);
    setIsPlaying(true);
    speakNarration(activeTutorial.steps[0].narration);
  };

  const handleGoToToolDirectly = () => {
    if (onNavigateToTool) {
      onNavigateToTool(activeTutorial.toolView);
    } else {
      onClose();
    }
  };

  if (!isOpen) return null;

  const currentStep = activeTutorial.steps[activeStepIndex] || activeTutorial.steps[0];
  const progressPercent = Math.min(100, Math.round((currentTime / totalSec) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-6 bg-black/90 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0b0c13] border border-white/[0.15] rounded-3xl w-full max-w-6xl max-h-[96vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-4 md:p-5 border-b border-white/[0.08] flex items-center justify-between bg-[#12131d]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-emerald-600 text-white shadow-lg">
              <PlayCircle className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-black text-white">دليل الشرح والتدريب العملي بالفيديو (Live Interactive Walkthrough)</h3>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-bold text-[10px] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>أمثلة واقعية حية + صوت عربي تفاعلي</span>
                </span>
              </div>
              <p className="text-xs text-[#94a3b8] mt-0.5">
                تعلم خطوة بخطوة بالسيناريوهات العملية الحقيقية لكيفية سحب البيانات، إطلاق حملات الواتساب، وإغلاق الصفقات.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              onClose();
            }}
            className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Main Grid */}
        <div className="p-3 md:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5 overflow-y-auto flex-1 text-xs">
          
          {/* Playlist on right side (md: 4 cols) */}
          <div className="md:col-span-4 space-y-2">
            <div className="flex items-center justify-between mb-2">
              <span className="font-black text-slate-300 text-xs">اختر الدرس والمثال العملي:</span>
              <span className="text-[10px] text-purple-300 bg-purple-900/40 border border-purple-500/30 px-2 py-0.5 rounded-md font-bold">5 سيناريوهات حقيقية</span>
            </div>

            <div className="space-y-2">
              {tutorials.map((item, idx) => {
                const ItemIcon = item.icon;
                const isSelected = selectedTutorial === idx;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTutorial(idx)}
                    className={`w-full p-3 rounded-2xl text-right flex items-start gap-3 transition-all cursor-pointer relative ${
                      isSelected
                        ? 'bg-gradient-to-r from-purple-900/60 to-indigo-900/40 border-2 border-purple-500 shadow-xl'
                        : 'bg-[#141520] hover:bg-[#191b29] border border-white/[0.05]'
                    }`}
                  >
                    <div className={`p-2 rounded-xl bg-black/60 shrink-0 ${item.iconColor} border border-white/[0.08]`}>
                      <ItemIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] text-purple-400 font-bold mb-0.5">{item.category}</div>
                      <div className={`font-black leading-snug truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                        {item.title}
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1 font-mono">
                        <span>⏱️ {item.duration}</span>
                        {isSelected && (
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            <span>يعرض الآن</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick Summary Card */}
            <div className="bg-[#12131f] border border-white/[0.06] p-3.5 rounded-2xl space-y-2 mt-3">
              <div className="flex items-center gap-1.5 text-amber-300 font-bold text-[11px]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>دورة العمل الكاملة في 3 خطوات:</span>
              </div>
              <ol className="text-[10px] text-slate-300 space-y-1 pr-3 list-decimal leading-relaxed">
                <li><strong>استخراج وتصفية:</strong> من فيسبوك والـ 24 منصة وصائد الإيميلات.</li>
                <li><strong>تواصل آمن:</strong> إرسال حملة واتساب مخصصة بفواصل 20 ثانية.</li>
                <li><strong>إغلاق الصفقات:</strong> إدارة مراحل الـ Pipeline في نظام الـ CRM.</li>
              </ol>
            </div>
          </div>

          {/* Interactive Screen Video Player on left side (md: 8 cols) */}
          <div className="md:col-span-8 bg-[#12131e] border border-white/[0.08] rounded-3xl p-3 md:p-5 space-y-3.5 flex flex-col justify-between">
            
            {/* SCREEN SIMULATION VIEWPORT */}
            <div className="space-y-3">
              <div className="relative min-h-[300px] md:min-h-[340px] rounded-2xl bg-[#07080d] border border-white/[0.12] overflow-hidden flex flex-col justify-between p-3 md:p-4 shadow-2xl">
                
                {/* Browser-like Mock Header */}
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-2 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                    <span className="text-slate-400 font-mono mr-2">Sales OS // {activeTutorial.category}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 font-mono font-bold">
                      خطوة {currentStep.stepNumber} من 4
                    </span>
                  </div>
                </div>

                {/* ANIMATED SIMULATED SCREEN CONTENT PER STEP */}
                <div className="flex-1 flex flex-col justify-center items-center py-3 relative">
                  
                  {/* ====== SCENARIO 1: FACEBOOK PROFILE ====== */}
                  {selectedTutorial === 0 && (
                    <div className="w-full max-w-lg space-y-2.5 animate-fadeIn">
                      {currentStep.stepNumber === 1 && (
                        <div className="bg-[#141624] border border-blue-500/40 p-4 rounded-2xl space-y-2 text-right">
                          <div className="flex items-center justify-between">
                            <span className="font-black text-white text-xs flex items-center gap-1.5">
                              <Facebook className="w-4 h-4 text-blue-400" />
                              <span>محرك استخراج البروفايلات السرية (15 حقلاً)</span>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">جاهز للعمل</span>
                          </div>
                          <p className="text-[11px] text-slate-300">يتم فحص خوارزميات فيسبوك وسحب الـ UID والهاتف والوظيفة والبريد والملاءة المالية.</p>
                        </div>
                      )}

                      {currentStep.stepNumber === 2 && (
                        <div className="bg-[#141624] border border-blue-500/40 p-4 rounded-2xl space-y-2.5 text-right">
                          <div className="text-xs font-bold text-slate-300">الكلمة المفتاحية والموقع:</div>
                          <div className="bg-black/60 border border-blue-500/40 p-2.5 rounded-xl flex items-center justify-between text-xs font-mono text-emerald-300">
                            <span>أطباء واستشاريين ومستثمري عقارات الإسكندرية</span>
                            <MousePointer className="w-4 h-4 text-white animate-bounce" />
                          </div>
                          <div className="flex gap-2 text-[10px]">
                            <span className="px-2 py-0.5 rounded bg-blue-600/30 text-blue-300">المدينة: الإسكندرية</span>
                            <span className="px-2 py-0.5 rounded bg-purple-600/30 text-purple-300">النوع: عملاء بملاءة مالية A+</span>
                          </div>
                        </div>
                      )}

                      {currentStep.stepNumber === 3 && (
                        <div className="bg-[#141624] border border-emerald-500/40 p-3.5 rounded-2xl space-y-2 text-right">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-white flex items-center gap-1">
                              <UserCheck className="w-4 h-4 text-emerald-400" />
                              <span>د. تامر البنا القاضي (استشاري جراحة قلب)</span>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">VIP Hot Lead 96%</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 bg-black/60 p-2.5 rounded-xl text-[10px] font-mono">
                            <div>📞 الهاتف: <span className="text-emerald-400 font-bold">+201099882233</span></div>
                            <div>📧 البريد: <span className="text-purple-300">tamer.banna@med.eg</span></div>
                            <div>🏛️ الجامعة: <span className="text-slate-300">الزمالة البريطانية للجراحة</span></div>
                            <div>💰 الملاءة: <span className="text-amber-300 font-bold">مرتفعة جداً (فئة A+)</span></div>
                          </div>
                        </div>
                      )}

                      {currentStep.stepNumber === 4 && (
                        <div className="bg-[#141624] border border-purple-500/40 p-4 rounded-2xl space-y-2 text-center">
                          <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                            <CheckCircle2 className="w-6 h-6" />
                          </div>
                          <div className="font-black text-white text-xs">تم تصدير العميل إلى CRM المبيعات بنجاح!</div>
                          <div className="text-[10px] text-slate-300">العميل متاح الآن في طابور المراجعة وجاهز لإرسال رسالة الواتساب وتحديد موعد المعاينة.</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ====== SCENARIO 2: PLATFORMS (OLX / BAYUT) ====== */}
                  {selectedTutorial === 1 && (
                    <div className="w-full max-w-lg space-y-2.5 animate-fadeIn">
                      {currentStep.stepNumber === 1 && (
                        <div className="bg-[#141624] border border-purple-500/40 p-4 rounded-2xl space-y-2 text-right">
                          <div className="flex items-center justify-between">
                            <span className="font-black text-white text-xs flex items-center gap-1.5">
                              <Globe2 className="w-4 h-4 text-purple-400" />
                              <span>المنصات الشاملة (24 موقعاً عقارياً ومبوباً)</span>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold text-[10px]">OLX, Haraj, Bayut</span>
                          </div>
                          <p className="text-[11px] text-slate-300">سحب بيانات المعلنين والشركات والأسعار والتقييمات من أوليكس وحراج وبيوت وعقار ماب.</p>
                        </div>
                      )}

                      {currentStep.stepNumber === 2 && (
                        <div className="bg-[#141624] border border-purple-500/40 p-4 rounded-2xl space-y-2 text-right">
                          <div className="text-xs font-bold text-slate-300">تحديد العقار والمدينة:</div>
                          <div className="bg-black/60 border border-purple-500/40 p-2.5 rounded-xl text-xs font-mono text-emerald-300 flex items-center justify-between">
                            <span>شقق وفلل تمليك - التجمع الخامس والقاهرة الجديدة</span>
                            <MousePointer className="w-4 h-4 text-white animate-bounce" />
                          </div>
                        </div>
                      )}

                      {currentStep.stepNumber === 3 && (
                        <div className="bg-[#141624] border border-emerald-500/40 p-3.5 rounded-2xl space-y-2 text-right">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-white flex items-center gap-1">
                              <Building2 className="w-4 h-4 text-amber-300" />
                              <span>مؤسسة الصاوي للتطوير العقاري (OLX)</span>
                            </span>
                            <span className="text-amber-300 font-bold text-[10px]">⭐ 4.9 (140 تقييم)</span>
                          </div>
                          <div className="bg-black/60 p-2 rounded-xl text-[10px] font-mono grid grid-cols-2 gap-1.5">
                            <div>📞 هاتف المالك: <span className="text-emerald-400 font-bold">01013917789</span></div>
                            <div>💵 السعر: <span className="text-purple-300 font-bold">3,750,000 ج.م</span></div>
                            <div>📍 الموقع: <span className="text-slate-300">شقة 190م - النرجس عمارات</span></div>
                            <div>🔗 الرابط: <span className="text-blue-400">olx.com.eg/ad/98231</span></div>
                          </div>
                        </div>
                      )}

                      {currentStep.stepNumber === 4 && (
                        <div className="bg-[#141624] border border-emerald-500/40 p-4 rounded-2xl space-y-2 text-center">
                          <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                            <Download className="w-6 h-6" />
                          </div>
                          <div className="font-black text-white text-xs">تم تصدير ملف Excel وتصدير العميل للـ CRM!</div>
                          <div className="text-[10px] text-slate-300">الملف يحتوي على جميع الأرقام والأسعار وروابط الإعلانات جاهز للمبيعات.</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ====== SCENARIO 3: WHATSAPP CAMPAIGN ====== */}
                  {selectedTutorial === 2 && (
                    <div className="w-full max-w-lg space-y-2.5 animate-fadeIn">
                      {currentStep.stepNumber === 1 && (
                        <div className="bg-[#141624] border border-emerald-500/40 p-4 rounded-2xl space-y-2 text-right">
                          <div className="flex items-center justify-between text-xs font-bold text-white">
                            <span className="flex items-center gap-1.5 text-emerald-400">
                              <MessageSquare className="w-4 h-4" />
                              <span>منظومة واتساب الذكية والحماية من الحظر</span>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px]">قائمة جاهزة: 45 رقماً</span>
                          </div>
                          <p className="text-[11px] text-slate-300">اختيار العملاء المستهدفين المستخرجين من فيسبوك والمنصات.</p>
                        </div>
                      )}

                      {currentStep.stepNumber === 2 && (
                        <div className="bg-[#141624] border border-emerald-500/40 p-3.5 rounded-2xl space-y-2 text-right">
                          <div className="text-[11px] font-bold text-slate-300">قالب الرسالة المخصص بالمتغيرات:</div>
                          <div className="bg-black/60 p-2.5 rounded-xl text-[11px] text-emerald-300 leading-relaxed border border-emerald-500/30">
                            "أهلاً بحضرتك دكتور <strong className="text-amber-300">{'{name}'}</strong>، بخصوص اهتمامكم بمشروع <strong className="text-amber-300">{'{project}'}</strong>، متاح وحدات استلام فوري بأنظمة سداد حتى 5 سنوات..."
                          </div>
                        </div>
                      )}

                      {currentStep.stepNumber === 3 && (
                        <div className="bg-[#141624] border border-amber-500/40 p-3.5 rounded-2xl space-y-2 text-right">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-white flex items-center gap-1.5">
                              <ShieldCheck className="w-4 h-4 text-amber-400" />
                              <span>الفاصل الزمني الآمن لمنع الحظر (Anti-Ban)</span>
                            </span>
                            <span className="px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px]">مضبوط على 20 ثانية</span>
                          </div>
                          <p className="text-[10px] text-slate-300">يضمن محاكاة السلوك البشري الطبيعي وحماية شريحة الواتساب تماماً.</p>
                        </div>
                      )}

                      {currentStep.stepNumber === 4 && (
                        <div className="bg-[#141624] border border-emerald-500/40 p-4 rounded-2xl space-y-2 text-center">
                          <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                            <Send className="w-6 h-6" />
                          </div>
                          <div className="font-black text-white text-xs">تم إطلاق الحملة وتسليم الرسائل بنجاح ✓✓</div>
                          <div className="text-[10px] text-emerald-300 font-mono">معدل التسليم: 100% | معدل فتح الرسائل: 88%</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ====== SCENARIO 4: CRM PIPELINE ====== */}
                  {selectedTutorial === 3 && (
                    <div className="w-full max-w-lg space-y-2.5 animate-fadeIn">
                      {currentStep.stepNumber === 1 && (
                        <div className="bg-[#141624] border border-indigo-500/40 p-4 rounded-2xl space-y-2 text-right">
                          <div className="flex items-center justify-between text-xs font-bold text-white">
                            <span className="flex items-center gap-1.5 text-indigo-400">
                              <Layers className="w-4 h-4" />
                              <span>عمود 1: عملاء جدد (New Leads)</span>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px]">استلام فوري</span>
                          </div>
                          <div className="bg-black/60 p-2 rounded-xl text-[11px] text-slate-200">
                            العميل: <strong>م. أحمد عبد الرازق</strong> - مهتم بشقة في لوران (2.8M)
                          </div>
                        </div>
                      )}

                      {currentStep.stepNumber === 2 && (
                        <div className="bg-[#141624] border border-indigo-500/40 p-4 rounded-2xl space-y-2 text-right">
                          <div className="text-xs font-bold text-slate-300">إسناد العميل لفريق المبيعات:</div>
                          <div className="bg-black/60 p-2.5 rounded-xl text-xs text-indigo-300 flex items-center justify-between">
                            <span>مسؤول المبيعات: <strong>كريم طارق (Senior Advisor)</strong></span>
                            <Check className="w-4 h-4 text-emerald-400" />
                          </div>
                        </div>
                      )}

                      {currentStep.stepNumber === 3 && (
                        <div className="bg-[#141624] border border-amber-500/40 p-4 rounded-2xl space-y-2 text-right">
                          <div className="flex items-center justify-between text-xs font-bold text-white">
                            <span className="flex items-center gap-1.5 text-amber-400">
                              <Calendar className="w-4 h-4" />
                              <span>عمود 3: تم تحديد موعد المعاينة (Meeting)</span>
                            </span>
                          </div>
                          <div className="bg-black/60 p-2 rounded-xl text-[11px] text-amber-300">
                            موعد المعاينة: يوم الجمعة القادمة الساعة 4 عصراً بموقع المشروع.
                          </div>
                        </div>
                      )}

                      {currentStep.stepNumber === 4 && (
                        <div className="bg-[#141624] border border-emerald-500/40 p-4 rounded-2xl space-y-2 text-center">
                          <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                            <TrendingUp className="w-6 h-6" />
                          </div>
                          <div className="font-black text-white text-xs">تم إغلاق الصفقة بنجاح بقيمة 2,800,000 ج.م 🏆</div>
                          <div className="text-[10px] text-slate-300">تم تسجيل العمولة وإيداع العقد في سجل النجاحات.</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ====== SCENARIO 5: EMAIL HUNTER ====== */}
                  {selectedTutorial === 4 && (
                    <div className="w-full max-w-lg space-y-2.5 animate-fadeIn">
                      {currentStep.stepNumber === 1 && (
                        <div className="bg-[#141624] border border-pink-500/40 p-4 rounded-2xl space-y-2 text-right">
                          <div className="flex items-center justify-between text-xs font-bold text-white">
                            <span className="flex items-center gap-1.5 text-pink-400">
                              <Mail className="w-4 h-4" />
                              <span>صائد الإيميلات و Google Dorking</span>
                            </span>
                            <span className="px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 text-[10px]">Google & Bing</span>
                          </div>
                          <p className="text-[11px] text-slate-300">صيد إيميلات الشركات والمديرين عبر محركات البحث العالمية.</p>
                        </div>
                      )}

                      {currentStep.stepNumber === 2 && (
                        <div className="bg-[#141624] border border-pink-500/40 p-4 rounded-2xl space-y-2 text-right">
                          <div className="text-xs font-bold text-slate-300">النشاط التجاري المستهدف:</div>
                          <div className="bg-black/60 p-2.5 rounded-xl text-xs font-mono text-emerald-300 flex items-center justify-between">
                            <span>شركات مقاولات واستثمار عقاري وتشطيبات</span>
                            <MousePointer className="w-4 h-4 text-white animate-bounce" />
                          </div>
                        </div>
                      )}

                      {currentStep.stepNumber === 3 && (
                        <div className="bg-[#141624] border border-emerald-500/40 p-3.5 rounded-2xl space-y-2 text-right">
                          <div className="text-xs font-bold text-white">الإيميلات وأرقام الهواتف المستخرجة:</div>
                          <div className="bg-black/60 p-2 rounded-xl text-[10px] font-mono space-y-1">
                            <div className="flex justify-between">
                              <span className="text-emerald-400">ceo@sawy-constructions.com</span>
                              <span className="text-slate-300">01223344556</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-emerald-400">sales@andalus-decor.com</span>
                              <span className="text-slate-300">01099887766</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {currentStep.stepNumber === 4 && (
                        <div className="bg-[#141624] border border-emerald-500/40 p-4 rounded-2xl space-y-2 text-center">
                          <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/40">
                            <CheckCircle2 className="w-6 h-6" />
                          </div>
                          <div className="font-black text-white text-xs">تم تصدير الإيميلات بنجاح لإطلاق الحملات البريدية!</div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Floating Action Callout Box */}
                  <div className="absolute bottom-2 right-2 left-2 bg-black/85 backdrop-blur-md p-2 rounded-xl border border-white/10 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1.5 text-slate-200 truncate">
                      <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse"></span>
                      <strong className="text-purple-300">{currentStep.title}:</strong>
                      <span className="text-slate-300 truncate">{currentStep.actionText}</span>
                    </div>
                  </div>
                </div>

                {/* BOTTOM PLAYER TIMELINE & CONTROLS */}
                <div className="space-y-1.5 pt-1.5 border-t border-white/[0.08]">
                  {/* Progress scrubber bar */}
                  <div 
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const clickX = e.clientX - rect.left;
                      const ratio = clickX / rect.width;
                      setCurrentTime(Math.floor(ratio * totalSec));
                    }}
                    className="h-1.5 w-full bg-white/[0.1] rounded-full overflow-hidden cursor-pointer relative group"
                  >
                    <div 
                      className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-400 transition-all duration-200"
                      style={{ width: `${progressPercent}%` }}
                    ></div>
                  </div>

                  {/* Player Controls Buttons */}
                  <div className="flex items-center justify-between text-white text-[11px]">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="p-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white cursor-pointer transition-all"
                        title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <PlayCircle className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={handleReplay}
                        className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 cursor-pointer"
                        title="إعادة تشغيل الفيديو من البداية"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          const nextSpeed = playbackSpeed === 1 ? 1.5 : playbackSpeed === 1.5 ? 2 : 1;
                          setPlaybackSpeed(nextSpeed);
                        }}
                        className="px-2 py-0.5 rounded bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 font-mono text-[10px] cursor-pointer font-bold"
                        title="سرعة التشغيل"
                      >
                        {playbackSpeed}x
                      </button>

                      <button
                        onClick={() => {
                          setIsVoiceMuted(!isVoiceMuted);
                          if (!isVoiceMuted && 'speechSynthesis' in window) {
                            window.speechSynthesis.cancel();
                          }
                        }}
                        className={`p-1.5 rounded-lg text-xs cursor-pointer flex items-center gap-1 ${
                          !isVoiceMuted ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400 bg-white/[0.05]'
                        }`}
                        title={isVoiceMuted ? 'تشغيل الصوت والشرح العربي' : 'كتم الصوت'}
                      >
                        {!isVoiceMuted ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                        <span className="text-[10px]">{!isVoiceMuted ? 'الصوت العربي مفعّل' : 'مكتوم'}</span>
                      </button>
                    </div>

                    <div className="font-mono text-[10px] text-slate-400">
                      00:{currentTime < 10 ? `0${currentTime}` : currentTime} / 00:{totalSec}
                    </div>
                  </div>
                </div>
              </div>

              {/* 4 Interactive Step Jump Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {activeTutorial.steps.map((st, i) => {
                  const isCurrent = activeStepIndex === i;
                  return (
                    <button
                      key={st.stepNumber}
                      onClick={() => handleJumpToStep(st.timeSec)}
                      className={`p-2.5 rounded-xl text-right transition-all cursor-pointer border ${
                        isCurrent
                          ? 'bg-purple-600/30 border-purple-500 text-white shadow-md'
                          : 'bg-[#161724] hover:bg-[#1c1e2f] border-white/[0.05] text-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold mb-0.5">
                        <span className={isCurrent ? 'text-purple-300' : 'text-slate-400'}>خطوة {st.stepNumber}</span>
                        {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></span>}
                      </div>
                      <div className="font-black text-[11px] truncate">{st.title}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Actions Bar */}
            <div className="pt-3 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-slate-300 text-xs flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                <span>شاهدت المثال؟ اضغط للذهاب وتطبيق الخطوات عملياً فوراً.</span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={handleGoToToolDirectly}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-600 hover:from-purple-500 hover:to-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(147,51,234,0.5)] transition-all cursor-pointer"
                >
                  <Zap className="w-4 h-4 text-amber-300" />
                  <span>فتح هذه الأداة وتطبيق الخطوات عملياً الآن</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
