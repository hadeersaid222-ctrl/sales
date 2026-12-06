import React from 'react';
import { X, Crown, Calendar, CheckCircle2, ShieldCheck, Zap, Sparkles } from 'lucide-react';

interface PlanDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PlanDetailsModal: React.FC<PlanDetailsModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0f1017] border border-white/[0.1] rounded-3xl w-full max-w-2xl overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-white/[0.08] flex items-center justify-between bg-[#12131b]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-purple-600/20 text-amber-400 border border-purple-500/30">
              <Crown className="w-6 h-6 fill-amber-400" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">تفاصيل باقة Growth VIP</h3>
              <p className="text-xs text-[#94a3b8]">حساب المشترك: Mostafa Salem (مفعل بالكامل)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs">
          {/* Plan Highlights Box */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-900/30 via-indigo-900/20 to-blue-900/30 border border-purple-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="text-sm font-black text-white flex items-center gap-2">
                <span>باقة Growth الاحترافية السنوية</span>
                <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px]">مفعلة</span>
              </div>
              <p className="text-[#94a3b8] text-xs mt-1">تتيح الوصول غير المحدود لجميع روبوتات وسكربتات الاستخراج والأتمتة.</p>
            </div>
            <div className="text-right sm:text-left bg-black/40 px-3.5 py-2 rounded-xl border border-white/[0.08]">
              <div className="text-[10px] text-[#94a3b8]">تاريخ انتهاء الصلاحية:</div>
              <div className="text-emerald-400 font-mono font-black text-xs">2028-01-19</div>
            </div>
          </div>

          {/* Features Checklist */}
          <div className="space-y-3">
            <h4 className="font-black text-white text-xs">المميزات والموارد المشمولة بالباقة:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-200">
              <div className="p-3 rounded-xl bg-[#161722] border border-white/[0.05] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>سحب غير محدود لتعليقات فيسبوك وإنستجرام</span>
              </div>
              <div className="p-3 rounded-xl bg-[#161722] border border-white/[0.05] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>إرسال WhatsApp جماعي مبرمج مع حماية الحظر</span>
              </div>
              <div className="p-3 rounded-xl bg-[#161722] border border-white/[0.05] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>استخراج الشركات والأنشطة من Google Maps</span>
              </div>
              <div className="p-3 rounded-xl bg-[#161722] border border-white/[0.05] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>دعم حتى 8 مستشاري مبيعات وتوزيع آلي</span>
              </div>
              <div className="p-3 rounded-xl bg-[#161722] border border-white/[0.05] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>مساعد الذكاء الاصطناعي لتحليل وصياغة الردود</span>
              </div>
              <div className="p-3 rounded-xl bg-[#161722] border border-white/[0.05] flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>واجهات API مفتوحة وربط Webhook فوري</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/[0.08] bg-[#12131b] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] text-white font-bold text-xs transition-all cursor-pointer"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
