import { getGmailAccessToken } from './gmailAuth';
import type { AutoDiscoveredLead, MeetingBookingRequest } from '../types';

export interface DetectedGmailReply {
  leadId: string;
  businessName: string;
  fromEmail: string;
  threadId?: string;
  snippet: string;
  replyDate: string;
}

function requireToken(): string {
  const token = getGmailAccessToken();
  if (!token) {
    throw new Error('يرجى ربط حساب Google أولاً من زر «ربط Google Workspace» في الأعلى.');
  }
  return token;
}

/**
 * Automation #4: Read-only Gmail Reply Radar.
 * Inspects Gmail threads/messages for prospects we already emailed and detects incoming customer replies.
 */
export async function detectGmailRepliesForLeads(
  leads: AutoDiscoveredLead[],
  myEmail: string
): Promise<DetectedGmailReply[]> {
  const token = requireToken();
  const normalizedMe = myEmail.trim().toLowerCase();

  const candidates = leads
    .filter(
      (l) =>
        (l.outreachStatus === 'sent' || Boolean(l.gmailThreadId)) &&
        l.outreachStatus !== 'replied' &&
        Boolean(l.email || l.gmailThreadId)
    )
    .slice(0, 15);

  const detected: DetectedGmailReply[] = [];

  for (const lead of candidates) {
    try {
      // 1. Prefer exact Gmail thread inspection when threadId is known
      if (lead.gmailThreadId) {
        const res = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/threads/${encodeURIComponent(
            lead.gmailThreadId
          )}?format=metadata&metadataHeaders=From&metadataHeaders=Date`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.status === 401 || res.status === 403) {
          throw new Error(
            'تحتاج لإعادة ربط حساب Google لمنح صلاحية قراءة ردود Gmail.'
          );
        }
        if (res.ok) {
          const thread = await res.json();
          const messages = Array.isArray(thread?.messages) ? thread.messages : [];
          // Look for any message NOT from myEmail
          for (let i = messages.length - 1; i >= 0; i--) {
            const msg = messages[i];
            const headers: Array<{ name?: string; value?: string }> =
              msg?.payload?.headers || [];
            const fromHeader =
              headers.find((h) => h.name?.toLowerCase() === 'from')?.value || '';
            const dateHeader =
              headers.find((h) => h.name?.toLowerCase() === 'date')?.value || '';
            if (fromHeader && !fromHeader.toLowerCase().includes(normalizedMe)) {
              detected.push({
                leadId: lead.id,
                businessName: lead.businessName,
                fromEmail: lead.email || fromHeader,
                threadId: lead.gmailThreadId,
                snippet: String(msg.snippet || 'تم استلام رد من العميل عبر Gmail.'),
                replyDate: dateHeader
                  ? new Date(dateHeader).toISOString()
                  : new Date().toISOString(),
              });
              break;
            }
          }
          continue;
        }
      }

      // 2. Fallback: search inbox messages from the prospect's email address
      if (lead.email) {
        const query = encodeURIComponent(`from:${lead.email}`);
        const listRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${query}&maxResults=1`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (listRes.status === 401 || listRes.status === 403) {
          throw new Error(
            'تحتاج لإعادة ربط حساب Google لمنح صلاحية قراءة ردود Gmail.'
          );
        }
        if (!listRes.ok) continue;
        const listData = await listRes.json();
        const firstMsgId = listData?.messages?.[0]?.id;
        if (!firstMsgId) continue;

        const msgRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(
            firstMsgId
          )}?format=metadata&metadataHeaders=From&metadataHeaders=Date`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!msgRes.ok) continue;
        const msgData = await msgRes.json();
        const headers: Array<{ name?: string; value?: string }> =
          msgData?.payload?.headers || [];
        const dateHeader =
          headers.find((h) => h.name?.toLowerCase() === 'date')?.value || '';
        detected.push({
          leadId: lead.id,
          businessName: lead.businessName,
          fromEmail: lead.email,
          threadId: msgData.threadId,
          snippet: String(msgData.snippet || 'تم استلام رد من العميل عبر Gmail.'),
          replyDate: dateHeader
            ? new Date(dateHeader).toISOString()
            : new Date().toISOString(),
        });
      }
    } catch (err) {
      if (err instanceof Error && err.message.includes('إعادة ربط')) {
        throw err;
      }
      // Continue checking remaining leads
    }
  }

  return detected;
}

/**
 * Automation #3: Create a real Google Calendar event + Google Meet link.
 * MUST ONLY be called after explicit user confirmation in the UI.
 */
export async function createGoogleCalendarMeeting(
  booking: MeetingBookingRequest
): Promise<{
  eventId: string;
  htmlLink?: string;
  meetLink?: string;
}> {
  const token = requireToken();

  const startLocal = new Date(`${booking.preferredDate}T${booking.preferredTime}:00`);
  if (Number.isNaN(startLocal.getTime())) {
    throw new Error('تاريخ أو وقت الاجتماع غير صالح.');
  }
  const endLocal = new Date(startLocal.getTime() + 20 * 60 * 1000); // 20-minute discovery call

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Africa/Cairo';
  const requestId = `swiftmind-${booking.id}-${Date.now()}`;

  const payload = {
    summary: `مكالمة استشارة ونمو رقمي — ${booking.businessName}`,
    description: [
      `عميل: ${booking.contactName} (${booking.businessName})`,
      `البريد الإلكتروني: ${booking.contactEmail}`,
      booking.contactPhone ? `الهاتف: ${booking.contactPhone}` : '',
      booking.notes ? `ملاحظات العميل: ${booking.notes}` : '',
      'تم جدولة المكالمة تلقائياً عبر نظام سويفت مايند.',
    ]
      .filter(Boolean)
      .join('\n'),
    start: {
      dateTime: startLocal.toISOString(),
      timeZone,
    },
    end: {
      dateTime: endLocal.toISOString(),
      timeZone,
    },
    attendees: [
      {
        email: booking.contactEmail,
        displayName: booking.contactName,
      },
    ],
    conferenceData: {
      createRequest: {
        requestId,
        conferenceSolutionKey: { type: 'hangoutsMeet' },
      },
    },
  };

  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1&sendUpdates=all',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }
  );

  if (res.status === 401 || res.status === 403) {
    throw new Error(
      'تحتاج لإعادة ربط حساب Google لمنح صلاحية إنشاء مواعيد Google Calendar.'
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error?.message || `فشل إنشاء الموعد على Google Calendar (${res.status})`);
  }

  const meetLink =
    data.hangoutLink ||
    data.conferenceData?.entryPoints?.find((ep: { entryPointType?: string; uri?: string }) => ep.entryPointType === 'video')?.uri;

  return {
    eventId: String(data.id || ''),
    htmlLink: typeof data.htmlLink === 'string' ? data.htmlLink : undefined,
    meetLink: typeof meetLink === 'string' ? meetLink : undefined,
  };
}

/**
 * Automation #5: Create or update a real Google Sheets CRM tracker.
 * Dynamically reads the actual first sheet tab title (never hardcoding "Sheet1").
 * MUST ONLY be called after explicit user confirmation in the UI.
 */
export async function syncLeadsToGoogleSheets(params: {
  existingSheetId?: string;
  leads: AutoDiscoveredLead[];
  bookings: MeetingBookingRequest[];
  originUrl: string;
}): Promise<{
  spreadsheetId: string;
  spreadsheetUrl: string;
  rowsWritten: number;
}> {
  const token = requireToken();
  let spreadsheetId = params.existingSheetId?.trim() || '';
  let spreadsheetUrl = '';
  let sheetTitle = '';

  if (spreadsheetId) {
    // Verify existing spreadsheet and fetch actual first tab name dynamically
    const metaRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
        spreadsheetId
      )}?fields=spreadsheetId,spreadsheetUrl,sheets.properties.title`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    if (metaRes.status === 401 || metaRes.status === 403) {
      throw new Error(
        'تحتاج لإعادة ربط حساب Google لمنح صلاحية Google Sheets.'
      );
    }
    if (metaRes.ok) {
      const meta = await metaRes.json();
      spreadsheetUrl = String(meta.spreadsheetUrl || '');
      sheetTitle = String(meta.sheets?.[0]?.properties?.title || '');
    } else {
      // Sheet was deleted or inaccessible — create a fresh spreadsheet
      spreadsheetId = '';
    }
  }

  if (!spreadsheetId) {
    const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        properties: {
          title: `Swift Mind Auto-Pilot CRM (${new Date().toISOString().slice(0, 10)})`,
        },
      }),
    });

    if (createRes.status === 401 || createRes.status === 403) {
      throw new Error(
        'تحتاج لإعادة ربط حساب Google لمنح صلاحية إنشاء وتحديث Google Sheets.'
      );
    }

    const created = await createRes.json().catch(() => ({}));
    if (!createRes.ok || !created.spreadsheetId) {
      throw new Error(
        created?.error?.message || `فشل إنشاء ملف Google Sheets (${createRes.status})`
      );
    }

    spreadsheetId = String(created.spreadsheetId);
    spreadsheetUrl = String(
      created.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}`
    );
    sheetTitle = String(created.sheets?.[0]?.properties?.title || '');
  }

  if (!sheetTitle) {
    throw new Error('تعذر قراءة اسم الورقة الأولى في ملف Google Sheets.');
  }

  const bookingByLead: Record<string, MeetingBookingRequest> = {};
  for (const b of params.bookings) {
    if (b.leadId && !bookingByLead[b.leadId]) {
      bookingByLead[b.leadId] = b;
    }
  }

  const headers = [
    'اسم الشركة',
    'النشاط',
    'المدينة',
    'الموقع الإلكتروني',
    'البريد الإلكتروني',
    'تقييم الجاهزية',
    'مرات فتح التقرير',
    'حالة التواصل',
    'آخر رد / ملاحظة',
    'حالة الاجتماع',
    'رابط تقرير الفحص',
    'رابط عرض السعر',
  ];

  const rows = params.leads.map((l) => {
    const booking = bookingByLead[l.id];
    const reportLink = l.auditReportId
      ? `${params.originUrl}/?page=audit_report&id=${encodeURIComponent(l.auditReportId)}`
      : '';
    const proposalLink = l.proposalId
      ? `${params.originUrl}/?page=proposal&id=${encodeURIComponent(l.proposalId)}`
      : '';

    const statusLabel =
      l.outreachStatus === 'replied'
        ? 'ردّ العميل'
        : l.outreachStatus === 'sent'
        ? 'تم الإرسال عبر Gmail'
        : l.outreachStatus === 'copied'
        ? 'تم النسخ'
        : 'جديد';

    const meetingLabel = booking
      ? booking.status === 'scheduled'
        ? `مجدول (${booking.preferredDate} ${booking.preferredTime})`
        : `طلب موعد (${booking.preferredDate} ${booking.preferredTime})`
      : '—';

    return [
      l.businessName,
      l.category,
      `${l.city} - ${l.country}`,
      l.websiteUrl || '',
      l.email || '',
      typeof l.healthScore === 'number' ? `${l.healthScore}/100` : 'غير مفحوص',
      String(l.reportOpenCount || 0),
      statusLabel,
      l.lastReplySnippet || l.notes || '',
      meetingLabel,
      reportLink,
      proposalLink,
    ];
  });

  const escapedTitle = sheetTitle.replace(/'/g, "''");
  const range = `'${escapedTitle}'!A1:L${rows.length + 1}`;

  // Clear old content first so removed leads don't linger
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(`'${escapedTitle}'!A1:L1000`)}:clear`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const updateRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range,
        majorDimension: 'ROWS',
        values: [headers, ...rows],
      }),
    }
  );

  const updateData = await updateRes.json().catch(() => ({}));
  if (!updateRes.ok) {
    throw new Error(
      updateData?.error?.message || `فشل تحديث بيانات Google Sheets (${updateRes.status})`
    );
  }

  return {
    spreadsheetId,
    spreadsheetUrl,
    rowsWritten: rows.length,
  };
}
