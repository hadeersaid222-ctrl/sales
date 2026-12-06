import React, { useState } from 'react';
import { 
  Trash2, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  Database, 
  CalendarClock, 
  Users, 
  Rocket, 
  FileSpreadsheet, 
  Sparkles, 
  ShieldAlert,
  HelpCircle,
  Upload,
  ArrowRight
} from 'lucide-react';

interface SystemResetModalProps {
  isOpen: boolean;
  onClose: () => void;
  leadsCount: number;
  excelRemindersCount: number;
  campaignsCount: number;
  onResetAllData: () => void;
  onResetExcelOnly: () => void;
  onResetLeadsOnly: () => void;
  onRestoreDemoData: () => void;
  onOpenExcelTool?: () => void;
  onOpenImportModal?: () => void;
}

export const SystemResetModal: React.FC<SystemResetModalProps> = ({
  isOpen,
  onClose,
  leadsCount,
  excelRemindersCount,
  campaignsCount,
  onResetAllData,
  onResetExcelOnly,
  onResetLeadsOnly,
  onRestoreDemoData,
  onOpenExcelTool,
  onOpenImportModal
}) => {
  const [confirmStep, setConfirmStep] = useState<null | 'all' | 'excel' | 'leads' | 'restore'>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExecute = (action: 'all' | 'excel' | 'leads' | 'restore') => {
    if (action === 'all') {
      onResetAllData();
      setStatusMessage('تم تفريغ كافة بيانات السيستم بنجاح! المنظومة نظيفة وجاهزة تماماً لاستقبال بياناتك.');
    } else if (action === 'excel') {
      onResetExcelOnly();
      setStatusMessage('تم تفريغ شيت المواعيد والميتنجات بنجاح! يمكنك الآن رفع شيت إكسيل جديد.');
    } else if (action === 'leads') {
      onResetLeadsOnly();
      setStatusMessage('تم تفريغ عملاء الـ CRM وقوائم الاتصال بنجاح.');
    } else if (action === 'restore') {
      onRestoreDemoData();
      setStatusMessage('تمت استعادة البيانات التجريبية الافتراضية بنجاح.');
    }
    setConfirmStep(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn font-['Cairo',sans-serif]" dir="rtl">
      <div className="bg-[#0e1017] border border-white/[0.12] rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 left-5 p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-600 flex items-center justify-center text-white shadow-[0_0_20px_rgba(244,63,94,0.35)] shrink-0">
            <Trash2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <span>تفريغ وتصفير بيانات النظام (Clean Slate / Reset)</span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 font-bold">
                بداية جديدة
              </span>
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              خصّص المنظومة لبياناتك الخاصة: يمكنك تفريغ أي بيانات تجريبية سابقة لتبدأ برفع شيتاتك وقوائم عملائك الحقيقية.
            </p>
          </div>
        </div>

        {/* Status Alert if action taken */}
        {statusMessage && (
          <div className="mb-5 p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-between gap-2 animate-fadeIn">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{statusMessage}</span>
            </div>
            <button 
              onClick={() => setStatusMessage(null)}
              className="text-emerald-400 hover:text-white text-xs cursor-pointer px-2 py-1"
            >
              إغلاق
            </button>
          </div>
        )}

        {/* Current Data Overview */}
        <div className="bg-[#141622] border border-white/[0.08] rounded-2xl p-4 mb-6">
          <div className="text-[11px] font-black text-slate-400 mb-3 flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>حجم البيانات المسجلة حالياً في النظام:</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-[#1a1d2d] p-3 rounded-xl border border-white/[0.05]">
              <div className="text-lg font-black text-white font-mono">{leadsCount}</div>
              <div className="text-[10px] text-slate-400 mt-0.5 font-bold">عملاء CRM</div>
            </div>
            <div className="bg-[#1a1d2d] p-3 rounded-xl border border-white/[0.05]">
              <div className="text-lg font-black text-cyan-300 font-mono">{excelRemindersCount}</div>
              <div className="text-[10px] text-slate-400 mt-0.5 font-bold">مواعيد شيتات الإكسيل</div>
            </div>
            <div className="bg-[#1a1d2d] p-3 rounded-xl border border-white/[0.05]">
              <div className="text-lg font-black text-purple-300 font-mono">{campaignsCount}</div>
              <div className="text-[10px] text-slate-400 mt-0.5 font-bold">حملات تسويقية</div>
            </div>
          </div>
        </div>

        {/* Confirmation Screen if a button clicked */}
        {confirmStep !== null ? (
          <div className="bg-rose-950/30 border-2 border-rose-500/40 rounded-2xl p-5 mb-6 animate-fadeIn space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/40 shrink-0">
                <ShieldAlert className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h4 className="text-sm font-black text-white">
                  {confirmStep === 'all' && 'تأكيد التفريغ الشامل للنظام بالكامل'}
                  {confirmStep === 'excel' && 'تأكيد مسح شيتات ومواعيد الإكسيل فقط'}
                  {confirmStep === 'leads' && 'تأكيد مسح عملاء الـ CRM وقوائم الاتصال'}
                  {confirmStep === 'restore' && 'تأكيد استعادة البيانات التجريبية الافتراضية'}
                </h4>
                <p className="text-xs text-rose-200 mt-1 leading-relaxed">
                  {confirmStep === 'all' && 'سيتم تصفير جميع العملاء، والمواعيد في شيتات الإكسيل، والحملات، لتبدأ من شاشة فارغة ونظيفة تماماً. هل تريد المتابعة؟'}
                  {confirmStep === 'excel' && 'سيتم مسح جدول مواعيد الإكسيل والتنبيهات المجدولة لتتمكن من رفع شيت إكسيل جديد نظيف. باقي بيانات الـ CRM ستظل كما هي.'}
                  {confirmStep === 'leads' && 'سيتم مسح العملاء وجهات الاتصال من الـ CRM لتضيف عملاءك وقوائمك الخاصة.'}
                  {confirmStep === 'restore' && 'سيتم استرجاع مجموعة من العملاء والمواعيد التجريبية لشرح وتجربة مزايا المنظومة.'}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-rose-500/20">
              <button
                onClick={() => setConfirmStep(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-slate-300 text-xs font-bold transition-all cursor-pointer"
              >
                إلغاء التراجع
              </button>
              <button
                onClick={() => handleExecute(confirmStep)}
                className={`px-5 py-2 rounded-xl text-white font-black text-xs shadow-lg transition-all cursor-pointer ${
                  confirmStep === 'restore' 
                    ? 'bg-blue-600 hover:bg-blue-500 shadow-blue-500/30' 
                    : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
                }`}
              >
                {confirmStep === 'restore' ? 'نعم، استعد البيانات التجريبية' : 'نعم، قم بالتفريغ الآن'}
              </button>
            </div>
          </div>
        ) : (
          /* Reset Options List */
          <div className="space-y-3 mb-6">
            {/* Option 1: Full System Clean Slate */}
            <div className="bg-[#131522] hover:bg-[#181b2a] border border-rose-500/30 hover:border-rose-500/50 p-4 rounded-2xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-black text-white flex items-center gap-2">
                    <span>تفريغ شامل للنظام بالكامل (Clean Slate)</span>
                    <span className="text-[10px] px-2 py-0.2 rounded-md bg-rose-500/20 text-rose-300 font-bold">موصى به للبدء</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    مسح كافة عملاء الـ CRM، ومواعيد شيتات الإكسيل، والحملات، لتصبح المنظومة فارغة 100% وجاهزة لاستقبال شيتاتك الخاصة.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setConfirmStep('all')}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shrink-0 shadow-[0_0_15px_rgba(225,29,72,0.3)] transition-all cursor-pointer"
              >
                تفريغ شامل
              </button>
            </div>

            {/* Option 2: Excel Reminders Only */}
            <div className="bg-[#131522] hover:bg-[#181b2a] border border-cyan-500/30 hover:border-cyan-500/50 p-4 rounded-2xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shrink-0">
                  <CalendarClock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-black text-white">تفريغ شيتات ومواعيد الإكسيل فقط</div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    مسح جدول مواعيد الإكسيل والميتنجات والتنبيهات، لترفع شيت إكسيل متابعات خاص بك مباشرة دون المساس بباقي عملاء CRM.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setConfirmStep('excel')}
                className="px-4 py-2 rounded-xl bg-cyan-600/30 hover:bg-cyan-600 text-cyan-200 hover:text-white border border-cyan-500/40 font-black text-xs shrink-0 transition-all cursor-pointer"
              >
                تفريغ الإكسيل فقط
              </button>
            </div>

            {/* Option 3: Leads Only */}
            <div className="bg-[#131522] hover:bg-[#181b2a] border border-emerald-500/30 hover:border-emerald-500/50 p-4 rounded-2xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-black text-white">تفريغ عملاء الـ CRM وجهات الاتصال فقط</div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    مسح جميع بطاقات العملاء في خطوط المبيعات وطابور المراجعة لاستيراد قاعدة عملائك الجديدة.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setConfirmStep('leads')}
                className="px-4 py-2 rounded-xl bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/40 font-black text-xs shrink-0 transition-all cursor-pointer"
              >
                تفريغ العملاء فقط
              </button>
            </div>

            {/* Option 4: Restore Demo Data */}
            <div className="bg-[#131522] hover:bg-[#181b2a] border border-purple-500/30 hover:border-purple-500/50 p-4 rounded-2xl transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30 shrink-0">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-black text-white">استعادة البيانات التجريبية (Demo Data)</div>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    في أي وقت يمكنك استعادة بيانات العملاء والمواعيد النموذجية لتجربة وفحص مميزات السيستم.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setConfirmStep('restore')}
                className="px-4 py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-500/40 font-black text-xs shrink-0 transition-all cursor-pointer"
              >
                استعادة التجريبية
              </button>
            </div>
          </div>
        )}

        {/* Step-by-Step Next Actions Guide */}
        <div className="bg-[#11131e] border border-white/[0.06] rounded-2xl p-4">
          <div className="text-xs font-black text-white mb-2 flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span>ماذا تفعل بعد تفريغ السيستم لإضافة بياناتك؟</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
            <div className="p-2.5 rounded-xl bg-[#161926] border border-white/[0.04]">
              <div className="font-bold text-cyan-300 mb-1">1. رفع شيت متابعات ومواعيد:</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                ادخل على «منبه شيتات الإكسيل 🔔» واضغط على «رفع شيت إكسيل جديد (.xlsx)» وسيتعرف على المواعيد وأرقام الهواتف تلقائياً.
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#161926] border border-white/[0.04]">
              <div className="font-bold text-emerald-300 mb-1">2. إضافة عملاء CRM:</div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                اضغط على زر «البيانات 📊» في الشريط العلوي لاستيراد ملف CSV أو أضف عملاء جدد يدوياً برقم الهاتف والاهتمام.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-5 mt-5 border-t border-white/[0.08]">
          <span className="text-[11px] text-slate-400">
            بياناتك الجديدة ستحفظ تلقائياً في متصفحك حتى عند إعادة فتح الصفحة.
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white/[0.08] hover:bg-white/[0.15] text-white text-xs font-bold transition-all cursor-pointer"
          >
            إغلاق النافذة
          </button>
        </div>
      </div>
    </div>
  );
};
