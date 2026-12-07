import React, { useMemo, useState } from 'react';
import {
  Flame,
  Send,
  Calendar,
  Table2,
  FileText,
  RefreshCw,
  CheckCircle2,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
  MailCheck,
  MessageSquareReply,
  Clock,
  Plus,
} from 'lucide-react';
import type {
  AutoDiscoveredLead,
  ClientProposal,
  MeetingBookingRequest,
  WorkspaceSyncMeta,
} from '../../types';
import { isValidEmailAddress } from '../../services/gmailAuth';
import type { GmailOutboundDraft } from '../modals/GmailSendConfirmModal';

interface AutomationHubTabProps {
  discoveredLeads: AutoDiscoveredLead[];
  meetingBookings: MeetingBookingRequest[];
  proposals: Record<string, ClientProposal>;
  workspaceSync: WorkspaceSyncMeta;
  isWorkspaceConnected: boolean;
  onConnectWorkspace: () => void;
  onRefreshState: () => Promise<void>;
  onOpenGmailConfirm: (drafts: GmailOutboundDraft[]) => void;
  onRequestCalendarBooking: (booking: MeetingBookingRequest) => void;
  onRequestSheetsSync: () => void;
  onScanGmailReplies: () => Promise<void>;
  isScanningReplies: boolean;
  onOpenProposalPreview: (proposalId: string) => void;
  onShowNotice: (msg: string) => void;
  onShowError: (msg: string) => void;
}

function formatDateTimeAr(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('ar-EG', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const AutomationHubTab: React.FC<AutomationHubTabProps> = ({
  discoveredLeads,
  meetingBookings,
  proposals,
  workspaceSync,
  isWorkspaceConnected,
  onConnectWorkspace,
  onRefreshState,
  onOpenGmailConfirm,
  onRequestCalendarBooking,
  onRequestSheetsSync,
  onScanGmailReplies,
  isScanningReplies,
  onOpenProposalPreview,
  onShowNotice,
  onShowError,
}) => {
  const [busyFollowUpId, setBusyFollowUpId] = useState<string | null>(null);
  const [busyReplySuggestId, setBusyReplySuggestId] = useState<string | null>(null);
  const [busyProposalLeadId, setBusyProposalLeadId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Quick manual meeting form inside dashboard
  const [showQuickBook, setShowQuickBook] = useState(false);
  const [quickBookLeadId, setQuickBookLeadId] = useState('');
  const [quickBookDate, setQuickBookDate] = useState(() =>
    new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [quickBookTime, setQuickBookTime] = useState('14:00');
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  const hotOpenedLeads = useMemo(
    () =>
      discoveredLeads
        .filter((l) => (l.reportOpenCount || 0) > 0 || l.isHotOpened)
        .sort((a, b) => (b.reportOpenCount || 0) - (a.reportOpenCount || 0)),
    [discoveredLeads]
  );

  const followUpCandidates = useMemo(
    () =>
      discoveredLeads.filter(
        (l) =>
          l.outreachStatus === 'sent' &&
          (l.followUpStep || 0) < 2 &&
          Boolean(l.email && isValidEmailAddress(l.email))
      ),
    [discoveredLeads]
  );

  const repliedLeads = useMemo(
    () => discoveredLeads.filter((l) => l.outreachStatus === 'replied'),
    [discoveredLeads]
  );

  const proposalList = useMemo(
    () =>
      (Object.values(proposals) as ClientProposal[]).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [proposals]
  );

  const copyLink = (text: string, id: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
  };

  const handleGenerateFollowUp = async (lead: AutoDiscoveredLead) => {
    setBusyFollowUpId(lead.id);
    try {
      const nextStep = (lead.followUpStep || 0) + 1;
      const reportUrl = lead.auditReportId
        ? `${origin}/?page=audit_report&id=${encodeURIComponent(lead.auditReportId)}`
        : undefined;
      const res = await fetch(
        `/api/autopilot/leads/${encodeURIComponent(lead.id)}/generate-followup`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ step: nextStep, reportUrl }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر تجهيز رسالة المتابعة.');
      await onRefreshState();
      onShowNotice(`تم تجهيز رسالة المتابعة #${nextStep} لشركة "${lead.businessName}".`);
    } catch (err) {
      onShowError(err instanceof Error ? err.message : 'حدث خطأ أثناء تجهيز المتابعة.');
    } finally {
      setBusyFollowUpId(null);
    }
  };

  const handleSendSingleFollowUp = (lead: AutoDiscoveredLead) => {
    if (!isWorkspaceConnected) {
      onShowError('يرجى ربط حساب Google Workspace من الأعلى أولاً لإرسال المتابعة عبر Gmail.');
      return;
    }
    const nextStep = (lead.followUpStep || 0) + 1;
    const reportUrl = lead.auditReportId
      ? `${origin}/?page=audit_report&id=${encodeURIComponent(lead.auditReportId)}`
      : undefined;
    const body =
      lead.followUpEmailBody ||
      `مرحباً فريق ${lead.businessName}،\n\nمتابعة سريعة للتأكد من وصول تقرير الفحص الفني الخاص بموقعكم.${
        reportUrl ? `\n\nرابط التقرير:\n${reportUrl}` : ''
      }\n\nتحياتنا،\nفريق سويفت مايند`;
    onOpenGmailConfirm([
      {
        leadId: lead.id,
        businessName: lead.businessName,
        to: lead.email || '',
        subject:
          lead.followUpEmailSubject || `متابعة سريعة: تقرير فحص موقع ${lead.businessName}`,
        body,
        reportUrl,
        followUpStep: nextStep,
      },
    ]);
  };

  const handleBatchFollowUps = () => {
    if (!isWorkspaceConnected) {
      onShowError('يرجى ربط حساب Google Workspace من الأعلى أولاً لإرسال دفعة المتابعة.');
      return;
    }
    const prepared = followUpCandidates.filter(
      (l) => Boolean(l.followUpEmailBody && l.followUpEmailSubject)
    );
    const list = prepared.length > 0 ? prepared : followUpCandidates;
    if (list.length === 0) return;

    const drafts: GmailOutboundDraft[] = list.map((lead) => {
      const nextStep = (lead.followUpStep || 0) + 1;
      const reportUrl = lead.auditReportId
        ? `${origin}/?page=audit_report&id=${encodeURIComponent(lead.auditReportId)}`
        : undefined;
      return {
        leadId: lead.id,
        businessName: lead.businessName,
        to: lead.email || '',
        subject:
          lead.followUpEmailSubject || `متابعة سريعة: تقرير موقع ${lead.businessName}`,
        body:
          lead.followUpEmailBody ||
          `مرحباً فريق ${lead.businessName}،\n\nمتابعة سريعة بخصوص تقرير الفحص الفني لموقعكم.${
            reportUrl ? `\n\nرابط التقرير:\n${reportUrl}` : ''
          }\n\nتحياتنا،\nفريق سويفت مايند`,
        reportUrl,
        followUpStep: nextStep,
      };
    });
    onOpenGmailConfirm(drafts);
  };

  const handleSuggestReply = async (lead: AutoDiscoveredLead) => {
    setBusyReplySuggestId(lead.id);
    try {
      const res = await fetch(
        `/api/autopilot/leads/${encodeURIComponent(lead.id)}/suggest-reply`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerReplyText:
              lead.lastReplySnippet || 'العميل مهتم ويريد معرفة التفاصيل والباقات المتاحة.',
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر توليد الرد المقترح.');
      await onRefreshState();
      onShowNotice(`تم تجهيز رد احترافي مقترح لشركة "${lead.businessName}".`);
    } catch (err) {
      onShowError(err instanceof Error ? err.message : 'حدث خطأ أثناء توليد الرد.');
    } finally {
      setBusyReplySuggestId(null);
    }
  };

  const handleGenerateProposal = async (lead: AutoDiscoveredLead) => {
    setBusyProposalLeadId(lead.id);
    try {
      const res = await fetch(
        `/api/autopilot/leads/${encodeURIComponent(lead.id)}/generate-proposal`,
        { method: 'POST' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر توليد عرض السعر.');
      await onRefreshState();
      onShowNotice(`تم إنشاء عرض سعر تفاعلي مخصص لشركة "${lead.businessName}" جاهز للمشاركة!`);
    } catch (err) {
      onShowError(err instanceof Error ? err.message : 'تعذر إنشاء عرض السعر.');
    } finally {
      setBusyProposalLeadId(null);
    }
  };

  const handleCreateQuickMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    const lead = discoveredLeads.find((l) => l.id === quickBookLeadId);
    if (!lead || !lead.email) {
      onShowError('اختر عميلاً لديه بريد إلكتروني لإنشاء موعد اجتماع.');
      return;
    }
    setIsCreatingBooking(true);
    try {
      const res = await fetch('/api/public/book-meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          reportId: lead.auditReportId,
          businessName: lead.businessName,
          contactName: lead.contactName || lead.businessName,
          contactEmail: lead.email,
          preferredDate: quickBookDate,
          preferredTime: quickBookTime,
          notes: 'تم إنشاء الموعد من لوحة الأتمتة.',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر إنشاء طلب الاجتماع.');
      setShowQuickBook(false);
      await onRefreshState();
      onShowNotice(`تم إنشاء موعد لـ "${lead.businessName}" — اضغط الآن لتأكيده على Google Calendar.`);
    } catch (err) {
      onShowError(err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء الموعد.');
    } finally {
      setIsCreatingBooking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Strip: Workspace Sync (Google Sheets + Gmail Reply Radar) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Automation #4: Gmail Reply Radar Card */}
        <div className="p-4 rounded-xl bg-[#10131d] border border-white/[0.08] flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MailCheck className="w-4 h-4 text-sky-400" />
                رادار ردود العملاء في Gmail
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                يفحص المحادثات والرسائل الواردة في بريدك لرصد أي عميل ردّ على عروضك، ويحوّله تلقائياً إلى «جاري التفاوض» مع اقتراح رد جاهز.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-sky-500/10 border border-sky-500/25 text-sky-300 text-xs font-mono font-bold">
              {repliedLeads.length} ردود
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isWorkspaceConnected ? (
              <button
                type="button"
                disabled={isScanningReplies}
                onClick={onScanGmailReplies}
                className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isScanningReplies ? 'animate-spin' : ''}`} />
                <span>{isScanningReplies ? 'جاري فحص بريد Gmail...' : 'فحص الردود الجديدة في Gmail الآن'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onConnectWorkspace}
                className="px-3.5 py-2 rounded-lg bg-white text-slate-900 text-xs font-bold cursor-pointer"
              >
                اربط Google Workspace لتفعيل الرادار
              </button>
            )}
          </div>
        </div>

        {/* Automation #5b: Google Sheets Auto-Sync Card */}
        <div className="p-4 rounded-xl bg-[#10131d] border border-white/[0.08] flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Table2 className="w-4 h-4 text-emerald-400" />
                مزامنة تلقائية مع Google Sheets
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                يُنشئ أو يحدّث شيت Google Sheets رسمي يحتوي على كل العملاء، تقييم المواقع، مرات فتح التقارير، الردود، المواعيد، وروابط عروض الأسعار.
              </p>
            </div>
            {workspaceSync.lastSheetSyncAt && (
              <span className="text-[11px] text-slate-400 shrink-0">
                آخر مزامنة: {formatDateTimeAr(workspaceSync.lastSheetSyncAt)}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isWorkspaceConnected ? (
              <button
                type="button"
                onClick={onRequestSheetsSync}
                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>
                  {workspaceSync.googleSheetId
                    ? `تحديث Google Sheet (${discoveredLeads.length} عميل)`
                    : `إنشاء ومزامنة Google Sheet (${discoveredLeads.length} عميل)`}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onConnectWorkspace}
                className="px-3.5 py-2 rounded-lg bg-white text-slate-900 text-xs font-bold cursor-pointer"
              >
                اربط Google Workspace للمزامنة
              </button>
            )}

            {workspaceSync.googleSheetUrl && (
              <a
                href={workspaceSync.googleSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-lg bg-[#161925] border border-white/10 hover:border-emerald-500/40 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>فتح الشيت في Google Sheets</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Section 1: Hot Report Open Alerts (#1) */}
      <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            1) تنبيهات فتح التقارير — عملاء ساخنون الآن ({hotOpenedLeads.length})
          </h3>
          <span className="text-[11px] text-slate-400">
            يتم التسجيل تلقائياً بمجرد فتح العميل لرابط التقرير المرسل له
          </span>
        </div>

        {hotOpenedLeads.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            لم يفتح أي عميل رابط تقريره بعد. بمجرد مشاركة رابط أي تقرير فحص وقيام العميل بفتحه، سيظهر هنا فوراً كعميل ساخن!
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {hotOpenedLeads.map((lead) => (
              <div
                key={lead.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-white">{lead.businessName}</span>
                    <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
                      فتح التقرير {lead.reportOpenCount || 1} مرة
                    </span>
                    <span className="text-[11px] text-slate-400">
                      آخر فتح: {formatDateTimeAr(lead.lastReportOpenedAt)}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    {lead.category} • {lead.city} {lead.email ? `• ${lead.email}` : ''}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busyProposalLeadId === lead.id}
                    onClick={() => handleGenerateProposal(lead)}
                    className="px-3 py-1.5 rounded-lg bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:bg-purple-600/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {busyProposalLeadId === lead.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <FileText className="w-3.5 h-3.5" />
                    )}
                    <span>{lead.proposalId ? 'تحديث عرض السعر' : 'توليد عرض سعر تفاعلي'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSendSingleFollowUp(lead)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>تواصل الآن عبر Gmail</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Auto Follow-Up Sequences (#2) */}
      <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-400" />
            2) سلسلة المتابعة التلقائية عبر Gmail ({followUpCandidates.length})
          </h3>
          {followUpCandidates.length > 0 && (
            <button
              type="button"
              onClick={handleBatchFollowUps}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>إرسال دفعة متابعة ({followUpCandidates.length})</span>
            </button>
          )}
        </div>

        {followUpCandidates.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            لا توجد رسائل بانتظار المتابعة حالياً. أي شركة ترسل لها العرض الأول عبر Gmail ستدخل هنا تلقائياً لجدولة متابعة اليوم الـ 3 واليوم الـ 7.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {followUpCandidates.map((lead) => {
              const stepNum = (lead.followUpStep || 0) + 1;
              const isDue =
                !lead.nextFollowUpDueAt ||
                new Date(lead.nextFollowUpDueAt).getTime() <= Date.now();
              return (
                <div
                  key={lead.id}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-white">{lead.businessName}</span>
                      <span className="px-2 py-0.5 rounded bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[11px] font-semibold">
                        المتابعة #{stepNum} ({stepNum === 1 ? 'تذكير اليوم 3' : 'رسالة اليوم 7'})
                      </span>
                      <span
                        className={`text-[11px] ${
                          isDue ? 'text-amber-400 font-semibold' : 'text-slate-400'
                        }`}
                      >
                        {isDue
                          ? 'مستحقة الآن'
                          : `موعدها: ${formatDateTimeAr(lead.nextFollowUpDueAt)}`}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 truncate">
                      {lead.followUpEmailSubject
                        ? `جاهزة: ${lead.followUpEmailSubject}`
                        : `البريد: ${lead.email} — اضغط تجهيز لكتابة رسالة متابعة مخصصة بالذكاء الاصطناعي`}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyFollowUpId === lead.id}
                      onClick={() => handleGenerateFollowUp(lead)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {busyFollowUpId === lead.id ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      )}
                      <span>{lead.followUpEmailBody ? 'إعادة صياغة' : 'تجهيز رسالة المتابعة'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendSingleFollowUp(lead)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>إرسال الآن</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 3: Detected Customer Replies (#4) */}
      <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <MessageSquareReply className="w-4 h-4 text-emerald-400" />
            3) ردود العملاء المرصودة + الردود المقترحة ({repliedLeads.length})
          </h3>
        </div>

        {repliedLeads.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            لا توجد ردود مرصودة بعد. اضغط «فحص الردود الجديدة في Gmail الآن» بالأعلى لفحص بريدك تلقائياً.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {repliedLeads.map((lead) => (
              <div key={lead.id} className="p-4 space-y-2.5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-white">{lead.businessName}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold">
                        ردّ العميل • جاري التفاوض
                      </span>
                    </div>
                    {lead.lastReplySnippet && (
                      <p className="text-xs text-slate-300 mt-1 bg-[#0a0c13] p-2.5 rounded-lg border border-white/[0.06]">
                        «{lead.lastReplySnippet}»
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyReplySuggestId === lead.id}
                      onClick={() => handleSuggestReply(lead)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {busyReplySuggestId === lead.id ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      )}
                      <span>اقتراح رد احترافي</span>
                    </button>
                    {lead.suggestedReplyBody && lead.email && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenGmailConfirm([
                            {
                              leadId: lead.id,
                              businessName: lead.businessName,
                              to: lead.email || '',
                              subject:
                                lead.suggestedReplySubject ||
                                `رد: خطة النمو لشركة ${lead.businessName}`,
                              body: lead.suggestedReplyBody || '',
                            },
                          ])
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>إرسال الرد عبر Gmail</span>
                      </button>
                    )}
                  </div>
                </div>
                {lead.suggestedReplyBody && (
                  <pre className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-xs text-slate-200 whitespace-pre-wrap font-sans">
                    {lead.suggestedReplyBody}
                  </pre>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 4: Meeting Bookings & Google Calendar (#3) */}
      <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-400" />
            4) حجوزات المكالمات و Google Calendar ({meetingBookings.length})
          </h3>
          <button
            type="button"
            onClick={() => setShowQuickBook((v) => !v)}
            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>حجز موعد لعميل يدوياً</span>
          </button>
        </div>

        {showQuickBook && (
          <form
            onSubmit={handleCreateQuickMeeting}
            className="p-4 border-b border-white/[0.08] bg-[#0a0c13] grid grid-cols-1 md:grid-cols-4 gap-3 text-xs"
          >
            <select
              value={quickBookLeadId}
              onChange={(e) => setQuickBookLeadId(e.target.value)}
              required
              className="px-3 py-2 rounded-lg bg-[#10131d] border border-white/15 text-white"
            >
              <option value="">اختر العميل (ببريد إلكتروني)...</option>
              {discoveredLeads
                .filter((l) => Boolean(l.email))
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.businessName} ({l.email})
                  </option>
                ))}
            </select>
            <input
              type="date"
              value={quickBookDate}
              onChange={(e) => setQuickBookDate(e.target.value)}
              required
              className="px-3 py-2 rounded-lg bg-[#10131d] border border-white/15 text-white"
            />
            <input
              type="time"
              value={quickBookTime}
              onChange={(e) => setQuickBookTime(e.target.value)}
              required
              className="px-3 py-2 rounded-lg bg-[#10131d] border border-white/15 text-white"
            />
            <button
              type="submit"
              disabled={isCreatingBooking}
              className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold cursor-pointer disabled:opacity-50"
            >
              {isCreatingBooking ? 'جاري الحفظ...' : 'إضافة لقائمة المواعيد'}
            </button>
          </form>
        )}

        {meetingBookings.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            لا توجد طلبات اجتماعات بعد. كل تقرير فحص تشاركه مع عميل يحتوي الآن على نموذج «احجز مكالمة مجانية 15 دقيقة» ينزل هنا مباشرةً لتأكيده على Google Calendar + Google Meet.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {meetingBookings.map((b) => (
              <div
                key={b.id}
                className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm text-white">{b.businessName}</span>
                    <span className="text-xs text-slate-300">({b.contactName})</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        b.status === 'scheduled'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {b.status === 'scheduled'
                        ? 'مجدول على Google Calendar ✓'
                        : 'بانتظار التأكيد على Google Calendar'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400">
                    الموعد: <strong className="text-slate-200">{b.preferredDate}</strong> الساعة{' '}
                    <strong className="text-slate-200">{b.preferredTime}</strong> •{' '}
                    <span dir="ltr" className="font-mono">
                      {b.contactEmail}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {b.meetLink && (
                    <a
                      href={b.meetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>رابط Google Meet</span>
                    </a>
                  )}
                  {b.calendarEventUrl && (
                    <a
                      href={b.calendarEventUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-white/10 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>فتح في التقويم</span>
                    </a>
                  )}
                  {b.status !== 'scheduled' && (
                    <button
                      type="button"
                      onClick={() => onRequestCalendarBooking(b)}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>تأكيد وحجز على Google Calendar + Meet</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 5: Interactive Proposals (#5a) */}
      <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-purple-400" />
            5) عروض الأسعار التفاعلية المخصصة ({proposalList.length})
          </h3>
          <span className="text-[11px] text-slate-400">
            يمكنك توليد عرض سعر لأي عميل مفحوص ومشاركته برابط مباشر قابل للاعتماد
          </span>
        </div>

        {/* Quick generate bar for audited leads without proposal yet */}
        {discoveredLeads.filter((l) => l.auditStatus === 'completed' && !l.proposalId).length >
          0 && (
          <div className="px-4 py-3 border-b border-white/[0.06] bg-[#0a0c13] flex flex-wrap items-center gap-2 text-xs">
            <span className="text-slate-400">توليد سريع لعرض سعر:</span>
            {discoveredLeads
              .filter((l) => l.auditStatus === 'completed' && !l.proposalId)
              .slice(0, 4)
              .map((lead) => (
                <button
                  key={lead.id}
                  type="button"
                  disabled={busyProposalLeadId === lead.id}
                  onClick={() => handleGenerateProposal(lead)}
                  className="px-2.5 py-1 rounded-md bg-purple-600/15 hover:bg-purple-600/25 border border-purple-500/30 text-purple-200 font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  {busyProposalLeadId === lead.id ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : (
                    <Sparkles className="w-3 h-3" />
                  )}
                  <span>{lead.businessName}</span>
                </button>
              ))}
          </div>
        )}

        {proposalList.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            لم يتم توليد عروض أسعار بعد. اضغط على اسم أي شركة مفحوصة بالأعلى أو من نافذة التقرير لإنشاء عرض سعر تفاعلي بثلاث باقات جاهز للمشاركة!
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {proposalList.map((prop) => {
              const url = `${origin}/?page=proposal&id=${encodeURIComponent(prop.id)}`;
              const linkedLead = discoveredLeads.find((l) => l.id === prop.leadId);
              return (
                <div
                  key={prop.id}
                  className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-white">{prop.businessName}</span>
                      <span className="text-[11px] text-slate-400">
                        فتحات العميل: <strong className="text-white">{prop.openCount || 0}</strong>
                      </span>
                      {prop.acceptedAt && (
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          معتمد: {prop.acceptedPackageName} ({prop.acceptedByName})
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400">{prop.headlineAr}</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyLink(url, prop.id)}
                      className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedId === prop.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedId === prop.id ? 'تم النسخ' : 'نسخ الرابط'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenProposalPreview(prop.id)}
                      className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer"
                    >
                      معاينة العرض
                    </button>
                    {linkedLead?.email && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenGmailConfirm([
                            {
                              leadId: linkedLead.id,
                              businessName: prop.businessName,
                              to: linkedLead.email || '',
                              subject: `عرض السعر وخطة التنفيذ المقترحة لشركة ${prop.businessName}`,
                              body: `مرحباً فريق ${prop.businessName}،\n\nتجدون أدناه رابط عرض السعر التفاعلي المخصص لشركتكم متضمناً الباقات وخطة العمل الزمنية:\n${url}\n\nيمكنكم اختيار الباقة المناسبة واعتماد البدء مباشرةً من داخل الصفحة.\n\nمع خالص التحية،\nفريق سويفت مايند`,
                            },
                          ])
                        }
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>إرسال العرض بـ Gmail</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
