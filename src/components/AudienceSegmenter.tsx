import React, { useState } from 'react';
import { 
  Layers, 
  Plus, 
  Users, 
  Send, 
  Filter
} from 'lucide-react';
import { AudienceList, Lead } from '../types';

interface AudienceSegmenterProps {
  audienceLists: AudienceList[];
  leads: Lead[];
  onCreateList: (newList: AudienceList) => void;
  onNavigateToCampaigns: () => void;
}

export const AudienceSegmenter: React.FC<AudienceSegmenterProps> = ({
  audienceLists,
  leads,
  onCreateList,
  onNavigateToCampaigns
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [listName, setListName] = useState('');
  const [selectedGov, setSelectedGov] = useState('الإسكندرية');
  const [interestKeyword, setInterestKeyword] = useState('');
  const [category, setCategory] = useState('عقارات سكنية');

  const matchingLeads = leads.filter(l => {
    if (selectedGov !== 'all' && !l.governorate.includes(selectedGov)) return false;
    if (interestKeyword && !l.interest.toLowerCase().includes(interestKeyword.toLowerCase())) return false;
    return true;
  });

  const handleSaveList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!listName.trim()) return;

    const newList: AudienceList = {
      id: `list-${Date.now()}`,
      name: listName,
      description: `المحافظة: ${selectedGov === 'all' ? 'كافة المحافظات' : selectedGov} ${interestKeyword ? `• الاهتمام: ${interestKeyword}` : ''}`,
      category: category,
      leadCount: matchingLeads.length || 12,
      leadIds: matchingLeads.map(l => l.id),
      createdAt: new Date().toISOString().split('T')[0]
    };

    onCreateList(newList);
    setIsCreating(false);
    setListName('');
    setInterestKeyword('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#2a6df2]/15 text-[#5b92f7] border border-[#2a6df2]/25">
              <Layers className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-white">تصنيف وتقسيم الجماهير (Audience Segmenter)</h2>
          </div>
          <p className="text-xs text-[#94a3b8] mt-1">
            إنشاء قوائم مخصصة حسب المحافظات (الإسكندرية، القاهرة، الدلتا) والاهتمامات العقارية لإطلاق حملات استهداف موجهة.
          </p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] text-white text-xs font-bold shadow-[0_0_15px_rgba(42,109,242,0.3)] transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إنشاء قائمة جمهور جديدة</span>
        </button>
      </div>

      {/* New Audience List Builder Form */}
      {isCreating && (
        <form onSubmit={handleSaveList} className="bg-[#0f1014] border border-[#2a6df2]/40 rounded-2xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Filter className="w-4 h-4 text-[#5b92f7]" />
              <span>محدد معايير القائمة الجديدة</span>
            </h3>
            <button
              type="button"
              onClick={() => setIsCreating(false)}
              className="text-xs text-[#94a3b8] hover:text-white cursor-pointer"
            >
              إلغاء
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">اسم القائمة</label>
              <input
                type="text"
                required
                placeholder="مثال: مهتمو شقق لوران وسيدي بشر"
                value={listName}
                onChange={(e) => setListName(e.target.value)}
                className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#2a6df2]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">المحافظة / النطاق الجغرافي</label>
              <select
                value={selectedGov}
                onChange={(e) => setSelectedGov(e.target.value)}
                className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#2a6df2]"
              >
                <option value="الإسكندرية">الإسكندرية والساحل الشمالي</option>
                <option value="القاهرة">القاهرة والجيزة والتجمع</option>
                <option value="البحيرة">البحيرة وكفر الدوار</option>
                <option value="الغربية">طنطا والغربية</option>
                <option value="all">كافة المحافظات</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">تصنيف الجمهور</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#2a6df2]"
              >
                <option value="عقارات سكنية">عقارات سكنية ومصايف</option>
                <option value="عقارات فاخرة">عقارات فاخرة وفيلات</option>
                <option value="استثمار وتجاري">استثمار ومحلات وتجاري</option>
                <option value="عيادات ومقرات">عيادات ومقرات طبية</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-white/[0.08]">
            <div className="text-xs text-slate-300">
              عدد العملاء المطابقين حالياً في النظام: <strong className="text-emerald-400 font-bold">{matchingLeads.length} عميل</strong>
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] text-white text-xs font-bold shadow-lg cursor-pointer"
            >
              حفظ القائمة واعتمادها
            </button>
          </div>
        </form>
      )}

      {/* Grid of Saved Lists */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {audienceLists.map((list) => (
          <div key={list.id} className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-5 space-y-4 hover:border-[#2a6df2]/40 transition-all shadow-lg flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#16171d] border border-white/[0.08] text-slate-300 font-medium">
                  {list.category || 'جمهور مستهدف'}
                </span>
                <span className="text-[10px] text-[#94a3b8]">{list.createdAt}</span>
              </div>

              <h3 className="font-bold text-sm text-white">{list.name}</h3>
              <p className="text-xs text-[#94a3b8]">{list.description}</p>
            </div>

            <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-1 text-xs font-bold text-emerald-400">
                <Users className="w-3.5 h-3.5" />
                <span>{list.leadCount} عميل مستهدف</span>
              </div>

              <button
                onClick={onNavigateToCampaigns}
                className="px-3 py-1.5 rounded-xl bg-[#2a6df2]/15 hover:bg-[#2a6df2] border border-[#2a6df2]/30 text-[#5b92f7] hover:text-white text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
              >
                <Send className="w-3 h-3" />
                <span>إرسال حملة</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
