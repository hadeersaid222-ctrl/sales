import React, { useState } from 'react';
import { Send, Users, Download, CheckCircle2, MessageSquare, Bot } from 'lucide-react';
import { Lead } from '../../types';

interface TelegramToolsViewProps {
  onImportLeads: (leads: Lead[]) => void;
  leads: Lead[];
}

export const TelegramToolsView: React.FC<TelegramToolsViewProps> = ({
  onImportLeads,
  leads
}) => {
  const [groupUsername, setGroupUsername] = useState('@Alexandria_RealEstate_VIP');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedCount, setExtractedCount] = useState<number | null>(null);

  const handleExtract = () => {
    setIsExtracting(true);
    setTimeout(() => {
      const newLeads: Lead[] = [
        {
          id: `tg-lead-${Date.now()}-1`,
          name: 'كريم ممدوح (Karim Mamdouh)',
          phone: '+201129988776',
          gender: 'male',
          location: 'الإسكندرية، مصر',
          governorate: 'الإسكندرية',
          interest: 'عقارات واستثمارات تجارية',
          budget: '3,000,000 ج.م',
          leadScore: 84,
          qualityTier: 'hot',
          source: 'telegram',
          status: 'review_queue',
          createdAt: new Date().toISOString().split('T')[0],
          interactionSnippet: 'عضو نشط في جروب عقارات الإسكندرية وطلب قائمة مشروعات الساحل الشمالي.',
          consentOptIn: true,
          dealValue: 3000000,
          notes: []
        }
      ];

      onImportLeads(newLeads);
      setIsExtracting(false);
      setExtractedCount(newLeads.length);
    }, 900);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f1017] border border-white/[0.08] p-6 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-sky-500/20 border border-sky-500/30 text-sky-400">
            <Send className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">منظومة تليجرام (Telegram Suite)</h2>
            <p className="text-xs text-[#94a3b8]">استخراج أعضاء المجموعات العقارية وإرسال البث المباشر (Broadcast Bot).</p>
          </div>
        </div>
      </div>

      <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4 max-w-2xl">
        <h3 className="text-sm font-black text-white">سحب أعضاء مجموعة تليجرام</h3>
        
        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-300 font-bold mb-1">يوزر الجروب أو الرابط (@group_name)</label>
            <input
              type="text"
              value={groupUsername}
              onChange={(e) => setGroupUsername(e.target.value)}
              className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white dir-ltr text-left text-xs font-mono focus:outline-none focus:border-sky-500"
            />
          </div>

          <button
            onClick={handleExtract}
            disabled={isExtracting}
            className="w-full py-3 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isExtracting ? 'جاري فحص أعضاء المجموعة...' : 'سحب المتفاعلين النشطين'}</span>
          </button>

          {extractedCount !== null && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>تم استخراج المتفاعلين وإضافتهم لطابور المراجعة بنجاح!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
