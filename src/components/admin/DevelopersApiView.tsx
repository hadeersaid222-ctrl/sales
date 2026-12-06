import React, { useState } from 'react';
import { Code2, Key, Copy, Check, Terminal, ShieldCheck } from 'lucide-react';

export const DevelopersApiView: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const apiKey = 'sk_live_salesos_99812480182749172401';

  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f1017] border border-white/[0.08] p-6 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/30 text-amber-300">
            <Code2 className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">بوابة المطورين وواجهات الـ API (Developers API & Webhooks)</h2>
            <p className="text-xs text-[#94a3b8]">ربط المنظومة مع Meta Webhooks وZapier وواجهات الـ REST API الخارجية.</p>
          </div>
        </div>
      </div>

      <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4 max-w-3xl">
        <h3 className="text-sm font-black text-white flex items-center gap-2">
          <Key className="w-4 h-4 text-amber-400" />
          <span>مفتاح الـ API السري (Production API Key)</span>
        </h3>

        <div className="flex items-center gap-2 bg-[#161722] p-3 rounded-2xl border border-white/[0.08]">
          <input
            type="password"
            value={apiKey}
            readOnly
            className="w-full bg-transparent text-amber-300 font-mono text-xs focus:outline-none"
          />
          <button
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'تم النسخ' : 'نسخ المفتاح'}</span>
          </button>
        </div>

        <div className="space-y-2 pt-3">
          <h4 className="text-xs font-bold text-slate-300">مثال إرسال عميل جديد عبر cURL:</h4>
          <pre className="bg-[#090a0f] p-4 rounded-2xl text-[11px] font-mono text-emerald-400 overflow-x-auto dir-ltr text-left border border-white/[0.05]">
{`curl -X POST https://api.salesos.app/v1/leads \\
  -H "Authorization: Bearer ${apiKey}" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Mostafa Salem",
    "phone": "+201013917789",
    "source": "facebook_post",
    "interest": "شقق لوران",
    "budget": "2800000"
  }'`}
          </pre>
        </div>
      </div>
    </div>
  );
};
