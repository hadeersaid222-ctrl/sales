import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Database, 
  Settings, 
  Gem, 
  Shield, 
  Bot, 
  Globe, 
  Moon, 
  Sun, 
  Bell, 
  Mail, 
  Search,
  Sparkles,
  ChevronDown,
  AlertTriangle,
  Clock,
  RotateCcw,
  Lock,
  LogOut,
  Key
} from 'lucide-react';
import { ActiveView, Lead, ExcelScheduledClient } from '../types';
import { isLeadFollowUpOverdue, getLeadInactivityDays } from '../utils/helpers';
import { INITIAL_EXCEL_SCHEDULES } from '../utils/excelReminderParser';

interface TopNavbarProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  onOpenRechargeModal: () => void;
  onOpenDataModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenResetModal?: () => void;
  onOpenAIModal: () => void;
  creditsCount: number;
  leads?: Lead[];
  onOpenLeadDetail?: (lead: Lead) => void;
  currentUser?: { name: string; email: string; role: string } | null;
  onLogout?: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  activeView,
  setActiveView,
  onOpenRechargeModal,
  onOpenDataModal,
  onOpenSettingsModal,
  onOpenResetModal,
  onOpenAIModal,
  creditsCount,
  leads = [],
  onOpenLeadDetail,
  currentUser,
  onLogout
}) => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [lang, setLang] = useState<'ar' | 'en'>('ar');
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [scheduledReminders, setScheduledReminders] = useState<ExcelScheduledClient[]>(() => {
    try {
      const saved = localStorage.getItem('swiftmind_excel_reminders');
      if (saved !== null) return JSON.parse(saved);
    } catch {}
    return INITIAL_EXCEL_SCHEDULES;
  });

  useEffect(() => {
    const handleSync = () => {
      try {
        const saved = localStorage.getItem('swiftmind_excel_reminders');
        if (saved !== null) setScheduledReminders(JSON.parse(saved));
        else setScheduledReminders([]);
      } catch {
        setScheduledReminders([]);
      }
    };
    window.addEventListener('swiftmind_data_reset', handleSync);
    return () => window.removeEventListener('swiftmind_data_reset', handleSync);
  }, []);

  const todayStr = new Date().toISOString().split('T')[0];
  const urgentReminders = scheduledReminders.filter(r => !r.isCompleted && (r.scheduledDate === todayStr || r.isUrgent));

  const overdueLeads = leads.filter(l => isLeadFollowUpOverdue(l, 3));
  const totalAlerts = overdueLeads.length + urgentReminders.length;
  const [unreadCount, setUnreadCount] = useState(totalAlerts > 0 ? totalAlerts : 3);

  return (
    <header className="sticky top-0 z-30 w-full bg-[#0a0c13]/90 backdrop-blur-xl border-b border-white/[0.08] px-4 py-2.5 flex items-center justify-between shadow-2xl">
      {/* Right Side in RTL: Brand & Core Nav Items */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Brand Logo / Glow */}
        <button
          onClick={() => setActiveView('home')}
          className="flex items-center gap-2 text-right group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 via-[#2a6df2] to-[#7c3aed] flex items-center justify-center text-white shadow-[0_0_15px_rgba(42,109,242,0.4)] group-hover:scale-105 transition-transform">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="hidden lg:block text-right">
            <span className="text-xs font-black tracking-wider text-white">SWIFT <span className="text-cyan-400">MIND</span></span>
            <span className="block text-[9px] text-[#94a3b8] font-bold">Social Media • SEO & GEO • Web</span>
          </div>
        </button>

        {/* Top Nav Pills matching the screenshot */}
        <div className="flex items-center gap-1 sm:gap-1.5 bg-[#12141c] p-1 rounded-2xl border border-white/[0.08] text-xs">
          <button
            onClick={() => setActiveView('home')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeView === 'home'
                ? 'bg-[#2a6df2] text-white shadow-[0_0_15px_rgba(42,109,242,0.4)]'
                : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">الرئيسية</span>
          </button>

          <button
            onClick={onOpenDataModal}
            className="px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 text-[#94a3b8] hover:text-white hover:bg-white/[0.04] transition-all cursor-pointer"
          >
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">البيانات</span>
          </button>

          <button
            onClick={() => setActiveView('admin_settings')}
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeView === 'admin_settings'
                ? 'bg-[#2a6df2] text-white'
                : 'text-[#94a3b8] hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            <Settings className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">الإعدادات</span>
          </button>

          {onOpenResetModal && (
            <button
              onClick={onOpenResetModal}
              className="px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 hover:border-rose-500/50 transition-all cursor-pointer text-xs"
              title="تفريغ وتصفير النظام لإضافة بياناتك وشيتاتك الخاصة"
            >
              <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
              <span className="hidden lg:inline">تفريغ النظام</span>
            </button>
          )}

          <button
            onClick={onOpenRechargeModal}
            className="px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 bg-gradient-to-r from-purple-600/20 to-indigo-600/20 text-purple-300 hover:text-white border border-purple-500/30 hover:border-purple-500/60 transition-all cursor-pointer"
          >
            <Gem className="w-3.5 h-3.5 text-purple-400" />
            <span>شحن ({creditsCount})</span>
          </button>

          <div className="hidden xl:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-blue-500/10 border border-blue-500/25 text-[#5b92f7] text-[11px] font-bold">
            <Shield className="w-3 h-3" />
            <span>المسؤول</span>
          </div>
        </div>
      </div>

      {/* Center AI Bot quick trigger */}
      <div className="hidden md:flex items-center gap-2">
        <button
          onClick={onOpenAIModal}
          className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-purple-900/40 border border-purple-500/30 text-purple-300 text-xs font-bold hover:border-purple-400 hover:text-white transition-all shadow-[0_0_15px_rgba(168,85,247,0.15)] cursor-pointer"
        >
          <Bot className="w-4 h-4 text-purple-400 animate-pulse" />
          <span>مساعد الذكاء الاصطناعي</span>
        </button>
      </div>

      {/* Left Side in RTL: Settings, Theme, Lang, Notifications, Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Language switcher */}
        <button
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          className="p-2 rounded-xl bg-[#161722] hover:bg-[#202230] border border-white/[0.08] text-[#94a3b8] hover:text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
          title="تغيير اللغة"
        >
          <Globe className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-[10px] uppercase font-mono">{lang}</span>
        </button>

        {/* Theme mode switcher */}
        <button
          onClick={() => setIsDarkMode(!isDarkMode)}
          className="p-2 rounded-xl bg-[#161722] hover:bg-[#202230] border border-white/[0.08] text-amber-400 hover:text-amber-300 transition-all cursor-pointer"
          title="الوضع الليلي / النهاري"
        >
          {isDarkMode ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
        </button>

        {/* Notifications Icon with dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              if (!notificationsOpen) setUnreadCount(0);
            }}
            className="p-2 rounded-xl bg-[#161722] hover:bg-[#202230] border border-white/[0.08] text-slate-300 hover:text-white transition-all cursor-pointer relative"
          >
            <Bell className="w-3.5 h-3.5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center shadow-lg animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="absolute left-0 mt-2 w-80 bg-[#121319] border border-white/[0.1] rounded-2xl p-3 shadow-2xl z-50 text-right space-y-2.5">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-2 text-xs font-bold text-white">
                <span className="flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-cyan-400" />
                  <span>تنبيهات وإشعارات النظام</span>
                </span>
                {overdueLeads.length > 0 ? (
                  <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded-full border border-rose-500/30 font-bold">
                    {overdueLeads.length} عملاء بحاجة لمتابعة ⚡
                  </span>
                ) : (
                  <span className="text-[10px] text-emerald-400">الكل محدث ✅</span>
                )}
              </div>

              <div className="space-y-1.5 text-xs max-h-72 overflow-y-auto">
                {/* Excel Meeting & Follow-up Reminders */}
                {urgentReminders.map((reminder) => (
                  <div
                    key={'notif-sched-' + reminder.id}
                    onClick={() => {
                      setActiveView('tool_excel_reminders');
                      setNotificationsOpen(false);
                    }}
                    className="p-2.5 rounded-xl bg-rose-950/40 hover:bg-rose-950/60 border border-rose-500/40 text-[11px] space-y-1 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-300 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-rose-400" />
                        <span>ميتنج / متابعة: {reminder.clientNameOrWebsite}</span>
                      </span>
                      <span className="px-1.5 py-0.2 bg-rose-500/20 text-rose-200 rounded text-[9px] font-bold">
                        {reminder.scheduledDayName ? `يوم ${reminder.scheduledDayName}` : ''} {reminder.scheduledTime || '14:00'}
                      </span>
                    </div>
                    <div className="text-slate-200 text-[10px] line-clamp-1">
                      📝 {reminder.meetingNotes}
                    </div>
                    <div className="text-[9px] text-cyan-400 group-hover:underline pt-0.5 flex justify-between">
                      <span className="font-mono text-emerald-300">{reminder.phone}</span>
                      <span>فتح شيت المواعيد والواتساب ←</span>
                    </div>
                  </div>
                ))}

                {/* Dynamic Overdue Inactivity Notifications */}
                {overdueLeads.map((lead) => {
                  const days = getLeadInactivityDays(lead);
                  return (
                    <div 
                      key={'notif-overdue-' + lead.id}
                      onClick={() => {
                        setActiveView('leads');
                        if (onOpenLeadDetail) onOpenLeadDetail(lead);
                        setNotificationsOpen(false);
                      }}
                      className="p-2.5 rounded-xl bg-amber-950/30 hover:bg-amber-950/50 border border-amber-500/30 text-[11px] space-y-1 cursor-pointer transition-all group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-300 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-400" />
                          <span>تنبيه متابعة: {lead.name}</span>
                        </span>
                        <span className="px-1.5 py-0.2 bg-rose-500/20 text-rose-300 rounded text-[9px] font-bold">
                          {days} أيام خامل
                        </span>
                      </div>
                      <div className="text-slate-300 text-[10px] line-clamp-1">
                        🎯 {lead.interest}
                      </div>
                      <div className="text-[9px] text-[#94a3b8] flex items-center justify-between pt-0.5">
                        <span>المسؤول: {lead.assignedSalesName || 'فريق المبيعات'}</span>
                        <span className="text-cyan-400 group-hover:underline">فتح المتابعة ←</span>
                      </div>
                    </div>
                  );
                })}

                {/* Standard Notifications */}
                <div className="p-2 rounded-xl bg-[#1a1b24] text-[11px] space-y-0.5">
                  <div className="font-bold text-slate-200">🚀 حملة سويفت مايند: استخراج 18 عميل SEO & GEO</div>
                  <div className="text-[#94a3b8] text-[9px]">منذ 10 دقائق • سوق الكويت ومصر</div>
                </div>
                <div className="p-2 rounded-xl bg-[#1a1b24] text-[11px] space-y-0.5">
                  <div className="font-bold text-emerald-400">🎉 تعاقد نشط لتصميم موقع ومتجر بقيمة 45,000 ج.م</div>
                  <div className="text-[#94a3b8] text-[9px]">اليوم • المهندس أحمد سامح</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mail Direct Messages */}
        <button
          onClick={() => setActiveView('campaigns')}
          className="p-2 rounded-xl bg-[#161722] hover:bg-[#202230] border border-white/[0.08] text-slate-300 hover:text-white transition-all cursor-pointer relative"
          title="الرسائل والحملات"
        >
          <Mail className="w-3.5 h-3.5 text-emerald-400" />
        </button>

        {/* Login Portal & System Intro Link Button */}
        <button
          onClick={() => setActiveView('login_portal')}
          className="px-3 py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/35 border border-purple-500/40 text-purple-200 hover:text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
          title="فتح صفحة تسجيل الدخول ورابط الداش بورد والتعريف بالسيستم"
        >
          <Lock className="w-3.5 h-3.5 text-purple-300" />
          <span className="hidden sm:inline">صفحة التعريف والدخول 🔐</span>
        </button>

        {/* User Profile Avatar Card */}
        <div 
          onClick={() => setActiveView('login_portal')}
          className="flex items-center gap-2 pl-1 border-r border-white/[0.1] pr-2 cursor-pointer hover:opacity-90 transition-opacity"
          title="انقر لتعديل الحساب أو تسجيل الخروج"
        >
          <div className="relative">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-500 flex items-center justify-center text-white font-black text-xs ring-2 ring-purple-500/40 shadow-sm">
              {(currentUser?.name || 'Hadeer').charAt(0).toUpperCase()}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-[#0a0c13]"></span>
          </div>
          <div className="hidden lg:block text-right">
            <div className="text-xs font-black text-white leading-tight">
              {currentUser?.name || 'Hadeer Said'}
            </div>
            <div className="text-[9px] text-purple-300 font-semibold">
              {currentUser?.role || 'المدير العام (Super Admin)'}
            </div>
          </div>
        </div>

        {/* Quick Logout Button */}
        {onLogout && (
          <button
            onClick={onLogout}
            className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 hover:text-rose-200 transition-all cursor-pointer"
            title="تسجيل الخروج والعودة لصفحة التعريف"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </header>
  );
};
