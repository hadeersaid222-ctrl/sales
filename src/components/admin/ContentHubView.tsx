import React, { useState } from 'react';
import { MessageSquareText, Copy, Check, Sparkles, Plus } from 'lucide-react';
import { WhatsAppTemplate } from '../../types';
import { initialTemplates } from '../../data/mockData';

export const ContentHubView: React.FC = () => {
  const [templates, setTemplates] = useState<WhatsAppTemplate[]>(initialTemplates);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f1017] border border-white/[0.08] p-6 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-600/20 border border-amber-500/30 text-amber-400">
            <MessageSquareText className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">مركز المحتوى والنصوص الإعلانية (Content Hub & Copywriting)</h2>
            <p className="text-xs text-[#94a3b8]">نصوص وقوالب رسائل المبيعات المصاغة بأسلوب البيع المباشر والمتابعة الاحترافية.</p>
          </div>
        </div>

        <button className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-black font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>إضافة قالب جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {templates.map((tpl) => (
          <div key={tpl.id} className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-black text-white">{tpl.title}</h3>
                <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-300 text-[10px] font-bold">
                  {tpl.category}
                </span>
              </div>
              <div className="bg-[#161722] p-3 rounded-xl text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-wrap">
                {tpl.content}
              </div>
            </div>

            <div className="pt-2 border-t border-white/[0.05] flex items-center justify-between">
              <div className="flex gap-1">
                {tpl.suggestedVariables.map(v => (
                  <span key={v} className="text-[9px] font-mono text-slate-400">{v}</span>
                ))}
              </div>
              <button
                onClick={() => handleCopy(tpl.id, tpl.content)}
                className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
              >
                {copiedId === tpl.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === tpl.id ? 'تم النسخ' : 'نسخ النص'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
