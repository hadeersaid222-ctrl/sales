import React from 'react';
import { 
  Wrench, 
  Bot,
  Facebook, 
  MessageSquare, 
  Instagram, 
  Send, 
  Globe, 
  BriefcaseBusiness,
  Layers,
  Sparkles,
  Globe2,
  Mail,
  MapPin,
  CalendarClock,
  Lightbulb,
  Lock,
  Zap
} from 'lucide-react';
import { ActiveView } from '../types';

interface LeftToolsSidebarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
}

export const LeftToolsSidebar: React.FC<LeftToolsSidebarProps> = ({
  activeView,
  setActiveView
}) => {
  const tools = [
    {
      id: 'login_portal' as ActiveView,
      name: 'صفحة التعريف والدخول',
      icon: Lock,
      color: 'text-amber-400',
      bgGlow: 'hover:bg-amber-500/10 group-hover:text-amber-300',
      activeColor: 'bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 text-white font-black shadow-[0_0_20px_rgba(245,158,11,0.5)]',
      badge: 'اللوجن 🔐'
    },
    {
      id: 'tool_autopilot' as ActiveView,
      name: 'جلب تلقائي',
      icon: Zap,
      color: 'text-emerald-400',
      bgGlow: 'hover:bg-emerald-500/10 group-hover:text-emerald-300',
      activeColor: 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 text-white font-black shadow-[0_0_20px_rgba(16,185,129,0.5)]',
      badge: 'Auto-Pilot ⚡'
    },
    {
      id: 'tool_excel_reminders' as ActiveView,
      name: 'منبه شيتات الإكسيل',
      icon: CalendarClock,
      color: 'text-amber-400',
      bgGlow: 'hover:bg-amber-500/10 group-hover:text-amber-300',
      activeColor: 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-black font-black shadow-[0_0_20px_rgba(245,158,11,0.5)]',
      badge: 'مواعيد 🔔'
    },
    {
      id: 'tool_bot_x' as ActiveView,
      name: 'Bot X & RBM',
      icon: Bot,
      color: 'text-indigo-400',
      bgGlow: 'hover:bg-indigo-500/10 group-hover:text-indigo-300',
      activeColor: 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-[0_0_20px_rgba(99,102,241,0.5)]',
      badge: 'RBM + Wzila'
    },
    {
      id: 'tool_facebook' as ActiveView,
      name: 'فيسبوك',
      icon: Facebook,
      color: 'text-blue-500',
      bgGlow: 'hover:bg-blue-500/10 group-hover:text-blue-400',
      activeColor: 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]',
      badge: 'Scraper'
    },
    {
      id: 'tool_google' as ActiveView,
      name: 'خرائط Google',
      icon: MapPin,
      color: 'text-emerald-400',
      bgGlow: 'hover:bg-emerald-500/10 group-hover:text-emerald-300',
      activeColor: 'bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]',
      badge: 'Excel 📊'
    },
    {
      id: 'tool_platforms' as ActiveView,
      name: 'المنصات',
      icon: Globe2,
      color: 'text-purple-400',
      bgGlow: 'hover:bg-purple-500/10 group-hover:text-purple-300',
      activeColor: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]',
      badge: '24 موقع'
    },
    {
      id: 'tool_email_hunter' as ActiveView,
      name: 'صائد الإيميل',
      icon: Mail,
      color: 'text-pink-400',
      bgGlow: 'hover:bg-pink-500/10 group-hover:text-pink-300',
      activeColor: 'bg-gradient-to-r from-pink-600 to-rose-600 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]',
      badge: 'Dorking'
    },
    {
      id: 'tool_b2b_email_outreach' as ActiveView,
      name: 'عروض الإيميل',
      icon: Send,
      color: 'text-cyan-400',
      bgGlow: 'hover:bg-cyan-500/10 group-hover:text-cyan-300',
      activeColor: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-[0_0_20px_rgba(79,70,229,0.5)]',
      badge: 'Drip B2B'
    },
    {
      id: 'tool_whatsapp' as ActiveView,
      name: 'واتساب',
      icon: MessageSquare,
      color: 'text-emerald-500',
      bgGlow: 'hover:bg-emerald-500/10 group-hover:text-emerald-400',
      activeColor: 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]',
      badge: 'Auto'
    },
    {
      id: 'tool_instagram' as ActiveView,
      name: 'إنستجرام',
      icon: Instagram,
      color: 'text-pink-500',
      bgGlow: 'hover:bg-pink-500/10 group-hover:text-pink-400',
      activeColor: 'bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white shadow-[0_0_15px_rgba(219,39,119,0.4)]',
      badge: 'DMs'
    },
    {
      id: 'tool_telegram' as ActiveView,
      name: 'تليجرام',
      icon: Send,
      color: 'text-sky-400',
      bgGlow: 'hover:bg-sky-500/10 group-hover:text-sky-300',
      activeColor: 'bg-sky-500 text-white shadow-[0_0_15px_rgba(14,165,233,0.4)]',
      badge: 'Bot'
    },
    {
      id: 'tool_business' as ActiveView,
      name: 'بيانات الشركات',
      icon: BriefcaseBusiness,
      color: 'text-cyan-400',
      bgGlow: 'hover:bg-cyan-500/10 group-hover:text-cyan-300',
      activeColor: 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]',
      badge: 'Data Hub'
    },
    {
      id: 'tool_marketing_ideas' as ActiveView,
      name: 'أفكار الماركتينج',
      icon: Lightbulb,
      color: 'text-amber-400',
      bgGlow: 'hover:bg-amber-500/10 group-hover:text-amber-300',
      activeColor: 'bg-gradient-to-r from-amber-500 via-orange-600 to-purple-600 text-white font-black shadow-[0_0_20px_rgba(245,158,11,0.5)]',
      badge: 'SEO + GEO 💡'
    }
  ];

  return (
    <aside className="w-20 md:w-24 bg-[#0a0c13] border-r border-white/[0.08] flex flex-col items-center py-4 select-none shrink-0 z-20">
      {/* Tools Menu Header */}
      <div className="flex flex-col items-center gap-1.5 mb-6 text-center">
        <div className="w-9 h-9 rounded-2xl bg-purple-600/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.2)]">
          <Wrench className="w-4 h-4" />
        </div>
        <span className="text-[11px] font-black text-purple-300">قائمة الأدوات</span>
      </div>

      {/* Vertical Tool Items Stack */}
      <div className="flex flex-col items-center gap-3 w-full px-2">
        {tools.map((tool) => {
          const Icon = tool.icon;
          const isActive = activeView === tool.id;

          return (
            <button
              key={tool.id}
              onClick={() => setActiveView(tool.id)}
              className={`w-full py-2.5 px-1.5 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all group cursor-pointer relative ${
                isActive
                  ? tool.activeColor
                  : 'bg-[#12131b] hover:bg-[#181a24] text-[#94a3b8] border border-white/[0.05] hover:border-white/[0.12]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : tool.color}`} />
              </div>
              <span className={`text-[11px] font-black tracking-tight ${isActive ? 'text-white' : 'text-slate-300'}`}>
                {tool.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Pro Badge / Quick AI trigger */}
      <div className="mt-auto pt-4 flex flex-col items-center gap-1">
        <button 
          onClick={() => setActiveView('home')}
          className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[#5b92f7] flex items-center justify-center hover:bg-blue-500/20 transition-all cursor-pointer"
          title="العودة للرئيسية"
        >
          <Sparkles className="w-4 h-4" />
        </button>
        <span className="text-[9px] text-slate-500 font-mono">v4.8</span>
      </div>
    </aside>
  );
};
