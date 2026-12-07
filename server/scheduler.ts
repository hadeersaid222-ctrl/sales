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
import {
  generateFollowUpEmail,
  generateHotLeadTriggerContent,
  generateInteractiveProposal,
  generatePreCallBrief,
  generateProposalNudge,
} from './automationAi.ts';

const runningScheduleIds = new Set<string>();
let schedulerTimer: ReturnType<typeof setInterval> | null = null;
let isCycleRunning = false;

export function getRunningScheduleIds(): string[] {
  return Array.from(runningScheduleIds);
}

export async function runAutomationCycle(originUrl?: string): Promise<{
  stoppedDrips: number;
  preparedFollowUps: number;
  enrichedHotLeads: number;
  preparedBriefs: number;
  preparedNudges: number;
}> {
  if (isCycleRunning) {
    return {
      stoppedDrips: 0,
      preparedFollowUps: 0,
      enrichedHotLeads: 0,
      preparedBriefs: 0,
      preparedNudges: 0,
    };
  }
  isCycleRunning = true;

  let stoppedDrips = 0;
  let preparedFollowUps = 0;
  let enrichedHotLeads = 0;
  let preparedBriefs = 0;
  let preparedNudges = 0;

  try {
    const store = readStore();
    const settings = store.automationSettings;
    const now = Date.now();
    let changed = false;

    const bookedLeadIds = new Set(
      store.meetingBookings.map((b) => b.leadId).filter(Boolean) as string[]
    );
    const acceptedLeadIds = new Set(
      Object.values(store.proposals)
        .filter((p) => Boolean(p.acceptedAt && p.leadId))
        .map((p) => p.leadId as string)
    );

    // 1. Auto-stop drips on reply, booking, or accepted proposal
    if (settings.autoStopOnReplyOrBooking) {
      for (let i = 0; i < store.discoveredLeads.length; i++) {
        const l = store.discoveredLeads[i];
        if (l.dripPaused) continue;
        let reason = '';
        if (l.outreachStatus === 'replied') {
          reason = 'توقف تلقائي: ردّ العميل عبر Gmail';
        } else if (bookedLeadIds.has(l.id)) {
          reason = 'توقف تلقائي: حجز العميل مكالمة استشارية';
        } else if (acceptedLeadIds.has(l.id)) {
          reason = 'توقف تلقائي: اعتمد العميل عرض السعر';
        }
        if (reason) {
          store.discoveredLeads[i] = {
            ...l,
            dripPaused: true,
            dripStopReason: reason,
            nextFollowUpDueAt: undefined,
          };
          stoppedDrips++;
          changed = true;
        }
      }
    }

    if (changed) {
      writeStore(store);
    }

    // 2. Auto-prepare due follow-up drafts (up to 3 per cycle)
    if (settings.dripAutoPrepare) {
      const dueLeads = store.discoveredLeads
        .filter(
          (l) =>
            l.outreachStatus === 'sent' &&
            !l.dripPaused &&
            (l.followUpStep || 0) < 2 &&
            !l.followUpEmailBody &&
            (!l.nextFollowUpDueAt || Date.parse(l.nextFollowUpDueAt) <= now)
        )
        .slice(0, 3);

      for (const lead of dueLeads) {
        try {
          const nextStep = (lead.followUpStep || 0) + 1;
          const reportUrl =
            originUrl && lead.auditReportId
              ? `${originUrl}/?page=audit_report&id=${encodeURIComponent(lead.auditReportId)}`
              : undefined;
          const gen = await generateFollowUpEmail({
            businessName: lead.businessName,
            category: lead.category,
            city: lead.city,
            topIssue: lead.topIssue,
            step: nextStep,
            reportUrl,
          });
          const latest = readStore();
          const idx = latest.discoveredLeads.findIndex((x) => x.id === lead.id);
          if (idx !== -1) {
            latest.discoveredLeads[idx] = {
              ...latest.discoveredLeads[idx],
              followUpEmailSubject: gen.subject,
              followUpEmailBody: gen.body,
            };
            writeStore(latest);
            preparedFollowUps++;
          }
        } catch (err) {
          console.warn('Auto drip prepare error:', err);
        }
      }
    }

    // 3. Hot-Lead Instant Trigger enrichment (up to 2 per cycle)
    if (settings.hotTriggerEnabled) {
      const latest = readStore();
      const hotLeads = latest.discoveredLeads
        .filter((l) => l.isHotOpened && !l.hotWhatsappPitch)
        .slice(0, 2);

      for (const lead of hotLeads) {
        try {
          const reportUrl =
            originUrl && lead.auditReportId
              ? `${originUrl}/?page=audit_report&id=${encodeURIComponent(lead.auditReportId)}`
              : undefined;
          const proposalUrl =
            originUrl && lead.proposalId
              ? `${originUrl}/?page=proposal&id=${encodeURIComponent(lead.proposalId)}`
              : undefined;
          const content = await generateHotLeadTriggerContent({
            businessName: lead.businessName,
            category: lead.category,
            city: lead.city,
            openCount: lead.reportOpenCount || 1,
            topIssue: lead.topIssue,
            reportUrl,
            proposalUrl,
          });
          const cur = readStore();
          const idx = cur.discoveredLeads.findIndex((x) => x.id === lead.id);
          if (idx !== -1) {
            cur.discoveredLeads[idx] = {
              ...cur.discoveredLeads[idx],
              hotWhatsappPitch: content.whatsappPitch,
              hotNudgeEmailSubject: content.emailSubject,
              hotNudgeEmailBody: content.emailBody,
              hotTriggeredAt: cur.discoveredLeads[idx].hotTriggeredAt || new Date().toISOString(),
            };
            writeStore(cur);
            enrichedHotLeads++;
          }
        } catch (err) {
          console.warn('Hot lead trigger generation error:', err);
        }
      }
    }

    // 4. Pre-call brief auto-preparation for bookings missing a brief (up to 2 per cycle)
    if (settings.preCallBriefEnabled) {
      const latest = readStore();
      const missingBriefs = latest.meetingBookings
        .filter((b) => b.status !== 'cancelled' && !b.preCallBrief)
        .slice(0, 2);

      for (const b of missingBriefs) {
        try {
          const linkedLead = b.leadId
            ? latest.discoveredLeads.find((l) => l.id === b.leadId)
            : undefined;
          const report = b.reportId ? latest.auditReports[b.reportId] : undefined;
          const brief = await generatePreCallBrief({
            businessName: b.businessName,
            category: linkedLead?.category || report?.category || 'خدمات أعمال',
            city: linkedLead?.city || report?.city || 'القاهرة',
            country: linkedLead?.country || report?.country || 'مصر',
            contactName: b.contactName,
            healthScore: linkedLead?.healthScore ?? report?.healthScore,
            criticalIssues: report?.criticalIssues || (linkedLead?.topIssue ? [linkedLead.topIssue] : []),
            recommendedPackage: linkedLead?.recommendedPackage || report?.recommendedPackage,
            notes: b.notes,
          });

          let autoProposalId = b.autoProposalId || linkedLead?.proposalId;
          let createdProp: ReturnType<typeof Object.values>[number] | null = null;
          if (!autoProposalId) {
            const proposal = await generateInteractiveProposal({
              leadId: linkedLead?.id,
              businessName: b.businessName,
              category: linkedLead?.category || report?.category || 'خدمات أعمال',
              city: linkedLead?.city || report?.city || 'القاهرة',
              country: linkedLead?.country || report?.country || 'مصر',
              healthScore: linkedLead?.healthScore ?? report?.healthScore,
              criticalIssues: report?.criticalIssues,
              recommendedPackage: linkedLead?.recommendedPackage || report?.recommendedPackage,
            });
            autoProposalId = proposal.id;
            createdProp = proposal;
          }

          const cur = readStore();
          const mIdx = cur.meetingBookings.findIndex((x) => x.id === b.id);
          if (mIdx !== -1) {
            cur.meetingBookings[mIdx] = {
              ...cur.meetingBookings[mIdx],
              preCallBrief: brief,
              autoProposalId,
            };
          }
          if (createdProp && typeof createdProp === 'object' && 'id' in createdProp) {
            const p = createdProp as (typeof cur.proposals)[string];
            cur.proposals[p.id] = p;
            if (linkedLead) {
              const lIdx = cur.discoveredLeads.findIndex((x) => x.id === linkedLead.id);
              if (lIdx !== -1 && !cur.discoveredLeads[lIdx].proposalId) {
                cur.discoveredLeads[lIdx].proposalId = p.id;
              }
            }
          }
          writeStore(cur);
          preparedBriefs++;
        } catch (err) {
          console.warn('Pre-call brief auto error:', err);
        }
      }
    }

    // 5. Proposal-to-close auto-nudge for viewed, unaccepted proposals (up to 2 per cycle)
    {
      const latest = readStore();
      const nudgeThresholdMs = Math.max(1, settings.proposalAutoNudgeHours || 48) * 60 * 60 * 1000;
      const candidateProposals = Object.values(latest.proposals)
        .filter((p) => {
          if (p.acceptedAt || p.reminderBody) return false;
          if ((p.openCount || 0) <= 0) return false;
          const refTime = Date.parse(p.lastOpenedAt || p.createdAt);
          return !Number.isNaN(refTime) && (now - refTime >= nudgeThresholdMs || p.openCount >= 2);
        })
        .slice(0, 2);

      for (const prop of candidateProposals) {
        try {
          const proposalUrl = originUrl
            ? `${originUrl}/?page=proposal&id=${encodeURIComponent(prop.id)}`
            : `/?page=proposal&id=${encodeURIComponent(prop.id)}`;
          const nudge = await generateProposalNudge({
            businessName: prop.businessName,
            category: prop.category,
            headlineAr: prop.headlineAr,
            proposalUrl,
            openCount: prop.openCount || 1,
          });
          const cur = readStore();
          if (cur.proposals[prop.id]) {
            cur.proposals[prop.id] = {
              ...cur.proposals[prop.id],
              reminderSubject: nudge.subject,
              reminderBody: nudge.body,
              reminderGeneratedAt: new Date().toISOString(),
            };
            writeStore(cur);
            preparedNudges++;
          }
        } catch (err) {
          console.warn('Proposal nudge auto error:', err);
        }
      }
    }

    const finalStore = readStore();
    finalStore.automationSettings.lastAutomationCycleAt = new Date().toISOString();
    writeStore(finalStore);

    return {
      stoppedDrips,
      preparedFollowUps,
      enrichedHotLeads,
      preparedBriefs,
      preparedNudges,
    };
  } finally {
    isCycleRunning = false;
  }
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
    includeCompetitors: store.automationSettings.competitorGapEnabled,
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
            includeCompetitors: initialStore.automationSettings.competitorGapEnabled,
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
      await runAutomationCycle().catch((e) => {
        console.error('Autonomous sales cycle tick error:', e);
      });
    } catch (e) {
      console.error('Scheduler tick error:', e);
    }
  }, 60 * 1000);
}
