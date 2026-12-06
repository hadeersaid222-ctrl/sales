import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Facebook, 
  Key, 
  CheckCircle2, 
  Copy, 
  Lock, 
  Check,
  HelpCircle,
  ArrowLeft,
  Sparkles,
  Layers,
  MessageSquare,
  Flame,
  FileSpreadsheet,
  Globe,
  Trash2,
  RefreshCw,
  Database
} from 'lucide-react';

interface MetaSettingsComplianceProps {
  onOpenResetModal?: () => void;
}

export const MetaSettingsCompliance: React.FC<MetaSettingsComplianceProps> = ({
  onOpenResetModal
}) => {
  const [webhookToken] = useState('sales_os_secure_token_889217');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeGuideTab, setActiveGuideTab] = useState<'workflow' | 'fb_connection' | 'post_scrape' | 'data_reset'>('workflow');

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#2a6df2]/15 text-[#5b92f7] border border-[#2a6df2]/25">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-black text-white">إعدادات مصادر Meta ودليل تشغيل Sales OS</h2>
          </div>
          <p className="text-xs text-[#94a3b8] mt-1">
            شرح كامل لكيفية العمل على النظام، وربط حساب فيسبوك، وسحب تفاعلات واستفسارات البوستات وتحويلها لمبيعات.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4" />
          <span>Meta Marketing API • متصل وجاهز</span>
        </div>
      </div>

      {/* Interactive Guide Tabs */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 space-y-5 shadow-lg">
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <HelpCircle className="w-4 h-4 text-[#5b92f7]" />
            <span>دليل التشغيل والربط السريع (Interactive Quick-Start Guide)</span>
          </div>
          <div className="flex gap-1.5 bg-[#16171d] p-1 rounded-xl border border-white/[0.08] text-xs">
            <button
              onClick={() => setActiveGuideTab('workflow')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeGuideTab === 'workflow' ? 'bg-[#2a6df2] text-white' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              1. دورة العمل في النظام
            </button>
            <button
              onClick={() => setActiveGuideTab('fb_connection')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeGuideTab === 'fb_connection' ? 'bg-[#2a6df2] text-white' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              2. طريقة الربط بفيسبوك
            </button>
            <button
              onClick={() => setActiveGuideTab('post_scrape')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeGuideTab === 'post_scrape' ? 'bg-[#2a6df2] text-white' : 'text-[#94a3b8] hover:text-white'
              }`}
            >
              3. سحب داتا من بوست فيسبوك
            </button>
            <button
              onClick={() => setActiveGuideTab('data_reset')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeGuideTab === 'data_reset' ? 'bg-rose-600 text-white shadow-[0_0_12px_rgba(225,29,72,0.4)]' : 'text-rose-400 hover:text-white hover:bg-rose-500/10'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>4. تفريغ وتصفير النظام</span>
            </button>
          </div>
        </div>

        {activeGuideTab === 'workflow' && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-white">كيف يعمل النظام خطوة بخطوة من الداتا حتى البيع:</h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] space-y-2">
                <div className="w-7 h-7 rounded-lg bg-[#2a6df2]/20 text-[#5b92f7] flex items-center justify-center font-black">1</div>
                <h5 className="font-bold text-slate-200">تغذية العملاء (Lead Ingest)</h5>
                <p className="text-[#94a3b8] text-[11px] leading-relaxed">
                  سحب العملاء من إعلانات Meta الفورية، أو استيراد ملف Excel، أو سحب تعليقات بوست فيسبوك وإيداعهم في "طابور المراجعة".
                </p>
              </div>

              <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] space-y-2">
                <div className="w-7 h-7 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-black">2</div>
                <h5 className="font-bold text-slate-200">التقييم الذكي والتصنيف</h5>
                <p className="text-[#94a3b8] text-[11px] leading-relaxed">
                  حساب الـ Lead Score تلقائياً بناءً على (رقم مصري، وجود ميزانية واضحة، تفاعل جاد) وتقسيمهم إلى Hot / Warm / Cold.
                </p>
              </div>

              <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] space-y-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">3</div>
                <h5 className="font-bold text-slate-200">صناعة قوالب الذكاء والـ Hooks</h5>
                <p className="text-[#94a3b8] text-[11px] leading-relaxed">
                  توليد رسائل افتتاحية شخصية مخصصة لكل محافظة ومشروع (مثل لوران أو التجمع) تضمن أعلى معدل رد وموافقة Opt-in.
                </p>
              </div>

              <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] space-y-2">
                <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center font-black">4</div>
                <h5 className="font-bold text-slate-200">المتابعة وإتمام الصفقات</h5>
                <p className="text-[#94a3b8] text-[11px] leading-relaxed">
                  فتح محادثات واتساب مباشرة برابط فوري مع تعيين العميل لمسؤول المبيعات وتحريكه في مسار الـ Kanban حتى توقيع العقد.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeGuideTab === 'fb_connection' && (
          <div className="space-y-3 text-xs bg-[#16171d] p-4 rounded-xl border border-white/[0.08]">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Facebook className="w-4 h-4 text-[#5b92f7]" />
              <span>خطوات ربط فيسبوك الرسمية لاستقبال العملاء تلقائياً (Meta Lead Ads Webhook):</span>
            </h4>
            <ol className="list-decimal list-inside space-y-2 text-[#94a3b8] leading-relaxed">
              <li>افتح <strong className="text-white">developers.facebook.com</strong> وأنشئ تطبيقاً من نوع Business.</li>
              <li>أضف منتج <strong className="text-white">Webhooks</strong> إلى التطبيق، واختر كائن <strong className="text-white">Page</strong>.</li>
              <li>في حقل <strong className="text-white">Callback URL</strong>، الصق الرابط الموجود بالأسفل: <code className="bg-[#0f1014] text-[#5b92f7] px-2 py-0.5 rounded">https://salesos.app/api/webhooks/meta-leads</code>.</li>
              <li>في حقل <strong className="text-white">Verify Token</strong>، الصق الرمز: <code className="bg-[#0f1014] text-[#5b92f7] px-2 py-0.5 rounded">{webhookToken}</code>.</li>
              <li>اشترك في أحداث <strong className="text-white">leadgen</strong> و <strong className="text-white">feed</strong> ليتم إرسال أي عميل يسجل في إعلاناتك أو يستفسر في الصفحة إلى لوحة Sales OS فوراً وبدون أي تدخل يدوي!</li>
            </ol>
          </div>
        )}

        {activeGuideTab === 'post_scrape' && (
          <div className="space-y-3 text-xs bg-[#16171d] p-4 rounded-xl border border-white/[0.08]">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>كيفية سحب العملاء وأرقام الهواتف من تعليقات منشور فيسبوك:</span>
            </h4>
            <div className="space-y-2 text-[#94a3b8] leading-relaxed">
              <p>
                <strong className="text-white">1. من زر "استيراد وتغذية الداتا" بالأعلى:</strong> اختر تبويب <strong className="text-[#5b92f7]">"سحب داتا من بوست فيسبوك"</strong>.
              </p>
              <p>
                <strong className="text-white">2. ضع رابط المنشور:</strong> مثل رابط بوست إعلان شقق لوران أو التجمع الذي عليه تعليقات مهتمين.
              </p>
              <p>
                <strong className="text-white">3. تفعيل الفلترة الذكية:</strong> يقوم النظام بالبحث في التعليقات عن أرقام الهواتف (010 / 011 / 012 / 015) والاستفسارات الجادة ("بكام"، "تفاصيل"، "معاينة")، ويستخرج اسم المعلق ورابط حسابه ويضيفهم فوراً لقائمة العملاء مع احتساب الـ Lead Score وإعداد رسالة WhatsApp مخصصة لاهتمام البوست!
              </p>
            </div>
          </div>
        )}

        {activeGuideTab === 'data_reset' && (
          <div className="space-y-4 bg-gradient-to-br from-rose-950/30 via-[#16171d] to-[#12131c] p-5 rounded-2xl border border-rose-500/30">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Trash2 className="w-4 h-4 text-rose-400" />
                  <span>تفريغ وتصفير النظام لإضافة بياناتك وشيتاتك الحقيقية (Clean Slate / Reset):</span>
                </h4>
                <p className="text-xs text-slate-300">
                  هل ترغب في مسح البيانات التجريبية والبدء بشاشة نظيفة 100% لإدخال شيتات مبيعاتك وعملائك؟
                </p>
              </div>

              {onOpenResetModal && (
                <button
                  onClick={onOpenResetModal}
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(225,29,72,0.4)] transition-all cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>فتح نافذة تفريغ النظام الآن</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-2">
              <div className="bg-[#191b28] p-3.5 rounded-xl border border-white/[0.06]">
                <div className="font-bold text-rose-400 mb-1 flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>1. تفريغ شامل بنقرة واحدة</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  يمسح كافة عملاء CRM، وشيتات الإكسيل، والحملات، لتبدأ من الصفر تماماً.
                </p>
              </div>

              <div className="bg-[#191b28] p-3.5 rounded-xl border border-white/[0.06]">
                <div className="font-bold text-cyan-400 mb-1 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>2. رفع شيت الإكسيل الخاص بك</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  بعد التفريغ، افتح أداة «منبه شيتات الإكسيل» وارفع ملفك لتفعيل التنبيهات على مواعيدك الحقيقية.
                </p>
              </div>

              <div className="bg-[#191b28] p-3.5 rounded-xl border border-white/[0.06]">
                <div className="font-bold text-purple-400 mb-1 flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>3. استرجاع البيانات التجريبية</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  يمكنك استعادة البيانات النموذجية في أي وقت إذا أردت استعراض وتجربة ميزات النظام.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Meta Webhook Integration Box */}
      <div className="bg-[#0f1014] border border-white/[0.08] rounded-2xl p-6 space-y-5 shadow-lg">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Facebook className="w-4 h-4 text-[#5b92f7]" />
          <span>بيانات ربط Webhook لاستقبال إعلانات فيسبوك وإنستغرام (Meta Lead Ads)</span>
        </h3>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block text-slate-300 font-bold mb-1">Webhook Callback URL</label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value="https://salesos.app/api/webhooks/meta-leads"
                className="flex-1 bg-[#16171d] border border-white/[0.08] rounded-xl px-3.5 py-2 text-[#5b92f7] font-mono focus:outline-none"
              />
              <button
                onClick={() => handleCopy("https://salesos.app/api/webhooks/meta-leads", "url")}
                className="px-4 py-2 rounded-xl bg-[#16171d] hover:bg-[#20222a] border border-white/[0.08] text-slate-200 font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {copiedKey === 'url' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copiedKey === 'url' ? 'تم النسخ' : 'نسخ الرابط'}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1">Verify Token (رمز التحقق)</label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={webhookToken}
                className="flex-1 bg-[#16171d] border border-white/[0.08] rounded-xl px-3.5 py-2 text-slate-200 font-mono focus:outline-none"
              />
              <button
                onClick={() => handleCopy(webhookToken, "token")}
                className="px-4 py-2 rounded-xl bg-[#16171d] hover:bg-[#20222a] border border-white/[0.08] text-slate-200 font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                {copiedKey === 'token' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copiedKey === 'token' ? 'تم النسخ' : 'نسخ الرمز'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Compliance & Policy Statement */}
      <div className="bg-[#0f1014] border border-emerald-500/20 rounded-2xl p-6 space-y-4 shadow-lg">
        <div className="flex items-center gap-2.5 text-emerald-400 font-bold text-sm">
          <Lock className="w-5 h-5" />
          <span>سياسة جمع البيانات وإعادة الاستهداف المعتمدة في Sales OS</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] space-y-2">
            <h4 className="font-bold text-slate-200">1. مصادر بيانات مصرح بها فقط</h4>
            <p className="text-[#94a3b8] leading-relaxed text-[11px]">
              النظام يعتمد بنسبة 100% على: استمارات Meta Lead Ads الرسمية، استيراد جهات الاتصال الخاصة بك (CSV)، وتفاعلات المنشورات التي تملك الصفحة حق إدارتها مع التحقق من صحة الأرقام.
            </p>
          </div>

          <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] space-y-2">
            <h4 className="font-bold text-slate-200">2. موافقة العميل الصريحة (Opt-in)</h4>
            <p className="text-[#94a3b8] leading-relaxed text-[11px]">
              جميع رسائل المتابعة عبر WhatsApp مصممة بصيغ تسأل العميل عن اهتمامه مع إمكانية الرد بطلب المعاينة أو إلغاء الاشتراك في أي وقت.
            </p>
          </div>

          <div className="bg-[#16171d] p-4 rounded-xl border border-white/[0.08] space-y-2">
            <h4 className="font-bold text-slate-200">3. تشفير وحماية أرقام الهواتف</h4>
            <p className="text-[#94a3b8] leading-relaxed text-[11px]">
              يتم حفظ السجلات وتصنيفها جغرافياً مع تطبيق معايير الأمان لمنع تسريب الداتا وتحديد صلاحيات الوصول حسب دور كل مستشار مبيعات.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
