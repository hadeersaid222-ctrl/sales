import React, { useState } from 'react';
import { 
  UploadCloud, 
  FileSpreadsheet, 
  Facebook, 
  CheckCircle2, 
  X, 
  ShieldCheck,
  Zap,
  Trash2
} from 'lucide-react';
import { Lead } from '../types';
import { calculateLeadScore, normalizePhoneNumber } from '../utils/helpers';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportLeads: (newLeads: Lead[]) => void;
  onOpenResetModal?: () => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  onImportLeads,
  onOpenResetModal
}) => {
  const [activeTab, setActiveTab] = useState<'csv' | 'facebook_post' | 'meta_webhook'>('csv');
  const [csvText, setCsvText] = useState('');
  const [consentChecked, setConsentChecked] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewLeads, setPreviewLeads] = useState<Partial<Lead>[]>([]);

  // Post Scraper state
  const [postUrl, setPostUrl] = useState('https://facebook.com/KingMasterRealEstate/posts/1092837461');
  const [postInterest, setPostInterest] = useState('شقق لوران وسيدي بشر البحرية');
  const [postGov, setPostGov] = useState('الإسكندرية');
  const [postExtractMode, setPostExtractMode] = useState<'all_comments' | 'phone_only' | 'keyword_interest'>('keyword_interest');

  if (!isOpen) return null;

  const sampleCsvData = `الاسم,الهاتف,المحافظة,الاهتمام,الميزانية
مروان الشناوي,01099887766,الإسكندرية,شقق لوران وسيدي جابر,2200000
داليا القاضي,01233445566,القاهرة,تاون هاوس في التجمع الخامس,4800000
كريم عبد الشافي,01122334455,البحيرة,شاليه بالساحل الشمالي,1600000`;

  const handleParseCsv = (raw: string) => {
    setCsvText(raw);
    const lines = raw.trim().split('\n');
    if (lines.length < 2) return;

    const parsed: Partial<Lead>[] = [];
    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map(s => s.trim().replace(/^"|"$/g, ''));
      if (parts.length >= 2 && parts[0] && parts[1]) {
        parsed.push({
          name: parts[0],
          phone: normalizePhoneNumber(parts[1]),
          governorate: parts[2] || 'الإسكندرية',
          location: `${parts[2] || 'الإسكندرية'}، مصر`,
          interest: parts[3] || 'عقارات ووحدات سكنية',
          budget: parts[4] ? `${parts[4]} ج.م` : undefined,
          source: 'csv_import'
        });
      }
    }
    setPreviewLeads(parsed);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      handleParseCsv(content);
    };
    reader.readAsText(file);
  };

  const handleExecuteImport = () => {
    if (previewLeads.length === 0 || !consentChecked) return;
    setIsProcessing(true);

    setTimeout(() => {
      const constructedLeads: Lead[] = previewLeads.map((p, idx) => {
        const { score, tier } = calculateLeadScore(p);
        return {
          id: `lead-import-${Date.now()}-${idx}`,
          name: p.name || 'عميل مستورد',
          phone: p.phone || '+201000000000',
          gender: 'male',
          location: p.location || 'الإسكندرية، مصر',
          governorate: p.governorate || 'الإسكندرية',
          interest: p.interest || 'عقارات سكنية واستثمار',
          budget: p.budget,
          leadScore: score,
          qualityTier: tier,
          source: 'csv_import',
          status: 'review_queue',
          createdAt: new Date().toISOString().split('T')[0],
          consentOptIn: true,
          notes: []
        };
      });

      onImportLeads(constructedLeads);
      setIsProcessing(false);
      onClose();
    }, 600);
  };

  const handleSimulatePostExtract = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const mockExtractedPostLeads: Lead[] = [
        {
          id: `post-lead-${Date.now()}-1`,
          facebookId: '1000789123847',
          name: 'م/ أحمد عبد الرازق',
          phone: '+201099882233',
          gender: 'male',
          location: `${postGov}، مصر`,
          governorate: postGov,
          work: 'مهندس استشاري',
          interest: postInterest,
          budget: '2,800,000 ج.م',
          leadScore: 94,
          qualityTier: 'hot',
          source: 'page_engagement',
          status: 'review_queue',
          createdAt: new Date().toISOString().split('T')[0],
          interactionSnippet: 'علق على البوست: "برجاء إرسال تفاصيل وأسعار الشقق البحرية في لوران والمساحات المتاحة 01099882233"',
          consentOptIn: true,
          dealValue: 2800000,
          notes: []
        },
        {
          id: `post-lead-${Date.now()}-2`,
          facebookId: '1000678239102',
          name: 'د. ياسمين الشاذلي',
          phone: '+201277665544',
          gender: 'female',
          location: `${postGov}، مصر`,
          governorate: postGov,
          work: 'طبيبة صيدلانية',
          interest: postInterest,
          budget: '3,400,000 ج.م',
          leadScore: 89,
          qualityTier: 'hot',
          source: 'page_engagement',
          status: 'review_queue',
          createdAt: new Date().toISOString().split('T')[0],
          interactionSnippet: 'علقت على البوست: "هل يوجد نظام تقسيط حتى 5 سنوات بدون فوائد؟ للتواصل واتساب 01277665544"',
          consentOptIn: true,
          dealValue: 3400000,
          notes: []
        },
        {
          id: `post-lead-${Date.now()}-3`,
          facebookId: '1000554433221',
          name: 'حازم النجار',
          phone: '+201144332211',
          gender: 'male',
          location: `${postGov}، مصر`,
          governorate: postGov,
          interest: postInterest,
          budget: '2,100,000 ج.م',
          leadScore: 82,
          qualityTier: 'warm',
          source: 'page_engagement',
          status: 'review_queue',
          createdAt: new Date().toISOString().split('T')[0],
          interactionSnippet: 'علق على المنشور: "مهتم بالمعاينة يوم الجمعة إن شاء الله رقمي 01144332211"',
          consentOptIn: true,
          dealValue: 2100000,
          notes: []
        }
      ];

      onImportLeads(mockExtractedPostLeads);
      setIsProcessing(false);
      onClose();
    }, 900);
  };

  const handleSimulateMetaSync = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const mockMetaLeads: Lead[] = [
        {
          id: `meta-lead-${Date.now()}-1`,
          facebookId: '10008492049182',
          name: 'طارق الدسوقي (Tarek Eldesouky)',
          phone: '+201019847123',
          gender: 'male',
          location: 'الإسكندرية، مصر',
          governorate: 'الإسكندرية',
          work: 'مقاول ومستثمر عقاري',
          interest: 'أبراج سيدي بشر البحرية',
          budget: '3,200,000 ج.م',
          leadScore: 92,
          qualityTier: 'hot',
          source: 'meta_lead_ads',
          status: 'review_queue',
          createdAt: new Date().toISOString().split('T')[0],
          interactionSnippet: 'سجل في استمارة Meta Lead Ads لطلب خطة سداد برج الياقوت الإسكندرية.',
          consentOptIn: true,
          dealValue: 3200000,
          notes: []
        },
        {
          id: `meta-lead-${Date.now()}-2`,
          facebookId: '10009283746192',
          name: 'منى سالم (Mona Salem)',
          phone: '+201284910293',
          gender: 'female',
          location: 'القاهرة الجديدة، مصر',
          governorate: 'القاهرة',
          interest: 'دوبلكس جاهز للاستلام الفوري',
          budget: '4,500,000 ج.م',
          leadScore: 88,
          qualityTier: 'hot',
          source: 'page_engagement',
          status: 'review_queue',
          createdAt: new Date().toISOString().split('T')[0],
          interactionSnippet: 'تفاعلت مع منشور Facebook: "هل يوجد استلام فوري في القاهرة الجديدة؟"',
          consentOptIn: true,
          dealValue: 4500000,
          notes: []
        }
      ];

      onImportLeads(mockMetaLeads);
      setIsProcessing(false);
      onClose();
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-3xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-5 shadow-2xl text-xs">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#2a6df2]/20 text-[#5b92f7] border border-[#2a6df2]/30">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white">استيراد وتغذية بيانات العملاء المهتمين</h3>
              <p className="text-[11px] text-[#94a3b8]">إضافة مصادر معتمدة وقانونية لطابور المراجعة وإعادة الاستهداف</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-[#94a3b8] hover:text-white hover:bg-[#16171d] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-[#16171d] p-1.5 rounded-2xl border border-white/[0.08]">
          <button
            onClick={() => setActiveTab('csv')}
            className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'csv' ? 'bg-[#2a6df2] text-white shadow-[0_0_15px_rgba(42,109,242,0.3)]' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>استيراد Excel / CSV</span>
          </button>

          <button
            onClick={() => setActiveTab('facebook_post')}
            className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'facebook_post' ? 'bg-[#2a6df2] text-white shadow-[0_0_15px_rgba(42,109,242,0.3)]' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <Facebook className="w-4 h-4 text-[#5b92f7]" />
            <span>سحب داتا من بوست فيسبوك</span>
          </button>

          <button
            onClick={() => setActiveTab('meta_webhook')}
            className={`py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'meta_webhook' ? 'bg-[#2a6df2] text-white shadow-[0_0_15px_rgba(42,109,242,0.3)]' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>تزامن Meta Lead Ads</span>
          </button>
        </div>

        {activeTab === 'csv' && (
          <div className="space-y-4">
            {onOpenResetModal && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-300">
                <div className="flex items-center gap-2">
                  <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="text-[11px] font-bold">
                    ترغب في تفريغ قاعدة البيانات القديمة ومسح العملاء التجريبيين أولاً؟
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenResetModal();
                  }}
                  className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] cursor-pointer shrink-0 transition-all shadow"
                >
                  تفريغ السيستم الآن
                </button>
              </div>
            )}

            {/* Drag Drop Box */}
            <div className="border-2 border-dashed border-white/[0.1] hover:border-[#2a6df2] rounded-2xl p-6 text-center space-y-3 bg-[#16171d] transition-colors">
              <UploadCloud className="w-10 h-10 text-[#5b92f7] mx-auto" />
              <div>
                <label className="cursor-pointer text-[#5b92f7] font-bold hover:underline">
                  اختر ملف CSV من جهازك
                  <input type="file" accept=".csv,.txt" onChange={handleFileUpload} className="hidden" />
                </label>
                <p className="text-[11px] text-[#94a3b8] mt-0.5">يدعم ملفات أكسيل المصدرة بصيغة CSV أو TXT</p>
              </div>
            </div>

            {/* Manual text paste */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-300 font-bold">أو الصق البيانات يدوياً (الاسم, الهاتف, المحافظة, الاهتمام, الميزانية)</label>
                <button
                  type="button"
                  onClick={() => handleParseCsv(sampleCsvData)}
                  className="text-[#5b92f7] text-[10px] hover:underline font-semibold cursor-pointer"
                >
                  تحميل بيانات نموذجية
                </button>
              </div>
              <textarea
                rows={4}
                value={csvText}
                onChange={(e) => handleParseCsv(e.target.value)}
                placeholder="الاسم, الهاتف, المحافظة, الاهتمام, الميزانية..."
                className="w-full bg-[#16171d] border border-white/[0.08] rounded-xl p-3 text-white font-mono text-[11px] focus:outline-none focus:border-[#2a6df2] dir-ltr text-left"
              />
            </div>

            {/* Parsed Preview */}
            {previewLeads.length > 0 && (
              <div className="bg-[#16171d] p-3 rounded-xl border border-white/[0.08] space-y-2">
                <div className="flex items-center justify-between text-slate-300 font-bold">
                  <span>معاينة البيانات المستخرجة ({previewLeads.length} عميل):</span>
                  <span className="text-emerald-400 text-[10px]">جاهز للإضافة</span>
                </div>
                <div className="max-h-28 overflow-y-auto space-y-1.5">
                  {previewLeads.map((p, i) => (
                    <div key={i} className="flex items-center justify-between bg-[#0f1014] px-2.5 py-1 rounded text-[11px] text-slate-200">
                      <span>{p.name} ({p.phone})</span>
                      <span className="text-[#5b92f7]">{p.governorate} • {p.interest}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'facebook_post' && (
          <div className="space-y-4 bg-[#16171d] p-5 rounded-2xl border border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#2a6df2]/20 text-[#5b92f7] border border-[#2a6df2]/30">
                <Facebook className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">سحب تفاعلات واستفسارات منشور فيسبوك (Facebook Post Engagement)</h4>
                <p className="text-[11px] text-[#94a3b8]">استخراج العملاء الذين تركوا أرقام هواتفهم أو استفسروا في التعليقات حول المشروع مع احتساب الـ Lead Score تلقائياً.</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-bold mb-1">رابط المنشور أو معرف المنشور (Post URL / ID)</label>
                <input
                  type="text"
                  value={postUrl}
                  onChange={(e) => setPostUrl(e.target.value)}
                  placeholder="https://facebook.com/yourpage/posts/123456789..."
                  className="w-full bg-[#0f1014] border border-white/[0.08] rounded-xl px-3.5 py-2 text-white font-mono text-xs focus:outline-none focus:border-[#2a6df2] dir-ltr text-left"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">المشروع / نوع الاهتمام</label>
                  <input
                    type="text"
                    value={postInterest}
                    onChange={(e) => setPostInterest(e.target.value)}
                    placeholder="مثال: شقق لوران وسيدي بشر"
                    className="w-full bg-[#0f1014] border border-white/[0.08] rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-[#2a6df2]"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">المحافظة / النطاق</label>
                  <select
                    value={postGov}
                    onChange={(e) => setPostGov(e.target.value)}
                    className="w-full bg-[#0f1014] border border-white/[0.08] rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-[#2a6df2]"
                  >
                    <option value="الإسكندرية">الإسكندرية والساحل</option>
                    <option value="القاهرة">القاهرة والجيزة</option>
                    <option value="البحيرة">البحيرة</option>
                    <option value="الغربية">الغربية</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">طريقة الفلترة الذكية</label>
                <select
                  value={postExtractMode}
                  onChange={(e) => setPostExtractMode(e.target.value as any)}
                  className="w-full bg-[#0f1014] border border-white/[0.08] rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-[#2a6df2]"
                >
                  <option value="keyword_interest">استخراج التعليقات الجادة والأرقام مع تحليل الاستفسارات (موصى به)</option>
                  <option value="phone_only">التعليقات التي تحتوي على أرقام هواتف فقط</option>
                  <option value="all_comments">كافة الحسابات المتفاعلة بالتعليقات</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleSimulatePostExtract}
              disabled={isProcessing || !postUrl}
              className="w-full py-2.5 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] text-white font-bold flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(42,109,242,0.3)] cursor-pointer disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>{isProcessing ? 'جاري فحص تعليقات البوست واستخراج العملاء...' : 'سحب العملاء المتفاعلين وإضافتهم لطابور المراجعة'}</span>
            </button>
          </div>
        )}

        {activeTab === 'meta_webhook' && (
          <div className="space-y-4 bg-[#16171d] p-5 rounded-2xl border border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-[#2a6df2]/20 text-[#5b92f7] border border-[#2a6df2]/30">
                <Facebook className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white">تزامن استمارات إعلانات Meta الفورية</h4>
                <p className="text-[11px] text-[#94a3b8]">سحب تلقائي للعملاء الذين سجلوا في استمارات فيسبوك وإنستغرام الرسمية لحسابك.</p>
              </div>
            </div>

            <div className="bg-[#0f1014] p-3 rounded-xl border border-white/[0.08] text-[11px] space-y-1 text-slate-300">
              <div className="flex justify-between">
                <span>الحساب المتصل: <strong>King Master Real Estate Page</strong></span>
                <span className="text-emerald-400 font-bold">نشط ومتصل</span>
              </div>
              <div className="flex justify-between text-[#94a3b8]">
                <span>الاستمارات النشطة: <strong>3 حملات عقارية جارية</strong></span>
                <span>آخر مزامنة: منذ دقيقة</span>
              </div>
            </div>

            <button
              onClick={handleSimulateMetaSync}
              disabled={isProcessing}
              className="w-full py-2.5 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] text-white font-bold flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(42,109,242,0.3)] cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>{isProcessing ? 'جاري جلب العملاء الجدد...' : 'سحب وتحديث العملاء الجدد الآن'}</span>
            </button>
          </div>
        )}

        {/* Consent Opt-in declaration */}
        <div className="pt-2 border-t border-white/[0.08]">
          <label className="flex items-start gap-2.5 cursor-pointer text-slate-300">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded text-[#2a6df2] focus:ring-[#2a6df2] bg-[#16171d] border-slate-700"
            />
            <span className="text-[11px] leading-relaxed">
              أقر بأن هذه البيانات تم جمعها من مصادر مصرح بها (إعلانات Meta أو استمارات مسجلة أو تفاعلات رسمية بموافقة العميل) وتخضع لمعايير الخصوصية المعتمدة.
            </span>
          </label>
        </div>

        {/* Action Buttons */}
        {activeTab === 'csv' && (
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#16171d] text-[#94a3b8] hover:text-white font-bold cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={handleExecuteImport}
              disabled={previewLeads.length === 0 || !consentChecked || isProcessing}
              className="px-6 py-2 rounded-xl bg-[#2a6df2] hover:bg-[#3b82f6] disabled:opacity-50 text-white font-bold shadow-[0_0_15px_rgba(42,109,242,0.3)] cursor-pointer"
            >
              {isProcessing ? 'جاري الاستيراد...' : `إضافة (${previewLeads.length}) عميل لطابور المراجعة`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
