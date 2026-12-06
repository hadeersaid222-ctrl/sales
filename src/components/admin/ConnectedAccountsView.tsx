import React, { useState } from 'react';
import { Users, Plus, CheckCircle2, RefreshCw, Facebook, MessageSquare, Instagram, Send, ShieldCheck } from 'lucide-react';
import { ConnectedAccount } from '../../types';
import { initialConnectedAccounts } from '../../data/mockData';

export const ConnectedAccountsView: React.FC = () => {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>(initialConnectedAccounts);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f1017] border border-white/[0.08] p-6 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">إدارة الحسابات والقنوات المتصلة (Connected Accounts)</h2>
            <p className="text-xs text-[#94a3b8]">ربط صفحات فيسبوك، خوادم WhatsApp Cloud API، وحسابات إنستجرام وتليجرام.</p>
          </div>
        </div>

        <button className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>ربط حساب جديد</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {accounts.map((acc) => {
          const getIcon = () => {
            if (acc.platform === 'facebook') return <Facebook className="w-5 h-5 text-blue-400" />;
            if (acc.platform === 'whatsapp') return <MessageSquare className="w-5 h-5 text-emerald-400" />;
            if (acc.platform === 'instagram') return <Instagram className="w-5 h-5 text-pink-400" />;
            return <Send className="w-5 h-5 text-sky-400" />;
          };

          return (
            <div
              key={acc.id}
              className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-5 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#161722] border border-white/[0.05]">
                  {getIcon()}
                </div>
                <div>
                  <h3 className="text-xs font-black text-white">{acc.accountName}</h3>
                  <div className="text-[10px] text-[#94a3b8] font-mono">{acc.identifier}</div>
                  <div className="text-[10px] text-emerald-400 mt-1 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>{acc.lastSync}</span>
                  </div>
                </div>
              </div>

              <div className="text-left">
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold">
                  متصل وجاهز
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
