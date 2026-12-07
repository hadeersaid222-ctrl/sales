import React, { useEffect, useState } from 'react';
import {
  Mail,
  Send,
  X,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { isValidEmailAddress, sendGmailEmail } from '../../services/gmailAuth';

export interface GmailOutboundDraft {
  leadId: string;
  businessName: string;
  to: string;
  subject: string;
  body: string;
  reportUrl?: string;
  followUpStep?: number;
}

export interface GmailSentMeta {
  sentTo: string;
  messageId?: string;
  threadId?: string;
  followUpStep?: number;
}

interface GmailSendConfirmModalProps {
  isOpen: boolean;
  senderEmail: string;
  drafts: GmailOutboundDraft[];
  onClose: () => void;
  onEmailSent: (leadId: string, meta: GmailSentMeta) => void;
  onAuthExpired?: () => void;
}

export const GmailSendConfirmModal: React.FC<GmailSendConfirmModalProps> = ({
  isOpen,
  senderEmail,
  drafts,
  onClose,
  onEmailSent,
  onAuthExpired,
}) => {
  const isSingle = drafts.length === 1;

  // Single-mode editable fields
  const [singleTo, setSingleTo] = useState('');
  const [singleSubject, setSingleSubject] = useState('');
  const [singleBody, setSingleBody] = useState('');

  // Batch-mode selection map (leadId -> checked)
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  // Sending progress state
  const [isSending, setIsSending] = useState(false);
  const [progressIndex, setProgressIndex] = useState(0);
  const [totalToSend, setTotalToSend] = useState(0);
  const [results, setResults] = useState<
    Record<string, { status: 'sent' | 'error'; message?: string }>
  >({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setIsSending(false);
    setProgressIndex(0);
    setTotalToSend(0);
    setResults({});
    setGlobalError(null);
    setFinished(false);

    if (drafts.length === 1) {
      const d = drafts[0];
      setSingleTo(d.to || '');
      setSingleSubject(d.subject || '');
      setSingleBody(d.body || '');
    } else {
      const nextSel: Record<string, boolean> = {};
      for (const d of drafts) {
        nextSel[d.leadId] = isValidEmailAddress(d.to);
      }
      setSelectedIds(nextSel);
    }
  }, [isOpen, drafts]);

  if (!isOpen || drafts.length === 0) return null;

  const selectedBatchDrafts = isSingle
    ? []
    : drafts.filter((d) => selectedIds[d.leadId] && isValidEmailAddress(d.to));

  const toggleBatchItem = (leadId: string) => {
    setSelectedIds((prev) => ({ ...prev, [leadId]: !prev[leadId] }));
  };

  const handleConfirmSend = async () => {
    setGlobalError(null);

    if (isSingle) {
      const target = drafts[0];
      if (!isValidEmailAddress(singleTo)) {
        setGlobalError('يرجى إدخال بريد إلكتروني صحيح للمستلم قبل الإرسال.');
        return;
      }
      if (!singleSubject.trim() || !singleBody.trim()) {
        setGlobalError('يرجى التأكد من وجود عنوان ونص للرسالة.');
        return;
      }

      setIsSending(true);
      setTotalToSend(1);
      setProgressIndex(1);
      try {
        const sentRes = await sendGmailEmail({
          to: singleTo.trim(),
          subject: singleSubject.trim(),
          body: singleBody.trim(),
        });
        setResults({ [target.leadId]: { status: 'sent' } });
        onEmailSent(target.leadId, {
          sentTo: singleTo.trim(),
          messageId: sentRes.messageId,
          threadId: sentRes.threadId,
          followUpStep: target.followUpStep,
        });
        setFinished(true);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'تعذر إرسال الرسالة عبر Gmail.';
        setGlobalError(msg);
        setResults({ [target.leadId]: { status: 'error', message: msg } });
        if (msg.includes('انتهت جلسة')) {
          onAuthExpired?.();
        }
      } finally {
        setIsSending(false);
      }
      return;
    }

    if (selectedBatchDrafts.length === 0) {
      setGlobalError('يرجى تحديد عميل واحد على الأقل لديه بريد إلكتروني صحيح.');
      return;
    }

    setIsSending(true);
    setTotalToSend(selectedBatchDrafts.length);
    setProgressIndex(0);

    for (let i = 0; i < selectedBatchDrafts.length; i++) {
      const draft = selectedBatchDrafts[i];
      setProgressIndex(i + 1);
      try {
        const sentRes = await sendGmailEmail({
          to: draft.to.trim(),
          subject: draft.subject.trim(),
          body: draft.body.trim(),
        });
        setResults((prev) => ({
          ...prev,
          [draft.leadId]: { status: 'sent' },
        }));
        onEmailSent(draft.leadId, {
          sentTo: draft.to.trim(),
          messageId: sentRes.messageId,
          threadId: sentRes.threadId,
          followUpStep: draft.followUpStep,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'فشل الإرسال';
        setResults((prev) => ({
          ...prev,
          [draft.leadId]: { status: 'error', message: msg },
        }));
        if (msg.includes('انتهت جلسة')) {
          setGlobalError(msg);
          onAuthExpired?.();
          break;
        }
      }

      // Small polite delay between sequential Gmail sends
      if (i < selectedBatchDrafts.length - 1) {
        await new Promise((r) => setTimeout(r, 450));
      }
    }

    setIsSending(false);
    setFinished(true);
  };

  const resultValues: Array<{ status: 'sent' | 'error'; message?: string }> =
    Object.values(results);
  const sentCount = resultValues.filter((r) => r.status === 'sent').length;
  const errorCount = resultValues.filter((r) => r.status === 'error').length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      dir="rtl"
    >
      <div className="bg-[#0e1017] border border-white/15 rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 bg-[#131622]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">
                {isSingle
                  ? `تأكيد إرسال بريد إلكتروني إلى ${drafts[0].businessName}`
                  : `تأكيد إرسال دفعة (${selectedBatchDrafts.length}) رسائل عبر Gmail`}
              </h3>
              <p className="text-[11px] text-slate-400">
                حساب الإرسال: <span className="text-emerald-300 font-mono">{senderEmail}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={isSending}
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer disabled:opacity-40"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Mandatory explicit confirmation notice */}
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5 text-amber-200">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {isSingle
                ? 'سيتم إرسال هذه الرسالة فعلياً من بريدك على Gmail إلى المستلم المحدد أدناه. راجع العنوان والمحتوى قبل الضغط على تأكيد الإرسال.'
                : `سيتم إرسال ${selectedBatchDrafts.length} رسائل حقيقية من بريدك على Gmail إلى الشركات المحددة في القائمة أدناه. يمكنك إلغاء تحديد أي شركة قبل التأكيد.`}
            </p>
          </div>

          {globalError && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{globalError}</span>
            </div>
          )}

          {isSingle ? (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  البريد الإلكتروني للمستلم (إلى)
                </label>
                <input
                  type="email"
                  dir="ltr"
                  value={singleTo}
                  onChange={(e) => setSingleTo(e.target.value)}
                  disabled={isSending || finished}
                  placeholder="info@company.com"
                  className="w-full px-3 py-2 rounded-lg bg-[#090b10] border border-white/15 text-slate-100 text-left font-mono text-xs focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">عنوان الرسالة</label>
                <input
                  type="text"
                  value={singleSubject}
                  onChange={(e) => setSingleSubject(e.target.value)}
                  disabled={isSending || finished}
                  className="w-full px-3 py-2 rounded-lg bg-[#090b10] border border-white/15 text-slate-100 text-xs focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  محتوى الرسالة (يتضمن رابط التقرير التفاعلي)
                </label>
                <textarea
                  rows={8}
                  value={singleBody}
                  onChange={(e) => setSingleBody(e.target.value)}
                  disabled={isSending || finished}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#090b10] border border-white/15 text-slate-200 text-xs leading-relaxed focus:outline-none focus:border-emerald-500/60"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400 pb-1">
                <span>قائمة الشركات المستلمة ({drafts.length})</span>
                <span className="text-emerald-400 font-semibold">
                  محدد للإرسال: {selectedBatchDrafts.length}
                </span>
              </div>
              <div className="divide-y divide-white/[0.06] border border-white/10 rounded-lg overflow-hidden bg-[#090b10]">
                {drafts.map((d) => {
                  const res = results[d.leadId];
                  const valid = isValidEmailAddress(d.to);
                  return (
                    <label
                      key={d.leadId}
                      className="flex items-start gap-3 p-3 hover:bg-white/[0.02] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(selectedIds[d.leadId])}
                        disabled={!valid || isSending || finished}
                        onChange={() => toggleBatchItem(d.leadId)}
                        className="mt-1 accent-emerald-500"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-100 truncate">
                            {d.businessName}
                          </span>
                          <span
                            dir="ltr"
                            className="text-[11px] font-mono text-sky-400 truncate max-w-[220px]"
                          >
                            {d.to || 'بدون بريد'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          العنوان: {d.subject}
                        </p>
                        {res?.status === 'sent' && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 mt-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            تم الإرسال بنجاح
                          </span>
                        )}
                        {res?.status === 'error' && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-rose-400 mt-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {res.message}
                          </span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* Live sending progress / summary */}
          {isSending && (
            <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/25 flex items-center gap-2.5 text-sky-300">
              <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
              <span>
                جاري الإرسال عبر Gmail ({progressIndex} من {totalToSend})...
              </span>
            </div>
          )}

          {finished && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between text-emerald-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  اكتمل الإرسال: تم إرسال {sentCount} رسالة بنجاح
                  {errorCount > 0 ? ` وتعذر إرسال ${errorCount}.` : '.'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-[#131622] flex items-center justify-end gap-2">
          <button
            type="button"
            disabled={isSending}
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            {finished ? 'إغلاق' : 'إلغاء'}
          </button>
          {!finished && (
            <button
              type="button"
              disabled={isSending || (!isSingle && selectedBatchDrafts.length === 0)}
              onClick={handleConfirmSend}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSending ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              {isSingle
                ? 'تأكيد وإرسال عبر Gmail'
                : `تأكيد وإرسال ${selectedBatchDrafts.length} رسالة عبر Gmail`}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
