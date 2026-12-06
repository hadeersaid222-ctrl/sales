import React, { useState } from 'react';
import { 
  X, 
  MessageCircle, 
  Sparkles, 
  Plus, 
  Send,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { Lead, SalesAgent, LeadStatus, LeadNote } from '../types';
import { generateWhatsAppUrl } from '../utils/helpers';
import { WhatsAppVerifier } from './WhatsAppVerifier';

interface LeadDetailModalProps {
  lead: Lead | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateLead: (updated: Lead) => void;
  salesAgents: SalesAgent[];
}

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({
  lead,
  isOpen,
  onClose,
  onUpdateLead,
  salesAgents
}) => {
  if (!isOpen || !lead) return null;

  const [noteText, setNoteText] = useState('');
  const [noteTag, setNoteTag] = useState('ملاحظة متابعة');
  const [customMessage, setCustomMessage] = useState(
    `أهلاً بك يا أستاذ ${lead.name.split(' ')[0]}، معك ${lead.assignedSalesName || 'مصطفى سالم'} بخصوص استفسارك عن ${lead.interest}...`
  );

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    const newNote: LeadNote = {
      id: `n-${Date.now()}`,
      author: 'مصطفى سالم',
      text: noteText,
      tag: noteTag,
      createdAt: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toISOString().split('T')[0]
    };

    onUpdateLead({
      ...lead,
      notes: [newNote, ...lead.notes]
    });
    setNoteText('');
  };

  const handleStatusChange = (status: LeadStatus) => {
    onUpdateLead({
      ...lead,
      status
    });
  };

  const handleSalesAssign = (agentId: string) => {
    const agent = salesAgents.find(a => a.id === agentId);
    onUpdateLead({
      ...lead,
      assignedSalesId: agent?.id,
      assignedSalesName: agent?.name
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-3xl p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl text-xs">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#2a6df2] flex items-center justify-center text-white font-black text-xl shadow-[0_0_20px_rgba(42,109,242,0.35)]">
              {lead.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-white">{lead.name}</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  lead.qualityTier === 'hot' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300'
                }`}>
                  {lead.qualityTier.toUpperCase()} • {lead.leadScore}%
                </span>
              </div>
              <div className="flex items-center gap-3 text-[#94a3b8] mt-1 flex-wrap">
                <span className="font-mono dir-ltr">{lead.phone}</span>
                <WhatsAppVerifier 
                  phone={lead.phone} 
                  categoryOrNiche={lead.interest}
                  businessName={lead.name}
                  compact={true}
                  showPingButton={true}
                />
                <span>•</span>
                <span>📍 {lead.location}</span>
                {lead.work && <span>• 💼 {lead.work}</span>}
              </div>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-lg text-[#94a3b8] hover:text-white hover:bg-[#16171d] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Follow-up Inactivity Alert if >= 3 days without updates */}
        {(() => {
          const isOverdue = lead.status !== 'won' && lead.status !== 'lost' && (
            lead.lastActivityDate || lead.lastContactDate || lead.createdAt
          );
          const daysInactive = (() => {
            const dateStr = lead.lastActivityDate || lead.lastContactDate || lead.createdAt;
            if (!dateStr) return 0;
            const diffTime = Math.abs(new Date().getTime() - new Date(dateStr).getTime());
            return Math.floor(diffTime / (1000 * 60 * 60 * 24));
          })();

          if (daysInactive >= 3 && lead.status !== 'won' && lead.status !== 'lost') {
            return (
              <div className="bg-rose-950/40 border border-rose-500/40 rounded-2xl p-3.5 flex items-center justify-between gap-3 text-xs shadow-md animate-fadeIn">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/40 shrink-0">
                    <Clock className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <div className="font-black text-white flex items-center gap-1.5">
                      <span>تنبيه المتابعة (Follow-up Alert): مر {daysInactive} أيام دون أي تحديث للحالة أو محادثة!</span>
                    </div>
                    <p className="text-[11px] text-rose-200/80 mt-0.5">
                      يُنصح بإرسال عرض سويفت مايند المباشر عبر الواتساب لتنشيط الفرصة وإغلاق الصفقة.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const today = new Date().toISOString().split('T')[0];
                    const updated = {
                      ...lead,
                      lastContactDate: today,
                      lastActivityDate: today,
                      notes: [
                        {
                          id: 'note-' + Date.now(),
                          author: 'مدير المتابعة',
                          text: 'تم تجديد متابعة العميل وتحديث تاريخ النشاط.',
                          createdAt: `${today} ${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`,
                          tag: 'متابعة'
                        },
                        ...lead.notes
                      ]
                    };
                    onUpdateLead(updated);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] shrink-0 transition-all cursor-pointer shadow-sm"
                >
                  تجديد المتابعة الآن ↻
                </button>
              </div>
            );
          }
          return null;
        })()}

        {/* Status and Assignment Action Strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#16171d] p-4 rounded-2xl border border-white/[0.08]">
          <div>
            <label className="block text-[#94a3b8] font-bold mb-1.5">مرحلة العميل في الـ Pipeline:</label>
            <select
              value={lead.status}
              onChange={(e) => handleStatusChange(e.target.value as LeadStatus)}
              className="w-full bg-[#0f1014] border border-white/[0.08] rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-[#2a6df2]"
            >
              <option value="new">جديد (New)</option>
              <option value="review_queue">طابور المراجعة (Review Queue)</option>
              <option value="contacted">تم التواصل (Contacted)</option>
              <option value="negotiating">مفاوضات وعروض (Negotiating)</option>
              <option value="meeting_scheduled">حجز موعد / معاينة (Meeting Scheduled)</option>
              <option value="won">تم إغلاق الصفقة بنجاح 🎉 (Won)</option>
              <option value="lost">غير مهتم (Lost)</option>
            </select>
          </div>

          <div>
            <label className="block text-[#94a3b8] font-bold mb-1.5">مستشار المبيعات المسؤول:</label>
            <select
              value={lead.assignedSalesId || ''}
              onChange={(e) => handleSalesAssign(e.target.value)}
              className="w-full bg-[#0f1014] border border-white/[0.08] rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-[#2a6df2]"
            >
              <option value="" disabled>اختر المسؤول...</option>
              {salesAgents.map(agent => (
                <option key={agent.id} value={agent.id}>
                  {agent.name} ({agent.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Lead Profile Details Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#16171d] p-3 rounded-xl border border-white/[0.08]">
            <span className="text-[#94a3b8] block text-[10px]">الاهتمام الأساسي</span>
            <strong className="text-slate-200 text-xs mt-0.5 block">{lead.interest}</strong>
          </div>

          <div className="bg-[#16171d] p-3 rounded-xl border border-white/[0.08]">
            <span className="text-[#94a3b8] block text-[10px]">الميزانية المتوقعة</span>
            <strong className="text-emerald-400 text-xs mt-0.5 block">{lead.budget || 'غير محدد'}</strong>
          </div>

          <div className="bg-[#16171d] p-3 rounded-xl border border-white/[0.08]">
            <span className="text-[#94a3b8] block text-[10px]">المصدر</span>
            <strong className="text-slate-200 text-xs mt-0.5 block">
              {lead.source === 'meta_lead_ads' ? 'إعلان Meta Ads' : lead.source === 'page_engagement' ? 'تفاعل فيسبوك' : 'استيراد CSV'}
            </strong>
          </div>

          <div className="bg-[#16171d] p-3 rounded-xl border border-white/[0.08]">
            <span className="text-[#94a3b8] block text-[10px]">تاريخ التسجيل</span>
            <strong className="text-slate-200 text-xs mt-0.5 block">{lead.createdAt}</strong>
          </div>
        </div>

        {/* Interaction snippet quote if exists */}
        {lead.interactionSnippet && (
          <div className="bg-[#16171d] p-3.5 rounded-xl border border-[#2a6df2]/30 space-y-1">
            <div className="text-[10px] text-[#5b92f7] font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>نص استفسار العميل الوارد:</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed italic">
              "{lead.interactionSnippet}"
            </p>
          </div>
        )}

        {/* Direct WhatsApp Messaging Box */}
        <div className="bg-[#121c1f] p-4 rounded-2xl border border-emerald-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <MessageCircle className="w-4 h-4" />
              <span>متابعة WhatsApp الفورية</span>
            </div>
            <span className="text-[10px] text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
              قناة مباشرة
            </span>
          </div>

          <textarea
            rows={3}
            value={customMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            className="w-full bg-[#091114] border border-emerald-500/30 rounded-xl p-3 text-white focus:outline-none focus:border-emerald-500 text-xs leading-relaxed"
          />

          <div className="flex justify-end">
            <a
              href={generateWhatsAppUrl(lead.phone, customMessage)}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-emerald-600/30 transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>إرسال وفتح المحادثة في WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Activity Notes & Log Timeline */}
        <div className="space-y-3">
          <h4 className="font-bold text-white text-xs">سجل الملاحظات والمتابعات الهاتفية ({lead.notes.length})</h4>

          {/* Add Note Form */}
          <form onSubmit={handleAddNote} className="flex gap-2">
            <input
              type="text"
              placeholder="اكتب ملاحظة مكالمة أو نتيجة تواصل جديدة..."
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              className="flex-1 bg-[#16171d] border border-white/[0.08] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-[#2a6df2] text-xs"
            />
            <select
              value={noteTag}
              onChange={(e) => setNoteTag(e.target.value)}
              className="bg-[#16171d] border border-white/[0.08] rounded-xl px-2.5 py-2 text-slate-300 text-xs"
            >
              <option value="مكالمة هاتفية">مكالمة هاتفية</option>
              <option value="متابعة واتساب">متابعة واتساب</option>
              <option value="حجز موعد">حجز موعد</option>
              <option value="تفاوض مالي">تفاوض مالي</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] text-white font-bold text-xs flex items-center gap-1 cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة</span>
            </button>
          </form>

          {/* Notes List */}
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {lead.notes.length === 0 ? (
              <div className="text-center text-[#64748b] py-4 text-[11px]">
                لا توجد ملاحظات مسجلة بعد لهذا العميل.
              </div>
            ) : (
              lead.notes.map((note) => (
                <div key={note.id} className="bg-[#16171d] p-3 rounded-xl border border-white/[0.08] space-y-1">
                  <div className="flex items-center justify-between text-[10px]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#5b92f7]">{note.author}</span>
                      {note.tag && (
                        <span className="px-1.5 py-0.5 rounded bg-[#0f1014] text-[#94a3b8] font-semibold border border-white/[0.05]">{note.tag}</span>
                      )}
                    </div>
                    <span className="text-[#64748b]">{note.createdAt}</span>
                  </div>
                  <p className="text-slate-300 text-xs leading-relaxed">{note.text}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
