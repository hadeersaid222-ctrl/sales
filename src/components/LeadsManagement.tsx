import React, { useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  MessageCircle, 
  MapPin, 
  Sparkles, 
  Download, 
  Plus, 
  Trash2, 
  Edit3,
  CheckCircle2,
  SlidersHorizontal,
  ChevronDown,
  AlertTriangle,
  Clock,
  Send,
  Zap,
  Globe,
  Share2,
  Code
} from 'lucide-react';
import { Lead, SalesAgent, LeadStatus } from '../types';
import { generateWhatsAppUrl, exportLeadsToCsv, isLeadFollowUpOverdue, getLeadInactivityDays } from '../utils/helpers';
import { FollowUpAlertBanner } from './FollowUpAlertBanner';
import { WhatsAppVerifier } from './WhatsAppVerifier';

interface LeadsManagementProps {
  leads: Lead[];
  salesAgents: SalesAgent[];
  onOpenNewLeadModal: () => void;
  onOpenLeadDetail: (lead: Lead) => void;
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => void;
  onDeleteLead: (leadId: string) => void;
  onLeadWhatsAppSent?: (leadId: string) => void;
}

export const LeadsManagement: React.FC<LeadsManagementProps> = ({
  leads,
  salesAgents,
  onOpenNewLeadModal,
  onOpenLeadDetail,
  onUpdateLeadStatus,
  onDeleteLead,
  onLeadWhatsAppSent
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [governorateFilter, setGovernorateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [tierFilter, setTierFilter] = useState('all');
  const [selectedAgentFilter, setSelectedAgentFilter] = useState('all');
  const [filterOverdueOnly, setFilterOverdueOnly] = useState(false);
  const [serviceFilter, setServiceFilter] = useState('all');

  // Calculate overdue leads (>= 3 days without updates or contact)
  const overdueLeads = leads.filter(l => isLeadFollowUpOverdue(l, 3));

  const filteredLeads = leads.filter(l => {
    if (filterOverdueOnly && !isLeadFollowUpOverdue(l, 3)) return false;

    if (searchTerm) {
      const matchSearch = 
        l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.phone.includes(searchTerm) ||
        l.interest.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (l.interactionSnippet && l.interactionSnippet.toLowerCase().includes(searchTerm.toLowerCase()));
      if (!matchSearch) return false;
    }
    if (governorateFilter !== 'all' && !l.governorate.includes(governorateFilter)) return false;
    if (statusFilter !== 'all' && l.status !== statusFilter) return false;
    if (tierFilter !== 'all' && l.qualityTier !== tierFilter) return false;
    if (selectedAgentFilter !== 'all' && l.assignedSalesId !== selectedAgentFilter) return false;
    if (serviceFilter !== 'all') {
      if (serviceFilter === 'seo_geo' && !(l.interest.toLowerCase().includes('seo') || l.interest.includes('سيو') || l.interest.includes('geo') || l.serviceType === 'seo_geo')) return false;
      if (serviceFilter === 'social_media' && !(l.interest.includes('سوشيال') || l.interest.includes('إعلانات') || l.interest.includes('Reels') || l.serviceType === 'social_media')) return false;
      if (serviceFilter === 'web_design' && !(l.interest.includes('موقع') || l.interest.includes('متجر') || l.serviceType === 'web_design')) return false;
    }
    return true;
  });

  const handleExport = () => {
    exportLeadsToCsv(filteredLeads, 'swift_mind_leads.csv');
  };

  const handleQuickWhatsAppContact = (lead: Lead) => {
    if (onLeadWhatsAppSent) {
      onLeadWhatsAppSent(lead.id);
    } else {
      onUpdateLeadStatus(lead.id, 'contacted');
    }
  };

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'new':
        return <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[10px] font-bold">جديد (New)</span>;
      case 'review_queue':
        return <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px] font-bold">طابور المراجعة</span>;
      case 'contacted':
        return <span className="px-2 py-0.5 rounded-full bg-[#2a6df2]/15 text-[#5b92f7] border border-[#2a6df2]/30 text-[10px] font-bold">تم التواصل</span>;
      case 'negotiating':
        return <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-[10px] font-bold">مفاوضات وعروض</span>;
      case 'meeting_scheduled':
        return <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[10px] font-bold">حجز جلسة استشارة / زووم</span>;
      case 'won':
        return <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">تعاقد نشط 🎉</span>;
      case 'lost':
        return <span className="px-2 py-0.5 rounded-full bg-red-500/15 text-red-300 border border-red-500/30 text-[10px] font-bold">غير مهتم</span>;
      default:
        return null;
    }
  };

  const getLeadWhatsAppMessage = (lead: Lead) => {
    const isKuwait = lead.governorate?.includes('الكويت') || lead.location?.includes('الكويت');
    const isSEO = lead.interest?.toLowerCase().includes('seo') || lead.interest?.includes('سيو') || lead.interest?.includes('geo') || lead.serviceType === 'seo_geo';
    
    if (isKuwait && isSEO) {
      return `حياك الله يا ${lead.name.split(' ')[0]} 🌸

هل عميلك في الكويت لما يبحث عن خدمتك… يوصلك أنت، ولا يروح لمنافسك؟ 👀
اليوم العميل ما يعتمد على Google فقط، كثير صار يبحث ويسأل أدوات الذكاء الاصطناعي مثل ChatGPT عن أفضل الخيارات.

وهذا بالضبط دور SEO + GEO نخلي نشاطك يظهر في المكان اللي عميلك يبحث فيه، ونزيد فرص تحوّل الظهور إلى زيارات، استفسارات وعملاء.

عندنا عرض خاص حاليًا من شركة سويفت مايند، ونقدر نرسل لك تحليل سريع لموقعك يوضح فرص الظهور عندك + تفاصيل العرض.

إذا حاب، أرسله لك هنا 👌`;
    }
    
    if (isSEO) {
      return `أهلاً بحضرتك يا ${lead.name.split(' ')[0]} 🌸

لما عميلك في مصر يبحث عن خدمتك على Google… هل بيوصلك أنت ولا بيروح لمنافسك؟ 👀
النهارده العميل بدأ يستخدم أدوات الذكاء الاصطناعي زي ChatGPT عشان يبحث عن أفضل الشركات والخدمات.

وهنا بييجي دور SEO + GEO من سويفت مايند: بنساعد نشاطك يظهر في المكان اللي عميلك بيدور فيه، ونزود فرص تحويل الظهور لزيارات واستفسارات وعملاء.

عندنا عرض خاص حاليًا، ونقدر نرسل لك تحليل سريع لموقعك يوضح فرص الظهور عندك + تفاصيل العرض.

لو حابب، أرسله لحضرتك هنا 👌`;
    }

    return `أهلاً بحضرتك يا ${lead.name.split(' ')[0]} 🌸
معاك فريق التسويق من شركة سويفت مايند بخصوص اهتمامك بـ ${lead.interest}.
حابب أرسل لحضرتك تفاصيل الباقات والعروض الخاصة المتاحة هذا الأسبوع وسابقة أعمالنا؟ 👌`;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header and top summary */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-[#2a6df2] to-cyan-500 text-white shadow-[0_0_15px_rgba(42,109,242,0.3)]">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <span>إدارة العملاء والفرص التسويقية - سويفت مايند</span>
                {overdueLeads.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-black flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>{overdueLeads.length} بحاجة لمتابعة</span>
                  </span>
                )}
              </h2>
            </div>
          </div>
          <p className="text-xs text-[#94a3b8] mt-1">
            إدارة كافة الفرص لخدمات السوشيال ميديا، السيو والجيو (SEO & GEO)، وتصميم المواقع مع ميزة تنبيه المتابعة الفورية والتواصل عبر WhatsApp.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#16171d] hover:bg-[#20222a] border border-white/[0.08] text-slate-200 text-xs font-semibold transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-cyan-400" />
            <span>تصدير Excel/CSV ({filteredLeads.length})</span>
          </button>

          <button
            onClick={onOpenNewLeadModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2a6df2] to-cyan-600 hover:from-[#3b82f6] hover:to-cyan-500 text-white text-xs font-bold shadow-[0_0_15px_rgba(42,109,242,0.3)] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة عميل جديد</span>
          </button>
        </div>
      </div>

      {/* FOLLOW-UP INACTIVITY ALERT BANNER (Active when >= 3 days without updates/contact) */}
      <FollowUpAlertBanner
        overdueLeads={overdueLeads}
        onOpenLeadDetail={onOpenLeadDetail}
        onQuickWhatsAppFollowUp={handleQuickWhatsAppContact}
        onFilterOverdueOnly={() => setFilterOverdueOnly(!filterOverdueOnly)}
        isFiltered={filterOverdueOnly}
      />

      {/* Filter toolbar */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-4 space-y-3 shadow-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748b]" />
            <input
              type="text"
              placeholder="ابحث بالاسم، الهاتف، الاهتمام..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl pr-9 pl-3 py-2 text-xs text-white placeholder-[#64748b] focus:outline-none focus:border-[#2a6df2]"
            />
          </div>

          {/* Service Category */}
          <div>
            <select
              value={serviceFilter}
              onChange={(e) => setServiceFilter(e.target.value)}
              className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#2a6df2]"
            >
              <option value="all">كل الخدمات (سويفت مايند)</option>
              <option value="seo_geo">سيو وجيو (SEO & GEO)</option>
              <option value="social_media">إدارة السوشيال ميديا</option>
              <option value="web_design">تصميم المواقع والمتاجر</option>
            </select>
          </div>

          {/* Country / Governorate */}
          <div>
            <select
              value={governorateFilter}
              onChange={(e) => setGovernorateFilter(e.target.value)}
              className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#2a6df2]"
            >
              <option value="all">كل الأسواق والمحافظات</option>
              <option value="الكويت">الكويت (سوق الخليج 🇰🇼)</option>
              <option value="القاهرة">القاهرة والجيزة 🇪🇬</option>
              <option value="الإسكندرية">الإسكندرية والساحل</option>
              <option value="الغربية">طنطا والغربية</option>
              <option value="البحيرة">البحيرة ودمنهور</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#2a6df2]"
            >
              <option value="all">كافة المراحل (Status)</option>
              <option value="new">جديد (New)</option>
              <option value="review_queue">طابور المراجعة</option>
              <option value="contacted">تم التواصل</option>
              <option value="negotiating">مفاوضات وعروض</option>
              <option value="meeting_scheduled">جلسة استشارة / زووم</option>
              <option value="won">تعاقد نشط (Won)</option>
              <option value="lost">غير مهتم (Lost)</option>
            </select>
          </div>

          {/* Sales Agent Filter */}
          <div>
            <select
              value={selectedAgentFilter}
              onChange={(e) => setSelectedAgentFilter(e.target.value)}
              className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#2a6df2]"
            >
              <option value="all">كل المستشارين</option>
              {salesAgents.map(agent => (
                <option key={agent.id} value={agent.id}>{agent.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Overdue fast toggle indicator */}
        {overdueLeads.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/[0.05] text-xs">
            <div className="flex items-center gap-2">
              <span className="text-rose-400 font-bold flex items-center gap-1 text-[11px]">
                <Clock className="w-3.5 h-3.5" />
                <span>حالة المتابعة: يوجد {overdueLeads.length} عميل مر عليهم 3 أيام أو أكثر دون تحديث.</span>
              </span>
            </div>
            <button
              onClick={() => setFilterOverdueOnly(!filterOverdueOnly)}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                filterOverdueOnly
                  ? 'bg-rose-600 text-white'
                  : 'bg-rose-500/10 text-rose-300 border border-rose-500/30 hover:bg-rose-500/20'
              }`}
            >
              {filterOverdueOnly ? 'إلغاء التصفية وعرض الجميع' : `عرض ${overdueLeads.length} عملاء متأخرين فقط ⚡`}
            </button>
          </div>
        )}
      </div>

      {/* Leads Table */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-[#16171d] border-b border-white/[0.08] text-[#94a3b8] font-bold">
                <th className="py-3.5 px-4">العميل / النشاط</th>
                <th className="py-3.5 px-4">الهاتف / WhatsApp</th>
                <th className="py-3.5 px-4">السوق / المنطقة</th>
                <th className="py-3.5 px-4">الخدمة المطلوبة والميزانية</th>
                <th className="py-3.5 px-4">حالة المتابعة</th>
                <th className="py-3.5 px-4">المرحلة الحالية</th>
                <th className="py-3.5 px-4">المسؤول</th>
                <th className="py-3.5 px-4 text-center">الإجراءات والمتابعة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {filteredLeads.map((lead) => {
                const daysInactive = getLeadInactivityDays(lead);
                const isOverdue = isLeadFollowUpOverdue(lead, 3);
                const isKuwait = lead.governorate?.includes('الكويت') || lead.location?.includes('الكويت');

                return (
                  <tr 
                    key={lead.id} 
                    className={`transition-colors group ${
                      isOverdue ? 'bg-amber-950/10 hover:bg-amber-950/20' : 'hover:bg-[#16171d]/60'
                    }`}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shadow-sm ${
                          isOverdue 
                            ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
                            : 'bg-gradient-to-tr from-[#2a6df2]/30 to-cyan-500/20 border border-cyan-500/30 text-cyan-300'
                        }`}>
                          {lead.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span>{lead.name}</span>
                            {isOverdue && (
                              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" title="مر 3 أيام بدون تواصل" />
                            )}
                          </div>
                          {lead.work && (
                            <div className="text-[10px] text-[#94a3b8] font-normal">{lead.work}</div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2 justify-end">
                        <span className="font-mono text-slate-300 dir-ltr">{lead.phone}</span>
                        <WhatsAppVerifier 
                          phone={lead.phone} 
                          categoryOrNiche={lead.interest}
                          businessName={lead.name}
                          compact={true}
                          showPingButton={true}
                        />
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        isKuwait 
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' 
                          : 'bg-[#16171d] border border-white/[0.08] text-slate-300'
                      }`}>
                        {isKuwait ? '🇰🇼 ' : '🇪🇬 '}{lead.governorate}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="text-slate-200 font-medium line-clamp-1">{lead.interest}</div>
                      {lead.budget && (
                        <div className="text-[10px] text-emerald-400 font-bold mt-0.5">{lead.budget}</div>
                      )}
                    </td>

                    {/* Follow-up alert status cell */}
                    <td className="py-3.5 px-4">
                      {lead.status === 'won' ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
                          تم التعاقد
                        </span>
                      ) : isOverdue ? (
                        <div className="space-y-0.5">
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-black flex items-center gap-1 w-fit">
                            <Clock className="w-3 h-3 text-rose-400 animate-pulse" />
                            <span>تنبيه: {daysInactive} أيام خامل!</span>
                          </span>
                          <span className="text-[9px] text-[#f87171] block">بحاجة لمتابعة سريعة</span>
                        </div>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold flex items-center gap-1 w-fit">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>نشط ({daysInactive === 0 ? 'اليوم' : `منذ ${daysInactive} يوم`})</span>
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      {getStatusBadge(lead.status)}
                    </td>

                    <td className="py-3.5 px-4 text-slate-300">
                      {lead.assignedSalesName ? (
                        <span className="font-medium text-slate-200">{lead.assignedSalesName}</span>
                      ) : (
                        <span className="text-[#64748b]">غير معين</span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <a
                          href={generateWhatsAppUrl(lead.phone, getLeadWhatsAppMessage(lead))}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => handleQuickWhatsAppContact(lead)}
                          title="إرسال رسالة عرض سويفت مايند عبر الواتساب وتحديث المتابعة"
                          className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
                            isOverdue
                              ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 ring-1 ring-rose-400'
                              : 'bg-emerald-600/20 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-300 hover:text-white'
                          }`}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          {isOverdue && <span className="text-[10px] hidden sm:inline">تنبيه متابعة</span>}
                        </a>

                        <button
                          onClick={() => onOpenLeadDetail(lead)}
                          title="عرض وتعديل التفاصيل والملاحظات"
                          className="p-2 rounded-xl bg-[#16171d] hover:bg-[#20222a] border border-white/[0.08] text-slate-300 hover:text-white transition-all cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => onDeleteLead(lead.id)}
                          title="حذف العميل"
                          className="p-2 rounded-xl bg-[#16171d] hover:bg-red-950/60 border border-white/[0.08] hover:border-red-800 text-[#64748b] hover:text-red-400 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

