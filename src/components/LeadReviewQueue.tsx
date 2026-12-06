import React, { useState } from 'react';
import { 
  Target, 
  CheckCircle, 
  UserCheck, 
  MessageCircle, 
  MapPin, 
  Sparkles
} from 'lucide-react';
import { Lead, SalesAgent } from '../types';
import { generateWhatsAppUrl, calculateLeadScore } from '../utils/helpers';
import { WhatsAppVerifier } from './WhatsAppVerifier';

interface LeadReviewQueueProps {
  leads: Lead[];
  salesAgents: SalesAgent[];
  onUpdateLead: (updated: Lead) => void;
  onBulkAssign: (leadIds: string[], agentId: string, agentName: string) => void;
  onOpenLeadDetail: (lead: Lead) => void;
}

export const LeadReviewQueue: React.FC<LeadReviewQueueProps> = ({
  leads,
  salesAgents,
  onUpdateLead,
  onBulkAssign,
  onOpenLeadDetail
}) => {
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [selectedAgentForBulk, setSelectedAgentForBulk] = useState<string>(salesAgents[0]?.id || '');
  const [governorateFilter, setGovernorateFilter] = useState<string>('all');
  const [scoreFilter, setScoreFilter] = useState<string>('all');

  // Queue leads are those in 'review_queue' or 'new'
  const queueLeads = leads.filter(l => l.status === 'review_queue' || l.status === 'new');

  const filteredQueue = queueLeads.filter(l => {
    if (governorateFilter !== 'all' && !l.governorate.includes(governorateFilter)) return false;
    if (scoreFilter === 'hot' && l.leadScore < 80) return false;
    if (scoreFilter === 'warm' && (l.leadScore < 60 || l.leadScore >= 80)) return false;
    return true;
  });

  const toggleSelectAll = () => {
    if (selectedLeadIds.length === filteredQueue.length) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(filteredQueue.map(l => l.id));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedLeadIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkAssignSubmit = () => {
    const agent = salesAgents.find(a => a.id === selectedAgentForBulk);
    if (!agent || selectedLeadIds.length === 0) return;
    onBulkAssign(selectedLeadIds, agent.id, agent.name);
    setSelectedLeadIds([]);
  };

  const handleApproveAndAssign = (lead: Lead, agentId: string) => {
    const agent = salesAgents.find(a => a.id === agentId);
    onUpdateLead({
      ...lead,
      status: 'contacted',
      assignedSalesId: agent?.id,
      assignedSalesName: agent?.name,
      lastContactDate: new Date().toISOString().split('T')[0]
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header card with workflow explanation */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 relative overflow-hidden shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <div className="p-2 rounded-xl bg-amber-500/15 text-amber-300 border border-amber-500/25">
                <Target className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-black text-white">طابور مراجعة وتأهيل العملاء (Lead Qualification Queue)</h2>
            </div>
            <p className="text-xs text-[#94a3b8] max-w-2xl leading-relaxed">
              هنا يتم مراجعة بيانات المتفاعلين الجدد، مطابقة النطاق الجغرافي للمحافظة، تدقيق رقم الهاتف، احتساب الـ Lead Score آلياً، وتعيين المندوب المناسب لبدء محادثة WhatsApp.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-center">
              <div className="text-2xl font-black">{queueLeads.length}</div>
              <div className="text-[10px] font-semibold">بانتظار المراجعة</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Bulk Action Toolbar */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Governorate filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <MapPin className="w-4 h-4 text-[#5b92f7]" />
            <select
              value={governorateFilter}
              onChange={(e) => setGovernorateFilter(e.target.value)}
              className="bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2a6df2]"
            >
              <option value="all">كل المحافظات</option>
              <option value="الإسكندرية">الإسكندرية والساحل</option>
              <option value="القاهرة">القاهرة والجيزة</option>
              <option value="البحيرة">البحيرة وكفر الدوار</option>
              <option value="الغربية">طنطا والغربية</option>
              <option value="كفر الشيخ">كفر الشيخ</option>
              <option value="الدقهلية">المنصورة والدقهلية</option>
            </select>
          </div>

          {/* Lead Score filter */}
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <select
              value={scoreFilter}
              onChange={(e) => setScoreFilter(e.target.value)}
              className="bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2a6df2]"
            >
              <option value="all">كافة التقييمات (Score)</option>
              <option value="hot">عملاء ساخنون (Hot &gt;= 80%)</option>
              <option value="warm">عملاء متوسطون (Warm 60-79%)</option>
            </select>
          </div>
        </div>

        {/* Bulk Action Controls */}
        {selectedLeadIds.length > 0 && (
          <div className="flex items-center gap-2 bg-[#2a6df2]/15 border border-[#2a6df2]/30 px-3 py-1.5 rounded-xl text-xs w-full md:w-auto justify-between md:justify-start animate-fade-in shadow-md">
            <span className="font-bold text-[#5b92f7]">
              تم تحديد ({selectedLeadIds.length}) عميل
            </span>
            <div className="flex items-center gap-2">
              <select
                value={selectedAgentForBulk}
                onChange={(e) => setSelectedAgentForBulk(e.target.value)}
                className="bg-[#16171d] border border-[#2a6df2]/40 rounded-lg px-2.5 py-1 text-xs text-white"
              >
                {salesAgents.map(agent => (
                  <option key={agent.id} value={agent.id}>
                    تعيين لـ: {agent.name}
                  </option>
                ))}
              </select>
              <button
                onClick={handleBulkAssignSubmit}
                className="px-3 py-1 rounded-lg bg-[#2a6df2] hover:bg-[#3b82f6] text-white font-bold text-xs flex items-center gap-1 transition-all cursor-pointer shadow-sm"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>تطبيق التعيين والنقل</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Leads Queue Cards / Table */}
      {filteredQueue.length === 0 ? (
        <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-12 text-center space-y-3 shadow-lg">
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mx-auto">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">طابور المراجعة فارغ ومكتمل!</h3>
          <p className="text-xs text-[#94a3b8] max-w-md mx-auto">
            تمت مراجعة وتعيين كافة بيانات العملاء المتفاعلين بنجاح. يمكنك استيراد داتا جديدة أو متابعة الصفقات في الـ Pipeline.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Select All Checkbox Header */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#16171d] rounded-xl border border-white/[0.08] text-xs font-semibold text-slate-300">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedLeadIds.length === filteredQueue.length && filteredQueue.length > 0}
                onChange={toggleSelectAll}
                className="w-4 h-4 rounded text-[#2a6df2] focus:ring-[#2a6df2] bg-[#0f1014] border-slate-700"
              />
              <span>تحديد الكل ({filteredQueue.length} عميل)</span>
            </label>
            <span className="text-[#94a3b8]">إجمالي العملاء في الطابور: {filteredQueue.length}</span>
          </div>

          {filteredQueue.map((lead) => {
            const isSelected = selectedLeadIds.includes(lead.id);
            return (
              <div
                key={lead.id}
                className={`p-5 rounded-2xl border transition-all ${
                  isSelected 
                    ? 'bg-[#161a28] border-[#2a6df2]/70 shadow-[0_0_20px_rgba(42,109,242,0.2)]' 
                    : 'bg-[#0f1014] border-white/[0.08] hover:border-[#2a6df2]/40'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Lead main identity & metadata */}
                  <div className="flex items-start gap-3.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelect(lead.id)}
                      className="mt-1 w-4 h-4 rounded text-[#2a6df2] focus:ring-[#2a6df2] bg-[#0f1014] border-slate-700 cursor-pointer"
                    />

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-white">{lead.name}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs text-[#5b92f7] bg-[#2a6df2]/15 px-2 py-0.5 rounded border border-[#2a6df2]/30">
                            {lead.phone}
                          </span>
                          <WhatsAppVerifier 
                            phone={lead.phone} 
                            categoryOrNiche={lead.interest}
                            businessName={lead.name}
                            compact={true}
                          />
                        </div>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#16171d] border border-white/[0.08] text-slate-300">
                          📍 {lead.location}
                        </span>
                        {lead.work && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-cyan-950/40 text-cyan-300 border border-cyan-800/40">
                            💼 {lead.work}
                          </span>
                        )}
                      </div>

                      {/* Interaction / Inquiry snippet */}
                      {lead.interactionSnippet && (
                        <div className="text-xs text-slate-300 bg-[#16171d] p-2.5 rounded-xl border border-white/[0.08] flex items-start gap-2">
                          <span className="text-[#5b92f7] font-bold shrink-0">استفسار العميل:</span>
                          <span className="italic">"{lead.interactionSnippet}"</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#94a3b8] pt-1">
                        <span>الاهتمام: <strong className="text-slate-200">{lead.interest}</strong></span>
                        {lead.budget && (
                          <span>الميزانية المقدرة: <strong className="text-emerald-400">{lead.budget}</strong></span>
                        )}
                        <span>المصدر: <strong className="text-slate-200">{lead.source === 'page_engagement' ? 'تفاعل منشور فيسبوك' : lead.source === 'meta_lead_ads' ? 'إعلان Meta Lead Ads' : 'استيراد CSV'}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Score & Quick Assign Controls */}
                  <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-white/[0.08]">
                    {/* Score badge */}
                    <div className="text-center bg-[#16171d] px-3.5 py-2 rounded-xl border border-white/[0.08]">
                      <div className="text-[10px] text-[#94a3b8] font-semibold">Lead Score</div>
                      <div className={`text-lg font-black ${
                        lead.leadScore >= 80 ? 'text-emerald-400' : lead.leadScore >= 60 ? 'text-amber-400' : 'text-[#94a3b8]'
                      }`}>
                        {lead.leadScore}%
                      </div>
                      <span className={`text-[9px] uppercase font-bold px-1.5 py-0.2 rounded ${
                        lead.qualityTier === 'hot' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {lead.qualityTier}
                      </span>
                    </div>

                    {/* Assign & Move to Contacted */}
                    <div className="space-y-1.5">
                      <select
                        onChange={(e) => handleApproveAndAssign(lead, e.target.value)}
                        defaultValue=""
                        className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#2a6df2]"
                      >
                        <option value="" disabled>تعيين لمندوب المبيعات...</option>
                        {salesAgents.map(agent => (
                          <option key={agent.id} value={agent.id}>
                            {agent.name}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-2">
                        <a
                          href={generateWhatsAppUrl(lead.phone, `أهلاً بك يا أستاذ ${lead.name.split(' ')[0]}، معك فريق مبيعات ${lead.interest}...`)}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-600 border border-emerald-500/30 text-emerald-300 hover:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>فتح WhatsApp</span>
                        </a>

                        <button
                          onClick={() => onOpenLeadDetail(lead)}
                          className="px-3 py-1.5 rounded-xl bg-[#16171d] hover:bg-[#20222a] border border-white/[0.08] text-slate-200 font-medium text-xs transition-all cursor-pointer"
                        >
                          التفاصيل
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
