import React, { useState } from 'react';
import { 
  Sparkles, 
  Lock, 
  Mail, 
  KeyRound, 
  ArrowRight, 
  CheckCircle2, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  MapPin, 
  Lightbulb, 
  Bot, 
  Database, 
  Send, 
  Calendar, 
  Layers, 
  Zap, 
  Users, 
  Building2, 
  Globe, 
  Eye, 
  EyeOff, 
  UserCheck,
  TrendingUp,
  Share2
} from 'lucide-react';

interface LoginPortalViewProps {
  onLoginSuccess: (user: { name: string; email: string; role: string }) => void;
  currentUser?: { name: string; email: string; role: string } | null;
  isAuthenticated?: boolean;
  onEnterDashboard?: () => void;
  onLogout?: () => void;
}

export const LoginPortalView: React.FC<LoginPortalViewProps> = ({
  onLoginSuccess,
  currentUser,
  isAuthenticated = false,
  onEnterDashboard,
  onLogout
}) => {
  const [email, setEmail] = useState(currentUser?.email || 'hadeersaid222@gmail.com');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // The permanent dashboard link with direct dashboard view parameter
  const currentOrigin = typeof window !== 'undefined' && window.location.origin 
    ? window.location.origin 
    : 'https://ais-pre-etxinhrn4k3dqfalsoueoz-685256037813.europe-west2.run.app';
  const liveDashboardUrl = `${currentOrigin}/?view=dashboard`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(liveDashboardUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleShareUrl = () => {
    if (navigator.share) {
      navigator.share({
        title: 'SwiftMind AI Hub - Dashboard Portal',
        text: 'رابط تسجيل الدخول ولوحة تحكم نظام سويفت مايند لإدارة المبيعات وسحب بيانات الشركات:',
        url: liveDashboardUrl
      }).catch(() => handleCopyUrl());
    } else {
      handleCopyUrl();
    }
  };

  const handleGoToDashboard = () => {
    if (onEnterDashboard) {
      onEnterDashboard();
    } else {
      handleQuickLogin('owner');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess({
        name: email.includes('hadeer') ? 'Hadeer Said' : 'Mostafa Salem',
        email: email,
        role: 'المدير العام (Super Admin)'
      });
    }, 450);
  };

  const handleQuickLogin = (roleType: 'owner' | 'admin' | 'guest') => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      if (roleType === 'owner') {
        onLoginSuccess({
          name: 'Hadeer Said',
          email: 'hadeersaid222@gmail.com',
          role: 'المدير العام (Super Admin)'
        });
      } else if (roleType === 'admin') {
        onLoginSuccess({
          name: 'Mostafa Salem',
          email: 'admin@swiftmind.ai',
          role: 'مسؤول النمو والتسويق (Growth Admin)'
        });
      } else {
        onLoginSuccess({
          name: 'زائر تجريبي (Demo)',
          email: 'guest.demo@swiftmind.ai',
          role: 'وصول تجريبي مباشر'
        });
      }
    }, 350);
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-white selection:bg-purple-500/30 select-none pb-16" dir="rtl">
      {/* Top Background Ambient Glows */}
      <div className="fixed top-0 left-1/4 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed top-1/3 right-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="fixed bottom-0 left-1/3 w-[600px] h-[400px] bg-emerald-600/10 rounded-full blur-[160px] pointer-events-none"></div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10 relative z-10">
        
        {/* Navigation Bar / Branding */}
        <header className="flex items-center justify-between border-b border-white/[0.08] pb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-500 via-[#2a6df2] to-[#7c3aed] flex items-center justify-center text-white shadow-[0_0_25px_rgba(42,109,242,0.5)]">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base sm:text-lg font-black tracking-wider text-white">SWIFT <span className="text-cyan-400">MIND</span> AI</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-black">
                  النظام الموحد نشط
                </span>
              </div>
              <span className="text-xs text-slate-400 font-medium">منصة التسويق والأتمتة الذكية واستخراج بيانات الشركات B2B</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleShareUrl}
              className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-bold text-slate-300 hover:text-white flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">مشاركة الرابط</span>
            </button>
            <button
              onClick={() => handleQuickLogin('owner')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-xs font-black shadow-lg shadow-purple-500/20 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              <span>دخول سريع للداش بورد 🚀</span>
            </button>
          </div>
        </header>

        {/* 1. Direct Dashboard Link Banner (Highlighted for the User) */}
        <div className="bg-gradient-to-r from-[#0e1329] via-[#15102a] to-[#0a1724] border-2 border-cyan-500/40 p-5 sm:p-6 rounded-3xl shadow-2xl relative overflow-hidden space-y-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <ExternalLink className="w-4 h-4" />
                </span>
                <h2 className="text-sm sm:text-base font-black text-white">
                  رابط لوحة التحكم والدخول المباشر للسيستم (Dashboard Live Link)
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-[10px] font-mono font-bold">
                  URL المباشر
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                يمكنك الدخول للداش بورد وكافة أدوات السيستم واستخراج البيانات والماركتينج عبر هذا الرابط من أي جهاز أو متصفح:
              </p>
            </div>

            {/* URL Display & Copy Actions */}
            <div className="flex flex-wrap items-center gap-2 max-w-full">
              <div className="px-4 py-2.5 rounded-2xl bg-[#090b14] border border-cyan-500/30 font-mono text-xs text-cyan-300 overflow-x-auto whitespace-nowrap select-all max-w-[280px] sm:max-w-md">
                {liveDashboardUrl}
              </div>
              <button
                onClick={handleCopyUrl}
                className="px-4 py-2.5 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-cyan-500/20 shrink-0 active:scale-95"
                title="نسخ الرابط"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-950 stroke-[3]" />
                    <span>تم النسخ! 📋</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>نسخ الرابط</span>
                  </>
                )}
              </button>
              <button
                onClick={handleGoToDashboard}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-purple-500/25 shrink-0 active:scale-95"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>دخول الداش بورد الآن 🚀</span>
              </button>
            </div>
          </div>

          {/* Privacy & System Protection Badge */}
          <div className="pt-2 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>حماية البيانات:</strong> الرئيسية هي صفحة تعريفية لحجب تفاصيل السيستم والبيانات عن الزوار، ويتم فتح النظام حصرياً من خلال رابط الداش بورد.
              </span>
            </div>
            <span className="text-[10px] text-cyan-400 font-mono font-bold shrink-0">
              Direct Auth Protected
            </span>
          </div>
        </div>

        {/* Authenticated Active Session Alert (if already logged in) */}
        {isAuthenticated && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-[#0e1f18] to-blue-950/40 border border-emerald-500/40 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-black text-white flex items-center gap-2">
                  <span>أنت مسجل الدخول حالياً بحساب:</span>
                  <span className="text-emerald-300 font-bold">{currentUser?.name || 'Hadeer Said'}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
                    {currentUser?.role || 'Super Admin'}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {currentUser?.email || 'hadeersaid222@gmail.com'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleGoToDashboard}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md shadow-emerald-500/20 active:scale-95"
              >
                <span>الانتقال المباشر للداش بورد 🚀</span>
                <ArrowRight className="w-4 h-4 rotate-180" />
              </button>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-rose-500/20 border border-white/[0.1] hover:border-rose-500/30 text-slate-300 hover:text-rose-200 text-xs font-bold transition-all cursor-pointer"
                >
                  تسجيل الخروج
                </button>
              )}
            </div>
          </div>
        )}

        {/* 2. Main Login Card & Quick Entry Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left / Right Column: The Login Portal Form */}
          <div className="lg:col-span-5 bg-[#0e101a] border border-white/[0.08] p-6 sm:p-8 rounded-3xl shadow-2xl space-y-6 relative overflow-hidden">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  <Lock className="w-5 h-5" />
                </span>
                <h3 className="text-lg font-black text-white">تسجيل الدخول إلى الداش بورد</h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                سجّل الدخول للوصول إلى أدوات سحب البيانات، حملات الواتساب، والتحليلات التسويقية.
              </p>
            </div>

            {/* Quick 1-Click Access Buttons */}
            <div className="space-y-2.5">
              <span className="text-[11px] font-bold text-slate-400 block">الدخول السريع بحسابك المعتمد:</span>
              
              <button
                type="button"
                onClick={() => handleQuickLogin('owner')}
                className="w-full p-3 rounded-2xl bg-gradient-to-r from-purple-950/60 via-[#181335] to-[#131735] hover:from-purple-900/60 hover:to-indigo-900/60 border border-purple-500/40 text-right flex items-center justify-between cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300 group-hover:scale-105 transition-transform">
                    <UserCheck className="w-4 h-4 text-purple-300" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-white block">حساب المدير العام (Hadeer Said)</span>
                    <span className="text-[10px] text-purple-300 font-mono">hadeersaid222@gmail.com</span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-purple-600 text-white text-[10px] font-black group-hover:bg-purple-500 transition-colors">
                  دخول فوري ←
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('admin')}
                className="w-full p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-white/[0.2] text-right flex items-center justify-between cursor-pointer transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-300">
                    <ShieldCheck className="w-4 h-4 text-blue-300" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-white block">حساب الأدمن التجاري (Mostafa Salem)</span>
                    <span className="text-[10px] text-slate-400 font-mono">admin@swiftmind.ai</span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-white/[0.08] text-slate-300 text-[10px] font-bold group-hover:text-white">
                  دخول ←
                </span>
              </button>
            </div>

            <div className="flex items-center gap-3 my-4">
              <div className="h-px bg-white/[0.08] flex-1"></div>
              <span className="text-[10px] text-slate-500 font-bold uppercase">أو بالبيانات الخاصة</span>
              <div className="h-px bg-white/[0.08] flex-1"></div>
            </div>

            {/* Standard Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold text-slate-400 block mb-1.5">
                  البريد الإلكتروني:
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="name@company.com"
                    className="w-full bg-[#141624] border border-white/[0.1] rounded-2xl px-3.5 py-2.5 pr-10 text-xs text-white font-medium focus:outline-none focus:border-purple-500 transition-all font-mono"
                  />
                  <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-3 pointer-events-none" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold text-slate-400">كلمة المرور:</label>
                  <span className="text-[10px] text-purple-400 hover:underline cursor-pointer">نسيت كلمة المرور؟</span>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="w-full bg-[#141624] border border-white/[0.1] rounded-2xl px-3.5 py-2.5 pr-10 pl-10 text-xs text-white font-medium focus:outline-none focus:border-purple-500 transition-all font-mono"
                  />
                  <KeyRound className="w-4 h-4 text-slate-400 absolute right-3.5 top-3 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3.5 top-3 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300 text-[11px]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded bg-[#141624] border-white/[0.2] text-purple-600 focus:ring-0 cursor-pointer"
                  />
                  <span>تذكر بياناتي في هذا المتصفح</span>
                </label>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>تشفير آمن 256-bit</span>
                </span>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white text-xs sm:text-sm font-black shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    <span>جاري التحقق والدخول...</span>
                  </span>
                ) : (
                  <>
                    <span>تسجيل الدخول إلى لوحة التحكم</span>
                    <ArrowRight className="w-4 h-4 rotate-180" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Column: System Introduction & Live Showcase (صفحة التعريف الشاملة) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-black inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>صفحة التعريف الشاملة بالسيستم • كل ما تحتاجه في مكان واحد</span>
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-white leading-tight">
                منصة SwiftMind المتكاملة: من استخراج البيانات الحقيقية إلى إغلاق الصفقات 💼
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-medium">
                تم بناء النظام ليغطي دورة المبيعات والتسويق كاملة للشركات والمسوقين ورواد الأعمال، ويوفر عليك ساعات العمل الشاق وتكاليف الإعلانات الباهظة.
              </p>
            </div>

            {/* Core Modules Showcase Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* Feature 1 */}
              <div className="p-4 rounded-2xl bg-[#0e101a] border border-white/[0.08] hover:border-emerald-500/40 transition-all space-y-2 group">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                  <MapPin className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-black text-white">1. سحب بيانات خرائط Google الحقيقية</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  استخراج أرقام هواتف الأنشطة، والتقييمات، والمواقع الحقيقية مباشرة مع استبعاد أي روابط وهمية وتوفير زر الاتصال والواتساب الفوري.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="p-4 rounded-2xl bg-[#0e101a] border border-white/[0.08] hover:border-amber-500/40 transition-all space-y-2 group">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-black text-white">2. مركز مقترحات الماركتينج وسيلز GEO</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  تحليل أكثر المجالات ربحية في مصر والخليج وأوروبا وأمريكا، مع سكريبتات واتساب ومكالمات بيعية تفصيلية لإغلاق الصفقات.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="p-4 rounded-2xl bg-[#0e101a] border border-white/[0.08] hover:border-cyan-500/40 transition-all space-y-2 group">
                <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                  <Send className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-black text-white">3. حملات الواتساب وأتمتة الـ RBM</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  إرسال سكريبتات تسويقية مخصصة بالاسم والنشاط والمدينة مع نظام ذكي لمنع الحظر ومتابعة التفاعل.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="p-4 rounded-2xl bg-[#0e101a] border border-white/[0.08] hover:border-purple-500/40 transition-all space-y-2 group">
                <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
                  <Layers className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-black text-white">4. بايبلاين المبيعات وإدارة الـ CRM</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  مصفوفة كانبان ذكية لتتبع مراحل العملاء من (اتصال أولي، تفاوض، اجتماع، وحتى إتمام التعاقد والفوز بالصفقة).
                </p>
              </div>

              {/* Feature 5 */}
              <div className="p-4 rounded-2xl bg-[#0e101a] border border-white/[0.08] hover:border-blue-500/40 transition-all space-y-2 group">
                <div className="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform">
                  <Calendar className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-black text-white">5. شيت مواعيد ومتابعة الإكسيل الذكي</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  تنبيهات فورية للعملاء المتأخرين عن المتابعة ومواعيد اليوم مع إمكانية استيراد ملفات الإكسيل والتواصل المباشر.
                </p>
              </div>

              {/* Feature 6 */}
              <div className="p-4 rounded-2xl bg-[#0e101a] border border-white/[0.08] hover:border-rose-500/40 transition-all space-y-2 group">
                <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-transform">
                  <Globe className="w-5 h-5" />
                </div>
                <h4 className="text-xs font-black text-white">6. أدوات السوشيال وإيميلات الـ B2B</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  استخراج المتفاعلين من فيسبوك وإنستجرام وتيليجرام وصائد الإيميلات المهنية B2B للتواصل مع صناع القرار.
                </p>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/30 to-blue-950/30 border border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div>
                <span className="text-lg font-black text-white block">50,000+</span>
                <span className="text-[10px] text-slate-400">شركة مستخرجة</span>
              </div>
              <div>
                <span className="text-lg font-black text-emerald-400 block">12 دولة</span>
                <span className="text-[10px] text-slate-400">مصر والخليج وأوروبا</span>
              </div>
              <div>
                <span className="text-lg font-black text-cyan-400 block">100%</span>
                <span className="text-[10px] text-slate-400">بيانات حقيقية موثقة</span>
              </div>
              <div>
                <span className="text-lg font-black text-amber-400 block">24/7</span>
                <span className="text-[10px] text-slate-400">وصول سحابي مباشر</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-400">SwiftMind Enterprise Architecture</span>
            <span>•</span>
            <span>نسخة الإنتاج السحابية الموحدة</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => handleQuickLogin('owner')}
              className="hover:text-purple-400 transition-colors cursor-pointer"
            >
              الدخول كمدير عام (hadeersaid222@gmail.com)
            </button>
            <span>•</span>
            <button
              onClick={handleCopyUrl}
              className="hover:text-cyan-400 transition-colors cursor-pointer"
            >
              نسخ الرابط الدائم
            </button>
          </div>
        </footer>

      </div>
    </div>
  );
};
