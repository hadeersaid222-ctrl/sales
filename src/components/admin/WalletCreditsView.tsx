import React from 'react';
import { Wallet, Coins, ArrowUpRight, Plus, CreditCard, History, ShieldCheck } from 'lucide-react';

interface WalletCreditsViewProps {
  onOpenRechargeModal: () => void;
  creditsCount: number;
}

export const WalletCreditsView: React.FC<WalletCreditsViewProps> = ({
  onOpenRechargeModal,
  creditsCount
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f1017] border border-white/[0.08] p-6 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-pink-600/20 border border-pink-500/30 text-pink-400">
            <Wallet className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">المحفظة ورصيد النقاط (Wallet & Points)</h2>
            <p className="text-xs text-[#94a3b8]">متابعة رصيد استخراج البيانات، رسائل WhatsApp، وسجل العمليات المالية.</p>
          </div>
        </div>

        <button
          onClick={onOpenRechargeModal}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs flex items-center gap-2 shadow-lg transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>شحن رصيد إضافي</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#0f1017] border border-purple-500/30 rounded-3xl p-6 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#94a3b8]">
            <span>الرصيد المتاح حالياً</span>
            <Coins className="w-5 h-5 text-purple-400" />
          </div>
          <div className="text-3xl font-black text-white font-mono">{creditsCount} <span className="text-sm font-bold text-purple-400">نقطة</span></div>
          <p className="text-[10px] text-slate-400">تكفي لإرسال 3,200 رسالة WhatsApp أو سحب 15,000 عميل.</p>
        </div>

        <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#94a3b8]">
            <span>النقاط المستهلكة هذا الشهر</span>
            <History className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="text-3xl font-black text-emerald-400 font-mono">1,840 <span className="text-sm font-bold text-slate-400">نقطة</span></div>
          <p className="text-[10px] text-slate-400">تم استهلاكها في حملات عقارات لوران وسموحة.</p>
        </div>

        <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#94a3b8]">
            <span>نوع الاشتراك النشط</span>
            <CreditCard className="w-5 h-5 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-300">Growth VIP 👑</div>
          <p className="text-[10px] text-emerald-400">صلاحية غير محدودة حتى 2028-01-19.</p>
        </div>
      </div>
    </div>
  );
};
