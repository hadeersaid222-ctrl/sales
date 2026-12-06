import React from 'react';
import { 
  Search, 
  PlusCircle, 
  UploadCloud, 
  CheckCircle2, 
  Sparkles
} from 'lucide-react';

interface HeaderProps {
  onOpenImportModal: () => void;
  onOpenNewLeadModal: () => void;
  onOpenAIModal: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeLeadsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenImportModal,
  onOpenNewLeadModal,
  onOpenAIModal,
  searchQuery,
  setSearchQuery,
  activeLeadsCount
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#0f1014]/90 backdrop-blur-md border-b border-white/[0.08] px-6 py-3.5 flex items-center justify-between transition-all">
      {/* Left side: Search & Quick Actions */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative w-full">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748b]" />
          <input
            type="text"
            placeholder="ابحث بالاسم، رقم الهاتف، المحافظة، أو الاهتمام..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl pr-10 pl-4 py-2 text-xs text-slate-100 placeholder-[#64748b] focus:outline-none focus:border-[#2a6df2] focus:ring-1 focus:ring-[#2a6df2] transition-all"
          />
        </div>
      </div>

      {/* Center / Status Indicator */}
      <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        <span>قناة WhatsApp متصلة وجاهزة</span>
      </div>

      {/* Right side: Action Buttons & Profile */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenAIModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2a6df2]/15 hover:bg-[#2a6df2]/25 border border-[#2a6df2]/30 text-[#5b92f7] text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          title="توليد رسائل تسويقية ذكية"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#5b92f7]" />
          <span className="hidden sm:inline">صانع رسائل المبيعات</span>
        </button>

        <button
          onClick={onOpenImportModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#16171d] hover:bg-[#20222a] border border-white/[0.08] text-slate-200 text-xs font-semibold transition-all cursor-pointer"
        >
          <UploadCloud className="w-4 h-4 text-[#5b92f7]" />
          <span>استيراد داتا / Webhook</span>
        </button>

        <button
          onClick={onOpenNewLeadModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] text-white text-xs font-bold shadow-[0_0_15px_rgba(42,109,242,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>إضافة عميل مهتم</span>
        </button>

        <div className="h-6 w-px bg-white/[0.08] mx-1"></div>

        {/* User Profile avatar */}
        <div className="flex items-center gap-2.5 pr-2">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
              alt="Mostafa Salem"
              className="w-9 h-9 rounded-xl object-cover border border-[#2a6df2]/40"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-[#0f1014] rounded-full"></span>
          </div>
          <div className="hidden lg:block text-right">
            <div className="text-xs font-bold text-slate-200">مصطفى سالم</div>
            <div className="text-[10px] text-[#5b92f7]">مدير المبيعات (Admin)</div>
          </div>
        </div>
      </div>
    </header>
  );
};
