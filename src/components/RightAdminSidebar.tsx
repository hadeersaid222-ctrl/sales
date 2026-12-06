import React from 'react';
import { 
  Settings2, 
  FolderKanban, 
  Contact2, 
  MessageSquareText, 
  Users, 
  Wallet, 
  Package, 
  Code2,
  ChevronLeft
} from 'lucide-react';
import { ActiveView } from '../types';

interface RightAdminSidebarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  totalLeadsCount: number;
}

export const RightAdminSidebar: React.FC<RightAdminSidebarProps> = ({
  activeView,
  setActiveView,
  totalLeadsCount
}) => {
  const adminItems = [
    {
      id: 'admin_files' as ActiveView,
      name: 'الملفات',
      icon: FolderKanban,
      color: 'text-cyan-400',
      activeColor: 'bg-cyan-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
    },
    {
      id: 'admin_contacts' as ActiveView,
      name: 'جهات الاتصال',
      icon: Contact2,
      color: 'text-emerald-400',
      activeColor: 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]',
      count: totalLeadsCount
    },
    {
      id: 'admin_content' as ActiveView,
      name: 'المحتوى',
      icon: MessageSquareText,
      color: 'text-amber-400',
      activeColor: 'bg-amber-600 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]'
    },
    {
      id: 'admin_accounts' as ActiveView,
      name: 'الحسابات',
      icon: Users,
      color: 'text-indigo-400',
      activeColor: 'bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]'
    },
    {
      id: 'admin_wallet' as ActiveView,
      name: 'المحفظة',
      icon: Wallet,
      color: 'text-pink-400',
      activeColor: 'bg-pink-600 text-white shadow-[0_0_15px_rgba(236,72,153,0.4)]'
    },
    {
      id: 'admin_products' as ActiveView,
      name: 'الباقات والخدمات',
      icon: Package,
      color: 'text-cyan-400',
      activeColor: 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
    },
    {
      id: 'admin_developers' as ActiveView,
      name: 'المطورين',
      icon: Code2,
      color: 'text-amber-300',
      activeColor: 'bg-amber-600 text-white shadow-[0_0_15px_rgba(245,158,11,0.4)]'
    }
  ];

  return (
    <aside className="w-20 md:w-24 bg-[#0a0c13] border-l border-white/[0.08] flex flex-col items-center py-4 select-none shrink-0 z-20">
      {/* Admin Menu Header */}
      <div className="flex flex-col items-center gap-1.5 mb-6 text-center">
        <div className="w-9 h-9 rounded-2xl bg-cyan-600/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.2)]">
          <Settings2 className="w-4 h-4" />
        </div>
        <span className="text-[11px] font-black text-cyan-300">قائمة الإدارة</span>
      </div>

      {/* Vertical Admin Items Stack */}
      <div className="flex flex-col items-center gap-3 w-full px-2">
        {adminItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full py-2.5 px-1 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all group cursor-pointer relative ${
                isActive
                  ? item.activeColor
                  : 'bg-[#12131b] hover:bg-[#181a24] text-[#94a3b8] border border-white/[0.05] hover:border-white/[0.12]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : item.color}`} />
                {item.count !== undefined && !isActive && (
                  <span className="absolute -top-1.5 -right-2 bg-emerald-500 text-white text-[8px] font-black px-1 rounded-full">
                    {item.count}
                  </span>
                )}
              </div>
              <span className={`text-[10px] sm:text-[11px] font-black tracking-tight ${isActive ? 'text-white' : 'text-slate-300'}`}>
                {item.name}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
