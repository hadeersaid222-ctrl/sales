import 'dotenv/config';
import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import {
  readStore,
  writeStore,
  normalizeCompanyKey,
  normalizeDomainKey,
  type AutoDiscoveredLead,
  type AutoPilotSchedule,
  type MeetingBookingRequest,
} from './server/store.ts';
import { discoverLiveBusinesses } from './server/liveDiscovery.ts';
import {
  generateBusinessAuditReport,
  analyzeLocalCompetitors,
} from './server/websiteAuditor.ts';
import {
  generateFollowUpEmail,
  generateHotLeadTriggerContent,
  generateInteractiveProposal,
  generateOnboardingChecklist,
  generatePreCallBrief,
  generateProposalNudge,
  generateSuggestedReply,
} from './server/automationAi.ts';
import {
  auditSingleLeadById,
  getRunningScheduleIds,
  runAutomationCycle,
  runScheduleNow,
  startAutoPilotScheduler,
} from './server/scheduler.ts';

function sanitizeString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function getOriginUrl(req: express.Request): string | undefined {
  const host = (req.get('x-forwarded-host') || req.get('host') || '').trim();
  if (!host) return undefined;
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  return `${proto}://${host}`;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  // ==================== Auto-Pilot State ====================
  app.get('/api/autopilot/state', (_req, res) => {
    const store = readStore();
    res.json({
      schedules: store.schedules,
      discoveredLeads: store.discoveredLeads,
      runLogs: store.runLogs,
      meetingBookings: store.meetingBookings,
      proposals: store.proposals,
      workspaceSync: store.workspaceSync,
      automationSettings: store.automationSettings,
      runningScheduleIds: getRunningScheduleIds(),
      serverTime: new Date().toISOString(),
    });
  });

  // ==================== Sales Automation Settings & Cycle Trigger ====================
  app.patch('/api/autopilot/automation-settings', (req, res) => {
    const store = readStore();
    const cur = store.automationSettings;
    const next = {
      ...cur,
      dripAutoPrepare:
        typeof req.body?.dripAutoPrepare === 'boolean'
          ? req.body.dripAutoPrepare
          : cur.dripAutoPrepare,
      step1DelayDays:
        req.body?.step1DelayDays !== undefined
          ? Math.max(1, Math.min(14, Math.floor(Number(req.body.step1DelayDays) || cur.step1DelayDays)))
          : cur.step1DelayDays,
      step2DelayDays:
        req.body?.step2DelayDays !== undefined
          ? Math.max(2, Math.min(30, Math.floor(Number(req.body.step2DelayDays) || cur.step2DelayDays)))
          : cur.step2DelayDays,
      autoStopOnReplyOrBooking:
        typeof req.body?.autoStopOnReplyOrBooking === 'boolean'
          ? req.body.autoStopOnReplyOrBooking
          : cur.autoStopOnReplyOrBooking,
      hotTriggerEnabled:
        typeof req.body?.hotTriggerEnabled === 'boolean'
          ? req.body.hotTriggerEnabled
          : cur.hotTriggerEnabled,
      competitorGapEnabled:
        typeof req.body?.competitorGapEnabled === 'boolean'
          ? req.body.competitorGapEnabled
          : cur.competitorGapEnabled,
      preCallBriefEnabled:
        typeof req.body?.preCallBriefEnabled === 'boolean'
          ? req.body.preCallBriefEnabled
          : cur.preCallBriefEnabled,
      proposalAutoNudgeHours:
        req.body?.proposalAutoNudgeHours !== undefined
          ? Math.max(1, Math.min(168, Math.floor(Number(req.body.proposalAutoNudgeHours) || cur.proposalAutoNudgeHours)))
          : cur.proposalAutoNudgeHours,
    };
    store.automationSettings = next;
    writeStore(store);
    return res.json({ automationSettings: next });
  });

  app.post('/api/autopilot/automation/run-cycle', async (req, res) => {
    const startedAt = new Date().toISOString();
    try {
      const originUrl = getOriginUrl(req);
      const result = await runAutomationCycle(originUrl);
      const store = readStore();
      const totalActions =
        result.stoppedDrips +
        result.preparedFollowUps +
        result.enrichedHotLeads +
        result.preparedBriefs +
        result.preparedNudges;
      if (totalActions > 0) {
        store.runLogs = [
          {
            id: `log-${crypto.randomBytes(4).toString('hex')}`,
            scheduleName: 'دورة أنظمة أتمتة المبيعات الذكية',
            trigger: 'manual',
            startedAt,
            finishedAt: new Date().toISOString(),
            discoveredCount: 0,
            auditedCount: totalActions,
            status: 'success',
            message: `تم تنفيذ ${totalActions} إجراء أتمتة (متابعات: ${result.preparedFollowUps}، ساخن: ${result.enrichedHotLeads}، ملفات مكالمات: ${result.preparedBriefs}، تذكيرات عروض: ${result.preparedNudges}، إيقاف تلقائي: ${result.stoppedDrips}).`,
          },
          ...store.runLogs,
        ];
        writeStore(store);
      }
      return res.json({ result, automationSettings: store.automationSettings });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر تشغيل دورة الأتمتة.';
      return res.status(500).json({ error: msg });
    }
  });

  // ==================== Schedules CRUD ====================
  app.post('/api/autopilot/schedules', (req, res) => {
    const industry = sanitizeString(req.body?.industry, 120);
    const city = sanitizeString(req.body?.city, 80);
    const country = sanitizeString(req.body?.country, 60) || 'مصر';
    const name = sanitizeString(req.body?.name, 140) || `${industry} - ${city}`;
    const intervalMinutes = Math.max(15, Math.min(10080, Number(req.body?.intervalMinutes) || 360));
    const maxResultsPerRun = Math.max(2, Math.min(10, Number(req.body?.maxResultsPerRun) || 6));
    const autoAudit = req.body?.autoAudit !== false;
    const active = req.body?.active !== false;

    if (!industry || !city) {
      return res.status(400).json({ error: 'يرجى إدخال المجال والمدينة بشكل صحيح.' });
    }

    const now = new Date();
    const newSchedule: AutoPilotSchedule = {
      id: `sched-${crypto.randomBytes(4).toString('hex')}`,
      name,
      industry,
      city,
      country,
      intervalMinutes,
      maxResultsPerRun,
      autoAudit,
      active,
      createdAt: now.toISOString(),
      nextRunAt: new Date(now.getTime() + intervalMinutes * 60 * 1000).toISOString(),
      totalDiscovered: 0,
      runsCount: 0,
    };

    const store = readStore();
    store.schedules = [newSchedule, ...store.schedules];
    writeStore(store);

    return res.status(201).json({ schedule: newSchedule });
  });

  app.patch('/api/autopilot/schedules/:id', (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const idx = store.schedules.findIndex((s) => s.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'الجدولة غير موجودة.' });
    }

    const current = store.schedules[idx];
    const updated: AutoPilotSchedule = {
      ...current,
      active: typeof req.body?.active === 'boolean' ? req.body.active : current.active,
      autoAudit: typeof req.body?.autoAudit === 'boolean' ? req.body.autoAudit : current.autoAudit,
      intervalMinutes:
        req.body?.intervalMinutes !== undefined
          ? Math.max(15, Math.min(10080, Number(req.body.intervalMinutes) || current.intervalMinutes))
          : current.intervalMinutes,
      maxResultsPerRun:
        req.body?.maxResultsPerRun !== undefined
          ? Math.max(2, Math.min(10, Number(req.body.maxResultsPerRun) || current.maxResultsPerRun))
          : current.maxResultsPerRun,
    };

    if (typeof req.body?.active === 'boolean' && req.body.active && !current.active) {
      updated.nextRunAt = new Date(Date.now() + updated.intervalMinutes * 60 * 1000).toISOString();
    }

    store.schedules[idx] = updated;
    writeStore(store);
    return res.json({ schedule: updated });
  });

  app.delete('/api/autopilot/schedules/:id', (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const before = store.schedules.length;
    store.schedules = store.schedules.filter((s) => s.id !== id);
    if (store.schedules.length === before) {
      return res.status(404).json({ error: 'الجدولة غير موجودة.' });
    }
    writeStore(store);
    return res.json({ ok: true });
  });

  app.post('/api/autopilot/schedules/:id/run', async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    try {
      const result = await runScheduleNow(id, 'manual');
      return res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'فشل تشغيل الجدولة.';
      return res.status(500).json({ error: msg });
    }
  });

  // ==================== Instant Live Discovery ====================
  app.post('/api/autopilot/discover', async (req, res) => {
    const industry = sanitizeString(req.body?.industry, 120);
    const city = sanitizeString(req.body?.city, 80);
    const country = sanitizeString(req.body?.country, 60) || 'مصر';
    const count = Math.max(2, Math.min(10, Number(req.body?.count) || 5));
    const autoAudit = req.body?.autoAudit !== false;

    if (!industry || !city) {
      return res.status(400).json({ error: 'يرجى تحديد النشاط التجاري والمدينة.' });
    }

    const startedAt = new Date().toISOString();
    try {
      const store = readStore();
      const existingKeys = new Set<string>();
      const existingDomains = new Set<string>();
      const excludeNames: string[] = [];
      for (const l of store.discoveredLeads) {
        existingKeys.add(normalizeCompanyKey(l.businessName, l.city));
        const dom = normalizeDomainKey(l.websiteUrl);
        if (dom) existingDomains.add(dom);
        if (l.city === city) excludeNames.push(l.businessName);
      }

      const { leads: rawLeads } = await discoverLiveBusinesses({
        industry,
        city,
        country,
        count,
        excludeNames,
        scheduleName: `بحث حي فوري: ${industry} (${city})`,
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
      const newReports: Record<string, Awaited<ReturnType<typeof generateBusinessAuditReport>>> = {};
      if (autoAudit && uniqueNewLeads.length > 0) {
        for (const lead of uniqueNewLeads.slice(0, 3)) {
          try {
            const report = await generateBusinessAuditReport({
              businessName: lead.businessName,
              category: lead.category,
              city: lead.city,
              country: lead.country,
              websiteUrl: lead.websiteUrl,
              source: 'autopilot',
              includeCompetitors: store.automationSettings.competitorGapEnabled,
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
            newReports[report.id] = report;
            auditedCount++;
          } catch (e) {
            lead.auditStatus = 'failed';
            console.error('Instant discovery audit error:', e);
          }
        }
      }

      const latestStore = readStore();
      latestStore.discoveredLeads = [...uniqueNewLeads, ...latestStore.discoveredLeads];
      Object.assign(latestStore.auditReports, newReports);
      latestStore.runLogs = [
        {
          id: `log-${crypto.randomBytes(4).toString('hex')}`,
          scheduleName: `بحث حي فوري: ${industry} (${city})`,
          trigger: 'manual',
          startedAt,
          finishedAt: new Date().toISOString(),
          discoveredCount: uniqueNewLeads.length,
          auditedCount,
          status: 'success',
          message: `تم اكتشاف ${uniqueNewLeads.length} عميل حقيقي من الويب وفحص ${auditedCount} موقع.`,
        },
        ...latestStore.runLogs,
      ];
      writeStore(latestStore);

      return res.json({ leads: uniqueNewLeads, auditedCount });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'فشل البحث الحي عن العملاء.';
      return res.status(500).json({ error: msg });
    }
  });

  // ==================== Import & Auto-Audit Selected Google Maps Places ====================
  app.post('/api/autopilot/import-maps-batch', async (req, res) => {
    const rawPlaces = Array.isArray(req.body?.places) ? req.body.places.slice(0, 8) : [];
    if (rawPlaces.length === 0) {
      return res.status(400).json({ error: 'يرجى تحديد شركة واحدة على الأقل للفحص.' });
    }

    const startedAt = new Date().toISOString();
    const store = readStore();
    const existingKeys = new Set<string>();
    const existingPlaceIds = new Set<string>();
    for (const l of store.discoveredLeads) {
      existingKeys.add(normalizeCompanyKey(l.businessName, l.city));
      if (l.placeId) existingPlaceIds.add(l.placeId);
    }

    const createdLeads: AutoDiscoveredLead[] = [];
    const newReports: Record<string, Awaited<ReturnType<typeof generateBusinessAuditReport>>> = {};
    let auditedCount = 0;

    for (const item of rawPlaces) {
      const businessName = sanitizeString(item?.businessName, 140);
      if (!businessName) continue;

      const placeId = sanitizeString(item?.placeId, 120) || undefined;
      const city = sanitizeString(item?.city, 80) || 'القاهرة';
      const country = sanitizeString(item?.country, 60) || 'مصر';
      const category = sanitizeString(item?.category, 100) || 'نشاط تجاري';
      const address = sanitizeString(item?.formattedAddress, 220) || `${city}، ${country}`;

      const key = normalizeCompanyKey(businessName, city);
      if ((placeId && existingPlaceIds.has(placeId)) || existingKeys.has(key)) {
        continue;
      }
      existingKeys.add(key);
      if (placeId) existingPlaceIds.add(placeId);

      let safeWebsite: string | undefined;
      const rawSite = sanitizeString(item?.websiteUrl, 240);
      if (rawSite) {
        try {
          const parsed = new URL(/^https?:\/\//i.test(rawSite) ? rawSite : `https://${rawSite}`);
          if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            safeWebsite = parsed.toString();
          }
        } catch {
          safeWebsite = undefined;
        }
      }

      let safeMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${businessName} ${city}`)}`;
      const rawMaps = sanitizeString(item?.googleMapsUrl, 300);
      if (rawMaps) {
        try {
          const parsed = new URL(rawMaps);
          if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            safeMapsUrl = parsed.toString();
          }
        } catch {
          // keep fallback search URI
        }
      }

      const lead: AutoDiscoveredLead = {
        id: `maps-${crypto.randomBytes(5).toString('hex')}`,
        scheduleName: `سحب Google Maps: ${category} (${city})`,
        businessName,
        category,
        city,
        country,
        address,
        websiteUrl: safeWebsite,
        googleMapsUrl: safeMapsUrl,
        sourceUrls: [],
        discoveredAt: new Date().toISOString(),
        source: 'google_maps_live',
        placeId,
        auditStatus: 'pending',
        importedToCrm: false,
        outreachStatus: 'new',
      };

      try {
        const report = await generateBusinessAuditReport({
          businessName: lead.businessName,
          category: lead.category,
          city: lead.city,
          country: lead.country,
          websiteUrl: lead.websiteUrl,
          source: 'manual',
          includeCompetitors: store.automationSettings.competitorGapEnabled,
        });
        lead.auditStatus = 'completed';
        lead.auditReportId = report.id;
        lead.healthScore = report.healthScore;
        lead.topIssue = report.criticalIssues[0] || report.summaryAr;
        lead.recommendedPackage = report.recommendedPackage;
        lead.personalizedEmailSubject = report.personalizedEmailSubject;
        lead.personalizedEmailBody = report.personalizedEmailBody;
        lead.personalizedShortPitch = report.personalizedShortPitch;
        if (report.technicalCheck?.detectedEmails?.[0]) {
          lead.email = report.technicalCheck.detectedEmails[0];
        }
        newReports[report.id] = report;
        auditedCount++;
      } catch (err) {
        lead.auditStatus = 'failed';
        console.error('Maps batch audit error:', err);
      }

      createdLeads.push(lead);
    }

    if (createdLeads.length > 0) {
      const latestStore = readStore();
      latestStore.discoveredLeads = [...createdLeads, ...latestStore.discoveredLeads];
      Object.assign(latestStore.auditReports, newReports);
      latestStore.runLogs = [
        {
          id: `log-${crypto.randomBytes(4).toString('hex')}`,
          scheduleName: `سحب وفحص Google Maps (${createdLeads[0].category})`,
          trigger: 'manual',
          startedAt,
          finishedAt: new Date().toISOString(),
          discoveredCount: createdLeads.length,
          auditedCount,
          status: 'success',
          message: `تم استيراد ${createdLeads.length} شركة حقيقية من خرائط جوجل وفحص ${auditedCount} موقع وتجهيز عروض Gmail.`,
        },
        ...latestStore.runLogs,
      ];
      writeStore(latestStore);
    }

    return res.json({ leads: createdLeads, auditedCount });
  });

  // ==================== Lead Audit & Updates ====================
  app.post('/api/autopilot/leads/:id/audit', async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    try {
      const result = await auditSingleLeadById(id);
      return res.json(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'فشل الفحص الفني للموقع.';
      return res.status(500).json({ error: msg });
    }
  });

  app.patch('/api/autopilot/leads/:id', (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const idx = store.discoveredLeads.findIndex((l) => l.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'العميل غير موجود.' });
    }

    const current = store.discoveredLeads[idx];
    const allowedOutreach = new Set(['new', 'copied', 'sent', 'replied']);
    const nextOutreach =
      typeof req.body?.outreachStatus === 'string' && allowedOutreach.has(req.body.outreachStatus)
        ? (req.body.outreachStatus as AutoDiscoveredLead['outreachStatus'])
        : current.outreachStatus;

    let nextWebsite = current.websiteUrl;
    if (typeof req.body?.websiteUrl === 'string') {
      const w = req.body.websiteUrl.trim();
      if (!w) {
        nextWebsite = undefined;
      } else {
        try {
          const u = new URL(/^https?:\/\//i.test(w) ? w : `https://${w}`);
          if (u.protocol === 'http:' || u.protocol === 'https:') {
            nextWebsite = u.toString();
          }
        } catch {
          return res.status(400).json({ error: 'رابط الموقع غير صالح.' });
        }
      }
    }

    const nextStep =
      typeof req.body?.followUpStep === 'number'
        ? Math.max(0, Math.min(5, Math.floor(req.body.followUpStep)))
        : current.followUpStep;

    let nextDue =
      typeof req.body?.nextFollowUpDueAt === 'string'
        ? sanitizeString(req.body.nextFollowUpDueAt, 40) || undefined
        : current.nextFollowUpDueAt;

    const nowIso = new Date().toISOString();
    let nextLastSent = current.lastSentAt;
    const step1Days = Math.max(1, store.automationSettings.step1DelayDays || 3);
    const step2DeltaDays = Math.max(1, (store.automationSettings.step2DelayDays || 7) - step1Days);

    if (req.body?.outreachStatus === 'sent') {
      nextLastSent = nowIso;
      if (req.body?.nextFollowUpDueAt === undefined) {
        const stepNum = typeof nextStep === 'number' ? nextStep : 0;
        if (stepNum === 0) {
          nextDue = new Date(Date.now() + step1Days * 24 * 60 * 60 * 1000).toISOString();
        } else if (stepNum === 1) {
          nextDue = new Date(Date.now() + step2DeltaDays * 24 * 60 * 60 * 1000).toISOString();
        } else {
          nextDue = undefined;
        }
      }
    } else if (req.body?.outreachStatus === 'replied') {
      nextDue = undefined;
    }

    const autoStopReply =
      req.body?.outreachStatus === 'replied' && store.automationSettings.autoStopOnReplyOrBooking;

    const nextDripPaused =
      typeof req.body?.dripPaused === 'boolean'
        ? req.body.dripPaused
        : autoStopReply
        ? true
        : current.dripPaused;

    const nextDripStopReason =
      typeof req.body?.dripStopReason === 'string'
        ? sanitizeString(req.body.dripStopReason, 160) || undefined
        : req.body?.dripPaused === false
        ? undefined
        : autoStopReply
        ? 'توقف تلقائي: ردّ العميل عبر Gmail'
        : current.dripStopReason;

    const allowedIntents = new Set([
      'very_interested',
      'asking_price',
      'later',
      'not_interested',
      'needs_info',
    ]);

    const updated: AutoDiscoveredLead = {
      ...current,
      importedToCrm:
        typeof req.body?.importedToCrm === 'boolean' ? req.body.importedToCrm : current.importedToCrm,
      outreachStatus: nextOutreach,
      websiteUrl: nextWebsite,
      email: typeof req.body?.email === 'string' ? sanitizeString(req.body.email, 140) || undefined : current.email,
      notes: typeof req.body?.notes === 'string' ? sanitizeString(req.body.notes, 500) : current.notes,
      lastSentAt: nextLastSent,
      gmailThreadId:
        typeof req.body?.gmailThreadId === 'string'
          ? sanitizeString(req.body.gmailThreadId, 120) || current.gmailThreadId
          : current.gmailThreadId,
      gmailMessageId:
        typeof req.body?.gmailMessageId === 'string'
          ? sanitizeString(req.body.gmailMessageId, 120) || current.gmailMessageId
          : current.gmailMessageId,
      followUpStep: nextStep,
      nextFollowUpDueAt: nextDue,
      dripPaused: nextDripPaused,
      dripStopReason: nextDripStopReason,
      lastReplySnippet:
        typeof req.body?.lastReplySnippet === 'string'
          ? sanitizeString(req.body.lastReplySnippet, 600)
          : current.lastReplySnippet,
      lastReplyAt:
        typeof req.body?.lastReplyAt === 'string'
          ? sanitizeString(req.body.lastReplyAt, 40)
          : current.lastReplyAt,
      replyIntent:
        typeof req.body?.replyIntent === 'string' && allowedIntents.has(req.body.replyIntent)
          ? (req.body.replyIntent as AutoDiscoveredLead['replyIntent'])
          : current.replyIntent,
      replyIntentLabelAr:
        typeof req.body?.replyIntentLabelAr === 'string'
          ? sanitizeString(req.body.replyIntentLabelAr, 120)
          : current.replyIntentLabelAr,
      replyNextActionAr:
        typeof req.body?.replyNextActionAr === 'string'
          ? sanitizeString(req.body.replyNextActionAr, 240)
          : current.replyNextActionAr,
      suggestedReplySubject:
        typeof req.body?.suggestedReplySubject === 'string'
          ? sanitizeString(req.body.suggestedReplySubject, 200)
          : current.suggestedReplySubject,
      suggestedReplyBody:
        typeof req.body?.suggestedReplyBody === 'string'
          ? sanitizeString(req.body.suggestedReplyBody, 2500)
          : current.suggestedReplyBody,
    };

    store.discoveredLeads[idx] = updated;
    writeStore(store);
    return res.json({ lead: updated });
  });

  app.delete('/api/autopilot/leads/:id', (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    store.discoveredLeads = store.discoveredLeads.filter((l) => l.id !== id);
    writeStore(store);
    return res.json({ ok: true });
  });

  // ==================== Automation #2: Generate AI Follow-Up Email ====================
  app.post('/api/autopilot/leads/:id/generate-followup', async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const idx = store.discoveredLeads.findIndex((l) => l.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'العميل غير موجود.' });
    }

    const lead = store.discoveredLeads[idx];
    const step = Math.max(1, Math.min(2, Number(req.body?.step) || (lead.followUpStep || 0) + 1));
    const reportUrl = sanitizeString(req.body?.reportUrl, 300) || undefined;

    try {
      const generated = await generateFollowUpEmail({
        businessName: lead.businessName,
        category: lead.category,
        city: lead.city,
        topIssue: lead.topIssue,
        step,
        reportUrl,
      });

      const latest = readStore();
      const targetIdx = latest.discoveredLeads.findIndex((l) => l.id === id);
      if (targetIdx !== -1) {
        latest.discoveredLeads[targetIdx] = {
          ...latest.discoveredLeads[targetIdx],
          followUpEmailSubject: generated.subject,
          followUpEmailBody: generated.body,
        };
        writeStore(latest);
        return res.json({ lead: latest.discoveredLeads[targetIdx], ...generated });
      }
      return res.json(generated);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر تجهيز رسالة المتابعة.';
      return res.status(500).json({ error: msg });
    }
  });

  // ==================== Automation #4 & #6: Suggest AI Reply + Intent Classification ====================
  app.post('/api/autopilot/leads/:id/suggest-reply', async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const lead = store.discoveredLeads.find((l) => l.id === id);
    if (!lead) {
      return res.status(404).json({ error: 'العميل غير موجود.' });
    }

    const customerReplyText =
      sanitizeString(req.body?.customerReplyText, 1200) || lead.lastReplySnippet || '';
    if (!customerReplyText) {
      return res.status(400).json({ error: 'لا يوجد نص رد من العميل لاقتراح رد عليه.' });
    }

    try {
      const suggested = await generateSuggestedReply({
        businessName: lead.businessName,
        category: lead.category,
        customerReplyText,
        recommendedPackage: lead.recommendedPackage,
      });

      const latest = readStore();
      const idx = latest.discoveredLeads.findIndex((l) => l.id === id);
      if (idx !== -1) {
        const autoStop = latest.automationSettings.autoStopOnReplyOrBooking;
        latest.discoveredLeads[idx] = {
          ...latest.discoveredLeads[idx],
          suggestedReplySubject: suggested.subject,
          suggestedReplyBody: suggested.replyBody,
          replyIntent: suggested.replyIntent,
          replyIntentLabelAr: suggested.replyIntentLabelAr,
          replyNextActionAr: suggested.replyNextActionAr,
          dripPaused: autoStop ? true : latest.discoveredLeads[idx].dripPaused,
          dripStopReason: autoStop
            ? latest.discoveredLeads[idx].dripStopReason || 'توقف تلقائي: ردّ العميل عبر Gmail'
            : latest.discoveredLeads[idx].dripStopReason,
          nextFollowUpDueAt: autoStop ? undefined : latest.discoveredLeads[idx].nextFollowUpDueAt,
        };
        writeStore(latest);
        return res.json({ lead: latest.discoveredLeads[idx], ...suggested });
      }
      return res.json(suggested);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر توليد الرد المقترح.';
      return res.status(500).json({ error: msg });
    }
  });

  // ==================== Automation #2b: Hot-Lead Instant Trigger Content ====================
  app.post('/api/autopilot/leads/:id/hot-trigger', async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const lead = store.discoveredLeads.find((l) => l.id === id);
    if (!lead) {
      return res.status(404).json({ error: 'العميل غير موجود.' });
    }

    const originUrl = getOriginUrl(req);
    const reportUrl =
      originUrl && lead.auditReportId
        ? `${originUrl}/?page=audit_report&id=${encodeURIComponent(lead.auditReportId)}`
        : undefined;
    const proposalUrl =
      originUrl && lead.proposalId
        ? `${originUrl}/?page=proposal&id=${encodeURIComponent(lead.proposalId)}`
        : undefined;

    try {
      const content = await generateHotLeadTriggerContent({
        businessName: lead.businessName,
        category: lead.category,
        city: lead.city,
        openCount: lead.reportOpenCount || 1,
        topIssue: lead.topIssue,
        reportUrl,
        proposalUrl,
      });

      const latest = readStore();
      const idx = latest.discoveredLeads.findIndex((l) => l.id === id);
      if (idx !== -1) {
        const cur = latest.discoveredLeads[idx];
        latest.discoveredLeads[idx] = {
          ...cur,
          isHotOpened: true,
          hotScore: Math.max(cur.hotScore || 0, 75),
          hotTriggeredAt: cur.hotTriggeredAt || new Date().toISOString(),
          hotWhatsappPitch: content.whatsappPitch,
          hotNudgeEmailSubject: content.emailSubject,
          hotNudgeEmailBody: content.emailBody,
        };
        writeStore(latest);
        return res.json({ lead: latest.discoveredLeads[idx] });
      }
      return res.json({ content });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر توليد رسائل الاقتناص الفورية.';
      return res.status(500).json({ error: msg });
    }
  });

  // ==================== Automation #3b: Competitor Gap Refresh ====================
  app.post('/api/autopilot/leads/:id/competitor-gap', async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const lead = store.discoveredLeads.find((l) => l.id === id);
    if (!lead) {
      return res.status(404).json({ error: 'العميل غير موجود.' });
    }
    if (!lead.auditReportId || !store.auditReports[lead.auditReportId]) {
      return res.status(400).json({ error: 'يرجى فحص موقع العميل أولاً قبل تحليل المنافسين.' });
    }

    try {
      const competitorAnalysis = await analyzeLocalCompetitors({
        businessName: lead.businessName,
        category: lead.category,
        city: lead.city,
        country: lead.country,
      });
      if (!competitorAnalysis) {
        return res.status(502).json({ error: 'لم يتم العثور على بيانات منافسين كافية حالياً.' });
      }
      const latest = readStore();
      const report = latest.auditReports[lead.auditReportId];
      if (report) {
        latest.auditReports[lead.auditReportId] = {
          ...report,
          competitorAnalysis,
        };
        writeStore(latest);
      }
      return res.json({
        competitorAnalysis,
        report: latest.auditReports[lead.auditReportId],
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر تحليل المنافسين حالياً.';
      return res.status(500).json({ error: msg });
    }
  });

  // ==================== Automation #5: Tailored Interactive Proposal ====================
  app.post('/api/autopilot/leads/:id/generate-proposal', async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const lead = store.discoveredLeads.find((l) => l.id === id);
    if (!lead) {
      return res.status(404).json({ error: 'العميل غير موجود.' });
    }

    const report = lead.auditReportId ? store.auditReports[lead.auditReportId] : undefined;
    try {
      const proposal = await generateInteractiveProposal({
        leadId: lead.id,
        businessName: lead.businessName,
        category: lead.category,
        city: lead.city,
        country: lead.country,
        healthScore: lead.healthScore,
        criticalIssues: report?.criticalIssues || (lead.topIssue ? [lead.topIssue] : []),
        recommendedPackage: lead.recommendedPackage,
      });

      const latest = readStore();
      latest.proposals[proposal.id] = proposal;
      const idx = latest.discoveredLeads.findIndex((l) => l.id === id);
      if (idx !== -1) {
        latest.discoveredLeads[idx] = {
          ...latest.discoveredLeads[idx],
          proposalId: proposal.id,
        };
      }
      writeStore(latest);

      return res.status(201).json({
        proposal,
        lead: idx !== -1 ? latest.discoveredLeads[idx] : lead,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر توليد عرض السعر التفاعلي.';
      return res.status(500).json({ error: msg });
    }
  });

  app.get('/api/proposal/:id', (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const proposal = store.proposals[id];
    if (!proposal) {
      return res.status(404).json({ error: 'عرض السعر غير موجود.' });
    }

    if (req.query.track === '1') {
      const nowIso = new Date().toISOString();
      proposal.openCount = (proposal.openCount || 0) + 1;
      proposal.lastOpenedAt = nowIso;
      store.proposals[id] = proposal;

      if (proposal.leadId) {
        const leadIdx = store.discoveredLeads.findIndex((l) => l.id === proposal.leadId);
        if (leadIdx !== -1) {
          const curLead = store.discoveredLeads[leadIdx];
          store.discoveredLeads[leadIdx] = {
            ...curLead,
            isHotOpened: true,
            hotScore: Math.min(100, Math.max(curLead.hotScore || 50, 75) + 15),
            hotTriggeredAt: curLead.hotTriggeredAt || nowIso,
          };

          if (store.automationSettings.hotTriggerEnabled && !curLead.hotWhatsappPitch) {
            const originUrl = getOriginUrl(req);
            void (async () => {
              try {
                const content = await generateHotLeadTriggerContent({
                  businessName: curLead.businessName,
                  category: curLead.category,
                  city: curLead.city,
                  openCount: proposal.openCount || 1,
                  topIssue: curLead.topIssue,
                  reportUrl:
                    originUrl && curLead.auditReportId
                      ? `${originUrl}/?page=audit_report&id=${encodeURIComponent(curLead.auditReportId)}`
                      : undefined,
                  proposalUrl: originUrl
                    ? `${originUrl}/?page=proposal&id=${encodeURIComponent(id)}`
                    : undefined,
                });
                const latest = readStore();
                const i = latest.discoveredLeads.findIndex((l) => l.id === curLead.id);
                if (i !== -1 && !latest.discoveredLeads[i].hotWhatsappPitch) {
                  latest.discoveredLeads[i] = {
                    ...latest.discoveredLeads[i],
                    hotWhatsappPitch: content.whatsappPitch,
                    hotNudgeEmailSubject: content.emailSubject,
                    hotNudgeEmailBody: content.emailBody,
                  };
                  writeStore(latest);
                }
              } catch (err) {
                console.warn('Background proposal hot-trigger enrichment failed:', err);
              }
            })();
          }
        }
      }
      writeStore(store);
    }

    return res.json({ proposal });
  });

  app.post('/api/autopilot/proposals/:id/generate-nudge', async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const proposal = store.proposals[id];
    if (!proposal) {
      return res.status(404).json({ error: 'عرض السعر غير موجود.' });
    }

    const originUrl = getOriginUrl(req);
    const proposalUrl = originUrl
      ? `${originUrl}/?page=proposal&id=${encodeURIComponent(id)}`
      : `/?page=proposal&id=${encodeURIComponent(id)}`;

    try {
      const nudge = await generateProposalNudge({
        businessName: proposal.businessName,
        category: proposal.category,
        headlineAr: proposal.headlineAr,
        proposalUrl,
        openCount: proposal.openCount || 1,
      });
      const latest = readStore();
      if (latest.proposals[id]) {
        latest.proposals[id] = {
          ...latest.proposals[id],
          reminderSubject: nudge.subject,
          reminderBody: nudge.body,
          reminderGeneratedAt: new Date().toISOString(),
        };
        writeStore(latest);
      }
      return res.json({ proposal: latest.proposals[id] });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر توليد تذكير الإغلاق.';
      return res.status(500).json({ error: msg });
    }
  });

  app.post('/api/proposal/:id/accept', async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const acceptedByName = sanitizeString(req.body?.acceptedByName, 120);
    const acceptedPackageName = sanitizeString(req.body?.acceptedPackageName, 140);

    if (!acceptedByName || !acceptedPackageName) {
      return res.status(400).json({ error: 'يرجى إدخال اسمك واختيار الباقة المطلوبة.' });
    }

    const store = readStore();
    const proposal = store.proposals[id];
    if (!proposal) {
      return res.status(404).json({ error: 'عرض السعر غير موجود.' });
    }

    const onboardingChecklistAr = await generateOnboardingChecklist({
      businessName: proposal.businessName,
      category: proposal.category,
      acceptedPackageName,
    });

    const latest = readStore();
    const targetProposal = latest.proposals[id];
    if (!targetProposal) {
      return res.status(404).json({ error: 'عرض السعر غير موجود.' });
    }

    const nowIso = new Date().toISOString();
    targetProposal.acceptedAt = nowIso;
    targetProposal.acceptedByName = acceptedByName;
    targetProposal.acceptedPackageName = acceptedPackageName;
    targetProposal.onboardingChecklistAr = onboardingChecklistAr;
    latest.proposals[id] = targetProposal;

    if (targetProposal.leadId) {
      const idx = latest.discoveredLeads.findIndex((l) => l.id === targetProposal.leadId);
      if (idx !== -1) {
        latest.discoveredLeads[idx] = {
          ...latest.discoveredLeads[idx],
          outreachStatus: 'replied',
          isHotOpened: true,
          hotScore: 100,
          dripPaused: true,
          dripStopReason: 'اعتمد العميل عرض السعر',
          nextFollowUpDueAt: undefined,
          notes: `وافق العميل (${acceptedByName}) على باقة: ${acceptedPackageName}`,
        };
      }
    }

    latest.runLogs = [
      {
        id: `log-${crypto.randomBytes(4).toString('hex')}`,
        scheduleName: `موافقة عميل على عرض سعر: ${targetProposal.businessName}`,
        trigger: 'inbound_magnet',
        startedAt: nowIso,
        finishedAt: nowIso,
        discoveredCount: 0,
        auditedCount: 0,
        status: 'success',
        message: `العميل ${acceptedByName} من "${targetProposal.businessName}" اعتمد باقة "${acceptedPackageName}".`,
      },
      ...latest.runLogs,
    ];

    writeStore(latest);
    return res.json({ proposal: targetProposal });
  });

  // ==================== Automation #3: Public & Internal Meeting Bookings ====================
  app.post('/api/public/book-meeting', async (req, res) => {
    const businessName = sanitizeString(req.body?.businessName, 140);
    const contactName = sanitizeString(req.body?.contactName, 100);
    const contactEmail = sanitizeString(req.body?.contactEmail, 140);
    const contactPhone = sanitizeString(req.body?.contactPhone, 40) || undefined;
    const preferredDate = sanitizeString(req.body?.preferredDate, 20);
    const preferredTime = sanitizeString(req.body?.preferredTime, 20);
    const notes = sanitizeString(req.body?.notes, 400) || undefined;
    const reportId = sanitizeString(req.body?.reportId, 60) || undefined;
    const leadIdInput = sanitizeString(req.body?.leadId, 60) || undefined;

    if (!businessName || !contactName || !contactEmail || !preferredDate || !preferredTime) {
      return res.status(400).json({
        error: 'يرجى إدخال الاسم والبريد الإلكتروني والتاريخ والوقت المناسب للاجتماع.',
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return res.status(400).json({ error: 'يرجى إدخال بريد إلكتروني صحيح.' });
    }

    const store = readStore();
    let matchedLeadId = leadIdInput;
    if (!matchedLeadId && reportId) {
      const found = store.discoveredLeads.find((l) => l.auditReportId === reportId);
      if (found) matchedLeadId = found.id;
    }

    const nowIso = new Date().toISOString();
    const booking: MeetingBookingRequest = {
      id: `meet-${crypto.randomBytes(5).toString('hex')}`,
      leadId: matchedLeadId,
      reportId,
      businessName,
      contactName,
      contactEmail,
      contactPhone,
      preferredDate,
      preferredTime,
      notes,
      status: 'pending_calendar',
      createdAt: nowIso,
    };

    const linkedLead = matchedLeadId
      ? store.discoveredLeads.find((l) => l.id === matchedLeadId)
      : undefined;
    const linkedReport = reportId ? store.auditReports[reportId] : undefined;

    if (store.automationSettings.preCallBriefEnabled) {
      try {
        const brief = await generatePreCallBrief({
          businessName,
          category: linkedLead?.category || linkedReport?.category || 'خدمات أعمال',
          city: linkedLead?.city || linkedReport?.city || 'القاهرة',
          country: linkedLead?.country || linkedReport?.country || 'مصر',
          contactName,
          healthScore: linkedLead?.healthScore ?? linkedReport?.healthScore,
          criticalIssues:
            linkedReport?.criticalIssues || (linkedLead?.topIssue ? [linkedLead.topIssue] : []),
          recommendedPackage:
            linkedLead?.recommendedPackage || linkedReport?.recommendedPackage,
          notes,
        });
        booking.preCallBrief = brief;

        let autoProposalId = linkedLead?.proposalId;
        if (!autoProposalId) {
          const proposal = await generateInteractiveProposal({
            leadId: matchedLeadId,
            businessName,
            category: linkedLead?.category || linkedReport?.category || 'خدمات أعمال',
            city: linkedLead?.city || linkedReport?.city || 'القاهرة',
            country: linkedLead?.country || linkedReport?.country || 'مصر',
            healthScore: linkedLead?.healthScore ?? linkedReport?.healthScore,
            criticalIssues:
              linkedReport?.criticalIssues || (linkedLead?.topIssue ? [linkedLead.topIssue] : []),
            recommendedPackage:
              linkedLead?.recommendedPackage || linkedReport?.recommendedPackage,
          });
          autoProposalId = proposal.id;
          const curStore = readStore();
          curStore.proposals[proposal.id] = proposal;
          writeStore(curStore);
        }
        booking.autoProposalId = autoProposalId;
      } catch (err) {
        console.warn('Pre-call brief/auto-proposal on booking failed safely:', err);
      }
    }

    const latest = readStore();
    latest.meetingBookings = [booking, ...latest.meetingBookings];

    if (matchedLeadId) {
      const idx = latest.discoveredLeads.findIndex((l) => l.id === matchedLeadId);
      if (idx !== -1) {
        const curLead = latest.discoveredLeads[idx];
        const autoStop = latest.automationSettings.autoStopOnReplyOrBooking;
        latest.discoveredLeads[idx] = {
          ...curLead,
          outreachStatus: 'replied',
          isHotOpened: true,
          hotScore: Math.max(curLead.hotScore || 0, 90),
          email: curLead.email || contactEmail,
          contactName: curLead.contactName || contactName,
          proposalId: curLead.proposalId || booking.autoProposalId,
          dripPaused: autoStop ? true : curLead.dripPaused,
          dripStopReason: autoStop ? 'توقف تلقائي: حجز مكالمة' : curLead.dripStopReason,
          nextFollowUpDueAt: autoStop ? undefined : curLead.nextFollowUpDueAt,
        };
      }
    }

    latest.runLogs = [
      {
        id: `log-${crypto.randomBytes(4).toString('hex')}`,
        scheduleName: `طلب حجز اجتماع: ${businessName}`,
        trigger: 'inbound_magnet',
        startedAt: nowIso,
        finishedAt: nowIso,
        discoveredCount: 0,
        auditedCount: 0,
        status: 'success',
        message: `طلب اجتماع جديد من ${contactName} (${businessName}) يوم ${preferredDate} الساعة ${preferredTime}.${booking.preCallBrief ? ' وتم تجهيز ملف المكالمة وعرض السعر تلقائياً.' : ''}`,
      },
      ...latest.runLogs,
    ];

    writeStore(latest);
    return res.status(201).json({ booking });
  });

  app.post('/api/autopilot/meetings/:id/prepare-brief', async (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const idx = store.meetingBookings.findIndex((m) => m.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'طلب الاجتماع غير موجود.' });
    }
    const booking = store.meetingBookings[idx];
    const linkedLead = booking.leadId
      ? store.discoveredLeads.find((l) => l.id === booking.leadId)
      : undefined;
    const report = booking.reportId ? store.auditReports[booking.reportId] : undefined;

    try {
      const brief = await generatePreCallBrief({
        businessName: booking.businessName,
        category: linkedLead?.category || report?.category || 'خدمات أعمال',
        city: linkedLead?.city || report?.city || 'القاهرة',
        country: linkedLead?.country || report?.country || 'مصر',
        contactName: booking.contactName,
        healthScore: linkedLead?.healthScore ?? report?.healthScore,
        criticalIssues: report?.criticalIssues || (linkedLead?.topIssue ? [linkedLead.topIssue] : []),
        recommendedPackage: linkedLead?.recommendedPackage || report?.recommendedPackage,
        notes: booking.notes,
      });

      let autoProposalId = booking.autoProposalId || linkedLead?.proposalId;
      let createdProposal = autoProposalId ? store.proposals[autoProposalId] : undefined;
      if (!autoProposalId) {
        createdProposal = await generateInteractiveProposal({
          leadId: linkedLead?.id,
          businessName: booking.businessName,
          category: linkedLead?.category || report?.category || 'خدمات أعمال',
          city: linkedLead?.city || report?.city || 'القاهرة',
          country: linkedLead?.country || report?.country || 'مصر',
          healthScore: linkedLead?.healthScore ?? report?.healthScore,
          criticalIssues: report?.criticalIssues || (linkedLead?.topIssue ? [linkedLead.topIssue] : []),
          recommendedPackage: linkedLead?.recommendedPackage || report?.recommendedPackage,
        });
        autoProposalId = createdProposal.id;
      }

      const latest = readStore();
      const mIdx = latest.meetingBookings.findIndex((m) => m.id === id);
      if (mIdx !== -1) {
        latest.meetingBookings[mIdx] = {
          ...latest.meetingBookings[mIdx],
          preCallBrief: brief,
          autoProposalId,
        };
      }
      if (createdProposal) {
        latest.proposals[createdProposal.id] = createdProposal;
        if (linkedLead) {
          const lIdx = latest.discoveredLeads.findIndex((l) => l.id === linkedLead.id);
          if (lIdx !== -1 && !latest.discoveredLeads[lIdx].proposalId) {
            latest.discoveredLeads[lIdx].proposalId = createdProposal.id;
          }
        }
      }
      writeStore(latest);
      return res.json({
        booking: mIdx !== -1 ? latest.meetingBookings[mIdx] : booking,
        proposal: createdProposal,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر تحضير ملف المكالمة.';
      return res.status(500).json({ error: msg });
    }
  });

  app.patch('/api/autopilot/meetings/:id', (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const idx = store.meetingBookings.findIndex((m) => m.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'طلب الاجتماع غير موجود.' });
    }

    const current = store.meetingBookings[idx];
    const allowedStatus = new Set(['pending_calendar', 'scheduled', 'cancelled']);
    const nextStatus =
      typeof req.body?.status === 'string' && allowedStatus.has(req.body.status)
        ? (req.body.status as MeetingBookingRequest['status'])
        : current.status;

    const validateGoogleUrl = (raw: unknown): string | undefined => {
      if (typeof raw !== 'string' || !raw.trim()) return undefined;
      try {
        const u = new URL(raw.trim());
        if (u.protocol === 'https:') return u.toString();
      } catch {}
      return undefined;
    };

    const updated: MeetingBookingRequest = {
      ...current,
      status: nextStatus,
      calendarEventId:
        typeof req.body?.calendarEventId === 'string'
          ? sanitizeString(req.body.calendarEventId, 160) || current.calendarEventId
          : current.calendarEventId,
      calendarEventUrl: validateGoogleUrl(req.body?.calendarEventUrl) || current.calendarEventUrl,
      meetLink: validateGoogleUrl(req.body?.meetLink) || current.meetLink,
    };

    store.meetingBookings[idx] = updated;
    writeStore(store);
    return res.json({ booking: updated });
  });

  // ==================== Automation #5: Google Sheets Sync Metadata ====================
  app.patch('/api/autopilot/workspace-sync', (req, res) => {
    const store = readStore();
    const sheetId = sanitizeString(req.body?.googleSheetId, 160);
    const rawUrl = sanitizeString(req.body?.googleSheetUrl, 300);

    let safeUrl = store.workspaceSync.googleSheetUrl;
    if (rawUrl) {
      try {
        const parsed = new URL(rawUrl);
        if (parsed.protocol === 'https:' && parsed.hostname.endsWith('google.com')) {
          safeUrl = parsed.toString();
        }
      } catch {
        return res.status(400).json({ error: 'رابط Google Sheet غير صالح.' });
      }
    }

    store.workspaceSync = {
      googleSheetId: sheetId || store.workspaceSync.googleSheetId,
      googleSheetUrl: safeUrl,
      lastSheetSyncAt: new Date().toISOString(),
    };
    writeStore(store);
    return res.json({ workspaceSync: store.workspaceSync });
  });

  // ==================== Shareable Audit Report (+ Automation #1 Open Tracking) ====================
  app.get('/api/audit-report/:id', (req, res) => {
    const id = sanitizeString(req.params.id, 60);
    const store = readStore();
    const report = store.auditReports[id];
    if (!report) {
      return res.status(404).json({ error: 'تقرير الفحص غير موجود.' });
    }

    if (req.query.track === '1') {
      const leadIdx = store.discoveredLeads.findIndex((l) => l.auditReportId === id);
      if (leadIdx !== -1) {
        const nowIso = new Date().toISOString();
        const current = store.discoveredLeads[leadIdx];
        const nextCount = (current.reportOpenCount || 0) + 1;
        const nextHotScore = Math.min(
          100,
          Math.max(current.hotScore || 0, nextCount >= 2 ? 85 : 55) + (nextCount > 2 ? 10 : 0)
        );
        store.discoveredLeads[leadIdx] = {
          ...current,
          reportOpenCount: nextCount,
          lastReportOpenedAt: nowIso,
          isHotOpened: true,
          hotScore: nextHotScore,
          hotTriggeredAt: current.hotTriggeredAt || nowIso,
        };
        if (nextCount === 1 || nextCount % 3 === 0) {
          store.runLogs = [
            {
              id: `log-${crypto.randomBytes(4).toString('hex')}`,
              scheduleName: `تنبيه فتح تقرير: ${current.businessName}`,
              trigger: 'inbound_magnet',
              startedAt: nowIso,
              finishedAt: nowIso,
              discoveredCount: 0,
              auditedCount: 0,
              status: 'success',
              message: `العميل "${current.businessName}" فتح رابط تقرير الفحص الآن (إجمالي الفتحات: ${nextCount}).`,
            },
            ...store.runLogs,
          ];
        }
        writeStore(store);

        if (store.automationSettings.hotTriggerEnabled && !current.hotWhatsappPitch) {
          const originUrl = getOriginUrl(req);
          void (async () => {
            try {
              const content = await generateHotLeadTriggerContent({
                businessName: current.businessName,
                category: current.category,
                city: current.city,
                openCount: nextCount,
                topIssue: current.topIssue,
                reportUrl: originUrl
                  ? `${originUrl}/?page=audit_report&id=${encodeURIComponent(id)}`
                  : undefined,
                proposalUrl:
                  originUrl && current.proposalId
                    ? `${originUrl}/?page=proposal&id=${encodeURIComponent(current.proposalId)}`
                    : undefined,
              });
              const latest = readStore();
              const idx = latest.discoveredLeads.findIndex((l) => l.id === current.id);
              if (idx !== -1 && !latest.discoveredLeads[idx].hotWhatsappPitch) {
                latest.discoveredLeads[idx] = {
                  ...latest.discoveredLeads[idx],
                  hotWhatsappPitch: content.whatsappPitch,
                  hotNudgeEmailSubject: content.emailSubject,
                  hotNudgeEmailBody: content.emailBody,
                };
                writeStore(latest);
              }
            } catch (err) {
              console.warn('Background hot trigger enrichment failed:', err);
            }
          })();
        }
      }
    }

    return res.json({ report });
  });

  // ==================== Public Inbound Lead Magnet ====================
  app.post('/api/inbound-leads', async (req, res) => {
    const businessName = sanitizeString(req.body?.businessName, 140);
    const category = sanitizeString(req.body?.category, 100) || 'نشاط تجاري';
    const city = sanitizeString(req.body?.city, 80) || 'القاهرة';
    const country = sanitizeString(req.body?.country, 60) || 'مصر';
    const websiteUrlRaw = sanitizeString(req.body?.websiteUrl, 240);
    const contactName = sanitizeString(req.body?.contactName, 100);
    const email = sanitizeString(req.body?.email, 140);
    const contactPhone = sanitizeString(req.body?.contactPhone, 40);

    if (!businessName || !contactName || (!email && !contactPhone)) {
      return res.status(400).json({
        error: 'يرجى إدخال اسم النشاط التجاري واسمك ووسيلة تواصل (الإيميل أو الهاتف).',
      });
    }

    let safeWebsite: string | undefined = undefined;
    if (websiteUrlRaw) {
      try {
        const parsed = new URL(/^https?:\/\//i.test(websiteUrlRaw) ? websiteUrlRaw : `https://${websiteUrlRaw}`);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
          safeWebsite = parsed.toString();
        }
      } catch {
        return res.status(400).json({ error: 'رابط الموقع الإلكتروني المدخل غير صالح.' });
      }
    }

    const startedAt = new Date().toISOString();
    try {
      const preStore = readStore();
      const report = await generateBusinessAuditReport({
        businessName,
        category,
        city,
        country,
        websiteUrl: safeWebsite,
        source: 'inbound_magnet',
        includeCompetitors: preStore.automationSettings.competitorGapEnabled,
      });

      const mapsQuery = encodeURIComponent(`${businessName} ${city} ${country}`);
      const newInboundLead: AutoDiscoveredLead = {
        id: `inbound-${crypto.randomBytes(5).toString('hex')}`,
        scheduleName: 'عميل ساخن من صفحة الفحص المجاني',
        businessName,
        category,
        city,
        country,
        address: `${city}، ${country}`,
        websiteUrl: safeWebsite,
        email: email || undefined,
        contactName,
        contactPhone: contactPhone || undefined,
        googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
        sourceUrls: [],
        discoveredAt: startedAt,
        source: 'inbound_magnet',
        auditStatus: 'completed',
        auditReportId: report.id,
        healthScore: report.healthScore,
        topIssue: report.criticalIssues[0] || report.summaryAr,
        recommendedPackage: report.recommendedPackage,
        personalizedEmailSubject: report.personalizedEmailSubject,
        personalizedEmailBody: report.personalizedEmailBody,
        personalizedShortPitch: report.personalizedShortPitch,
        importedToCrm: false,
        outreachStatus: 'new',
        notes: `طلب فحص مجاني مباشر من العميل: ${contactName}`,
      };

      const store = readStore();
      store.discoveredLeads = [newInboundLead, ...store.discoveredLeads];
      store.auditReports[report.id] = report;
      store.runLogs = [
        {
          id: `log-${crypto.randomBytes(4).toString('hex')}`,
          scheduleName: `طلب فحص مجاني جديد: ${businessName}`,
          trigger: 'inbound_magnet',
          startedAt,
          finishedAt: new Date().toISOString(),
          discoveredCount: 1,
          auditedCount: 1,
          status: 'success',
          message: `عميل ساخن جديد (${contactName}) طلب فحص موقع "${businessName}".`,
        },
        ...store.runLogs,
      ];
      writeStore(store);

      return res.status(201).json({ lead: newInboundLead, report });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'تعذر إجراء الفحص المجاني حالياً.';
      return res.status(500).json({ error: msg });
    }
  });

  // ==================== Frontend Serving ====================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  startAutoPilotScheduler();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Swift Mind Auto-Pilot Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
