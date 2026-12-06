import React, { useState, useEffect } from 'react';
import { 
  Send, 
  Play, 
  Pause, 
  Sparkles, 
  MessageSquare, 
  Smartphone,
  CheckCheck
} from 'lucide-react';
import { Campaign, Lead, WhatsAppTemplate, AudienceList } from '../types';
import { renderMessageTemplate } from '../utils/helpers';

interface WhatsAppCampaignsProps {
  campaigns: Campaign[];
  leads: Lead[];
  templates: WhatsAppTemplate[];
  audienceLists: AudienceList[];
  onCreateCampaign: (campaign: Campaign) => void;
  onOpenAIModal: () => void;
}

export const WhatsAppCampaigns: React.FC<WhatsAppCampaignsProps> = ({
  campaigns,
  leads,
  templates,
  audienceLists,
  onCreateCampaign,
  onOpenAIModal
}) => {
  const [activeCampaignList, setActiveCampaignList] = useState<Campaign[]>(campaigns);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign>(campaigns[0]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationIndex, setSimulationIndex] = useState(0);

  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0]?.id || '');
  const [messageBody, setMessageBody] = useState(templates[0]?.content || '');

  // Keep selected template in sync
  useEffect(() => {
    if (selectedTemplateId) {
      const t = templates.find(item => item.id === selectedTemplateId);
      if (t) setMessageBody(t.content);
    }
  }, [selectedTemplateId, templates]);

  // Preview lead for simulation
  const previewLead = leads[0] || {
    name: 'أسامة منصور',
    interest: 'شقق سكنية مطلة على البحر بالإسكندرية',
    governorate: 'الإسكندرية',
    location: 'الإسكندرية، مصر',
    phone: '+201021912895'
  };

  const previewRenderedMessage = renderMessageTemplate(
    messageBody,
    previewLead as Lead,
    'مصطفى سالم'
  );

  const handleToggleCampaignStatus = (campaignId: string) => {
    setActiveCampaignList(prev => prev.map(c => {
      if (c.id === campaignId) {
        const nextStatus = c.status === 'active' ? 'paused' : 'active';
        if (selectedCampaign.id === campaignId) {
          setSelectedCampaign({ ...c, status: nextStatus });
        }
        return { ...c, status: nextStatus };
      }
      return c;
    }));
  };

  const handleStartLiveSimulator = () => {
    setIsSimulating(true);
    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      setSimulationIndex(current);
      if (current >= 5) {
        clearInterval(interval);
        setIsSimulating(false);
      }
    }, 1800);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
              <Send className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-white">حملات إعادة الاستهداف ومتابعة WhatsApp</h2>
          </div>
          <p className="text-xs text-[#94a3b8] mt-1">
            إرسال عروض مخصصة واقتراحات بروشورات للمهتمين مع نظام فواصل زمنية ذكي لضمان أعلى معدل استجابة وأمان تام.
          </p>
        </div>

        <button
          onClick={onOpenAIModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] text-white text-xs font-bold shadow-[0_0_15px_rgba(42,109,242,0.3)] transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>توليد صيغ رسائل بالذكاء الاصطناعي</span>
        </button>
      </div>

      {/* Grid: Campaigns on Left, Live Simulator & Template Preview on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Campaigns List & Setup */}
        <div className="lg:col-span-2 space-y-5">
          {/* Active Campaigns Cards */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#94a3b8] uppercase tracking-wider">
              الحملات النشطة والمجدولة ({activeCampaignList.length})
            </h3>

            <div className="space-y-3">
              {activeCampaignList.map((campaign) => {
                const isSelected = selectedCampaign.id === campaign.id;
                const progressPct = Math.round((campaign.sentCount / campaign.audienceCount) * 100) || 0;

                return (
                  <div
                    key={campaign.id}
                    onClick={() => setSelectedCampaign(campaign)}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#161a28] border-[#2a6df2]/70 shadow-[0_0_20px_rgba(42,109,242,0.2)]'
                        : 'bg-[#0f1014] border-white/[0.08] hover:border-[#2a6df2]/40'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-sm text-white">{campaign.title}</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            campaign.status === 'active'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : 'bg-[#16171d] text-[#94a3b8] border border-white/[0.08]'
                          }`}>
                            {campaign.status === 'active' ? 'نشطة قيد الإرسال' : 'متوقفة مؤقتاً'}
                          </span>
                        </div>
                        <p className="text-xs text-[#94a3b8] mt-0.5">القائمة المستهدفة: {campaign.targetAudienceName}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleCampaignStatus(campaign.id);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                            campaign.status === 'active'
                              ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30'
                              : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30'
                          }`}
                        >
                          {campaign.status === 'active' ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>إيقاف مؤقت</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span>استئناف الإرسال</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-[#94a3b8]">نسبة الإنجاز: {campaign.sentCount} من {campaign.audienceCount}</span>
                        <span className="text-emerald-400 font-bold">{progressPct}%</span>
                      </div>
                      <div className="h-2 w-full bg-[#16171d] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#2a6df2] to-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Stats strip */}
                    <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/[0.08] text-center text-xs">
                      <div>
                        <span className="text-[#94a3b8] text-[10px] block">تم التسليم</span>
                        <strong className="text-white font-bold">{campaign.deliveredCount}</strong>
                      </div>
                      <div>
                        <span className="text-[#94a3b8] text-[10px] block">الفاصل الزمني</span>
                        <strong className="text-[#5b92f7] font-bold">{campaign.intervalSeconds} ثانية</strong>
                      </div>
                      <div>
                        <span className="text-[#94a3b8] text-[10px] block">الردود المهتمة</span>
                        <strong className="text-emerald-400 font-bold">{campaign.responseCount} ({Math.round((campaign.responseCount/campaign.sentCount)*100 || 0)}%)</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Message Customizer Box */}
          <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 space-y-4 shadow-lg">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#5b92f7]" />
              <span>تخصيص قالب الرسالة للحملة المحددة</span>
            </h3>

            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    onClick={() => {
                      setSelectedTemplateId(tpl.id);
                      setMessageBody(tpl.content);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      selectedTemplateId === tpl.id
                        ? 'bg-[#2a6df2] text-white shadow-sm'
                        : 'bg-[#16171d] text-[#94a3b8] hover:text-white border border-white/[0.08]'
                    }`}
                  >
                    {tpl.title}
                  </button>
                ))}
              </div>

              <textarea
                rows={5}
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl p-3.5 text-xs text-white placeholder-[#64748b] focus:outline-none focus:border-[#2a6df2] font-sans leading-relaxed"
              />

              <div className="flex items-center justify-between text-[11px] text-[#94a3b8]">
                <span>المتغيرات المدعومة: <code className="text-[#5b92f7]">{'{name}'}</code>, <code className="text-[#5b92f7]">{'{interest}'}</code>, <code className="text-[#5b92f7]">{'{city}'}</code>, <code className="text-[#5b92f7]">{'{agent}'}</code></span>
                <span className="text-emerald-400 font-semibold">تخصيص ديناميكي لكل عميل</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: WhatsApp Phone Simulator (Live Interaction preview) */}
        <div className="space-y-4">
          <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span>محاكي واتساب المباشر (Phone Preview)</span>
              </h3>
              <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Live Opt-in
              </span>
            </div>

            {/* Mock iPhone Chassis */}
            <div className="w-full bg-[#0a0c10] border-4 border-slate-800 rounded-[2.5rem] p-3 shadow-2xl relative overflow-hidden">
              {/* Phone Speaker & Dynamic Island */}
              <div className="w-24 h-4 bg-slate-800 rounded-full mx-auto mb-2"></div>

              {/* WhatsApp Header */}
              <div className="bg-[#1f2c34] text-white p-2.5 rounded-t-2xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-white text-xs">
                    {previewLead.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold text-white leading-tight">{previewLead.name}</div>
                    <div className="text-[9px] text-emerald-300">متصل الآن (Online)</div>
                  </div>
                </div>
                <div className="text-[10px] text-slate-400">WhatsApp</div>
              </div>

              {/* WhatsApp Chat Area */}
              <div 
                className="bg-[#0b141a] p-3 space-y-3 min-h-[320px] rounded-b-2xl text-xs relative overflow-y-auto flex flex-col justify-end"
                style={{
                  backgroundImage: 'radial-gradient(#1f2c34 1px, transparent 1px)',
                  backgroundSize: '16px 16px'
                }}
              >
                {/* Outgoing Message from Sales OS */}
                <div className="bg-[#005c4b] text-slate-100 p-3 rounded-2xl rounded-tr-none max-w-[90%] mr-auto space-y-1 shadow-md">
                  <p className="text-[11px] leading-relaxed whitespace-pre-line">
                    {previewRenderedMessage}
                  </p>
                  <div className="flex items-center justify-end gap-1 text-[9px] text-emerald-200/70 pt-0.5">
                    <span>11:42 ص</span>
                    <CheckCheck className="w-3 h-3 text-cyan-300" />
                  </div>
                </div>

                {/* Simulated reply if triggered */}
                {isSimulating && simulationIndex >= 2 && (
                  <div className="bg-[#202c33] text-slate-100 p-2.5 rounded-2xl rounded-tl-none max-w-[80%] ml-auto space-y-1 shadow-md animate-fade-in">
                    <p className="text-[11px] leading-relaxed">
                      أهلاً أستاذ مصطفى، نعم مهتم جداً بمعرفة الأسعار ونظام التقسيط. أرسل لي الـ PDF لو سمحت.
                    </p>
                    <div className="flex items-center justify-end text-[9px] text-slate-400">
                      <span>11:43 ص</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Simulator Action Button */}
              <div className="pt-3">
                <button
                  onClick={handleStartLiveSimulator}
                  disabled={isSimulating}
                  className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{isSimulating ? 'جاري محاكاة الاستجابة...' : 'تجربة إرسال واختبار الرد'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
