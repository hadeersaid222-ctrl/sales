import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  Plus,
  RefreshCw,
  Search,
  ExternalLink,
  Copy,
  Check,
  FileSearch,
  Trash2,
  UserPlus,
  Mail,
  Globe,
  Clock,
  AlertCircle,
  CheckCircle2,
  X,
  Link2,
  Share2,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  Send,
  MapPin,
  LogOut,
  Flame,
  Target,
} from 'lucide-react';
import type {
  AutoDiscoveredLead,
  AutoPilotRunLog,
  AutoPilotSchedule,
  ClientAuditReport,
  ClientProposal,
  Lead,
  MeetingBookingRequest,
  SalesAutomationSettings,
  WorkspaceSyncMeta,
} from '../../types';
import {
  GoogleMapsLiveProspector,
  type LiveMapsPlaceItem,
} from './GoogleMapsLiveProspector';
import { AutomationHubTab } from './AutomationHubTab';
import { GoogleSignInButton } from '../common/GoogleSignInButton';
import {
  GmailSendConfirmModal,
  type GmailOutboundDraft,
  type GmailSentMeta,
} from '../modals/GmailSendConfirmModal';
import {
  WorkspaceActionConfirmModal,
  type WorkspaceConfirmConfig,
} from '../modals/WorkspaceActionConfirmModal';
import {
  initGmailAuth,
  isValidEmailAddress,
  signInWithGoogleGmail,
  signOutGmail,
} from '../../services/gmailAuth';
import {
  detectGmailRepliesForLeads,
  createGoogleCalendarMeeting,
  syncLeadsToGoogleSheets,
} from '../../services/googleWorkspace';

interface AutoPilotEngineViewProps {
  leads: Lead[];
  onImportLeads: (newLeads: Lead[]) => void;
  onOpenPublicPortal: (mode: 'free_audit' | 'audit_report' | 'proposal', reportId?: string) => void;
}

function getSafeExternalUrl(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function formatArabicDateTime(iso?: string): string {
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

function formatIntervalAr(minutes: number): string {
  if (minutes < 60) return `كل ${minutes} دقيقة`;
  const hours = Math.round(minutes / 60);
  if (hours === 1) return 'كل ساعة';
  if (hours === 2) return 'كل ساعتين';
  if (hours === 24) return 'يومياً (كل 24 ساعة)';
  return `كل ${hours} ساعات`;
}

export const AutoPilotEngineView: React.FC<AutoPilotEngineViewProps> = ({
  onImportLeads,
  onOpenPublicPortal,
}) => {
  const [activeTab, setActiveTab] = useState<'maps' | 'leads' | 'automation' | 'schedules' | 'magnet' | 'logs'>('maps');
  const [schedules, setSchedules] = useState<AutoPilotSchedule[]>([]);
  const [discoveredLeads, setDiscoveredLeads] = useState<AutoDiscoveredLead[]>([]);
  const [runLogs, setRunLogs] = useState<AutoPilotRunLog[]>([]);
  const [runningScheduleIds, setRunningScheduleIds] = useState<string[]>([]);
  const [meetingBookings, setMeetingBookings] = useState<MeetingBookingRequest[]>([]);
  const [proposals, setProposals] = useState<Record<string, ClientProposal>>({});
  const [workspaceSync, setWorkspaceSync] = useState<WorkspaceSyncMeta>({});
  const [automationSettings, setAutomationSettings] = useState<SalesAutomationSettings>({
    dripAutoPrepare: true,
    step1DelayDays: 3,
    step2DelayDays: 7,
    autoStopOnReplyOrBooking: true,
    hotTriggerEnabled: true,
    competitorGapEnabled: true,
    preCallBriefEnabled: true,
    proposalAutoNudgeHours: 48,
  });
  const [isRunningAutomationCycle, setIsRunningAutomationCycle] = useState(false);
  const [isRefreshingCompetitorGap, setIsRefreshingCompetitorGap] = useState(false);

  const [isLoadingState, setIsLoadingState] = useState(true);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [noticeBanner, setNoticeBanner] = useState<string | null>(null);

  // Instant Discovery Form
  const [quickIndustry, setQuickIndustry] = useState('شركات مبيدات زراعية ومكافحة حشرات');
  const [quickCity, setQuickCity] = useState('القاهرة');
  const [quickCountry, setQuickCountry] = useState('مصر');
  const [quickCount, setQuickCount] = useState(5);
  const [quickAutoAudit, setQuickAutoAudit] = useState(true);
  const [isDiscovering, setIsDiscovering] = useState(false);

  // Filter Leads
  const [leadFilter, setLeadFilter] = useState<'all' | 'inbound' | 'audited' | 'pending' | 'not_imported'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [auditingLeadIds, setAuditingLeadIds] = useState<Set<string>>(new Set());

  // New Schedule Form
  const [showNewScheduleForm, setShowNewScheduleForm] = useState(false);
  const [schedIndustry, setSchedIndustry] = useState('');
  const [schedCity, setSchedCity] = useState('الإسكندرية');
  const [schedCountry, setSchedCountry] = useState('مصر');
  const [schedInterval, setSchedInterval] = useState(360);
  const [schedCount, setSchedCount] = useState(6);
  const [schedAutoAudit, setSchedAutoAudit] = useState(true);
  const [isCreatingSchedule, setIsCreatingSchedule] = useState(false);

  // Selected Audit Modal
  const [selectedLeadForModal, setSelectedLeadForModal] = useState<AutoDiscoveredLead | null>(null);
  const [selectedAuditReport, setSelectedAuditReport] = useState<ClientAuditReport | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Gmail & Google Workspace OAuth + Confirmation Modals State
  const [gmailUserEmail, setGmailUserEmail] = useState<string | null>(null);
  const [isGmailConnected, setIsGmailConnected] = useState(false);
  const [isConnectingGmail, setIsConnectingGmail] = useState(false);
  const [gmailDraftsToConfirm, setGmailDraftsToConfirm] = useState<GmailOutboundDraft[]>([]);
  const [isGmailModalOpen, setIsGmailModalOpen] = useState(false);
  const [isScanningReplies, setIsScanningReplies] = useState(false);
  const [pendingWorkspaceAction, setPendingWorkspaceAction] = useState<
    { type: 'calendar'; booking: MeetingBookingRequest } | { type: 'sheets' } | null
  >(null);
  const [isRunningWorkspaceAction, setIsRunningWorkspaceAction] = useState(false);
  const [workspaceActionError, setWorkspaceActionError] = useState<string | null>(null);

  // Live Google Maps Import/Audit Tracking
  const [importingPlaceIds, setImportingPlaceIds] = useState<Record<string, boolean>>({});
  const [locallyImportedPlaceIds, setLocallyImportedPlaceIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const unsubscribe = initGmailAuth(
      (user) => {
        setGmailUserEmail(user.email || 'حساب Google متصل');
        setIsGmailConnected(true);
      },
      () => {
        setGmailUserEmail(null);
        setIsGmailConnected(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const showNotice = useCallback((msg: string) => {
    setNoticeBanner(msg);
    setTimeout(() => setNoticeBanner((prev) => (prev === msg ? null : prev)), 4500);
  }, []);

  const fetchState = useCallback(async (silent = false) => {
    if (!silent) setIsLoadingState(true);
    try {
      const res = await fetch('/api/autopilot/state');
      if (!res.ok) throw new Error('تعذر الاتصال بمحرك الأتمتة الخلفي.');
      const data = await res.json();
      setSchedules(Array.isArray(data.schedules) ? data.schedules : []);
      setDiscoveredLeads(Array.isArray(data.discoveredLeads) ? data.discoveredLeads : []);
      setRunLogs(Array.isArray(data.runLogs) ? data.runLogs : []);
      setRunningScheduleIds(Array.isArray(data.runningScheduleIds) ? data.runningScheduleIds : []);
      setMeetingBookings(Array.isArray(data.meetingBookings) ? data.meetingBookings : []);
      setProposals(data.proposals && typeof data.proposals === 'object' ? data.proposals : {});
      setWorkspaceSync(data.workspaceSync && typeof data.workspaceSync === 'object' ? data.workspaceSync : {});
      if (data.automationSettings && typeof data.automationSettings === 'object') {
        setAutomationSettings(data.automationSettings);
      }
      setErrorBanner(null);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'حدث خطأ أثناء تحميل حالة المحرك.');
    } finally {
      if (!silent) setIsLoadingState(false);
    }
  }, []);

  const handleUpdateAutomationSettings = async (patch: Partial<SalesAutomationSettings>) => {
    setAutomationSettings((prev) => ({ ...prev, ...patch }));
    try {
      const res = await fetch('/api/autopilot/automation-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.automationSettings) setAutomationSettings(data.automationSettings);
      }
    } catch {
      // keep optimistic UI
    }
  };

  const handleRunAutomationCycle = async () => {
    setIsRunningAutomationCycle(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/autopilot/automation/run-cycle', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر تشغيل دورة الأتمتة.');
      await fetchState(true);
      const r = data.result || {};
      const total =
        (r.stoppedDrips || 0) +
        (r.preparedFollowUps || 0) +
        (r.enrichedHotLeads || 0) +
        (r.preparedBriefs || 0) +
        (r.preparedNudges || 0);
      showNotice(
        total > 0
          ? `اكتملت دورة الأتمتة: متابعات (${r.preparedFollowUps || 0})، ساخن (${r.enrichedHotLeads || 0})، ملفات مكالمات (${r.preparedBriefs || 0})، تذكيرات (${r.preparedNudges || 0}).`
          : 'دورة الأتمتة محدّثة بالكامل — لا توجد مهام معلقة حالياً.'
      );
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'تعذر تشغيل دورة الأتمتة.');
    } finally {
      setIsRunningAutomationCycle(false);
    }
  };

  useEffect(() => {
    fetchState(false);
    const poll = setInterval(() => fetchState(true), 20000);
    return () => clearInterval(poll);
  }, [fetchState]);

  const copyText = (text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
  };

  const leadMagnetUrl = useMemo(() => {
    if (typeof window === 'undefined') return '/?page=free_audit';
    return `${window.location.origin}/?page=free_audit`;
  }, []);

  const buildShareReportUrl = (reportId: string) => {
    if (typeof window === 'undefined') return `/?page=audit_report&id=${reportId}`;
    return `${window.location.origin}/?page=audit_report&id=${encodeURIComponent(reportId)}`;
  };

  const importedPlaceIds = useMemo(() => {
    const map: Record<string, boolean> = { ...locallyImportedPlaceIds };
    for (const l of discoveredLeads) {
      if (l.placeId) map[l.placeId] = true;
    }
    return map;
  }, [discoveredLeads, locallyImportedPlaceIds]);

  const readyForBatchGmail = useMemo(() => {
    return discoveredLeads.filter(
      (l) =>
        l.auditStatus === 'completed' &&
        l.outreachStatus !== 'sent' &&
        Boolean(l.email && isValidEmailAddress(l.email))
    );
  }, [discoveredLeads]);

  const handleConnectGmail = async () => {
    setIsConnectingGmail(true);
    setErrorBanner(null);
    try {
      const res = await signInWithGoogleGmail();
      setGmailUserEmail(res.user.email || 'حساب Google متصل');
      setIsGmailConnected(true);
      showNotice(
        `تم ربط Google Workspace بنجاح (${res.user.email || ''}) — Gmail والتقويم و Google Sheets جاهزة للعمل.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر تسجيل الدخول بحساب Google.';
      setErrorBanner(msg);
    } finally {
      setIsConnectingGmail(false);
    }
  };

  const handleDisconnectGmail = async () => {
    await signOutGmail();
    setGmailUserEmail(null);
    setIsGmailConnected(false);
    showNotice('تم فصل حساب Google Workspace بأمان.');
  };

  const buildGmailDraftForLead = (lead: AutoDiscoveredLead): GmailOutboundDraft => {
    const reportUrl = lead.auditReportId ? buildShareReportUrl(lead.auditReportId) : undefined;
    const baseBody =
      lead.personalizedEmailBody ||
      `مرحباً فريق ${lead.businessName}،\n\nأجرينا فحصاً تقنياً سريعاً لحضوركم الرقمي وموقعكم، ووجدنا فرصاً واضحة لزيادة عملائكم من محركات البحث.`;
    const fullBody = reportUrl
      ? `${baseBody}\n\nرابط تقرير الفحص الفني المجاني الخاص بشركتكم:\n${reportUrl}`
      : baseBody;
    return {
      leadId: lead.id,
      businessName: lead.businessName,
      to: lead.email || '',
      subject:
        lead.personalizedEmailSubject ||
        `تقرير فحص رقمي مجاني لشركة ${lead.businessName}`,
      body: fullBody,
      reportUrl,
    };
  };

  const openSingleGmailSend = async (lead: AutoDiscoveredLead) => {
    if (!isGmailConnected) {
      setErrorBanner('يرجى الضغط على زر «ربط Google Workspace» في الأعلى أولاً لتسجيل الدخول بحساب Google.');
      return;
    }
    setGmailDraftsToConfirm([buildGmailDraftForLead(lead)]);
    setIsGmailModalOpen(true);
  };

  const openBatchGmailSend = () => {
    if (!isGmailConnected) {
      setErrorBanner('يرجى الضغط على زر «ربط Google Workspace» في الأعلى أولاً لتسجيل الدخول بحساب Google.');
      return;
    }
    if (readyForBatchGmail.length === 0) {
      setErrorBanner('لا توجد شركات مفحوصة تحتوي على بريد إلكتروني جاهز للإرسال حالياً.');
      return;
    }
    setGmailDraftsToConfirm(readyForBatchGmail.map(buildGmailDraftForLead));
    setIsGmailModalOpen(true);
  };

  const handleGmailEmailSent = async (leadId: string, meta: GmailSentMeta) => {
    try {
      await fetch(`/api/autopilot/leads/${encodeURIComponent(leadId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outreachStatus: 'sent',
          email: meta.sentTo,
          gmailThreadId: meta.threadId,
          gmailMessageId: meta.messageId,
          followUpStep: meta.followUpStep ?? 0,
        }),
      });
      await fetchState(true);
      setSelectedLeadForModal((prev) =>
        prev && prev.id === leadId
          ? {
              ...prev,
              outreachStatus: 'sent',
              email: meta.sentTo,
              gmailThreadId: meta.threadId || prev.gmailThreadId,
              gmailMessageId: meta.messageId || prev.gmailMessageId,
              followUpStep: meta.followUpStep ?? prev.followUpStep ?? 0,
            }
          : prev
      );
    } catch {
      // keep UI optimistic
    }
  };

  const handleScanGmailReplies = async () => {
    if (!isGmailConnected) {
      setErrorBanner('يرجى ربط حساب Google Workspace أولاً لفحص ردود العملاء عبر Gmail.');
      return;
    }
    setIsScanningReplies(true);
    setErrorBanner(null);
    try {
      const replies = await detectGmailRepliesForLeads(discoveredLeads, gmailUserEmail || '');
      if (replies.length === 0) {
        showNotice('تم فحص صندوق Gmail بنجاح — لا توجد ردود جديدة من العملاء المُرسل إليهم حالياً.');
        return;
      }
      for (const reply of replies) {
        await fetch(`/api/autopilot/leads/${encodeURIComponent(reply.leadId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            outreachStatus: 'replied',
            lastReplySnippet: reply.snippet,
            lastReplyAt: reply.replyDate,
            gmailThreadId: reply.threadId,
          }),
        }).catch(() => {});
        await fetch(`/api/autopilot/leads/${encodeURIComponent(reply.leadId)}/suggest-reply`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ customerReplyText: reply.snippet }),
        }).catch(() => {});
      }
      await fetchState(true);
      showNotice(`تم رصد ${replies.length} رد جديد عبر Gmail، وتصنيف نية العملاء وإيقاف المتابعة وتجهيز الردود المقترحة!`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'تعذر فحص ردود Gmail.');
    } finally {
      setIsScanningReplies(false);
    }
  };

  const handleRequestCalendarBooking = (booking: MeetingBookingRequest) => {
    if (!isGmailConnected) {
      setErrorBanner('يرجى ربط حساب Google Workspace أولاً لإنشاء الموعد ورابط Google Meet.');
      return;
    }
    setWorkspaceActionError(null);
    setPendingWorkspaceAction({ type: 'calendar', booking });
  };

  const handleRequestSheetsSync = () => {
    if (!isGmailConnected) {
      setErrorBanner('يرجى ربط حساب Google Workspace أولاً لمزامنة العملاء مع Google Sheets.');
      return;
    }
    setWorkspaceActionError(null);
    setPendingWorkspaceAction({ type: 'sheets' });
  };

  const workspaceConfirmConfig = useMemo<WorkspaceConfirmConfig | null>(() => {
    if (!pendingWorkspaceAction) return null;
    if (pendingWorkspaceAction.type === 'calendar') {
      const b = pendingWorkspaceAction.booking;
      return {
        kind: 'calendar',
        title: 'تأكيد جدولة الاجتماع على Google Calendar',
        description:
          'سيتم إنشاء موعد رسمي في تقويم Google الخاص بك مع رابط Google Meet وإرسال دعوة تلقائية لبريد العميل.',
        details: [
          { label: 'اسم الشركة', value: b.businessName },
          { label: 'العميل', value: `${b.contactName} (${b.contactEmail})` },
          { label: 'التاريخ والوقت', value: `${b.preferredDate} — ${b.preferredTime}` },
          { label: 'حساب التقويم', value: gmailUserEmail || 'Google Calendar الأساسي' },
        ],
        confirmLabel: 'تأكيد وإنشاء موعد Google Meet',
      };
    }
    return {
      kind: 'sheets',
      title: workspaceSync.googleSheetId
        ? 'تأكيد تحديث ملف Google Sheets'
        : 'تأكيد إنشاء ومزامنة ملف Google Sheets',
      description: workspaceSync.googleSheetId
        ? 'سيتم تحديث صفوف جدول Google Sheets المرتبط بآخر بيانات العملاء وتقييمات الفحص ومرات فتح التقرير والاجتماعات.'
        : 'سيتم إنشاء ملف Google Sheets جديد في حسابك وتصدير جميع العملاء والتقارير والاجتماعات إليه تلقائياً.',
      details: [
        { label: 'عدد العملاء للتصدير', value: `${discoveredLeads.length} شركة` },
        { label: 'عدد طلبات الاجتماعات', value: `${meetingBookings.length} موعد` },
        { label: 'الحساب المستخدم', value: gmailUserEmail || 'Google Workspace' },
        {
          label: 'الإجراء',
          value: workspaceSync.googleSheetId ? 'تحديث الملف الحالي' : 'إنشاء جدول جديد',
        },
      ],
      confirmLabel: workspaceSync.googleSheetId ? 'تأكيد وتحديث الجدول الآن' : 'تأكيد وإنشاء جدول Google Sheets',
    };
  }, [pendingWorkspaceAction, gmailUserEmail, workspaceSync.googleSheetId, discoveredLeads.length, meetingBookings.length]);

  const handleConfirmWorkspaceAction = async () => {
    if (!pendingWorkspaceAction) return;
    setIsRunningWorkspaceAction(true);
    setWorkspaceActionError(null);
    try {
      if (pendingWorkspaceAction.type === 'calendar') {
        const booking = pendingWorkspaceAction.booking;
        const created = await createGoogleCalendarMeeting(booking);
        await fetch(`/api/autopilot/meetings/${encodeURIComponent(booking.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: 'scheduled',
            calendarEventId: created.eventId,
            calendarEventUrl: created.htmlLink,
            meetLink: created.meetLink,
          }),
        });
        await fetchState(true);
        setPendingWorkspaceAction(null);
        showNotice(`تم إنشاء اجتماع "${booking.businessName}" على Google Calendar وتوليد رابط Google Meet بنجاح!`);
      } else {
        const originUrl = typeof window !== 'undefined' ? window.location.origin : '';
        const synced = await syncLeadsToGoogleSheets({
          existingSheetId: workspaceSync.googleSheetId,
          leads: discoveredLeads,
          bookings: meetingBookings,
          originUrl,
        });
        await fetch('/api/autopilot/workspace-sync', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            googleSheetId: synced.spreadsheetId,
            googleSheetUrl: synced.spreadsheetUrl,
          }),
        });
        await fetchState(true);
        setPendingWorkspaceAction(null);
        showNotice(`تمت مزامنة ${synced.rowsWritten} عميل بنجاح مع Google Sheets!`);
      }
    } catch (err) {
      setWorkspaceActionError(
        err instanceof Error ? err.message : 'تعذر تنفيذ العملية مع Google Workspace.'
      );
    } finally {
      setIsRunningWorkspaceAction(false);
    }
  };

  const handleImportAndAuditMapsPlaces = async (places: LiveMapsPlaceItem[]) => {
    const nextBusy: Record<string, boolean> = {};
    for (const p of places) nextBusy[p.placeId] = true;
    setImportingPlaceIds((prev) => ({ ...prev, ...nextBusy }));
    setErrorBanner(null);

    try {
      const res = await fetch('/api/autopilot/import-maps-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ places }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'تعذر استيراد وفحص الشركات من خرائط جوجل.');
      }

      const nextDone: Record<string, boolean> = {};
      for (const p of places) nextDone[p.placeId] = true;
      setLocallyImportedPlaceIds((prev) => ({ ...prev, ...nextDone }));
      await fetchState(true);
      showNotice(
        `تم فحص ${data.auditedCount || 0} شركة حقيقية من خرائط جوجل وتجهيز التقارير وعروض Gmail.`
      );
    } finally {
      setImportingPlaceIds((prev) => {
        const copy = { ...prev };
        for (const p of places) delete copy[p.placeId];
        return copy;
      });
    }
  };

  const handleInstantDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickIndustry.trim() || !quickCity.trim()) return;
    setIsDiscovering(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/autopilot/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          industry: quickIndustry.trim(),
          city: quickCity.trim(),
          country: quickCountry.trim() || 'مصر',
          count: quickCount,
          autoAudit: quickAutoAudit,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'فشل البحث الحي عن الشركات.');
      }
      await fetchState(true);
      showNotice(
        `تم اكتشاف ${data.leads?.length || 0} شركة حقيقية جديدة من الويب وفحص ${data.auditedCount || 0} موقع تقنياً.`
      );
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'تعذر تنفيذ البحث الحي حالياً.');
    } finally {
      setIsDiscovering(false);
    }
  };

  const handleAuditLead = async (lead: AutoDiscoveredLead) => {
    setAuditingLeadIds((prev) => new Set(prev).add(lead.id));
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/autopilot/leads/${encodeURIComponent(lead.id)}/audit`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل الفحص التقني للموقع.');
      await fetchState(true);
      showNotice(`اكتمل الفحص التقني وتجهيز التقرير والرسالة لشركة "${lead.businessName}".`);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'تعذر فحص هذا العميل.');
    } finally {
      setAuditingLeadIds((prev) => {
        const next = new Set(prev);
        next.delete(lead.id);
        return next;
      });
    }
  };

  const handleOpenAuditModal = async (lead: AutoDiscoveredLead) => {
    setSelectedLeadForModal(lead);
    setSelectedAuditReport(null);
    if (!lead.auditReportId) return;
    setIsLoadingReport(true);
    try {
      const res = await fetch(`/api/audit-report/${encodeURIComponent(lead.auditReportId)}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedAuditReport(data.report || null);
      }
    } catch {
      // fallback to lead summary fields
    } finally {
      setIsLoadingReport(false);
    }
  };

  const mapAutoLeadToCrmLead = (item: AutoDiscoveredLead): Lead => {
    const isInbound = item.source === 'inbound_magnet';
    const score = isInbound
      ? 95
      : item.healthScore !== undefined && item.healthScore < 55
      ? 90
      : 82;
    return {
      id: `crm-${item.id}`,
      name: item.contactName ? `${item.businessName} (${item.contactName})` : item.businessName,
      businessName: item.businessName,
      phone: item.contactPhone || 'يُستخرج من الموقع الرسمي',
      email: item.email,
      gender: 'other',
      location: item.address || `${item.city}، ${item.country}`,
      governorate: item.city,
      work: item.category,
      interest: item.recommendedPackage || 'باقة السيو والجيو وتطوير الموقع (SEO + GEO)',
      budget: '25,000 - 45,000 ج.م',
      leadScore: score,
      qualityTier: isInbound || score >= 88 ? 'hot' : 'warm',
      source: isInbound ? 'inbound_audit_magnet' : 'autopilot_live',
      status: isInbound ? 'new' : 'review_queue',
      createdAt: item.discoveredAt.split('T')[0],
      interactionSnippet: item.topIssue
        ? `نقطة الضعف المكتشفة: ${item.topIssue}${item.websiteUrl ? ` • الموقع: ${item.websiteUrl}` : ''}`
        : `عميل مكتشف تلقائياً من الويب (${item.category})${item.websiteUrl ? ` • ${item.websiteUrl}` : ''}`,
      consentOptIn: isInbound,
      dealValue: 30000,
      notes: item.auditReportId
        ? [
            {
              id: `note-${Date.now()}`,
              author: 'محرك الأتمتة',
              text: `تقرير الفحص الجاهز: ${buildShareReportUrl(item.auditReportId)} | الدرجة: ${item.healthScore ?? '—'}/100`,
              createdAt: new Date().toISOString().split('T')[0],
            },
          ]
        : [],
    };
  };

  const handleImportSingleToCrm = async (item: AutoDiscoveredLead) => {
    const crmLead = mapAutoLeadToCrmLead(item);
    onImportLeads([crmLead]);
    try {
      await fetch(`/api/autopilot/leads/${encodeURIComponent(item.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ importedToCrm: true }),
      });
      setDiscoveredLeads((prev) =>
        prev.map((l) => (l.id === item.id ? { ...l, importedToCrm: true } : l))
      );
      showNotice(`تمت إضافة "${item.businessName}" إلى نظام الـ CRM بنجاح.`);
    } catch {
      showNotice(`تمت إضافة "${item.businessName}" إلى نظام الـ CRM.`);
    }
  };

  const handleImportAllUnimported = async () => {
    const pending = discoveredLeads.filter((l) => !l.importedToCrm);
    if (pending.length === 0) return;
    onImportLeads(pending.map(mapAutoLeadToCrmLead));
    await Promise.all(
      pending.map((item) =>
        fetch(`/api/autopilot/leads/${encodeURIComponent(item.id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ importedToCrm: true }),
        }).catch(() => {})
      )
    );
    setDiscoveredLeads((prev) => prev.map((l) => ({ ...l, importedToCrm: true })));
    showNotice(`تم ترحيل ${pending.length} عميل جديد تلقائياً إلى لوحة الـ CRM.`);
  };

  const handleDeleteLead = async (id: string) => {
    try {
      await fetch(`/api/autopilot/leads/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setDiscoveredLeads((prev) => prev.filter((l) => l.id !== id));
    } catch {
      setErrorBanner('تعذر حذف العميل.');
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedIndustry.trim() || !schedCity.trim()) return;
    setIsCreatingSchedule(true);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/autopilot/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          industry: schedIndustry.trim(),
          city: schedCity.trim(),
          country: schedCountry.trim() || 'مصر',
          intervalMinutes: schedInterval,
          maxResultsPerRun: schedCount,
          autoAudit: schedAutoAudit,
          active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر إنشاء الجدولة.');
      setSchedIndustry('');
      setShowNewScheduleForm(false);
      await fetchState(true);
      showNotice('تم تفعيل الجدولة الأوتوماتيكية بنجاح — ستعمل تلقائياً في الخلفية.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'فشل إنشاء الجدولة.');
    } finally {
      setIsCreatingSchedule(false);
    }
  };

  const handleToggleSchedule = async (sched: AutoPilotSchedule) => {
    try {
      const res = await fetch(`/api/autopilot/schedules/${encodeURIComponent(sched.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !sched.active }),
      });
      if (res.ok) {
        const data = await res.json();
        setSchedules((prev) => prev.map((s) => (s.id === sched.id ? data.schedule : s)));
        showNotice(data.schedule.active ? `تم تفعيل التشغيل التلقائي لـ "${sched.name}".` : `تم إيقاف "${sched.name}" مؤقتاً.`);
      }
    } catch {
      setErrorBanner('تعذر تحديث حالة الجدولة.');
    }
  };

  const handleRunScheduleNow = async (sched: AutoPilotSchedule) => {
    setRunningScheduleIds((prev) => [...prev, sched.id]);
    setErrorBanner(null);
    try {
      const res = await fetch(`/api/autopilot/schedules/${encodeURIComponent(sched.id)}/run`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر تشغيل الجولة الآن.');
      await fetchState(true);
      showNotice(data.log?.message || 'اكتملت الجولة بنجاح.');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'فشل تشغيل الجولة.');
    } finally {
      setRunningScheduleIds((prev) => prev.filter((id) => id !== sched.id));
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    try {
      await fetch(`/api/autopilot/schedules/${encodeURIComponent(id)}`, { method: 'DELETE' });
      setSchedules((prev) => prev.filter((s) => s.id !== id));
    } catch {
      setErrorBanner('تعذر حذف الجدولة.');
    }
  };

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return discoveredLeads.filter((l) => {
      if (leadFilter === 'inbound' && l.source !== 'inbound_magnet') return false;
      if (leadFilter === 'audited' && l.auditStatus !== 'completed') return false;
      if (leadFilter === 'pending' && l.auditStatus === 'completed') return false;
      if (leadFilter === 'not_imported' && l.importedToCrm) return false;
      if (q) {
        const hay = `${l.businessName} ${l.category} ${l.city} ${l.websiteUrl || ''} ${l.email || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [discoveredLeads, leadFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = discoveredLeads.length;
    const audited = discoveredLeads.filter((l) => l.auditStatus === 'completed').length;
    const inbound = discoveredLeads.filter((l) => l.source === 'inbound_magnet').length;
    const activeScheds = schedules.filter((s) => s.active).length;
    const unimported = discoveredLeads.filter((l) => !l.importedToCrm).length;
    const hotOpens = discoveredLeads.filter((l) => (l.reportOpenCount || 0) > 0).length;
    const pendingMeetings = meetingBookings.filter((b) => b.status === 'pending_calendar').length;
    const replied = discoveredLeads.filter((l) => l.outreachStatus === 'replied').length;
    const automationAlertCount = hotOpens + pendingMeetings + replied;
    return { total, audited, inbound, activeScheds, unimported, automationAlertCount };
  }, [discoveredLeads, schedules, meetingBookings]);

  const promoCopyAr = `هل موقع شركتك أو نشاطك التجاري بيظهر في نتائج جوجل الأولى وفي إجابات الذكاء الاصطناعي؟\nاعمل فحص مجاني فوري لموقعك وحضورك الرقمي في أقل من دقيقة واحصل على تقرير فني بأهم نقاط التحسين اللي بتضاعف عملاءك:\n${leadMagnetUrl}`;

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            محرك جلب العملاء الأوتوماتيكي
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            اكتشاف شركات حقيقية من الويب تلقائياً، فحص تقني مباشر لمواقعها، تقارير جاهزة للمشاركة، وصفحة جذب عملاء ساخنين.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isGmailConnected ? (
            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs">
              <Mail className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-300 font-semibold">Google متصل:</span>
              <span dir="ltr" className="text-slate-200 font-mono text-[11px] max-w-[170px] truncate">
                {gmailUserEmail}
              </span>
              <button
                type="button"
                onClick={handleDisconnectGmail}
                title="فصل حساب Google"
                className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-rose-300 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <GoogleSignInButton
              onClick={handleConnectGmail}
              disabled={isConnectingGmail}
              label={isConnectingGmail ? 'جاري الربط...' : 'ربط Google Workspace (Sign in with Google)'}
            />
          )}

          <button
            type="button"
            onClick={() => onOpenPublicPortal('free_audit')}
            className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-[#161925] text-slate-200 border border-white/[0.1] hover:border-blue-500/40 hover:text-white transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-blue-400" />
            <span>معاينة صفحة الفحص المجاني</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('schedules');
              setShowNewScheduleForm(true);
            }}
            className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة جدولة أوتوماتيك</span>
          </button>
        </div>
      </div>

      {/* Notices & Errors */}
      {errorBanner && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/25 text-red-300 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorBanner}</span>
          </div>
          <button type="button" onClick={() => setErrorBanner(null)} className="text-red-300 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {noticeBanner && (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-sm">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{noticeBanner}</span>
          </div>
          <button type="button" onClick={() => setNoticeBanner(null)} className="text-emerald-300 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* KPI Strip — Flat Single Elevation with Hairline Dividers */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-white/[0.08] rounded-xl bg-[#10131d] divide-y lg:divide-y-0 lg:divide-x lg:divide-x-reverse divide-white/[0.08]">
        <div className="p-4">
          <div className="text-xs text-slate-400">عملاء مكتشفون حياً</div>
          <div className="mt-1.5 text-2xl font-bold text-white font-mono tabular-nums">{stats.total}</div>
          <div className="mt-1 text-xs text-slate-500">محفوظون على السيرفر بدون تكرار</div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-400">مواقع مفحوصة تقنياً</div>
          <div className="mt-1.5 text-2xl font-bold text-emerald-400 font-mono tabular-nums">{stats.audited}</div>
          <div className="mt-1 text-xs text-slate-500">مع تقارير جاهزة للإرسال</div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-400">عملاء ساخنون (فحص مجاني)</div>
          <div className="mt-1.5 text-2xl font-bold text-amber-400 font-mono tabular-nums">{stats.inbound}</div>
          <div className="mt-1 text-xs text-slate-500">سجلوا بأنفسهم لطلب تحليل</div>
        </div>
        <div className="p-4">
          <div className="text-xs text-slate-400">جدولات أوتوماتيك نشطة</div>
          <div className="mt-1.5 text-2xl font-bold text-blue-400 font-mono tabular-nums">
            {stats.activeScheds} / {schedules.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">تعمل تلقائياً على السيرفر</div>
        </div>
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#10131d] border border-white/[0.08] rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('maps')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'maps' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>سحب حقيقي من Google Maps</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('leads')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'leads' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            العملاء والفحص وإرسال Gmail ({stats.total})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('automation')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5 ${
              activeTab === 'automation' ? 'bg-amber-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>الأتمتة والمتابعة والاجتماعات</span>
            {stats.automationAlertCount > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-black/25 font-mono text-[10px] font-bold">
                {stats.automationAlertCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('schedules')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'schedules' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            الجدولة الأوتوماتيكية ({schedules.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('magnet')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'magnet' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            مغناطيس العملاء ({stats.inbound})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('logs')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'logs' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            سجل الجولات ({runLogs.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => fetchState(false)}
          className="px-3 py-2 text-xs font-medium text-slate-300 hover:text-white bg-[#10131d] border border-white/[0.08] rounded-lg flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoadingState ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

      {/* ==================== TAB 0: REAL GOOGLE MAPS PLACES PROSPECTOR ==================== */}
      {activeTab === 'maps' && (
        <GoogleMapsLiveProspector
          onImportAndAuditPlaces={handleImportAndAuditMapsPlaces}
          importingPlaceIds={importingPlaceIds}
          importedPlaceIds={importedPlaceIds}
        />
      )}

      {/* ==================== TAB 1.5: UNIFIED AUTOMATION HUB (6 AUTOMATIONS) ==================== */}
      {activeTab === 'automation' && (
        <AutomationHubTab
          discoveredLeads={discoveredLeads}
          meetingBookings={meetingBookings}
          proposals={proposals}
          workspaceSync={workspaceSync}
          automationSettings={automationSettings}
          isWorkspaceConnected={isGmailConnected}
          onConnectWorkspace={handleConnectGmail}
          onRefreshState={() => fetchState(true)}
          onUpdateAutomationSettings={handleUpdateAutomationSettings}
          onRunAutomationCycle={handleRunAutomationCycle}
          isRunningAutomationCycle={isRunningAutomationCycle}
          onOpenGmailConfirm={(drafts) => {
            if (!isGmailConnected) {
              setErrorBanner('يرجى ربط حساب Google Workspace أولاً قبل إرسال البريد عبر Gmail.');
              return;
            }
            setGmailDraftsToConfirm(drafts);
            setIsGmailModalOpen(true);
          }}
          onRequestCalendarBooking={handleRequestCalendarBooking}
          onRequestSheetsSync={handleRequestSheetsSync}
          onScanGmailReplies={handleScanGmailReplies}
          isScanningReplies={isScanningReplies}
          onOpenProposalPreview={(proposalId) => onOpenPublicPortal('proposal', proposalId)}
          onShowNotice={showNotice}
          onShowError={(msg) => setErrorBanner(msg)}
        />
      )}

      {/* ==================== TAB 1: DISCOVERED LEADS & LIVE AUDIT ==================== */}
      {activeTab === 'leads' && (
        <div className="space-y-5">
          {/* Instant Live Discovery Bar */}
          <form
            onSubmit={handleInstantDiscover}
            className="p-4 rounded-xl bg-[#10131d] border border-white/[0.08] space-y-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">بحث حي فوري عن عملاء حقيقيين وفحص مواقعهم</h2>
              <span className="text-xs text-slate-400">يستخدم البحث المباشر على الويب بدون بيانات وهمية</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <input
                type="text"
                value={quickIndustry}
                onChange={(e) => setQuickIndustry(e.target.value)}
                placeholder="المجال المستهدف (مثال: شركات مبيدات، عيادات أسنان، شركات مقاولات)"
                className="md:col-span-4 px-3.5 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                required
              />
              <input
                type="text"
                value={quickCity}
                onChange={(e) => setQuickCity(e.target.value)}
                placeholder="المدينة (القاهرة، الإسكندرية، الرياض...)"
                className="md:col-span-2 px-3.5 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                required
              />
              <input
                type="text"
                value={quickCountry}
                onChange={(e) => setQuickCountry(e.target.value)}
                placeholder="الدولة"
                className="md:col-span-2 px-3.5 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              <select
                value={quickCount}
                onChange={(e) => setQuickCount(Number(e.target.value))}
                className="md:col-span-2 px-3 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500"
              >
                <option value={3}>3 شركات</option>
                <option value={5}>5 شركات</option>
                <option value={8}>8 شركات</option>
                <option value={10}>10 شركات</option>
              </select>
              <button
                type="submit"
                disabled={isDiscovering}
                className="md:col-span-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
              >
                {isDiscovering ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>جارٍ السحب...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>اكتشاف الآن</span>
                  </>
                )}
              </button>
            </div>

            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={quickAutoAudit}
                onChange={(e) => setQuickAutoAudit(e.target.checked)}
                className="rounded border-slate-600 bg-[#0a0c13] text-blue-600"
              />
              <span>فحص تقني تلقائي للمواقع المكتشفة وتجهيز تقرير ورسالة مخصصة لكل عميل فوراً</span>
            </label>
          </form>

          {/* Filter & Bulk CRM Import Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="بحث في النتائج..."
                  className="pr-9 pl-3 py-2 text-xs bg-[#10131d] border border-white/[0.08] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 w-56"
                />
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-[#10131d] border border-white/[0.08] rounded-lg text-xs">
                {[
                  { id: 'all', label: 'الكل' },
                  { id: 'inbound', label: 'عملاء ساخنون' },
                  { id: 'audited', label: 'تم فحصها' },
                  { id: 'pending', label: 'بانتظار الفحص' },
                  { id: 'not_imported', label: 'جديد للـ CRM' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLeadFilter(f.id as typeof leadFilter)}
                    className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      leadFilter === f.id ? 'bg-white/10 text-white font-semibold' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {readyForBatchGmail.length > 0 && (
                <button
                  type="button"
                  onClick={openBatchGmailSend}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال دفعة عبر Gmail ({readyForBatchGmail.length})</span>
                </button>
              )}

              {stats.unimported > 0 && (
                <button
                  type="button"
                  onClick={handleImportAllUnimported}
                  className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>ترحيل {stats.unimported} عميل جديد للـ CRM</span>
                </button>
              )}
            </div>
          </div>

          {/* Leads Table / List */}
          {isLoadingState ? (
            <div className="p-8 rounded-xl bg-[#10131d] border border-white/[0.08] space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-14 rounded-lg bg-white/[0.04] animate-pulse" />
              ))}
            </div>
          ) : filteredLeads.length === 0 ? (
            <div className="p-10 rounded-xl bg-[#10131d] border border-white/[0.08] text-center space-y-3">
              <FileSearch className="w-8 h-8 text-slate-500 mx-auto" />
              <div className="text-sm font-semibold text-white">لا توجد نتائج مطابقة بعد</div>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                اضغط على «اكتشاف الآن» في الشريط أعلاه لسحب شركات حقيقية وفحص مواقعها فوراً، أو فعّل إحدى الجدولات الأوتوماتيكية لتعمل يومياً بالخلفية.
              </p>
            </div>
          ) : (
            <div className="rounded-xl bg-[#10131d] border border-white/[0.08] divide-y divide-white/[0.06] overflow-hidden">
              {filteredLeads.map((item) => {
                const safeSite = getSafeExternalUrl(item.websiteUrl);
                const safeMaps = getSafeExternalUrl(item.googleMapsUrl);
                const isAuditing = auditingLeadIds.has(item.id);
                const scoreColor =
                  item.healthScore === undefined
                    ? 'text-slate-500'
                    : item.healthScore < 50
                    ? 'text-red-400'
                    : item.healthScore < 72
                    ? 'text-amber-400'
                    : 'text-emerald-400';

                return (
                  <div
                    key={item.id}
                    className="p-4 hover:bg-white/[0.02] transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-white truncate">{item.businessName}</h3>
                        {item.source === 'inbound_magnet' && (
                          <span className="text-xs font-semibold text-amber-400">
                            · عميل ساخن (طلب فحص بنفسه)
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                        <span>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.city}، {item.country}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{formatArabicDateTime(item.discoveredAt)}</span>
                        {item.contactName && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-200">المسؤول: {item.contactName}</span>
                          </>
                        )}
                        {item.email && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-blue-300 font-mono" dir="ltr">{item.email}</span>
                          </>
                        )}
                        {item.contactPhone && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-300 font-mono" dir="ltr">{item.contactPhone}</span>
                          </>
                        )}
                      </div>

                      {/* Real links */}
                      <div className="flex flex-wrap items-center gap-4 text-xs pt-0.5">
                        {safeSite ? (
                          <a
                            href={safeSite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-blue-400 hover:text-blue-300 underline-offset-2 hover:underline"
                          >
                            <Globe className="w-3.5 h-3.5" />
                            <span dir="ltr" className="truncate max-w-[240px]">{safeSite.replace(/^https?:\/\//, '')}</span>
                          </a>
                        ) : (
                          <span className="text-amber-400/90">لا يوجد موقع رسمي مكتشف (فرصة تصميم موقع)</span>
                        )}

                        {safeMaps && (
                          <a
                            href={safeMaps}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-slate-400 hover:text-white"
                          >
                            <span>فتح في خرائط جوجل</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>

                      {item.topIssue && (
                        <p className="text-xs text-slate-300 pt-1 line-clamp-2">
                          <span className="text-slate-500">أبرز ثغرة مكتشفة: </span>
                          {item.topIssue}
                        </p>
                      )}
                    </div>

                    {/* Score & Actions */}
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                      <div className="text-center px-3 py-1.5 rounded-lg bg-[#0a0c13] border border-white/[0.06] min-w-[78px]">
                        <div className="text-[11px] text-slate-500">الجاهزية</div>
                        <div className={`text-sm font-bold font-mono tabular-nums ${scoreColor}`}>
                          {item.healthScore !== undefined ? `${item.healthScore}/100` : '—'}
                        </div>
                      </div>

                      {item.auditStatus === 'completed' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleOpenAuditModal(item)}
                            className="px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600/15 text-blue-300 border border-blue-500/30 hover:bg-blue-600/25 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                          >
                            <FileSearch className="w-3.5 h-3.5" />
                            <span>التقرير والرسالة</span>
                          </button>

                          {item.outreachStatus === 'sent' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold whitespace-nowrap">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>أُرسل عبر Gmail</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openSingleGmailSend(item)}
                              className="px-3 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>إرسال Gmail</span>
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          type="button"
                          disabled={isAuditing}
                          onClick={() => handleAuditLead(item)}
                          className="px-3 py-2 text-xs font-semibold rounded-lg bg-[#161925] text-slate-200 border border-white/[0.1] hover:border-blue-500/40 transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isAuditing ? 'animate-spin' : ''}`} />
                          <span>{isAuditing ? 'جارٍ الفحص...' : 'فحص الموقع الآن'}</span>
                        </button>
                      )}

                      {item.importedToCrm ? (
                        <span className="text-xs text-emerald-400 px-2 font-medium whitespace-nowrap">
                          تم الترحيل للـ CRM
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleImportSingleToCrm(item)}
                          className="px-3 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>للـ CRM</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteLead(item.id)}
                        title="حذف"
                        className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: RECURRING AUTO-PILOT SCHEDULES ==================== */}
      {activeTab === 'schedules' && (
        <div className="space-y-5">
          {showNewScheduleForm && (
            <form
              onSubmit={handleCreateSchedule}
              className="p-5 rounded-xl bg-[#10131d] border border-blue-500/30 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-white">إنشاء جدولة اكتشاف وفحص أوتوماتيكي جديدة</h2>
                <button
                  type="button"
                  onClick={() => setShowNewScheduleForm(false)}
                  className="text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">المجال أو النشاط المستهدف</label>
                  <input
                    type="text"
                    value={schedIndustry}
                    onChange={(e) => setSchedIndustry(e.target.value)}
                    placeholder="مثال: شركات مقاولات وتشطيبات"
                    className="w-full px-3 py-2 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">المدينة</label>
                  <input
                    type="text"
                    value={schedCity}
                    onChange={(e) => setSchedCity(e.target.value)}
                    placeholder="القاهرة / الإسكندرية / الرياض / دبي"
                    className="w-full px-3 py-2 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">الدولة</label>
                  <input
                    type="text"
                    value={schedCountry}
                    onChange={(e) => setSchedCountry(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">تكرار التشغيل التلقائي</label>
                  <select
                    value={schedInterval}
                    onChange={(e) => setSchedInterval(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value={30}>كل 30 دقيقة</option>
                    <option value={60}>كل ساعة</option>
                    <option value={360}>كل 6 ساعات</option>
                    <option value={720}>كل 12 ساعة</option>
                    <option value={1440}>يومياً (كل 24 ساعة)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">عدد الشركات في كل جولة</label>
                  <select
                    value={schedCount}
                    onChange={(e) => setSchedCount(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value={4}>4 شركات</option>
                    <option value={6}>6 شركات</option>
                    <option value={8}>8 شركات</option>
                    <option value={10}>10 شركات</option>
                  </select>
                </div>
                <div className="flex items-end pb-1">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={schedAutoAudit}
                      onChange={(e) => setSchedAutoAudit(e.target.checked)}
                      className="rounded border-slate-600 bg-[#0a0c13] text-blue-600"
                    />
                    <span>فحص تقني وتقرير تلقائي لكل عميل جديد</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewScheduleForm(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isCreatingSchedule}
                  className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-50 cursor-pointer"
                >
                  {isCreatingSchedule ? 'جارٍ الحفظ...' : 'حفظ وتفعيل الجدولة'}
                </button>
              </div>
            </form>
          )}

          <div className="rounded-xl bg-[#10131d] border border-white/[0.08] divide-y divide-white/[0.06]">
            {schedules.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">
                لا توجد جدولات تلقائية بعد. أضف أول جدولة ليبدأ السيستم بسحب عملاء جدد أوتوماتيكياً.
              </div>
            ) : (
              schedules.map((sched) => {
                const isRunning = runningScheduleIds.includes(sched.id);
                return (
                  <div
                    key={sched.id}
                    className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-white">{sched.name}</h3>
                        <span
                          className={`text-xs font-semibold ${
                            sched.active ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        >
                          · {sched.active ? 'يعمل أوتوماتيكياً' : 'متوقف مؤقتاً'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
                        <span>{sched.industry}</span>
                        <span aria-hidden="true">·</span>
                        <span>{sched.city}، {sched.country}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatIntervalAr(sched.intervalMinutes)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">إجمالي العملاء: {sched.totalDiscovered}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">الجولات: {sched.runsCount}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 text-xs text-slate-500 pt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          <span>آخر جولة: {formatArabicDateTime(sched.lastRunAt)}</span>
                        </span>
                        {sched.active && (
                          <span>الجولة القادمة: {formatArabicDateTime(sched.nextRunAt)}</span>
                        )}
                      </div>

                      {sched.lastError && (
                        <div className="text-xs text-red-400 pt-1">آخر ملاحظة: {sched.lastError}</div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={isRunning}
                        onClick={() => handleRunScheduleNow(sched)}
                        className="px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isRunning ? 'animate-spin' : ''}`} />
                        <span>{isRunning ? 'جارٍ التشغيل...' : 'تشغيل جولة الآن'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleSchedule(sched)}
                        className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                          sched.active
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                        }`}
                      >
                        {sched.active ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{sched.active ? 'إيقاف مؤقت' : 'تفعيل الأوتوماتيك'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteSchedule(sched.id)}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                        title="حذف الجدولة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: PUBLIC INBOUND LEAD MAGNET ==================== */}
      {activeTab === 'magnet' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 p-5 rounded-xl bg-[#10131d] border border-white/[0.08] space-y-4">
            <div>
              <h2 className="text-base font-bold text-white">صفحة جذب العملاء الساخنين (الفحص المجاني)</h2>
              <p className="text-xs text-slate-400 mt-1">
                انشر هذا الرابط في إعلاناتك أو في البايو على فيسبوك ولينكدإن وإنستغرام. أي صاحب نشاط يدخل بياناته يحصل فوراً على تحليل تقني حقيقي لموقعه، ويصلك تلقائياً كـ عميل ساخن جاهز للإغلاق.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-slate-400 block">الرابط المباشر لصفحة الفحص المجاني</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={leadMagnetUrl}
                  dir="ltr"
                  className="flex-1 px-3 py-2.5 text-xs font-mono bg-[#0a0c13] border border-white/[0.1] rounded-lg text-blue-300"
                />
                <button
                  type="button"
                  onClick={() => copyText(leadMagnetUrl, 'magnet_url')}
                  className="px-3.5 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  {copiedKey === 'magnet_url' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedKey === 'magnet_url' ? 'تم النسخ' : 'نسخ الرابط'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenPublicPortal('free_audit')}
                  className="px-3.5 py-2.5 text-xs font-semibold rounded-lg bg-[#161925] text-white border border-white/[0.1] hover:border-blue-500/40 whitespace-nowrap cursor-pointer"
                >
                  فتح الصفحة
                </button>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs text-slate-400">نص إعلاني جاهز للنشر لجلب عملاء فوراً</label>
                <button
                  type="button"
                  onClick={() => copyText(promoCopyAr, 'promo_copy')}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                >
                  {copiedKey === 'promo_copy' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedKey === 'promo_copy' ? 'تم النسخ' : 'نسخ النص'}</span>
                </button>
              </div>
              <pre className="p-3.5 rounded-lg bg-[#0a0c13] border border-white/[0.08] text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                {promoCopyAr}
              </pre>
            </div>
          </div>

          <div className="lg:col-span-5 p-5 rounded-xl bg-[#10131d] border border-white/[0.08] space-y-3">
            <h3 className="text-sm font-bold text-white">أحدث العملاء الساخنين من الصفحة</h3>
            {discoveredLeads.filter((l) => l.source === 'inbound_magnet').length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                لم يطلب أحد فحصاً مجانياً بعد. جرّب فتح الصفحة بنفسك واختبر إدخال موقع لترى كيف يظهر العميل هنا فوراً.
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {discoveredLeads
                  .filter((l) => l.source === 'inbound_magnet')
                  .slice(0, 6)
                  .map((lead) => (
                    <div key={lead.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-white truncate">{lead.businessName}</div>
                        <div className="text-xs text-slate-400 truncate">
                          {lead.contactName} · {lead.contactPhone || lead.email}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleOpenAuditModal(lead)}
                        className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-blue-600/15 text-blue-300 hover:bg-blue-600/25 whitespace-nowrap cursor-pointer"
                      >
                        عرض التقرير
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 4: RUN LOGS ==================== */}
      {activeTab === 'logs' && (
        <div className="rounded-xl bg-[#10131d] border border-white/[0.08] overflow-hidden">
          {runLogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-400">لا توجد جولات مسجلة بعد.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-[#0a0c13] text-slate-400 border-b border-white/[0.08]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">التوقيت</th>
                    <th className="px-4 py-3 font-semibold">المهمة</th>
                    <th className="px-4 py-3 font-semibold">النوع</th>
                    <th className="px-4 py-3 font-semibold">العملاء الجدد</th>
                    <th className="px-4 py-3 font-semibold">المفحوصة</th>
                    <th className="px-4 py-3 font-semibold">النتيجة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {runLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 text-slate-400 font-mono tabular-nums whitespace-nowrap">
                        {formatArabicDateTime(log.finishedAt)}
                      </td>
                      <td className="px-4 py-3 text-white font-medium">{log.scheduleName}</td>
                      <td className="px-4 py-3 text-slate-400 whitespace-nowrap">
                        {log.trigger === 'scheduled'
                          ? 'تلقائي مجدول'
                          : log.trigger === 'inbound_magnet'
                          ? 'عميل وارد'
                          : 'تشغيل يدوي'}
                      </td>
                      <td className="px-4 py-3 font-mono tabular-nums text-white">{log.discoveredCount}</td>
                      <td className="px-4 py-3 font-mono tabular-nums text-emerald-400">{log.auditedCount}</td>
                      <td className={`px-4 py-3 ${log.status === 'success' ? 'text-slate-300' : 'text-red-400'}`}>
                        {log.message}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==================== AUDIT REPORT & OUTREACH MODAL ==================== */}
      {selectedLeadForModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0f121c] border border-white/[0.12] p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <h2 className="text-lg font-bold text-white">{selectedLeadForModal.businessName}</h2>
                <div className="text-xs text-slate-400 mt-1">
                  {selectedLeadForModal.category} · {selectedLeadForModal.city}، {selectedLeadForModal.country}
                  {selectedLeadForModal.healthScore !== undefined && (
                    <> · درجة الجاهزية الرقمية: <strong className="text-white font-mono">{selectedLeadForModal.healthScore}/100</strong></>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedLeadForModal(null);
                  setSelectedAuditReport(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isLoadingReport ? (
              <div className="py-10 text-center text-sm text-slate-400">جارٍ تحميل تفاصيل التقرير الفني...</div>
            ) : (
              <>
                {/* Shareable Audit Link Bar */}
                {selectedLeadForModal.auditReportId && (
                  <div className="p-3.5 rounded-xl bg-blue-600/10 border border-blue-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-blue-200">
                      <Share2 className="w-4 h-4 shrink-0 text-blue-400" />
                      <span>رابط التقرير الجاهز لإرساله مباشرة لصاحب النشاط:</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          copyText(buildShareReportUrl(selectedLeadForModal.auditReportId!), 'share_report')
                        }
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedKey === 'share_report' ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'share_report' ? 'تم نسخ الرابط' : 'نسخ رابط التقرير'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const repId = selectedLeadForModal.auditReportId!;
                          setSelectedLeadForModal(null);
                          onOpenPublicPortal('audit_report', repId);
                        }}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#161925] text-white border border-white/[0.1] hover:border-blue-400/40 cursor-pointer"
                      >
                        فتح التقرير
                      </button>
                    </div>
                  </div>
                )}

                {/* Technical Checks Summary */}
                {selectedAuditReport?.technicalCheck && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-[#161925] border border-white/[0.06]">
                      <div className="text-slate-400">حالة الموقع</div>
                      <div className={`mt-1 font-bold ${selectedAuditReport.technicalCheck.reachable ? 'text-emerald-400' : 'text-red-400'}`}>
                        {selectedAuditReport.technicalCheck.reachable
                          ? `يعمل (${selectedAuditReport.technicalCheck.httpStatus})`
                          : 'غير متاح / لا يستجيب'}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#161925] border border-white/[0.06]">
                      <div className="text-slate-400">شهادة الأمان HTTPS</div>
                      <div className={`mt-1 font-bold ${selectedAuditReport.technicalCheck.usesHttps ? 'text-emerald-400' : 'text-red-400'}`}>
                        {selectedAuditReport.technicalCheck.usesHttps ? 'مفعّلة' : 'غير مفعّلة'}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#161925] border border-white/[0.06]">
                      <div className="text-slate-400">البيانات المنظمة (GEO/Schema)</div>
                      <div className={`mt-1 font-bold ${selectedAuditReport.technicalCheck.hasSchemaJsonLd ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {selectedAuditReport.technicalCheck.hasSchemaJsonLd ? 'موجودة' : 'مفقودة'}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#161925] border border-white/[0.06]">
                      <div className="text-slate-400">سرعة الاستجابة</div>
                      <div className="mt-1 font-bold text-white font-mono tabular-nums">
                        {selectedAuditReport.technicalCheck.responseTimeMs
                          ? `${selectedAuditReport.technicalCheck.responseTimeMs} ms`
                          : '—'}
                      </div>
                    </div>
                  </div>
                )}

                {/* Executive Findings */}
                {selectedAuditReport && (
                  <div className="space-y-3">
                    <p className="text-sm text-slate-200 leading-relaxed">{selectedAuditReport.summaryAr}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 rounded-xl bg-[#161925] border border-white/[0.06] space-y-2">
                        <div className="text-xs font-bold text-red-400">أهم نقاط الضعف التي تضيع عملاء حالياً</div>
                        <ul className="space-y-1.5 text-xs text-slate-300 list-disc pr-4">
                          {selectedAuditReport.criticalIssues.map((issue, idx) => (
                            <li key={idx}>{issue}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-4 rounded-xl bg-[#161925] border border-white/[0.06] space-y-2">
                        <div className="text-xs font-bold text-emerald-400">خطوات سريعة لمضاعفة العملاء</div>
                        <ul className="space-y-1.5 text-xs text-slate-300 list-disc pr-4">
                          {selectedAuditReport.quickWins.map((win, idx) => (
                            <li key={idx}>{win}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Competitor Gap Analysis inside Modal */}
                    <div className="p-4 rounded-xl bg-[#161925] border border-amber-500/25 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                          <Target className="w-4 h-4" />
                          <span>مقارنة المنافسين المباشرين في {selectedAuditReport.city}</span>
                        </div>
                        <button
                          type="button"
                          disabled={isRefreshingCompetitorGap}
                          onClick={async () => {
                            setIsRefreshingCompetitorGap(true);
                            try {
                              const res = await fetch(
                                `/api/autopilot/leads/${encodeURIComponent(selectedLeadForModal.id)}/competitor-gap`,
                                { method: 'POST' }
                              );
                              const data = await res.json();
                              if (!res.ok) throw new Error(data.error || 'تعذر تحديث تحليل المنافسين.');
                              if (data.report) setSelectedAuditReport(data.report);
                              showNotice('تم تحديث مقارنة المنافسين الحية بنجاح.');
                            } catch (err) {
                              setErrorBanner(
                                err instanceof Error ? err.message : 'تعذر تحليل المنافسين.'
                              );
                            } finally {
                              setIsRefreshingCompetitorGap(false);
                            }
                          }}
                          className="px-2.5 py-1 rounded bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/30 text-amber-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw className={`w-3 h-3 ${isRefreshingCompetitorGap ? 'animate-spin' : ''}`} />
                          <span>
                            {selectedAuditReport.competitorAnalysis
                              ? 'تحديث المنافسين'
                              : 'تحليل المنافسين الآن'}
                          </span>
                        </button>
                      </div>

                      {selectedAuditReport.competitorAnalysis &&
                      selectedAuditReport.competitorAnalysis.competitors.length > 0 ? (
                        <div className="space-y-2.5 text-xs">
                          <p className="text-slate-300">
                            {selectedAuditReport.competitorAnalysis.summaryAr}
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {selectedAuditReport.competitorAnalysis.competitors.map((comp, i) => (
                              <div
                                key={i}
                                className="p-3 rounded-lg bg-[#0a0c13] border border-white/[0.08] space-y-1"
                              >
                                <div className="font-bold text-white">{comp.name}</div>
                                <div className="text-emerald-300">التفوق: {comp.strengthAr}</div>
                                <div className="text-amber-300">الفجوة: {comp.gapVsClientAr}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400">
                          اضغط «تحليل المنافسين الآن» لجلب أبرز منافسين حقيقيين في نتائج جوجل وإرفاقهم في التقرير.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Ready-to-Send Personalized Email */}
                <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-blue-400" />
                      <span>رسالة البريد الإلكتروني المخصصة (بناءً على الفحص الفعلي)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const reportLink = selectedLeadForModal.auditReportId
                            ? `\n\nرابط التقرير الفني الكامل:\n${buildShareReportUrl(selectedLeadForModal.auditReportId)}`
                            : '';
                          const full = `الموضوع: ${selectedLeadForModal.personalizedEmailSubject || ''}\n\n${selectedLeadForModal.personalizedEmailBody || ''}${reportLink}`;
                          copyText(full, 'email_full');
                        }}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#161925] text-slate-200 border border-white/[0.1] hover:border-blue-500/40 flex items-center gap-1.5 cursor-pointer"
                      >
                        {copiedKey === 'email_full' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'email_full' ? 'تم النسخ' : 'نسخ الإيميل + الرابط'}</span>
                      </button>

                      {isGmailConnected ? (
                        <button
                          type="button"
                          onClick={() => openSingleGmailSend(selectedLeadForModal)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>
                            {selectedLeadForModal.outreachStatus === 'sent'
                              ? 'إعادة الإرسال عبر Gmail'
                              : 'إرسال مباشر عبر Gmail'}
                          </span>
                        </button>
                      ) : (
                        <GoogleSignInButton
                          onClick={handleConnectGmail}
                          disabled={isConnectingGmail}
                          label="ربط Gmail للإرسال"
                        />
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#0a0c13] border border-white/[0.08] space-y-2 text-xs">
                    <div className="text-slate-400">
                      العنوان: <span className="text-white font-semibold">{selectedLeadForModal.personalizedEmailSubject}</span>
                    </div>
                    <pre className="text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                      {selectedLeadForModal.personalizedEmailBody}
                    </pre>
                  </div>
                </div>

                {/* Short Direct Pitch */}
                {selectedLeadForModal.personalizedShortPitch && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span>رسالة قصيرة للتواصل السريع (LinkedIn / DM / مكالمة)</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const link = selectedLeadForModal.auditReportId
                            ? `\n${buildShareReportUrl(selectedLeadForModal.auditReportId)}`
                            : '';
                          copyText(`${selectedLeadForModal.personalizedShortPitch}${link}`, 'short_pitch');
                        }}
                        className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === 'short_pitch' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedKey === 'short_pitch' ? 'تم النسخ' : 'نسخ الرسالة القصيرة'}</span>
                      </button>
                    </div>
                    <pre className="p-3.5 rounded-lg bg-[#0a0c13] border border-white/[0.08] text-xs text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                      {selectedLeadForModal.personalizedShortPitch}
                    </pre>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-white/[0.08] text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>الخدمة المقترحة: {selectedLeadForModal.recommendedPackage || 'SEO + GEO'}</span>
                  </span>
                  {!selectedLeadForModal.importedToCrm && (
                    <button
                      type="button"
                      onClick={() => handleImportSingleToCrm(selectedLeadForModal)}
                      className="px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                    >
                      إضافة العميل للـ CRM
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Mandatory Explicit User Confirmation Modal before Gmail Sending */}
      <GmailSendConfirmModal
        isOpen={isGmailModalOpen}
        senderEmail={gmailUserEmail || ''}
        drafts={gmailDraftsToConfirm}
        onClose={() => setIsGmailModalOpen(false)}
        onEmailSent={handleGmailEmailSent}
        onAuthExpired={() => {
          setIsGmailConnected(false);
          setGmailUserEmail(null);
        }}
      />

      {/* Mandatory Explicit User Confirmation Modal before Google Calendar / Sheets Actions */}
      <WorkspaceActionConfirmModal
        isOpen={Boolean(pendingWorkspaceAction)}
        config={workspaceConfirmConfig}
        isBusy={isRunningWorkspaceAction}
        errorMsg={workspaceActionError}
        onConfirm={handleConfirmWorkspaceAction}
        onCancel={() => {
          if (!isRunningWorkspaceAction) {
            setPendingWorkspaceAction(null);
            setWorkspaceActionError(null);
          }
        }}
      />
    </div>
  );
};
