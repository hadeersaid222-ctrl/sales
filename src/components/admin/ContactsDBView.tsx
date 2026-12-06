import React, { useState } from 'react';
import { Contact2, Search, Filter, Phone, Mail, MapPin, Download, CheckCircle2 } from 'lucide-react';
import { Lead } from '../../types';
import { WhatsAppVerifier } from '../WhatsAppVerifier';

interface ContactsDBViewProps {
  leads: Lead[];
  onOpenLeadDetail: (lead: Lead) => void;
}

export const ContactsDBView: React.FC<ContactsDBViewProps> = ({
  leads,
  onOpenLeadDetail
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGov, setSelectedGov] = useState('all');

  const filtered = leads.filter(l => {
    const matchesSearch = l.name.toLowerCase().includes(searchTerm.toLowerCase()) || l.phone.includes(searchTerm);
    const matchesGov = selectedGov === 'all' || l.governorate === selectedGov;
    return matchesSearch && matchesGov;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f1017] border border-white/[0.08] p-6 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400">
            <Contact2 className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">دليل جهات الاتصال الشامل (Contacts Database)</h2>
            <p className="text-xs text-[#94a3b8]">جميع العملاء المستخرجين والمستوردين مع بيانات الاتصال والتقييم الجغرافي.</p>
          </div>
        </div>

        <div className="text-xs font-bold text-emerald-400">
          إجمالي المسجلين: {leads.length} عميل
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#0f1017] border border-white/[0.08] rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث بالاسم أو رقم الهاتف..."
            className="w-full bg-[#161722] border border-white/[0.08] rounded-xl pr-3 pl-9 py-2 text-white text-xs focus:outline-none focus:border-emerald-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </div>

        <select
          value={selectedGov}
          onChange={(e) => setSelectedGov(e.target.value)}
          className="bg-[#161722] border border-white/[0.08] rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-emerald-500"
        >
          <option value="all">جميع المحافظات</option>
          <option value="الإسكندرية">الإسكندرية</option>
          <option value="القاهرة">القاهرة</option>
          <option value="الغربية">الغربية</option>
          <option value="البحيرة">البحيرة</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 overflow-x-auto">
        <table className="w-full text-right text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] text-[#94a3b8] font-bold">
              <th className="py-3 px-3">الاسم والمهنة</th>
              <th className="py-3 px-3">رقم الهاتف</th>
              <th className="py-3 px-3">الموقع</th>
              <th className="py-3 px-3">المصدر</th>
              <th className="py-3 px-3">الحالة</th>
              <th className="py-3 px-3 text-center">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {filtered.map((lead) => (
              <tr key={lead.id} className="hover:bg-[#161722] transition-colors">
                <td className="py-3 px-3">
                  <div className="font-bold text-white">{lead.name}</div>
                  <div className="text-[10px] text-[#94a3b8]">{lead.work || 'مشتري مهتم'}</div>
                </td>
                <td className="py-3 px-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-emerald-400 dir-ltr text-right font-bold">{lead.phone}</span>
                    <WhatsAppVerifier 
                      phone={lead.phone} 
                      categoryOrNiche={lead.interest}
                      businessName={lead.name}
                      compact={true}
                      showPingButton={true}
                    />
                  </div>
                </td>
                <td className="py-3 px-3 text-slate-300">{lead.governorate}</td>
                <td className="py-3 px-3 text-[10px] text-slate-400">{lead.source}</td>
                <td className="py-3 px-3">
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 font-bold text-[10px]">
                    {lead.status}
                  </span>
                </td>
                <td className="py-3 px-3 text-center">
                  <button
                    onClick={() => onOpenLeadDetail(lead)}
                    className="px-3 py-1 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white font-bold transition-all cursor-pointer"
                  >
                    عرض الملف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
