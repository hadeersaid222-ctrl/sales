import React, { useState } from 'react';
import { 
  Instagram, 
  Download, 
  MessageCircle, 
  Heart, 
  Hash, 
  CheckCircle2, 
  Users,
  Search
} from 'lucide-react';
import { Lead } from '../../types';

interface InstagramToolsViewProps {
  onImportLeads: (leads: Lead[]) => void;
  leads: Lead[];
}

export const InstagramToolsView: React.FC<InstagramToolsViewProps> = ({
  onImportLeads,
  leads
}) => {
  const [postUrl, setPostUrl] = useState('https://instagram.com/p/C-928374619');
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedCount, setExtractedCount] = useState<number | null>(null);

  const handleExtract = () => {
    setIsExtracting(true);
    setTimeout(() => {
      const newLeads: Lead[] = [
        {
          id: `ig-lead-${Date.now()}-1`,
          name: 'نورهان القاضي (Nourhan El Kady)',
          phone: '+201018909876',
          gender: 'female',
          location: 'سموحة، الإسكندرية',
          governorate: 'الإسكندرية',
          work: 'مصممة ديكور داخلي',
          interest: 'فيلات مودرن وتشطيب ألترا لوكس',
          budget: '4,500,000 ج.م',
          leadScore: 91,
          qualityTier: 'hot',
          source: 'instagram',
          status: 'review_queue',
          createdAt: new Date().toISOString().split('T')[0],
          interactionSnippet: 'علقت على ريلز إنستجرام: "ممكن تفاصيل أنظمة السداد للشاليهات المتاحة للاستلام هذا الصيف؟"',
          consentOptIn: true,
          dealValue: 4500000,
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
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white shadow-[0_0_15px_rgba(219,39,119,0.3)]">
            <Instagram className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">منظومة إنستجرام (Instagram Lead Extractor)</h2>
            <p className="text-xs text-[#94a3b8]">سحب المتفاعلين مع Reels والمنشورات والرد التلقائي في الرسائل الخاصة (Direct Messages).</p>
          </div>
        </div>
      </div>

      <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4 max-w-2xl">
        <h3 className="text-sm font-black text-white">سحب تعليقات منشور / ريلز إنستجرام</h3>
        
        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-300 font-bold mb-1">رابط المنشور أو الـ Reel</label>
            <input
              type="text"
              value={postUrl}
              onChange={(e) => setPostUrl(e.target.value)}
              className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white dir-ltr text-left text-xs font-mono focus:outline-none focus:border-pink-500"
            />
          </div>

          <button
            onClick={handleExtract}
            disabled={isExtracting}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>{isExtracting ? 'جاري الاستخراج من إنستجرام...' : 'سحب المهتمين والرد الآلي في الخاص'}</span>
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
