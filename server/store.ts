import fs from 'fs';
import path from 'path';

export interface WebsiteTechnicalCheck {
  checkedUrl: string;
  reachable: boolean;
  httpStatus: number | null;
  usesHttps: boolean;
  responseTimeMs: number | null;
  title: string | null;
  metaDescription: string | null;
  hasViewportMeta: boolean;
  hasH1: boolean;
  hasSchemaJsonLd: boolean;
  hasOpenGraph: boolean;
  hasContactForm: boolean;
  detectedEmails: string[];
  detectedSocials: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    tiktok?: string;
  };
  errorReason?: string;
}

export interface CompetitorComparisonItem {
  name: string;
  websiteUrl?: string;
  strengthAr: string;
  gapVsClientAr: string;
}

export interface CompetitorGapAnalysis {
  summaryAr: string;
  competitors: CompetitorComparisonItem[];
  whyCompetitorsWinAr: string;
}

export interface ClientAuditReport {
  id: string;
  businessName: string;
  category: string;
  city: string;
  country: string;
  websiteUrl?: string;
  createdAt: string;
  healthScore: number;
  summaryAr: string;
  criticalIssues: string[];
  quickWins: string[];
  recommendedPackage: string;
  estimatedImpactAr: string;
  personalizedEmailSubject: string;
  personalizedEmailBody: string;
  personalizedShortPitch: string;
  technicalCheck: WebsiteTechnicalCheck | null;
  competitorAnalysis?: CompetitorGapAnalysis | null;
  source: 'autopilot' | 'manual' | 'inbound_magnet';
}

export type ReplyIntent =
  | 'very_interested'
  | 'asking_price'
  | 'later'
  | 'not_interested'
  | 'needs_info';

export interface AutoDiscoveredLead {
  id: string;
  scheduleId?: string;
  scheduleName?: string;
  businessName: string;
  category: string;
  city: string;
  country: string;
  address?: string;
  websiteUrl?: string;
  email?: string;
  contactName?: string;
  contactPhone?: string;
  googleMapsUrl: string;
  sourceUrls: { title: string; uri: string }[];
  discoveredAt: string;
  source: 'autopilot_search' | 'inbound_magnet' | 'google_maps_live';
  placeId?: string;
  auditStatus: 'pending' | 'completed' | 'failed';
  auditReportId?: string;
  healthScore?: number;
  topIssue?: string;
  recommendedPackage?: string;
  personalizedEmailSubject?: string;
  personalizedEmailBody?: string;
  personalizedShortPitch?: string;
  importedToCrm: boolean;
  outreachStatus: 'new' | 'copied' | 'sent' | 'replied';
  notes?: string;
  // Automation #1: Report open tracking & Hot-Lead Instant Trigger
  reportOpenCount?: number;
  lastReportOpenedAt?: string;
  isHotOpened?: boolean;
  hotScore?: number;
  hotTriggeredAt?: string;
  hotWhatsappPitch?: string;
  hotNudgeEmailSubject?: string;
  hotNudgeEmailBody?: string;
  // Automation #2: Autonomous Drip Follow-up sequences
  lastSentAt?: string;
  gmailThreadId?: string;
  gmailMessageId?: string;
  followUpStep?: number;
  nextFollowUpDueAt?: string;
  followUpEmailSubject?: string;
  followUpEmailBody?: string;
  dripPaused?: boolean;
  dripStopReason?: string;
  // Automation #4 & #6: Reply detection & AI Intent Classifier
  lastReplySnippet?: string;
  lastReplyAt?: string;
  replyIntent?: ReplyIntent;
  replyIntentLabelAr?: string;
  replyNextActionAr?: string;
  suggestedReplySubject?: string;
  suggestedReplyBody?: string;
  // Automation #5: Tailored interactive proposal
  proposalId?: string;
}

export interface PreCallBrief {
  generatedAt: string;
  qualificationScore: number;
  leadIntentSummaryAr: string;
  talkingPointsAr: string[];
  likelyObjectionsAr: { objection: string; response: string }[];
  recommendedClosingOfferAr: string;
}

export interface MeetingBookingRequest {
  id: string;
  leadId?: string;
  reportId?: string;
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  preferredDate: string;
  preferredTime: string;
  notes?: string;
  status: 'pending_calendar' | 'scheduled' | 'cancelled';
  calendarEventId?: string;
  calendarEventUrl?: string;
  meetLink?: string;
  preCallBrief?: PreCallBrief;
  autoProposalId?: string;
  createdAt: string;
}

export interface ProposalPackage {
  name: string;
  priceLabel: string;
  duration: string;
  deliverables: string[];
  recommended?: boolean;
}

export interface ClientProposal {
  id: string;
  leadId?: string;
  businessName: string;
  category: string;
  city: string;
  country: string;
  createdAt: string;
  headlineAr: string;
  executiveSummaryAr: string;
  goalsAr: string[];
  packages: ProposalPackage[];
  timelineAr: string[];
  callToActionAr: string;
  openCount: number;
  lastOpenedAt?: string;
  acceptedAt?: string;
  acceptedByName?: string;
  acceptedPackageName?: string;
  reminderSubject?: string;
  reminderBody?: string;
  reminderGeneratedAt?: string;
  onboardingChecklistAr?: string[];
}

export interface SalesAutomationSettings {
  dripAutoPrepare: boolean;
  step1DelayDays: number;
  step2DelayDays: number;
  autoStopOnReplyOrBooking: boolean;
  hotTriggerEnabled: boolean;
  competitorGapEnabled: boolean;
  preCallBriefEnabled: boolean;
  proposalAutoNudgeHours: number;
  lastAutomationCycleAt?: string;
}

export interface WorkspaceSyncMeta {
  googleSheetId?: string;
  googleSheetUrl?: string;
  lastSheetSyncAt?: string;
}

export interface AutoPilotSchedule {
  id: string;
  name: string;
  industry: string;
  city: string;
  country: string;
  intervalMinutes: number;
  maxResultsPerRun: number;
  autoAudit: boolean;
  active: boolean;
  createdAt: string;
  lastRunAt?: string;
  nextRunAt: string;
  totalDiscovered: number;
  runsCount: number;
  lastError?: string;
}

export interface AutoPilotRunLog {
  id: string;
  scheduleId?: string;
  scheduleName: string;
  trigger: 'scheduled' | 'manual' | 'inbound_magnet';
  startedAt: string;
  finishedAt: string;
  discoveredCount: number;
  auditedCount: number;
  status: 'success' | 'error';
  message: string;
}

export interface AutoPilotStoreData {
  schedules: AutoPilotSchedule[];
  discoveredLeads: AutoDiscoveredLead[];
  auditReports: Record<string, ClientAuditReport>;
  runLogs: AutoPilotRunLog[];
  meetingBookings: MeetingBookingRequest[];
  proposals: Record<string, ClientProposal>;
  workspaceSync: WorkspaceSyncMeta;
  automationSettings: SalesAutomationSettings;
}

const DEFAULT_AUTOMATION_SETTINGS: SalesAutomationSettings = {
  dripAutoPrepare: true,
  step1DelayDays: 3,
  step2DelayDays: 7,
  autoStopOnReplyOrBooking: true,
  hotTriggerEnabled: true,
  competitorGapEnabled: true,
  preCallBriefEnabled: true,
  proposalAutoNudgeHours: 48,
};

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'autopilot-store.json');

function createDefaultStore(): AutoPilotStoreData {
  const now = new Date();
  const nextRun1 = new Date(now.getTime() + 60 * 60 * 1000).toISOString();
  const nextRun2 = new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString();

  return {
    schedules: [
      {
        id: 'sched-default-1',
        name: 'شركات مبيدات ومكافحة حشرات - القاهرة والإسكندرية',
        industry: 'شركات مبيدات زراعية ومكافحة حشرات',
        city: 'القاهرة',
        country: 'مصر',
        intervalMinutes: 360,
        maxResultsPerRun: 6,
        autoAudit: true,
        active: false,
        createdAt: now.toISOString(),
        nextRunAt: nextRun1,
        totalDiscovered: 0,
        runsCount: 0,
      },
      {
        id: 'sched-default-2',
        name: 'عيادات ومراكز أسنان وتجميل - الرياض',
        industry: 'عيادات طب وتجميل الأسنان',
        city: 'الرياض',
        country: 'السعودية',
        intervalMinutes: 720,
        maxResultsPerRun: 6,
        autoAudit: true,
        active: false,
        createdAt: now.toISOString(),
        nextRunAt: nextRun2,
        totalDiscovered: 0,
        runsCount: 0,
      },
    ],
    discoveredLeads: [],
    auditReports: {},
    runLogs: [],
    meetingBookings: [],
    proposals: {},
    workspaceSync: {},
    automationSettings: { ...DEFAULT_AUTOMATION_SETTINGS },
  };
}

function ensureStorePathSafe(): void {
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function readStore(): AutoPilotStoreData {
  try {
    ensureStorePathSafe();
    if (!fs.existsSync(STORE_PATH)) {
      const initial = createDefaultStore();
      writeStore(initial);
      return initial;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<AutoPilotStoreData>;
    return {
      schedules: Array.isArray(parsed.schedules) ? parsed.schedules : [],
      discoveredLeads: Array.isArray(parsed.discoveredLeads) ? parsed.discoveredLeads : [],
      auditReports: parsed.auditReports && typeof parsed.auditReports === 'object' ? parsed.auditReports : {},
      runLogs: Array.isArray(parsed.runLogs) ? parsed.runLogs : [],
      meetingBookings: Array.isArray(parsed.meetingBookings) ? parsed.meetingBookings : [],
      proposals: parsed.proposals && typeof parsed.proposals === 'object' ? parsed.proposals : {},
      workspaceSync:
        parsed.workspaceSync && typeof parsed.workspaceSync === 'object' ? parsed.workspaceSync : {},
      automationSettings: {
        ...DEFAULT_AUTOMATION_SETTINGS,
        ...(parsed.automationSettings && typeof parsed.automationSettings === 'object'
          ? parsed.automationSettings
          : {}),
      },
    };
  } catch (err) {
    console.error('Failed to read autopilot store, initializing fresh store:', err);
    return createDefaultStore();
  }
}

export function writeStore(data: AutoPilotStoreData): void {
  ensureStorePathSafe();
  // Cap runLogs to latest 100 and discoveredLeads to 500 to keep storage lean
  const trimmed: AutoPilotStoreData = {
    schedules: data.schedules.slice(0, 50),
    discoveredLeads: data.discoveredLeads.slice(0, 500),
    auditReports: data.auditReports,
    runLogs: data.runLogs.slice(0, 100),
    meetingBookings: (data.meetingBookings || []).slice(0, 200),
    proposals: data.proposals || {},
    workspaceSync: data.workspaceSync || {},
    automationSettings: {
      ...DEFAULT_AUTOMATION_SETTINGS,
      ...(data.automationSettings || {}),
    },
  };
  const tmpPath = path.resolve(DATA_DIR, `autopilot-store.${Date.now()}.tmp`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temp store path');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(trimmed, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function normalizeCompanyKey(name: string, city?: string): string {
  const cleanName = (name || '')
    .toLowerCase()
    .replace(/[\s\-_.,،()[\]]+/g, '')
    .replace(/^(شركة|مؤسسة|مركز|مجموعة|عيادة|عيادات|مكتب)/g, '');
  const cleanCity = (city || '').toLowerCase().replace(/\s+/g, '');
  return `${cleanName}::${cleanCity}`;
}

export function normalizeDomainKey(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    return parsed.hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
}
