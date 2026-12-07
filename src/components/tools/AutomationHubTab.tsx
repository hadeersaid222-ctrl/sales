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
  Zap,
  PauseCircle,
  PlayCircle,
  BrainCircuit,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  ListChecks,
} from 'lucide-react';
import type {
  AutoDiscoveredLead,
  ClientProposal,
  MeetingBookingRequest,
  ReplyIntent,
  SalesAutomationSettings,
  WorkspaceSyncMeta,
} from '../../types';
import { isValidEmailAddress } from '../../services/gmailAuth';
import type { GmailOutboundDraft } from '../modals/GmailSendConfirmModal';

interface AutomationHubTabProps {
  discoveredLeads: AutoDiscoveredLead[];
  meetingBookings: MeetingBookingRequest[];
  proposals: Record<string, ClientProposal>;
  workspaceSync: WorkspaceSyncMeta;
  automationSettings: SalesAutomationSettings;
  isWorkspaceConnected: boolean;
  onConnectWorkspace: () => void;
  onRefreshState: () => Promise<void>;
  onUpdateAutomationSettings: (patch: Partial<SalesAutomationSettings>) => Promise<void>;
  onRunAutomationCycle: () => Promise<void>;
  isRunningAutomationCycle: boolean;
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

function sanitizePhoneDigits(phone?: string): string {
  if (!phone) return '';
  return phone.replace(/[^\d]/g, '');
}

const INTENT_BADGE_STYLES: Record<ReplyIntent, string> = {
  very_interested: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300',
  asking_price: 'bg-amber-500/15 border-amber-500/35 text-amber-300',
  later: 'bg-slate-500/20 border-slate-400/30 text-slate-300',
  not_interested: 'bg-rose-500/15 border-rose-500/35 text-rose-300',
  needs_info: 'bg-sky-500/15 border-sky-500/35 text-sky-300',
};

export const AutomationHubTab: React.FC<AutomationHubTabProps> = ({
  discoveredLeads,
  meetingBookings,
  proposals,
  workspaceSync,
  automationSettings,
  isWorkspaceConnected,
  onConnectWorkspace,
  onRefreshState,
  onUpdateAutomationSettings,
  onRunAutomationCycle,
  isRunningAutomationCycle,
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
  const [busyHotTriggerId, setBusyHotTriggerId] = useState<string | null>(null);
  const [busyDripToggleId, setBusyDripToggleId] = useState<string | null>(null);
  const [busyReplySuggestId, setBusyReplySuggestId] = useState<string | null>(null);
  const [busyProposalLeadId, setBusyProposalLeadId] = useState<string | null>(null);
  const [busyBriefMeetingId, setBusyBriefMeetingId] = useState<string | null>(null);
  const [busyNudgeProposalId, setBusyNudgeProposalId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [intentFilter, setIntentFilter] = useState<'all' | ReplyIntent>('all');
  const [expandedBriefIds, setExpandedBriefIds] = useState<Record<string, boolean>>({});
  const [showPausedDrips, setShowPausedDrips] = useState(false);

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
        .sort((a, b) => (b.hotScore || b.reportOpenCount || 0) - (a.hotScore || a.reportOpenCount || 0)),
    [discoveredLeads]
  );

  const followUpCandidates = useMemo(
    () =>
      discoveredLeads.filter(
        (l) =>
          l.outreachStatus === 'sent' &&
          !l.dripPaused &&
          (l.followUpStep || 0) < 2 &&
          Boolean(l.email && isValidEmailAddress(l.email))
      ),
    [discoveredLeads]
  );

  const dueFollowUpCandidates = useMemo(
    () =>
      followUpCandidates.filter(
        (l) => !l.nextFollowUpDueAt || new Date(l.nextFollowUpDueAt).getTime() <= Date.now()
      ),
    [followUpCandidates]
  );

  const pausedDripLeads = useMemo(
    () => discoveredLeads.filter((l) => Boolean(l.dripPaused)),
    [discoveredLeads]
  );

  const repliedLeads = useMemo(
    () => discoveredLeads.filter((l) => l.outreachStatus === 'replied'),
    [discoveredLeads]
  );

  const filteredRepliedLeads = useMemo(() => {
    if (intentFilter === 'all') return repliedLeads;
    return repliedLeads.filter((l) => (l.replyIntent || 'needs_info') === intentFilter);
  }, [repliedLeads, intentFilter]);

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

  const handleGenerateHotTrigger = async (lead: AutoDiscoveredLead) => {
    setBusyHotTriggerId(lead.id);
    try {
      const res = await fetch(`/api/autopilot/leads/${encodeURIComponent(lead.id)}/hot-trigger`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر توليد خطة الاقتناص.');
      await onRefreshState();
      onShowNotice(`تم تجهيز رسالة واتساب وإيميل اقتناص فوري لشركة "${lead.businessName}".`);
    } catch (err) {
      onShowError(err instanceof Error ? err.message : 'حدث خطأ.');
    } finally {
      setBusyHotTriggerId(null);
    }
  };

  const handleToggleDripPause = async (lead: AutoDiscoveredLead, paused: boolean) => {
    setBusyDripToggleId(lead.id);
    try {
      const res = await fetch(`/api/autopilot/leads/${encodeURIComponent(lead.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dripPaused: paused,
          dripStopReason: paused ? 'إيقاف يدوي من فريق المبيعات' : '',
        }),
      });
      if (!res.ok) throw new Error('تعذر تحديث حالة السلسلة.');
      await onRefreshState();
      onShowNotice(paused ? `تم إيقاف متابعة "${lead.businessName}".` : `تم استئناف سلسلة متابعة "${lead.businessName}".`);
    } catch (err) {
      onShowError(err instanceof Error ? err.message : 'تعذر التحديث.');
    } finally {
      setBusyDripToggleId(null);
    }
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

  const handleSendHotOrFollowUpEmail = (
    lead: AutoDiscoveredLead,
    useHotNudge = false
  ) => {
    if (!isWorkspaceConnected) {
      onShowError('يرجى ربط حساب Google Workspace من الأعلى أولاً لإرسال الرسالة عبر Gmail.');
      return;
    }
    if (!lead.email || !isValidEmailAddress(lead.email)) {
      onShowError('لا يوجد بريد إلكتروني صالح مسجل لهذا العميل.');
      return;
    }
    const nextStep = (lead.followUpStep || 0) + 1;
    const reportUrl = lead.auditReportId
      ? `${origin}/?page=audit_report&id=${encodeURIComponent(lead.auditReportId)}`
      : undefined;

    if (useHotNudge && lead.hotNudgeEmailBody) {
      onOpenGmailConfirm([
        {
          leadId: lead.id,
          businessName: lead.businessName,
          to: lead.email,
          subject: lead.hotNudgeEmailSubject || `متابعة سريعة: ${lead.businessName}`,
          body: lead.hotNudgeEmailBody,
          reportUrl,
        },
      ]);
      return;
    }

    const body =
      lead.followUpEmailBody ||
      `مرحباً فريق ${lead.businessName}،\n\nمتابعة سريعة للتأكد من وصول تقرير الفحص الفني الخاص بموقعكم.${
        reportUrl ? `\n\nرابط التقرير:\n${reportUrl}` : ''
      }\n\nتحياتنا،\nفريق سويفت مايند`;
    onOpenGmailConfirm([
      {
        leadId: lead.id,
        businessName: lead.businessName,
        to: lead.email,
        subject:
          lead.followUpEmailSubject || `متابعة سريعة: تقرير فحص موقع ${lead.businessName}`,
        body,
        reportUrl,
        followUpStep: nextStep,
      },
    ]);
  };

  const handleBatchFollowUps = (onlyDue: boolean) => {
    if (!isWorkspaceConnected) {
      onShowError('يرجى ربط حساب Google Workspace من الأعلى أولاً لإرسال دفعة المتابعة.');
      return;
    }
    const baseList = onlyDue ? dueFollowUpCandidates : followUpCandidates;
    if (baseList.length === 0) {
      onShowError('لا توجد رسائل متابعة جاهزة في هذه القائمة حالياً.');
      return;
    }

    const drafts: GmailOutboundDraft[] = baseList.map((lead) => {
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
      onShowNotice(
        `تم تحليل نية "${lead.businessName}" (${data.replyIntentLabelAr || 'مهتم'}) وتجهيز الرد المقترح.`
      );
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

  const handlePrepareBrief = async (bookingId: string) => {
    setBusyBriefMeetingId(bookingId);
    try {
      const res = await fetch(
        `/api/autopilot/meetings/${encodeURIComponent(bookingId)}/prepare-brief`,
        { method: 'POST' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر تجهيز ملف المكالمة.');
      await onRefreshState();
      setExpandedBriefIds((prev) => ({ ...prev, [bookingId]: true }));
      onShowNotice('تم تجهيز ملف تحضير المكالمة وعرض السعر التلقائي بنجاح!');
    } catch (err) {
      onShowError(err instanceof Error ? err.message : 'حدث خطأ أثناء تجهيز الملف.');
    } finally {
      setBusyBriefMeetingId(null);
    }
  };

  const handleGenerateProposalNudge = async (prop: ClientProposal) => {
    setBusyNudgeProposalId(prop.id);
    try {
      const res = await fetch(
        `/api/autopilot/proposals/${encodeURIComponent(prop.id)}/generate-nudge`,
        { method: 'POST' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر توليد تذكير الإغلاق.');
      await onRefreshState();
      onShowNotice(`تم تجهيز رسالة تذكير العائد (ROI) لعرض "${prop.businessName}".`);
    } catch (err) {
      onShowError(err instanceof Error ? err.message : 'تعذر توليد التذكير.');
    } finally {
      setBusyNudgeProposalId(null);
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
      onShowNotice(`تم إنشاء الموعد وتجهيز ملف المكالمة وعرض السعر لـ "${lead.businessName}" تلقائياً!`);
    } catch (err) {
      onShowError(err instanceof Error ? err.message : 'حدث خطأ أثناء إنشاء الموعد.');
    } finally {
      setIsCreatingBooking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unified Sales Automation Control Center (6 Systems) */}
      <div className="p-4 rounded-xl bg-[#10131d] border border-purple-500/25 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-purple-400" />
              مركز تحكم أنظمة المبيعات الأوتوماتيكية الـ 6
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              تعمل الأنظمة تلقائياً بالخلفية كل دقيقة لتجهيز المتابعات المستحقة، إيقافها عند الرد/الحجز، اقتناص العملاء الساخنين، وتجهيز ملفات المكالمات وعروض الإغلاق.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {automationSettings.lastAutomationCycleAt && (
              <span className="text-[11px] text-slate-400">
                آخر دورة: {formatDateTimeAr(automationSettings.lastAutomationCycleAt)}
              </span>
            )}
            <button
              type="button"
              disabled={isRunningAutomationCycle}
              onClick={onRunAutomationCycle}
              className="px-3.5 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Zap className={`w-3.5 h-3.5 ${isRunningAutomationCycle ? 'animate-pulse' : ''}`} />
              <span>{isRunningAutomationCycle ? 'جارٍ تشغيل الدورة...' : 'تشغيل دورة الأتمتة الآن'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
          {[
            {
              key: 'dripAutoPrepare' as const,
              label: 'تجهيز المتابعات تلقائياً',
              value: automationSettings.dripAutoPrepare,
            },
            {
              key: 'autoStopOnReplyOrBooking' as const,
              label: 'إيقاف فوري عند الرد/الحجز',
              value: automationSettings.autoStopOnReplyOrBooking,
            },
            {
              key: 'hotTriggerEnabled' as const,
              label: 'مُشغّل العميل الساخن',
              value: automationSettings.hotTriggerEnabled,
            },
            {
              key: 'competitorGapEnabled' as const,
              label: 'مقارنة المنافسين بالفحص',
              value: automationSettings.competitorGapEnabled,
            },
            {
              key: 'preCallBriefEnabled' as const,
              label: 'ملف المكالمة + عرض تلقائي',
              value: automationSettings.preCallBriefEnabled,
            },
          ].map((item) => (
            <label
              key={item.key}
              className={`px-3 py-2 rounded-lg border flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                item.value
                  ? 'bg-purple-600/10 border-purple-500/30 text-white'
                  : 'bg-[#0a0c13] border-white/[0.08] text-slate-400'
              }`}
            >
              <span className="font-medium truncate">{item.label}</span>
              <input
                type="checkbox"
                checked={item.value}
                onChange={(e) => onUpdateAutomationSettings({ [item.key]: e.target.checked })}
                className="rounded border-slate-600 bg-[#0a0c13] text-purple-600 shrink-0"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1 border-t border-white/[0.06]">
          <label className="inline-flex items-center gap-2">
            <span className="text-slate-400">المتابعة الأولى بعد:</span>
            <input
              type="number"
              min={1}
              max={14}
              value={automationSettings.step1DelayDays}
              onChange={(e) =>
                onUpdateAutomationSettings({ step1DelayDays: Math.max(1, Number(e.target.value) || 3) })
              }
              className="w-14 px-2 py-1 rounded bg-[#0a0c13] border border-white/15 text-center text-white font-mono"
            />
            <span>أيام</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <span className="text-slate-400">المتابعة الثانية بعد:</span>
            <input
              type="number"
              min={2}
              max={30}
              value={automationSettings.step2DelayDays}
              onChange={(e) =>
                onUpdateAutomationSettings({ step2DelayDays: Math.max(2, Number(e.target.value) || 7) })
              }
              className="w-14 px-2 py-1 rounded bg-[#0a0c13] border border-white/15 text-center text-white font-mono"
            />
            <span>أيام</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <span className="text-slate-400">تذكير عرض السعر بعد:</span>
            <input
              type="number"
              min={1}
              max={168}
              value={automationSettings.proposalAutoNudgeHours}
              onChange={(e) =>
                onUpdateAutomationSettings({
                  proposalAutoNudgeHours: Math.max(1, Number(e.target.value) || 48),
                })
              }
              className="w-16 px-2 py-1 rounded bg-[#0a0c13] border border-white/15 text-center text-white font-mono"
            />
            <span>ساعة</span>
          </label>
        </div>
      </div>

      {/* Top Action Strip: Workspace Sync (Google Sheets + Gmail Reply Radar) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#10131d] border border-white/[0.08] flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <MailCheck className="w-4 h-4 text-sky-400" />
                رادار ردود العملاء في Gmail + تصنيف النية
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                يفحص الرسائل الواردة في بريدك، ويصنف نية العميل بالذكاء الاصطناعي، ويوقف سلسلة المتابعات تلقائياً مع تجهيز الرد المناسب.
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
                <span>{isScanningReplies ? 'جاري فحص بريد Gmail...' : 'فحص وتصنيف الردود في Gmail الآن'}</span>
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

      {/* Section 1: Hot-Lead Instant Trigger (#1 & #2) */}
      <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            1) مُشغّل العميل الساخن الفوري — فتح التقارير والعروض ({hotOpenedLeads.length})
          </h3>
          <span className="text-[11px] text-slate-400">
            يرفع العميل تلقائياً في الـ CRM ويجهز له رسالة واتساب وإيميل اقتناص فوري
          </span>
        </div>

        {hotOpenedLeads.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            لم يفتح أي عميل رابط تقريره أو عرضه بعد. بمجرد الفتح، سيظهر هنا مع درجة السخونة ورسائل الاقتناص الجاهزة!
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {hotOpenedLeads.map((lead) => {
              const waDigits = sanitizePhoneDigits(lead.contactPhone);
              const waHref =
                waDigits && lead.hotWhatsappPitch
                  ? `https://wa.me/${waDigits}?text=${encodeURIComponent(lead.hotWhatsappPitch)}`
                  : null;
              return (
                <div key={lead.id} className="p-4 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-white">{lead.businessName}</span>
                        <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
                          فتح {lead.reportOpenCount || 1} مرة
                        </span>
                        {typeof lead.hotScore === 'number' && (
                          <span className="px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-300 text-[11px] font-mono font-bold">
                            سخونة {lead.hotScore}/100
                          </span>
                        )}
                        <span className="text-[11px] text-slate-400">
                          آخر فتح: {formatDateTimeAr(lead.lastReportOpenedAt || lead.hotTriggeredAt)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400">
                        {lead.category} • {lead.city} {lead.email ? `• ${lead.email}` : ''}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busyHotTriggerId === lead.id}
                        onClick={() => handleGenerateHotTrigger(lead)}
                        className="px-3 py-1.5 rounded-lg bg-amber-600/20 border border-amber-500/30 text-amber-200 hover:bg-amber-600/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {busyHotTriggerId === lead.id ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Zap className="w-3.5 h-3.5" />
                        )}
                        <span>{lead.hotWhatsappPitch ? 'تحديث خطة الاقتناص' : 'توليد خطة اقتناص فورية'}</span>
                      </button>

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
                        <span>{lead.proposalId ? 'تحديث عرض السعر' : 'توليد عرض سعر'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSendHotOrFollowUpEmail(lead, Boolean(lead.hotNudgeEmailBody))}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>إيميل اقتناص عبر Gmail</span>
                      </button>
                    </div>
                  </div>

                  {lead.hotWhatsappPitch && (
                    <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-slate-200 leading-relaxed flex-1">
                        <span className="text-amber-300 font-bold block mb-1">رسالة واتساب فورية جاهزة:</span>
                        {lead.hotWhatsappPitch}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => copyLink(lead.hotWhatsappPitch || '', `wa-${lead.id}`)}
                          className="px-2.5 py-1.5 rounded bg-white/10 hover:bg-white/15 text-slate-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === `wa-${lead.id}` ? (
                            <Check className="w-3 h-3 text-emerald-400" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedId === `wa-${lead.id}` ? 'تم النسخ' : 'نسخ'}</span>
                        </button>
                        {waHref && (
                          <a
                            href={waHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>إرسال WhatsApp</span>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Autonomous Drip Follow-Up Engine */}
      <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" />
              2) محرك المتابعات الآلية الذكي ({followUpCandidates.length})
            </h3>
            {dueFollowUpCandidates.length > 0 && (
              <span className="px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
                {dueFollowUpCandidates.length} مستحقة الآن
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {dueFollowUpCandidates.length > 0 && (
              <button
                type="button"
                onClick={() => handleBatchFollowUps(true)}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال المستحقة الآن ({dueFollowUpCandidates.length})</span>
              </button>
            )}
            {followUpCandidates.length > 0 && (
              <button
                type="button"
                onClick={() => handleBatchFollowUps(false)}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>إرسال كل القائمة ({followUpCandidates.length})</span>
              </button>
            )}
          </div>
        </div>

        {followUpCandidates.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            لا توجد رسائل بانتظار المتابعة النشطة حالياً. أي شركة ترسل لها العرض الأول عبر Gmail تدخل هنا تلقائياً وفق تأخير اليوم {automationSettings.step1DelayDays} واليوم {automationSettings.step2DelayDays}.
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
                        المتابعة #{stepNum} (
                        {stepNum === 1
                          ? `اليوم ${automationSettings.step1DelayDays}`
                          : `اليوم ${automationSettings.step2DelayDays}`}
                        )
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
                        ? `جاهزة آلياً: ${lead.followUpEmailSubject}`
                        : `البريد: ${lead.email} — سيتم تجهيزها آلياً عند الاستحقاق أو بالضغط على تجهيز`}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyDripToggleId === lead.id}
                      onClick={() => handleToggleDripPause(lead, true)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-rose-500/15 text-slate-300 hover:text-rose-300 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <PauseCircle className="w-3.5 h-3.5" />
                      <span>إيقاف</span>
                    </button>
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
                      <span>{lead.followUpEmailBody ? 'إعادة صياغة' : 'تجهيز الرسالة'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSendHotOrFollowUpEmail(lead, false)}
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

        {pausedDripLeads.length > 0 && (
          <div className="border-t border-white/[0.06] bg-[#0a0c13]">
            <button
              type="button"
              onClick={() => setShowPausedDrips((v) => !v)}
              className="w-full px-4 py-2.5 text-xs text-slate-400 hover:text-slate-200 flex items-center justify-between cursor-pointer"
            >
              <span>سلاسل تم إيقافها تلقائياً / يدوياً ({pausedDripLeads.length})</span>
              {showPausedDrips ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showPausedDrips && (
              <div className="divide-y divide-white/[0.05] px-4 pb-3">
                {pausedDripLeads.map((l) => (
                  <div key={l.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-200">{l.businessName}</span>
                      <span className="text-slate-500 mr-2">
                        — {l.dripStopReason || 'متوقفة'}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={busyDripToggleId === l.id}
                      onClick={() => handleToggleDripPause(l, false)}
                      className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />
                      <span>استئناف</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Section 3: AI Intent Classifier & Smart Reply Inbox */}
      <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <MessageSquareReply className="w-4 h-4 text-emerald-400" />
            3) صندوق الردود الذكي وتصنيف النية ({repliedLeads.length})
          </h3>
          <div className="flex flex-wrap items-center gap-1 text-[11px]">
            {(
              [
                { id: 'all', label: 'الكل' },
                { id: 'very_interested', label: 'مهتم جداً' },
                { id: 'asking_price', label: 'يسأل عن السعر' },
                { id: 'needs_info', label: 'يحتاج تفاصيل' },
                { id: 'later', label: 'مؤجل' },
                { id: 'not_interested', label: 'غير مهتم' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setIntentFilter(f.id)}
                className={`px-2.5 py-1 rounded-md cursor-pointer transition-colors ${
                  intentFilter === f.id
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredRepliedLeads.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            لا توجد ردود مطابقة حالياً. اضغط «فحص وتصنيف الردود في Gmail الآن» بالأعلى لتحليل بريدك وتصنيف نية العملاء تلقائياً.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filteredRepliedLeads.map((lead) => {
              const intent = lead.replyIntent || 'needs_info';
              return (
                <div key={lead.id} className="p-4 space-y-2.5">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-white">{lead.businessName}</span>
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-bold ${INTENT_BADGE_STYLES[intent]}`}
                        >
                          {lead.replyIntentLabelAr || 'ردّ العميل • جاري التفاوض'}
                        </span>
                        {lead.dripPaused && (
                          <span className="px-2 py-0.5 rounded bg-white/5 text-slate-400 text-[10px]">
                            توقفت المتابعات الآلية ✓
                          </span>
                        )}
                      </div>
                      {lead.replyNextActionAr && (
                        <div className="text-xs text-sky-300">
                          <strong>الإجراء المقترح: </strong>
                          {lead.replyNextActionAr}
                        </div>
                      )}
                      {lead.lastReplySnippet && (
                        <p className="text-xs text-slate-300 bg-[#0a0c13] p-2.5 rounded-lg border border-white/[0.06]">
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
                        <span>{lead.replyIntent ? 'تحديث التصنيف والرد' : 'تصنيف النية واقتراح رد'}</span>
                      </button>
                      {(intent === 'asking_price' || intent === 'very_interested') && !lead.proposalId && (
                        <button
                          type="button"
                          disabled={busyProposalLeadId === lead.id}
                          onClick={() => handleGenerateProposal(lead)}
                          className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>توليد عرض سعر فوري</span>
                        </button>
                      )}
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
              );
            })}
          </div>
        )}
      </div>

      {/* Section 4: Meeting Bookings + Pre-Call AI Brief & Auto-Proposal */}
      <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-400" />
            4) حجوزات المكالمات وملف التأهيل التلقائي قبل الاجتماع ({meetingBookings.length})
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
              {isCreatingBooking ? 'جاري الحفظ والتجهيز...' : 'إضافة لقائمة المواعيد'}
            </button>
          </form>
        )}

        {meetingBookings.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            لا توجد طلبات اجتماعات بعد. عند حجز أي عميل مكالمة من تقرير الفحص، سيُجهَّز له تلقائياً ملف Pre-Call AI Brief وعرض سعر مخصص هنا قبل المكالمة!
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {meetingBookings.map((b) => {
              const isExpanded = Boolean(expandedBriefIds[b.id]);
              return (
                <div key={b.id} className="p-4 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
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
                        {b.preCallBrief && (
                          <span className="px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[11px] font-mono font-bold">
                            تأهيل {b.preCallBrief.qualificationScore}/100
                          </span>
                        )}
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
                      <button
                        type="button"
                        disabled={busyBriefMeetingId === b.id}
                        onClick={() => handlePrepareBrief(b.id)}
                        className="px-3 py-1.5 rounded-lg bg-purple-600/20 border border-purple-500/30 text-purple-200 hover:bg-purple-600/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {busyBriefMeetingId === b.id ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <BrainCircuit className="w-3.5 h-3.5" />
                        )}
                        <span>{b.preCallBrief ? 'تحديث ملف المكالمة' : 'تحضير ملف المكالمة AI'}</span>
                      </button>

                      {b.preCallBrief && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedBriefIds((prev) => ({ ...prev, [b.id]: !isExpanded }))
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>{isExpanded ? 'إخفاء الملف' : 'عرض ملف المكالمة'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}

                      {b.autoProposalId && (
                        <button
                          type="button"
                          onClick={() => onOpenProposalPreview(b.autoProposalId!)}
                          className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>عرض السعر التلقائي</span>
                        </button>
                      )}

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
                          <span>تأكيد على Google Calendar + Meet</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {b.preCallBrief && isExpanded && (
                    <div className="p-4 rounded-xl bg-[#0a0c13] border border-purple-500/25 space-y-3 text-xs">
                      <p className="text-slate-200 leading-relaxed">
                        <strong className="text-purple-300">ملخص وضع العميل: </strong>
                        {b.preCallBrief.leadIntentSummaryAr}
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <div className="font-bold text-emerald-300">نقاط الحديث الأقوى في المكالمة:</div>
                          <ul className="list-disc pr-4 space-y-1 text-slate-300">
                            {b.preCallBrief.talkingPointsAr.map((pt, idx) => (
                              <li key={idx}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-1.5">
                          <div className="font-bold text-amber-300">الاعتراضات المتوقعة والرد الذكي:</div>
                          <div className="space-y-1.5">
                            {b.preCallBrief.likelyObjectionsAr.map((obj, idx) => (
                              <div key={idx} className="p-2 rounded bg-white/[0.03] border border-white/[0.06]">
                                <div className="text-amber-200 font-semibold">«{obj.objection}»</div>
                                <div className="text-slate-300 mt-0.5">{obj.response}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-lg bg-purple-600/10 border border-purple-500/25 text-purple-200">
                        <strong>العرض الختامي المقترح: </strong>
                        {b.preCallBrief.recommendedClosingOfferAr}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 5: Proposal-to-Close & Onboarding Automation */}
      <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
        <div className="px-4 py-3 border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-purple-400" />
            5) أتمتة إغلاق عروض الأسعار التفاعلية وبدء التنفيذ ({proposalList.length})
          </h3>
          <span className="text-[11px] text-slate-400">
            يُعدّ تذكيرات ROI للعروض المشاهدة ويغلق الصفقة (Won) مع خطة تسليم فور الاعتماد
          </span>
        </div>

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
            لم يتم توليد عروض أسعار بعد. اضغط على اسم أي شركة مفحوصة بالأعلى لإنشاء عرض سعر تفاعلي بثلاث باقات جاهز للمشاركة!
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {proposalList.map((prop) => {
              const url = `${origin}/?page=proposal&id=${encodeURIComponent(prop.id)}`;
              const linkedLead = discoveredLeads.find((l) => l.id === prop.leadId);
              return (
                <div key={prop.id} className="p-4 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-white">{prop.businessName}</span>
                        <span className="text-[11px] text-slate-400">
                          فتحات العميل: <strong className="text-white">{prop.openCount || 0}</strong>
                        </span>
                        {prop.acceptedAt && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            صفقة مغلقة (Won): {prop.acceptedPackageName} ({prop.acceptedByName})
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
                      {!prop.acceptedAt && (
                        <button
                          type="button"
                          disabled={busyNudgeProposalId === prop.id}
                          onClick={() => handleGenerateProposalNudge(prop)}
                          className="px-3 py-1.5 rounded-lg bg-amber-600/20 border border-amber-500/30 text-amber-200 hover:bg-amber-600/30 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {busyNudgeProposalId === prop.id ? (
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span>{prop.reminderBody ? 'تحديث تذكير ROI' : 'توليد تذكير إغلاق ROI'}</span>
                        </button>
                      )}
                      {linkedLead?.email && (
                        <button
                          type="button"
                          onClick={() =>
                            onOpenGmailConfirm([
                              {
                                leadId: linkedLead.id,
                                businessName: prop.businessName,
                                to: linkedLead.email || '',
                                subject:
                                  prop.reminderBody && !prop.acceptedAt && prop.reminderSubject
                                    ? prop.reminderSubject
                                    : `عرض السعر وخطة التنفيذ المقترحة لشركة ${prop.businessName}`,
                                body:
                                  prop.reminderBody && !prop.acceptedAt
                                    ? prop.reminderBody
                                    : `مرحباً فريق ${prop.businessName}،\n\nتجدون أدناه رابط عرض السعر التفاعلي المخصص لشركتكم متضمناً الباقات وخطة العمل الزمنية:\n${url}\n\nيمكنكم اختيار الباقة المناسبة واعتماد البدء مباشرةً من داخل الصفحة.\n\nمع خالص التحية،\nفريق سويفت مايند`,
                              },
                            ])
                          }
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {prop.reminderBody && !prop.acceptedAt
                              ? 'إرسال تذكير الإغلاق بـ Gmail'
                              : 'إرسال العرض بـ Gmail'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>

                  {!prop.acceptedAt && prop.reminderBody && (
                    <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/20 text-xs text-slate-200 space-y-1">
                      <div className="text-amber-300 font-bold">
                        رسالة تذكير الإغلاق الجاهزة: {prop.reminderSubject}
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-slate-300">
                        {prop.reminderBody}
                      </pre>
                    </div>
                  )}

                  {prop.acceptedAt &&
                    Array.isArray(prop.onboardingChecklistAr) &&
                    prop.onboardingChecklistAr.length > 0 && (
                      <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/25 text-xs space-y-1.5">
                        <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                          <ListChecks className="w-4 h-4" />
                          <span>خطة التسليم والبدء التلقائية (Won Onboarding Checklist):</span>
                        </div>
                        <ul className="space-y-1 text-slate-300 pr-1">
                          {prop.onboardingChecklistAr.map((step, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
