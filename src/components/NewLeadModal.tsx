import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Lead, SalesAgent } from '../types';
import { calculateLeadScore, normalizePhoneNumber } from '../utils/helpers';
import { WhatsAppVerifier, WhatsAppPingResult } from './WhatsAppVerifier';

interface NewLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLead: (lead: Lead) => void;
  salesAgents: SalesAgent[];
}

export const NewLeadModal: React.FC<NewLeadModalProps> = ({
  isOpen,
  onClose,
  onAddLead,
  salesAgents
}) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [governorate, setGovernorate] = useState('الإسكندرية');
  const [interest, setInterest] = useState('شقق ومصايف الإسكندرية');
  const [budget, setBudget] = useState('1,500,000 ج.م');
  const [work, setWork] = useState('');
  const [interactionSnippet, setInteractionSnippet] = useState('');
  const [assignedSalesId, setAssignedSalesId] = useState(salesAgents[0]?.id || '');
  const [pingResult, setPingResult] = useState<WhatsAppPingResult | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    const normalizedPhone = normalizePhoneNumber(phone);
    const agent = salesAgents.find(a => a.id === assignedSalesId);

    const leadDraft: Partial<Lead> = {
      name,
      phone: normalizedPhone,
      governorate,
      interest,
      budget,
      work,
      interactionSnippet
    };

    const { score, tier } = calculateLeadScore(leadDraft);

    const isWA = pingResult?.hasWhatsApp ?? false;

    const newLead: Lead = {
      id: `lead-manual-${Date.now()}`,
      name,
      phone: normalizedPhone,
      email: email || undefined,
      gender: 'male',
      location: `${governorate}، مصر`,
      governorate,
      work: work || undefined,
      interest,
      budget: budget || undefined,
      leadScore: score,
      qualityTier: tier,
      source: 'manual_entry',
      status: 'review_queue',
      assignedSalesId: agent?.id,
      assignedSalesName: agent?.name,
      createdAt: new Date().toISOString().split('T')[0],
      interactionSnippet: interactionSnippet || undefined,
      consentOptIn: true,
      hasWhatsApp: isWA,
      phoneType: isWA ? 'mobile_whatsapp' : 'call_only',
      whatsAppStatus: isWA ? 'verified' : 'call_only',
      notes: []
    };

    onAddLead(newLead);
    onClose();
    setName('');
    setPhone('');
    setEmail('');
    setWork('');
    setInteractionSnippet('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-3xl p-6 max-w-lg w-full space-y-4 shadow-2xl text-xs">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#5b92f7]" />
            <span>إضافة عميل مهتم جديد يدوياً</span>
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-lg text-[#94a3b8] hover:text-white hover:bg-[#16171d] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-slate-300 font-bold mb-1">اسم العميل *</label>
            <input
              type="text"
              required
              placeholder="مثال: حسام القاضي"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-[#2a6df2]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-bold mb-1">رقم الهاتف / WhatsApp *</label>
              <input
                type="text"
                required
                placeholder="01012345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3.5 py-2 text-white font-mono focus:outline-none focus:border-[#2a6df2] dir-ltr text-left"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">المحافظة / النطاق الجغرافي</label>
              <select
                value={governorate}
                onChange={(e) => setGovernorate(e.target.value)}
                className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#2a6df2]"
              >
                <option value="الإسكندرية">الإسكندرية والساحل</option>
                <option value="القاهرة">القاهرة والجيزة</option>
                <option value="البحيرة">البحيرة وكفر الدوار</option>
                <option value="الغربية">طنطا والغربية</option>
                <option value="كفر الشيخ">كفر الشيخ</option>
                <option value="الدقهلية">المنصورة</option>
              </select>
            </div>
          </div>

          {/* Real-time WhatsApp Ping Verifier Card before saving */}
          {phone.trim().length >= 4 && (
            <WhatsAppVerifier 
              phone={phone} 
              interactiveCard={true} 
              onVerifyResult={setPingResult} 
            />
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-bold mb-1">الاهتمام</label>
              <input
                type="text"
                placeholder="مثال: شقق سكنية، عيادة، إلخ"
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
                className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-[#2a6df2]"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">الميزانية المتوقعة</label>
              <input
                type="text"
                placeholder="مثال: 2,000,000 ج.م"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3.5 py-2 text-white focus:outline-none focus:border-[#2a6df2]"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1">تفاصيل الاستفسار أو التعليق</label>
            <textarea
              rows={2}
              placeholder="نص السؤال أو الاستفسار الذي أبداه العميل..."
              value={interactionSnippet}
              onChange={(e) => setInteractionSnippet(e.target.value)}
              className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl p-2.5 text-white focus:outline-none focus:border-[#2a6df2]"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1">تعيين لمستشار المبيعات</label>
            <select
              value={assignedSalesId}
              onChange={(e) => setAssignedSalesId(e.target.value)}
              className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#2a6df2]"
            >
              {salesAgents.map(a => (
                <option key={a.id} value={a.id}>{a.name} ({a.role})</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#16171d] text-[#94a3b8] hover:text-white font-bold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] text-white font-bold shadow-[0_0_15px_rgba(42,109,242,0.3)] cursor-pointer"
            >
              إضافة العميل وتفعيل الـ Score
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
