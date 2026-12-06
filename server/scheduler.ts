import crypto from 'crypto';
import {
  readStore,
  writeStore,
  normalizeCompanyKey,
  normalizeDomainKey,
  type AutoDiscoveredLead,
  type AutoPilotRunLog,
} from './store.ts';
import { discoverLiveBusinesses } from './liveDiscovery.ts';
import { generateBusinessAuditReport } from './websiteAuditor.ts';

const runningScheduleIds = new Set<string>();
let schedulerTimer: ReturnType<typeof setInterval> | null = null;

export function getRunningScheduleIds(): string[] {
  return Array.from(runningScheduleIds);
}

export async function auditSingleLeadById(leadId: string): Promise<{
  lead: AutoDiscoveredLead;
  reportId: string;
}> {
  const store = readStore();
  const idx = store.discoveredLeads.findIndex((l) => l.id === leadId);
  if (idx === -1) {
    throw new Error('Lead not found');
  }
  const target = store.discoveredLeads[idx];

  const report = await generateBusinessAuditReport({
    businessName: target.businessName,
    category: target.category,
    city: target.city,
    country: target.country,
    websiteUrl: target.websiteUrl,
    source: 'manual',
  });

  const latestStore = readStore();
  const latestIdx = latestStore.discoveredLeads.findIndex((l) => l.id === leadId);
  if (latestIdx === -1) {
    throw new Error('Lead was removed during audit');
  }

  const detectedEmail =
    !latestStore.discoveredLeads[latestIdx].email && report.technicalCheck?.detectedEmails?.[0]
      ? report.technicalCheck.detectedEmails[0]
      : latestStore.discoveredLeads[latestIdx].email;

  const updatedLead: AutoDiscoveredLead = {
    ...latestStore.discoveredLeads[latestIdx],
    email: detectedEmail,
    auditStatus: 'completed',
    auditReportId: report.id,
    healthScore: report.healthScore,
    topIssue: report.criticalIssues[0] || report.summaryAr,
    recommendedPackage: report.recommendedPackage,
    personalizedEmailSubject: report.personalizedEmailSubject,
    personalizedEmailBody: report.personalizedEmailBody,
    personalizedShortPitch: report.personalizedShortPitch,
  };

  latestStore.discoveredLeads[latestIdx] = updatedLead;
  latestStore.auditReports[report.id] = report;
  writeStore(latestStore);

  return { lead: updatedLead, reportId: report.id };
}

export async function runScheduleNow(
  scheduleId: string,
  trigger: 'scheduled' | 'manual' = 'manual'
): Promise<{
  newLeads: AutoDiscoveredLead[];
  auditedCount: number;
  log: AutoPilotRunLog;
}> {
  if (runningScheduleIds.has(scheduleId)) {
    throw new Error('هذه المهمة قيد التشغيل حالياً بالفعل.');
  }

  const initialStore = readStore();
  const sched = initialStore.schedules.find((s) => s.id === scheduleId);
  if (!sched) {
    throw new Error('الجدولة غير موجودة.');
  }

  runningScheduleIds.add(scheduleId);
  const startedAt = new Date().toISOString();

  try {
    const existingKeys = new Set<string>();
    const existingDomains = new Set<string>();
    const excludeNames: string[] = [];

    for (const l of initialStore.discoveredLeads) {
      existingKeys.add(normalizeCompanyKey(l.businessName, l.city));
      const dom = normalizeDomainKey(l.websiteUrl);
      if (dom) existingDomains.add(dom);
      if (l.city === sched.city) excludeNames.push(l.businessName);
    }

    const { leads: rawLeads } = await discoverLiveBusinesses({
      industry: sched.industry,
      city: sched.city,
      country: sched.country,
      count: sched.maxResultsPerRun,
      excludeNames,
      scheduleId: sched.id,
      scheduleName: sched.name,
    });

    const uniqueNewLeads: AutoDiscoveredLead[] = [];
    for (const lead of rawLeads) {
      const key = normalizeCompanyKey(lead.businessName, lead.city);
      const dom = normalizeDomainKey(lead.websiteUrl);
      if (existingKeys.has(key)) continue;
      if (dom && existingDomains.has(dom)) continue;
      existingKeys.add(key);
      if (dom) existingDomains.add(dom);
      uniqueNewLeads.push(lead);
    }

    let auditedCount = 0;
    const newlyCreatedReports: Record<string, Awaited<ReturnType<typeof generateBusinessAuditReport>>> = {};

    if (sched.autoAudit && uniqueNewLeads.length > 0) {
      // Automatically audit up to 3 newly discovered leads per run for fast, high-value enrichment
      const toAudit = uniqueNewLeads.slice(0, 3);
      for (const lead of toAudit) {
        try {
          const report = await generateBusinessAuditReport({
            businessName: lead.businessName,
            category: lead.category,
            city: lead.city,
            country: lead.country,
            websiteUrl: lead.websiteUrl,
            source: 'autopilot',
          });
          lead.auditStatus = 'completed';
          lead.auditReportId = report.id;
          lead.healthScore = report.healthScore;
          lead.topIssue = report.criticalIssues[0] || report.summaryAr;
          lead.recommendedPackage = report.recommendedPackage;
          lead.personalizedEmailSubject = report.personalizedEmailSubject;
          lead.personalizedEmailBody = report.personalizedEmailBody;
          lead.personalizedShortPitch = report.personalizedShortPitch;
          if (!lead.email && report.technicalCheck?.detectedEmails?.[0]) {
            lead.email = report.technicalCheck.detectedEmails[0];
          }
          newlyCreatedReports[report.id] = report;
          auditedCount++;
        } catch (auditErr) {
          lead.auditStatus = 'failed';
          console.error(`Auto-audit failed for ${lead.businessName}:`, auditErr);
        }
      }
    }

    const finishedAt = new Date().toISOString();
    const storeAfter = readStore();
    const sIdx = storeAfter.schedules.findIndex((s) => s.id === scheduleId);

    if (sIdx !== -1) {
      const nextMs = Date.now() + Math.max(15, storeAfter.schedules[sIdx].intervalMinutes) * 60 * 1000;
      storeAfter.schedules[sIdx] = {
        ...storeAfter.schedules[sIdx],
        lastRunAt: finishedAt,
        nextRunAt: new Date(nextMs).toISOString(),
        totalDiscovered: storeAfter.schedules[sIdx].totalDiscovered + uniqueNewLeads.length,
        runsCount: storeAfter.schedules[sIdx].runsCount + 1,
        lastError: undefined,
      };
    }

    storeAfter.discoveredLeads = [...uniqueNewLeads, ...storeAfter.discoveredLeads];
    Object.assign(storeAfter.auditReports, newlyCreatedReports);

    const log: AutoPilotRunLog = {
      id: `log-${crypto.randomBytes(4).toString('hex')}`,
      scheduleId: sched.id,
      scheduleName: sched.name,
      trigger,
      startedAt,
      finishedAt,
      discoveredCount: uniqueNewLeads.length,
      auditedCount,
      status: 'success',
      message:
        uniqueNewLeads.length > 0
          ? `تم اكتشاف ${uniqueNewLeads.length} عميل حقيقي جديد وفحص ${auditedCount} موقع تلقائياً.`
          : 'اكتمل البحث بنجاح دون شركات جديدة غير مكررة في هذه الجولة.',
    };

    storeAfter.runLogs = [log, ...storeAfter.runLogs];
    writeStore(storeAfter);

    return { newLeads: uniqueNewLeads, auditedCount, log };
  } catch (err) {
    const finishedAt = new Date().toISOString();
    const message = err instanceof Error ? err.message : 'فشل تنفيذ دورة الاكتشاف التلقائي.';
    const storeErr = readStore();
    const sIdx = storeErr.schedules.findIndex((s) => s.id === scheduleId);
    if (sIdx !== -1) {
      const retryMs = Date.now() + Math.max(15, storeErr.schedules[sIdx].intervalMinutes) * 60 * 1000;
      storeErr.schedules[sIdx] = {
        ...storeErr.schedules[sIdx],
        lastRunAt: finishedAt,
        nextRunAt: new Date(retryMs).toISOString(),
        lastError: message,
      };
    }
    const log: AutoPilotRunLog = {
      id: `log-${crypto.randomBytes(4).toString('hex')}`,
      scheduleId: sched.id,
      scheduleName: sched.name,
      trigger,
      startedAt,
      finishedAt,
      discoveredCount: 0,
      auditedCount: 0,
      status: 'error',
      message,
    };
    storeErr.runLogs = [log, ...storeErr.runLogs];
    writeStore(storeErr);
    throw err;
  } finally {
    runningScheduleIds.delete(scheduleId);
  }
}

export function startAutoPilotScheduler(): void {
  if (schedulerTimer) return;
  schedulerTimer = setInterval(async () => {
    try {
      const store = readStore();
      const now = Date.now();
      for (const sched of store.schedules) {
        if (!sched.active) continue;
        if (runningScheduleIds.has(sched.id)) continue;
        const nextTs = Date.parse(sched.nextRunAt);
        if (!Number.isNaN(nextTs) && nextTs <= now) {
          // Run sequentially so we don't burst API quota
          await runScheduleNow(sched.id, 'scheduled').catch((e) => {
            console.error(`Scheduled AutoPilot run failed for ${sched.name}:`, e);
          });
        }
      }
    } catch (e) {
      console.error('Scheduler tick error:', e);
    }
  }, 60 * 1000);
}
