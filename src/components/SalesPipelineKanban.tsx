import React from 'react';
import { 
  KanbanSquare, 
  Plus, 
  MapPin, 
  MessageCircle, 
  DollarSign, 
  ArrowLeft, 
  ArrowRight,
  Sparkles,
  Phone
} from 'lucide-react';
import { Lead, SalesAgent, LeadStatus } from '../types';
import { generateWhatsAppUrl } from '../utils/helpers';
import { WhatsAppVerifier } from './WhatsAppVerifier';

interface SalesPipelineKanbanProps {
  leads: Lead[];
  salesAgents: SalesAgent[];
  onUpdateLeadStatus: (leadId: string, status: LeadStatus) => void;
  onOpenLeadDetail: (lead: Lead) => void;
}

interface ColumnConfig {
  id: LeadStatus;
  title: string;
  color: string;
  borderColor: string;
  badgeBg: string;
}

export const SalesPipelineKanban: React.FC<SalesPipelineKanbanProps> = ({
  leads,
  salesAgents,
  onUpdateLeadStatus,
  onOpenLeadDetail
}) => {
  const columns: ColumnConfig[] = [
    {
      id: 'contacted',
      title: 'تم التواصل الأول',
      color: 'text-[#5b92f7]',
      borderColor: 'border-[#2a6df2]/30',
      badgeBg: 'bg-[#2a6df2]/20 text-[#5b92f7]'
    },
    {
      id: 'negotiating',
      title: 'مفاوضات وعروض أسعار',
      color: 'text-indigo-400',
      borderColor: 'border-indigo-500/30',
      badgeBg: 'bg-indigo-500/20 text-indigo-300'
    },
    {
      id: 'meeting_scheduled',
      title: 'حجز موعد / معاينة',
      color: 'text-purple-400',
      borderColor: 'border-purple-500/30',
      badgeBg: 'bg-purple-500/20 text-purple-300'
    },
    {
      id: 'won',
      title: 'تم الإغلاق بنجاح 🎉',
      color: 'text-emerald-400',
      borderColor: 'border-emerald-500/30',
      badgeBg: 'bg-emerald-500/20 text-emerald-300'
    }
  ];

  const handleMoveStatus = (leadId: string, currentStatus: LeadStatus, direction: 'prev' | 'next') => {
    const statusOrder: LeadStatus[] = ['new', 'review_queue', 'contacted', 'negotiating', 'meeting_scheduled', 'won'];
    const currentIndex = statusOrder.indexOf(currentStatus);
    if (currentIndex === -1) return;

    if (direction === 'next' && currentIndex < statusOrder.length - 1) {
      onUpdateLeadStatus(leadId, statusOrder[currentIndex + 1]);
    } else if (direction === 'prev' && currentIndex > 0) {
      onUpdateLeadStatus(leadId, statusOrder[currentIndex - 1]);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#2a6df2]/15 text-[#5b92f7] border border-[#2a6df2]/25">
              <KanbanSquare className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-white">خط سير المبيعات والصفقات (Sales Pipeline Kanban)</h2>
          </div>
          <p className="text-xs text-[#94a3b8] mt-1">
            متابعة مراحل تحول العميل من أول رسالة ترحيبية حتى إغلاق الصفقة وحجز الوحدة.
          </p>
        </div>

        <div className="text-xs text-[#94a3b8]">
          إجمالي الفرص في خط السير: <strong className="text-white font-bold">{leads.filter(l => ['contacted', 'negotiating', 'meeting_scheduled', 'won'].includes(l.status)).length} عميل</strong>
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
        {columns.map((col) => {
          const colLeads = leads.filter(l => l.status === col.id);
          const colValue = colLeads.reduce((sum, l) => sum + (l.dealValue || 0), 0);

          return (
            <div key={col.id} className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-4 space-y-3 min-h-[500px] flex flex-col shadow-lg">
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                <div className="flex items-center gap-2">
                  <h3 className={`font-bold text-xs ${col.color}`}>{col.title}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${col.badgeBg}`}>
                    {colLeads.length}
                  </span>
                </div>
                {colValue > 0 && (
                  <span className="text-[10px] text-emerald-400 font-bold">
                    {(colValue / 1000).toLocaleString('ar-EG')} ألف
                  </span>
                )}
              </div>

              {/* Cards List in this column */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[70vh] pr-0.5">
                {colLeads.length === 0 ? (
                  <div className="h-32 border border-dashed border-white/[0.08] rounded-xl flex items-center justify-center text-[11px] text-[#64748b]">
                    لا توجد صفقات في هذه المرحلة
                  </div>
                ) : (
                  colLeads.map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => onOpenLeadDetail(lead)}
                      className="bg-[#16171d] hover:bg-[#1c1d25] border border-white/[0.08] hover:border-[#2a6df2]/50 rounded-xl p-3.5 space-y-2.5 transition-all shadow-md cursor-pointer group"
                    >
                      {/* Lead name and score */}
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-xs text-white group-hover:text-[#5b92f7] transition-colors">
                          {lead.name}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#2a6df2]/15 text-[#5b92f7] border border-[#2a6df2]/30 shrink-0">
                          {lead.leadScore}%
                        </span>
                      </div>

                      {/* Lead interest & location */}
                      <div className="text-[11px] text-[#94a3b8] space-y-0.5">
                        <div className="text-slate-200">{lead.interest}</div>
                        <div className="flex items-center gap-1 text-[10px]">
                          <MapPin className="w-3 h-3 text-[#5b92f7]" />
                          <span>{lead.location}</span>
                        </div>
                      </div>

                      {/* Budget / Deal Value */}
                      {lead.budget && (
                        <div className="text-[11px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-1 rounded-lg border border-emerald-500/20">
                          الميزانية: {lead.budget}
                        </div>
                      )}

                      {/* Phone & WhatsApp Verifier */}
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.04]">
                        <span className="font-mono text-slate-300 dir-ltr text-[11px] font-bold">{lead.phone}</span>
                        <WhatsAppVerifier 
                          phone={lead.phone} 
                          categoryOrNiche={lead.interest}
                          businessName={lead.name}
                          compact={true}
                        />
                      </div>

                      {/* Sales Agent & Actions footer */}
                      <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between text-[10px]">
                        <span className="text-[#94a3b8]">
                          {lead.assignedSalesName ? `👤 ${lead.assignedSalesName}` : 'غير معين'}
                        </span>

                        {/* Move step arrows */}
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleMoveStatus(lead.id, lead.status, 'prev')}
                            title="إرجاع للمرحلة السابقة"
                            className="p-1 rounded bg-[#0f1014] hover:bg-[#2a6df2] text-[#94a3b8] hover:text-white border border-white/[0.08] transition-colors"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                          {lead.hasWhatsApp !== false && lead.phoneType !== 'call_only' ? (
                            <a
                              href={generateWhatsAppUrl(lead.phone, `أهلاً بك يا أستاذ ${lead.name.split(' ')[0]}، معك ${lead.assignedSalesName || 'فريق المبيعات'}...`)}
                              target="_blank"
                              rel="noreferrer"
                              title="مراسلة عبر واتساب"
                              className="p-1 rounded bg-emerald-500/15 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/30 transition-colors"
                            >
                              <MessageCircle className="w-3 h-3" />
                            </a>
                          ) : (
                            <a
                              href={`tel:${lead.phone}`}
                              title="اتصال هاتفي مباشر (لا يوجد واتساب)"
                              className="p-1 rounded bg-amber-500/15 hover:bg-amber-600 text-amber-300 hover:text-white border border-amber-500/30 transition-colors"
                            >
                              <Phone className="w-3 h-3" />
                            </a>
                          )}
                          <button
                            onClick={() => handleMoveStatus(lead.id, lead.status, 'next')}
                            title="ترقية للمرحلة التالية"
                            className="p-1 rounded bg-[#0f1014] hover:bg-[#2a6df2] text-[#94a3b8] hover:text-white border border-white/[0.08] transition-colors"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
