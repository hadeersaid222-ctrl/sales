import * as XLSX from 'xlsx';
import { ExcelScheduledClient, ReminderLeadTime } from '../types';

// Web Audio API Bell Chime - works offline, zero network dependency
export function playNotificationChime(): void {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Notes: C5 (523.25Hz), E5 (659.25Hz), G5 (783.99Hz)
    const tones = [523.25, 659.25, 783.99];
    const startTime = ctx.currentTime;

    tones.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime + i * 0.12);

      gain.gain.setValueAtTime(0, startTime + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.3, startTime + i * 0.12 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + i * 0.12 + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime + i * 0.12);
      osc.stop(startTime + i * 0.12 + 0.6);
    });
  } catch (err) {
    console.warn('Audio chime could not be played:', err);
  }
}

// Helper to calculate upcoming day of the week (e.g. "الثلاثاء" -> next Tuesday date)
export function getUpcomingDateForArabicDay(arabicDay: string): string {
  const dayMap: Record<string, number> = {
    'الأحد': 0,
    'الاحد': 0,
    'الإثنين': 1,
    'الاثنين': 1,
    'الثلاثاء': 2,
    'الأربعاء': 3,
    'الاربعاء': 3,
    'الخميس': 4,
    'الجمعة': 5,
    'السبت': 6
  };

  const targetDay = dayMap[arabicDay.trim()];
  const today = new Date();
  if (targetDay === undefined) {
    return today.toISOString().split('T')[0];
  }

  const currentDay = today.getDay();
  let diff = targetDay - currentDay;
  if (diff < 0) {
    diff += 7; // next week's day
  }
  const targetDate = new Date(today);
  targetDate.setDate(today.getDate() + diff);
  return targetDate.toISOString().split('T')[0];
}

// Helper to parse date string like "9/15" or "15/9" or "2026-09-15"
export function parseDateFromText(text: string): { date: string; dayName?: string } | null {
  if (!text) return null;

  // Check for month/day like 9/15 or 09/15
  const mdMatch = text.match(/(\d{1,2})[\/\-](\d{1,2})/);
  if (mdMatch) {
    const num1 = parseInt(mdMatch[1], 10);
    const num2 = parseInt(mdMatch[2], 10);
    const currentYear = new Date().getFullYear();

    let month = num1;
    let day = num2;
    // If num1 > 12, assume it's DD/MM
    if (num1 > 12 && num2 <= 12) {
      day = num1;
      month = num2;
    }

    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      const padM = String(month).padStart(2, '0');
      const padD = String(day).padStart(2, '0');
      return { date: `${currentYear}-${padM}-${padD}` };
    }
  }

  // Check for Arabic day mentions like "يوم الثلاثاء" or "يوم الاثنين"
  const dayMatch = text.match(/يوم\s+(الأحد|الاحد|الإثنين|الاثنين|الثلاثاء|الأربعاء|الاربعاء|الخميس|الجمعة|السبت)/);
  if (dayMatch) {
    const dayName = dayMatch[1];
    return {
      date: getUpcomingDateForArabicDay(dayName),
      dayName: dayName
    };
  }

  return null;
}

// Parse time like "الساعة 2", "الساعة 14:00", "2:00 م"
export function parseTimeFromText(text: string): string | undefined {
  if (!text) return undefined;
  
  const timeRegex = /الساعة\s*(\d{1,2})(?::(\d{2}))?\s*(صباحاً|مساءً|م|ص)?/i;
  const match = text.match(timeRegex);
  if (match) {
    let hour = parseInt(match[1], 10);
    const minute = match[2] ? match[2] : '00';
    const period = match[3] ? match[3].toLowerCase() : '';

    if ((period === 'مساءً' || period === 'م') && hour < 12) {
      hour += 12;
    } else if ((period === 'صباحاً' || period === 'ص') && hour === 12) {
      hour = 0;
    }
    return `${String(hour).padStart(2, '0')}:${minute}`;
  }

  const directTime = text.match(/(\d{1,2}):(\d{2})/);
  if (directTime) {
    return `${String(directTime[1]).padStart(2, '0')}:${directTime[2]}`;
  }

  return undefined;
}

// Detect action type from notes text
export function detectActionType(text: string): ExcelScheduledClient['actionType'] {
  const lower = text.toLowerCase();
  if (lower.includes('ميتنج') || lower.includes('اجتماع') || lower.includes('meeting') || lower.includes('zoom') || lower.includes('مقابلة')) {
    return 'meeting';
  }
  if (lower.includes('سيو') || lower.includes('seo') || lower.includes('تحليل موقع') || lower.includes('فحص الموقع')) {
    return 'seo_audit';
  }
  if (lower.includes('بلان') || lower.includes('سوشيال') || lower.includes('social') || lower.includes('خطة محتوى')) {
    return 'social_plan';
  }
  if (lower.includes('عرض سعر') || lower.includes('اوفر') || lower.includes('أوفر') || lower.includes('عرض السعر') || lower.includes('تكلفة')) {
    return 'offer_review';
  }
  return 'follow_up_call';
}

// Clean phone numbers
export function sanitizePhoneNumber(phoneRaw: string): string {
  if (!phoneRaw) return '';
  let cleaned = String(phoneRaw).trim();
  // Remove leading colons or spaces
  cleaned = cleaned.replace(/^[:\s]+/, '');
  // If starts with 20 without +, add +
  if (cleaned.startsWith('20') && !cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  } else if (cleaned.startsWith('01') && cleaned.length === 11) {
    cleaned = '+20' + cleaned.substring(1);
  }
  return cleaned;
}

// Parse an uploaded Excel / CSV file
export async function parseExcelFileForReminders(file: File): Promise<ExcelScheduledClient[]> {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const rows: (string | number)[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  const results: ExcelScheduledClient[] = [];
  const todayStr = new Date().toISOString().split('T')[0];

  let currentClientName = '';

  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const row = rows[rowIndex];
    if (!row || row.length === 0) continue;

    // Convert row cells to strings
    const cells = row.map(cell => (cell !== undefined && cell !== null ? String(cell).trim() : ''));
    if (cells.every(c => c === '')) continue;

    // Check if row has client website or account name (@MostafaRamadan.eg, cosmotrad.com, etc.)
    let clientNameOrWebsite = '';
    let phoneStr = '';
    let notes = '';
    let statusOrOffer = '';
    let followUpDay = '';

    // Search cells for patterns
    cells.forEach((cellVal) => {
      if (!cellVal) return;

      // Detect website or handle (@name or .com / .net / .eg)
      if (cellVal.startsWith('@') || cellVal.includes('.com') || cellVal.includes('.net') || cellVal.includes('.eg') || cellVal.includes('www.')) {
        clientNameOrWebsite = cellVal;
      }
      // Detect phone number (+20 or 010, 011, 012, 015)
      else if (cellVal.includes('+20') || cellVal.match(/01[0125]\d{8}/) || cellVal.startsWith(':+20')) {
        if (!phoneStr) {
          phoneStr = sanitizePhoneNumber(cellVal);
        }
      }
      // Detect notes with keywords
      else if (cellVal.includes('ميتنج') || cellVal.includes('متابعه') || cellVal.includes('متابعة') || cellVal.includes('سيو') || cellVal.includes('عرض') || cellVal.includes('اوفر')) {
        notes = cellVal;
      }
      // Detect status or offer sent
      else if (cellVal.includes('تم ارسال') || cellVal.includes('تكلفه') || cellVal.includes('مناسب')) {
        statusOrOffer = cellVal;
      }
      // Detect day column like "متابعه يوم الاثنين"
      else if (cellVal.includes('يوم الاثنين') || cellVal.includes('يوم الثلاثاء') || cellVal.includes('يوم الأحد')) {
        followUpDay = cellVal;
      }
    });

    // Fallback: If no clientName in this row, inherit from previous row if this row has phone or notes
    if (clientNameOrWebsite) {
      currentClientName = clientNameOrWebsite;
    } else if (currentClientName && (phoneStr || notes)) {
      clientNameOrWebsite = currentClientName;
    }

    // If still no phone found in dedicated pattern, check row indices like the user's sheet:
    // Col 0: website, Col 1: phone, Col 2: notes, Col 3: status, Col 4: day
    if (!phoneStr && cells[1] && (cells[1].includes('20') || cells[1].includes('01'))) {
      phoneStr = sanitizePhoneNumber(cells[1]);
    }
    if (!notes && cells[2]) {
      notes = cells[2];
    }
    if (!statusOrOffer && cells[3]) {
      statusOrOffer = cells[3];
    }
    if (!followUpDay && cells[4]) {
      followUpDay = cells[4];
    }

    // Only process if we have a phone number or meaningful notes
    if (!phoneStr && !notes && !clientNameOrWebsite) {
      continue;
    }

    // Extract Date & Time
    const combinedText = `${notes} ${statusOrOffer} ${followUpDay}`;
    const parsedDateInfo = parseDateFromText(combinedText);
    const parsedTime = parseTimeFromText(combinedText);
    const actionType = detectActionType(combinedText);

    // If no date found in text, default to upcoming Tuesday or today
    const scheduledDate = parsedDateInfo?.date || todayStr;
    const scheduledDayName = parsedDateInfo?.dayName || (combinedText.includes('الثلاثاء') ? 'الثلاثاء' : combinedText.includes('الاثنين') ? 'الاثنين' : undefined);

    const isUrgent = combinedText.includes('ميتنج') || combinedText.includes('متابعه يوم الثلاثاء') || combinedText.includes('عاجل') || combinedText.includes('9/15');

    results.push({
      id: `sched-${Date.now()}-${rowIndex}-${Math.random().toString(36).substring(2, 7)}`,
      clientNameOrWebsite: clientNameOrWebsite || (phoneStr ? `عميل ${phoneStr}` : `سجل شيت صف ${rowIndex + 1}`),
      phone: phoneStr || '+201000000000',
      meetingNotes: notes || 'متابعة وتواصل لعرض خدمات سويفت مايند',
      statusOrOffer: statusOrOffer || undefined,
      scheduledDate: scheduledDate,
      scheduledDayName: scheduledDayName,
      scheduledTime: parsedTime || (actionType === 'meeting' ? '14:00' : '12:00'),
      actionType: actionType,
      reminderNoticeLeadTime: '1_day_before',
      isCompleted: false,
      isUrgent: isUrgent,
      sourceSheetName: file.name,
      importedAt: new Date().toISOString()
    });
  }

  return results;
}

// Initial sample data matching the exact screenshot provided by the user
export const INITIAL_EXCEL_SCHEDULES: ExcelScheduledClient[] = [
  {
    id: 'sched-demo-1',
    clientNameOrWebsite: '@MostafaRamadan.eg',
    phone: '+20 10 50620402',
    secondaryPhone: '+20 10 67840249',
    meetingNotes: 'دخلت ميتنج وعرفت السعر والاوفر ومتابعه يوم الثلاثاء 9/15',
    statusOrOffer: 'تم ارسال عرض سعر الباقة المتكاملة وتحديد موعد الإغلاق',
    scheduledDate: '2026-09-15',
    scheduledDayName: 'الثلاثاء',
    scheduledTime: '14:00',
    actionType: 'meeting',
    reminderNoticeLeadTime: '1_day_before',
    isCompleted: false,
    isUrgent: true,
    sourceSheetName: 'شيت_متابعات_المبيعات_سويفت_مايند.xlsx',
    importedAt: '2026-09-13T07:30:00.000Z'
  },
  {
    id: 'sched-demo-2',
    clientNameOrWebsite: 'cosmotrad.com',
    phone: '+20 12 27584048',
    meetingNotes: 'تم ارسال تحليل السيو ومتابعه يوم الثلاثاء 9/15',
    statusOrOffer: 'تم ارسال الاوفر بالتكلفه هيشوف مناسب ولا لاء',
    scheduledDate: '2026-09-15',
    scheduledDayName: 'الثلاثاء',
    scheduledTime: '15:30',
    actionType: 'seo_audit',
    reminderNoticeLeadTime: '1_day_before',
    isCompleted: false,
    isUrgent: true,
    sourceSheetName: 'شيت_متابعات_المبيعات_سويفت_مايند.xlsx',
    importedAt: '2026-09-13T07:30:00.000Z'
  },
  {
    id: 'sched-demo-3',
    clientNameOrWebsite: 'www.swiftjetaviation.com',
    phone: '+20 10 22188661',
    meetingNotes: 'تم ارسال تحليل السيو ومتابعه يوم الثلاثاء 9/15',
    statusOrOffer: 'تم ارسال الاوفر بالتكلفه وسيو الطيران الفاخر',
    scheduledDate: '2026-09-15',
    scheduledDayName: 'الثلاثاء',
    scheduledTime: '13:00',
    actionType: 'seo_audit',
    reminderNoticeLeadTime: '2_hours_before',
    isCompleted: false,
    isUrgent: true,
    sourceSheetName: 'شيت_متابعات_المبيعات_سويفت_مايند.xlsx',
    importedAt: '2026-09-13T07:30:00.000Z'
  },
  {
    id: 'sched-demo-4',
    clientNameOrWebsite: '@MohamedElmosalamy',
    phone: '+20 10 00637558',
    secondaryPhone: '+20 12 70590826',
    meetingNotes: 'هيتم عرض بلان سوشيال ميديا لان معندهاش قابليه لعمل موقع - ميتنج ومتابعة يوم الاثنين',
    statusOrOffer: 'تجهيز باقة إدارة محتوى سوشيال ميديا ريلز وبوستات',
    scheduledDate: '2026-09-14',
    scheduledDayName: 'الاثنين',
    scheduledTime: '14:00',
    actionType: 'social_plan',
    reminderNoticeLeadTime: '1_hour_before',
    isCompleted: false,
    isUrgent: true,
    sourceSheetName: 'شيت_متابعات_المبيعات_سويفت_مايند.xlsx',
    importedAt: '2026-09-13T07:30:00.000Z'
  },
  {
    id: 'sched-demo-5',
    clientNameOrWebsite: 'Www.bedayaegypt.net',
    phone: '+20 12 27316913',
    secondaryPhone: '+20 12 10742358',
    meetingNotes: 'تم ارسال تحليل الموقع 9/12 ومتابعة التكلفة والخدمات',
    statusOrOffer: 'تم تجهيز عرض سعر تطوير وبرمجة متجر إلكتروني وسيو',
    scheduledDate: '2026-09-13',
    scheduledDayName: 'الأحد',
    scheduledTime: '16:00',
    actionType: 'offer_review',
    reminderNoticeLeadTime: '1_day_before',
    isCompleted: false,
    isUrgent: false,
    sourceSheetName: 'شيت_متابعات_المبيعات_سويفت_مايند.xlsx',
    importedAt: '2026-09-13T07:30:00.000Z'
  },
  {
    id: 'sched-demo-6',
    clientNameOrWebsite: '+20 10 92696638',
    phone: '+20 10 92696638',
    meetingNotes: 'عرض موقع + سيو + اعلانات - تم ارسال عرض سعر 9/13 ومتابعة اليوم',
    statusOrOffer: 'تم ارسال عرض سعر 9/13',
    scheduledDate: '2026-09-13',
    scheduledDayName: 'الأحد',
    scheduledTime: '17:00',
    actionType: 'meeting',
    reminderNoticeLeadTime: '1_hour_before',
    isCompleted: false,
    isUrgent: true,
    sourceSheetName: 'شيت_متابعات_المبيعات_سويفت_مايند.xlsx',
    importedAt: '2026-09-13T07:30:00.000Z'
  },
  {
    id: 'sched-demo-7',
    clientNameOrWebsite: '@robizkali',
    phone: '+20 15 53405223',
    secondaryPhone: '+20 12 21759679',
    meetingNotes: 'تم تقديم عرض الموقع مجانا مع باقة السيو - متابعة الاتفاق النهائي',
    statusOrOffer: 'باقة سيو نصف سنوية مع موقع تعريفي مجاناً',
    scheduledDate: '2026-09-16',
    scheduledDayName: 'الأربعاء',
    scheduledTime: '12:30',
    actionType: 'offer_review',
    reminderNoticeLeadTime: '1_day_before',
    isCompleted: false,
    isUrgent: false,
    sourceSheetName: 'شيت_متابعات_المبيعات_سويفت_مايند.xlsx',
    importedAt: '2026-09-13T07:30:00.000Z'
  }
];

// Export reminders to Excel (.xlsx) file
export function exportRemindersToExcel(clients: ExcelScheduledClient[], customFileName?: string): void {
  const headers = [
    'م',
    'اسم العميل / الموقع / الحساب',
    'رقم الهاتف الأساسي',
    'الهاتف البديل',
    'الملاحظات وتفاصيل المتابعة والميتنج',
    'حالة العرض / الأوفر',
    'تاريخ المتابعة',
    'اليوم',
    'وقت الميتنج / الاتصال',
    'نوع الإجراء',
    'توقيت التذكير المفضل',
    'حالة الإنجاز',
    'نتيجة المكالمة / الميتنج',
    'شيت المصدر'
  ];

  const actionLabels: Record<string, string> = {
    meeting: 'اجتماع / ميتنج',
    follow_up_call: 'مكالمة متابعة',
    offer_review: 'متابعة عرض سعر وأوفر',
    seo_audit: 'تحليل سيو وموقع',
    social_plan: 'خطة سوشيال ميديا'
  };

  const reminderLabels: Record<ReminderLeadTime, string> = {
    '1_day_before': 'قبل الموعد بيوم',
    '2_hours_before': 'قبل الموعد بساعتين',
    '1_hour_before': 'قبل الموعد بساعة',
    '15_min_before': 'قبل الموعد بـ 15 دقيقة',
    'same_day_morning': 'في صباح نفس اليوم (9 ص)'
  };

  const rows = clients.map((c, idx) => [
    idx + 1,
    c.clientNameOrWebsite,
    c.phone,
    c.secondaryPhone || '-',
    c.meetingNotes,
    c.statusOrOffer || '-',
    c.scheduledDate,
    c.scheduledDayName || '-',
    c.scheduledTime || '-',
    actionLabels[c.actionType] || c.actionType,
    reminderLabels[c.reminderNoticeLeadTime] || c.reminderNoticeLeadTime,
    c.isCompleted ? 'تم الإنجاز ✅' : 'قيد الانتظار ⏳',
    c.completedOutcome || '-',
    c.sourceSheetName || 'شيت إكسيل'
  ]);

  const sheetData = [headers, ...rows];
  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 28 },
    { wch: 18 },
    { wch: 18 },
    { wch: 45 },
    { wch: 35 },
    { wch: 14 },
    { wch: 12 },
    { wch: 14 },
    { wch: 20 },
    { wch: 22 },
    { wch: 14 },
    { wch: 30 },
    { wch: 25 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'متابعات ومواعيد العملاء');

  const fileName = customFileName || `متابعات_شيتات_الاكسيل_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}
