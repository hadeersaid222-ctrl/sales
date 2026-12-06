import React from 'react';
import { 
  AlertTriangle, 
  Clock, 
  MessageCircle, 
  ChevronRight, 
  Sparkles, 
  CalendarClock, 
  UserCheck, 
  RefreshCw,
  Zap,
  Globe,
  Share2,
  Layout
} from 'lucide-react';
import { Lead } from '../types';
import { getLeadInactivityDays, generateWhatsAppUrl } from '../utils/helpers';

interface FollowUpAlertBannerProps {
  overdueLeads: Lead[];
  onOpenLeadDetail: (lead: Lead) => void;
  onQuickWhatsAppFollowUp?: (lead: Lead) => void;
  onFilterOverdueOnly?: () => void;
  isFiltered?: boolean;
}

export const FollowUpAlertBanner: React.FC<FollowUpAlertBannerProps> = ({
  overdueLeads,
  onOpenLeadDetail,
  onQuickWhatsAppFollowUp,
  onFilterOverdueOnly,
  isFiltered
}) => {
  if (overdueLeads.length === 0) {
    return (
      <div className="bg-gradient-to-r from-emerald-950/40 via-[#0f1017] to-emerald-950/30 border border-emerald-500/30 rounded-2xl p-4 flex items-center justify-between shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black text-white">نظام تنبيه المتابعة الذكي (Follow-Up Guard)</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                ممتاز • لا توجد فرص متأخرة
              </span>
            </div>
            <p className="text-[11px] text-[#94a3b8] mt-0.5">
              كافة العملاء والفرص تم التواصل معهم وتحديث حالتهم خلال الـ 3 أيام الماضية.
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-[11px] text-emerald-400/80 font-mono">
          <span>سويفت مايند للتسويق الرقمي</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-amber-950/50 via-[#15131a] to-rose-950/40 border-2 border-amber-500/40 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-3.5 animate-fadeIn">
      {/* Background glow orb */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

      {/* Main Alert Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative z-10">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.25)] shrink-0">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                <span>تنبيه متابعة عاجل: {overdueLeads.length} عملاء بحاجة لتواصل فوري!</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-black">
                مر أكثر من 3 أيام بدون تحديث أو محادثة
              </span>
            </div>
            <p className="text-xs text-[#cbd5e1] mt-1 font-medium">
              للحفاظ على نسبة الإغلاق العالية في سويفت مايند، يجب إعادة تنشيط هؤلاء العملاء بعروض السيو والجيو (SEO & GEO) وإدارة السوشيال ميديا وتصميم المواقع.
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {onFilterOverdueOnly && (
            <button
              onClick={onFilterOverdueOnly}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md ${
                isFiltered 
                  ? 'bg-amber-500 text-black shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                  : 'bg-[#201c24] hover:bg-[#2c2633] text-amber-300 border border-amber-500/40'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{isFiltered ? 'عرض كل العملاء' : `تصفية المتأخرين فقط (${overdueLeads.length})`}</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Overdue Leads Horizontal Cards / Action Carousel */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 relative z-10 pt-1">
        {overdueLeads.slice(0, 3).map((lead) => {
          const daysInactive = getLeadInactivityDays(lead);
          
          // Tailored message snippet based on lead's interest / service
          const isKuwait = lead.governorate?.includes('الكويت') || lead.location?.includes('الكويت');
          const isSEO = lead.interest?.toLowerCase().includes('seo') || lead.interest?.includes('سيو') || lead.interest?.includes('geo') || lead.serviceType === 'seo_geo';
          
          let quickOfferMsg = `أهلاً بحضرتك يا ${lead.name.split(' ')[0]} 🌸، بخصوص استفسارك السابق عن ${lead.interest}، جهزنا لحضرتك تحليل سريع وفرص الظهور مع عرض خاص من شركة سويفت مايند، تحب أرسله لحضرتك هنا؟ 👌`;
          if (isKuwait && isSEO) {
            quickOfferMsg = `حياك الله يا ${lead.name.split(' ')[0]} 🌸\nهل عميلك في الكويت لما يبحث عن خدمتك يوصلك أنت ولا لمنافسك؟ جهزنا تحليل سريع لفرص الظهور بالسيو والجيو (SEO+GEO) والذكاء الاصطناعي مع عرض خاص من سويفت مايند. تحب أرسله لك؟ 👌`;
          } else if (!isKuwait && isSEO) {
            quickOfferMsg = `أهلاً بحضرتك يا ${lead.name.split(' ')[0]} 🌸\nبخصوص خدمة السيو والجيو (SEO+GEO) والظهور في نتائج جوجل وChatGPT، عندنا عرض خاص حالياً وتحليل سريع لموقعك. لو حابب أرسله لحضرتك هنا؟ 👌`;
          }

          return (
            <div
              key={lead.id}
              className="bg-[#121118]/90 hover:bg-[#181720] border border-amber-500/30 hover:border-amber-400/60 rounded-xl p-3 flex flex-col justify-between gap-2.5 transition-all shadow-md group"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white text-xs group-hover:text-amber-300 transition-colors">
                      {lead.name}
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-red-500/20 text-rose-300 border border-red-500/30 text-[9px] font-mono font-bold">
                      {daysInactive} أيام خامل
                    </span>
                  </div>
                  <div className="text-[10px] text-[#94a3b8] mt-0.5 line-clamp-1">
                    🎯 {lead.interest}
                  </div>
                </div>

                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#1c1a24] text-amber-400 border border-white/[0.08] shrink-0">
                  {lead.governorate || 'مصر'}
                </span>
              </div>

              {/* Action Buttons for Lead */}
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/[0.06]">
                <span className="text-[10px] text-slate-400 font-medium">
                  المسؤول: <span className="text-slate-200">{lead.assignedSalesName || 'فريق المبيعات'}</span>
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onOpenLeadDetail(lead)}
                    className="px-2.5 py-1 rounded-lg bg-[#221f2b] hover:bg-[#2d2a3a] text-slate-200 text-[10px] font-bold border border-white/[0.08] transition-all cursor-pointer"
                  >
                    التفاصيل
                  </button>

                  <a
                    href={generateWhatsAppUrl(lead.phone, quickOfferMsg)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => {
                      if (onQuickWhatsAppFollowUp) onQuickWhatsAppFollowUp(lead);
                    }}
                    className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black flex items-center gap-1 shadow-md shadow-emerald-600/30 transition-all cursor-pointer shrink-0"
                    title="إرسال رسالة متابعة سويفت مايند بالواتساب وتحديث الحالة فوراً"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>متابعة واتساب 💬</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
