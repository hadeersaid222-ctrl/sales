import React, { useState } from 'react';
import { X, Gem, CheckCircle2, ShieldCheck, Zap, CreditCard, Plus } from 'lucide-react';

interface RechargeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddCredits: (amount: number) => void;
  currentCredits: number;
}

export const RechargeModal: React.FC<RechargeModalProps> = ({
  isOpen,
  onClose,
  onAddCredits,
  currentCredits
}) => {
  const [selectedPack, setSelectedPack] = useState<number>(1000);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const packages = [
    { points: 500, price: '250 ج.م', popular: false },
    { points: 1000, price: '450 ج.م', popular: true, bonus: '+150 نقطة مجانية' },
    { points: 3000, price: '1,100 ج.م', popular: false, bonus: '+600 نقطة مجانية' }
  ];

  const handleRecharge = () => {
    onAddCredits(selectedPack);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#0f1017] border border-white/[0.1] rounded-3xl w-full max-w-xl overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-white/[0.08] flex items-center justify-between bg-[#12131b]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-purple-600/20 text-purple-400 border border-purple-500/30">
              <Gem className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">شحن رصيد ونقاط المنظومة</h3>
              <p className="text-xs text-[#94a3b8]">الرصيد الحالي: {currentCredits} نقطة</p>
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
        <div className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {packages.map((pkg) => (
              <button
                key={pkg.points}
                onClick={() => setSelectedPack(pkg.points)}
                className={`p-4 rounded-2xl text-center flex flex-col justify-between transition-all cursor-pointer relative ${
                  selectedPack === pkg.points
                    ? 'bg-purple-950/60 border-2 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                    : 'bg-[#14151e] border border-white/[0.06] hover:border-white/[0.15]'
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-purple-600 text-white text-[9px] font-black">
                    الأكثر طلباً
                  </span>
                )}
                <div>
                  <div className="text-lg font-black text-white font-mono">{pkg.points}</div>
                  <div className="text-[10px] text-[#94a3b8]">نقطة عمليات</div>
                  {pkg.bonus && (
                    <div className="text-[9px] text-emerald-400 font-bold mt-1">{pkg.bonus}</div>
                  )}
                </div>
                <div className="mt-3 pt-2 border-t border-white/[0.05] text-xs font-black text-purple-300">
                  {pkg.price}
                </div>
              </button>
            ))}
          </div>

          <div className="bg-[#161722] p-3.5 rounded-2xl space-y-1 text-slate-300 text-[11px] border border-white/[0.05]">
            <div className="font-bold text-white flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>طرق الدفع الفورية المتاحة في مصر:</span>
            </div>
            <p className="text-slate-400 text-[10px]">فودافون كاش / إنستاباي InstaPay / فيزا وماستركارد / ميزة.</p>
          </div>

          {isSuccess && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>تم شحن الرصيد بنجاح وإيداع النقاط في محفظتك!</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/[0.08] bg-[#12131b] flex items-center justify-between">
          <span className="text-xs text-[#94a3b8]">تفعيل فوري لجميع القنوات</span>
          <button
            onClick={handleRecharge}
            className="px-6 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg transition-all cursor-pointer"
          >
            تأكيد الشحن الفوري
          </button>
        </div>
      </div>
    </div>
  );
};
