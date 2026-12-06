import React from 'react';
import { 
  LayoutDashboard, 
  Target, 
  Users, 
  Send, 
  KanbanSquare, 
  Layers, 
  Sparkles, 
  Settings, 
  ShieldCheck,
  Zap
} from 'lucide-react';

export type NavTab = 
  | 'overview' 
  | 'review_queue' 
  | 'leads' 
  | 'campaigns' 
  | 'pipeline' 
  | 'audiences' 
  | 'ai_assistant' 
  | 'meta_settings';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  reviewQueueCount: number;
  totalLeadsCount: number;
  activeCampaignsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  reviewQueueCount,
  totalLeadsCount,
  activeCampaignsCount
}) => {
  const menuItems = [
    {
      id: 'overview' as NavTab,
      label: 'نظرة عامة والتحليلات',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'review_queue' as NavTab,
      label: 'طابور المراجعة والفرص',
      icon: Target,
      badge: reviewQueueCount > 0 ? `${reviewQueueCount} جديد` : null,
      badgeColor: 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
    },
    {
      id: 'leads' as NavTab,
      label: 'قاعدة العملاء المتفاعلين',
      icon: Users,
      badge: totalLeadsCount.toString(),
      badgeColor: 'bg-[#2a6df2]/20 text-[#5b92f7] border border-[#2a6df2]/30'
    },
    {
      id: 'campaigns' as NavTab,
      label: 'حملات ومتابعة WhatsApp',
      icon: Send,
      badge: activeCampaignsCount > 0 ? `${activeCampaignsCount} نشطة` : null,
      badgeColor: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
    },
    {
      id: 'pipeline' as NavTab,
      label: 'خط سير الصفقات (Pipeline)',
      icon: KanbanSquare,
      badge: null
    },
    {
      id: 'audiences' as NavTab,
      label: 'قوائم وتصنيفات الجمهور',
      icon: Layers,
      badge: null
    },
    {
      id: 'ai_assistant' as NavTab,
      label: 'صانع نصوص المبيعات (AI)',
      icon: Sparkles,
      badge: 'PRO',
      badgeColor: 'bg-[#2a6df2] text-white font-black text-[9px] shadow-[0_0_8px_rgba(42,109,242,0.5)]'
    },
    {
      id: 'meta_settings' as NavTab,
      label: 'مصادر Meta والامتثال',
      icon: Settings,
      badge: null
    }
  ];

  return (
    <aside className="w-72 bg-[#0f1014] border-l border-white/[0.08] flex flex-col justify-between shrink-0 h-screen sticky top-0 select-none z-20">
      {/* Brand logo & workspace info */}
      <div>
        <div className="p-5 border-b border-white/[0.08] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2a6df2] flex items-center justify-center font-black text-white text-lg shadow-[0_0_20px_rgba(42,109,242,0.4)]">
            <Zap className="w-5 h-5 fill-white text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-white">Sales OS</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#2a6df2]/15 text-[#5b92f7] font-bold border border-[#2a6df2]/30">v2.5</span>
            </div>
            <div className="text-[11px] text-[#94a3b8] font-medium">نظام إعادة استهداف العملاء</div>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="p-3 space-y-1.5">
          <div className="text-[11px] font-bold text-[#64748b] px-3 pt-2 pb-1 uppercase tracking-wider">
            القائمة الرئيسية
          </div>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 group cursor-pointer ${
                  isActive
                    ? 'bg-[#2a6df2]/15 text-white border border-[#2a6df2]/40 shadow-[0_0_15px_rgba(42,109,242,0.25)]'
                    : 'text-[#94a3b8] hover:text-white hover:bg-[#16171d]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg transition-colors ${
                    isActive ? 'bg-[#2a6df2] text-white shadow-sm' : 'text-[#94a3b8] group-hover:text-[#5b92f7] group-hover:bg-[#16171d]'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${item.badgeColor || 'bg-[#16171d] text-[#94a3b8]'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / Compliance status banner */}
      <div className="p-4 m-3 rounded-2xl bg-[#16171d] border border-white/[0.08] space-y-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-slate-200">الامتثال والمصادر القانونية</span>
        </div>
        <p className="text-[11px] text-[#94a3b8] leading-relaxed">
          جمع وتصنيف ومتابعة عبر مصادر Meta الرسمية واستيراد CSV المعتمد بموافقة العملاء (Opt-in).
        </p>
        <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-[10px] text-[#64748b]">
          <span>دعم المحافظات والخليج</span>
          <span className="text-emerald-400 font-bold">100% متوافق</span>
        </div>
      </div>
    </aside>
  );
};
