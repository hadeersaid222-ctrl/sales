import React, { useState, useEffect, useMemo } from 'react';
import { 
  FileSpreadsheet, 
  Upload, 
  CalendarClock, 
  Clock, 
  Phone, 
  MessageSquare, 
  Check, 
  Copy, 
  ExternalLink, 
  AlertTriangle, 
  Bell, 
  BellRing, 
  Search, 
  Plus, 
  Download, 
  CheckCircle2, 
  Calendar, 
  X, 
  Filter, 
  Sparkles, 
  Volume2, 
  Trash2, 
  Edit3, 
  UserCheck, 
  Building2, 
  Briefcase, 
  RefreshCw,
  ArrowRight,
  Send,
  SlidersHorizontal,
  Table as TableIcon,
  LayoutGrid
} from 'lucide-react';
import { ExcelScheduledClient, Lead, ReminderLeadTime } from '../../types';
import { 
  parseExcelFileForReminders, 
  INITIAL_EXCEL_SCHEDULES, 
  playNotificationChime, 
  exportRemindersToExcel,
  getUpcomingDateForArabicDay
} from '../../utils/excelReminderParser';
import { validateAndFormatPhone } from '../../utils/helpers';

interface ExcelFollowUpRemindersViewProps {
  onImportLeads?: (leads: Lead[]) => void;
  leads?: Lead[];
}

export const ExcelFollowUpRemindersView: React.FC<ExcelFollowUpRemindersViewProps> = ({
  onImportLeads,
  leads = []
}) => {
  // Local storage state for scheduled clients
  const [scheduledClients, setScheduledClients] = useState<ExcelScheduledClient[]>(() => {
    try {
      const saved = localStorage.getItem('swiftmind_excel_reminders');
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading saved reminders:', e);
    }
    return INITIAL_EXCEL_SCHEDULES;
  });

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('swiftmind_excel_reminders', JSON.stringify(scheduledClients));
    } catch (e) {
      console.error('Error saving reminders:', e);
    }
  }, [scheduledClients]);

  // Sync with global system reset
  useEffect(() => {
    const handleResetSync = () => {
      try {
        const saved = localStorage.getItem('swiftmind_excel_reminders');
        if (saved !== null) {
          setScheduledClients(JSON.parse(saved));
        } else {
          setScheduledClients([]);
        }
      } catch (e) {
        setScheduledClients([]);
      }
    };
    window.addEventListener('swiftmind_data_reset', handleResetSync);
    return () => window.removeEventListener('swiftmind_data_reset', handleResetSync);
  }, []);

  // View state
  const [activeTab, setActiveTab] = useState<'today' | 'tomorrow' | 'upcoming' | 'overdue' | 'all' | 'completed'>('today');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionTypeFilter, setActionTypeFilter] = useState<string>('all');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ExcelScheduledClient | null>(null);
  const [completedModalClient, setCompletedModalClient] = useState<ExcelScheduledClient | null>(null);
  const [completionOutcome, setCompletionOutcome] = useState('');
  const [whatsAppModalClient, setWhatsAppModalClient] = useState<ExcelScheduledClient | null>(null);
  const [customWhatsAppMsg, setCustomWhatsAppMsg] = useState('');

  // Notification status
  const [browserNotifPermission, setBrowserNotifPermission] = useState<NotificationPermission>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'default';
  });

  // Today & Tomorrow strings in ISO YYYY-MM-DD
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const tomorrowStr = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  }, []);

  // Request browser notification permission
  const handleRequestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      try {
        const perm = await Notification.requestPermission();
        setBrowserNotifPermission(perm);
        if (perm === 'granted') {
          playNotificationChime();
          new Notification('تم تفعيل منبه الميتنجات والمتابعات بنجاح 🔔', {
            body: 'سويفت مايند: سيتم إرسال إشعارات فورية لكل ميتنج ومكالمة قبلها بيوم أو ساعة.',
            icon: '/icon.png'
          });
        }
      } catch (err) {
        console.error('Notification error:', err);
      }
    }
  };

  // Play test sound
  const handleTestSound = () => {
    playNotificationChime();
    setUploadNotice('🔊 تم تشغيل نغمة التنبيه الخاصة بالميتنجات بنجاح!');
    setTimeout(() => setUploadNotice(null), 3000);
  };

  // File upload handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];

    setIsUploading(true);
    try {
      const parsedItems = await parseExcelFileForReminders(file);
      if (parsedItems.length === 0) {
        setUploadNotice('لم يتم العثور على سجلات صالحة في الملف، تأكد من وجود أرقام أو ملاحظات.');
      } else {
        setScheduledClients(prev => [...parsedItems, ...prev]);
        playNotificationChime();
        setUploadNotice(`تم استخراج وتجهيز ${parsedItems.length} عميل وموعد متابعة بنجاح من شيت: ${file.name}`);
      }
    } catch (err) {
      console.error('Error parsing excel:', err);
      setUploadNotice('حدث خطأ أثناء قراءة ملف الإكسيل. يرجى التأكد من صحة الملف.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // Copy phone helper
  const handleCopyPhone = (client: ExcelScheduledClient) => {
    navigator.clipboard.writeText(client.phone);
    setCopiedId(client.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Categorize clients
  const { todayList, tomorrowList, upcomingList, overdueList, completedList } = useMemo(() => {
    const today: ExcelScheduledClient[] = [];
    const tomorrow: ExcelScheduledClient[] = [];
    const upcoming: ExcelScheduledClient[] = [];
    const overdue: ExcelScheduledClient[] = [];
    const completed: ExcelScheduledClient[] = [];

    scheduledClients.forEach(c => {
      if (c.isCompleted) {
        completed.push(c);
        return;
      }

      if (c.scheduledDate === todayStr) {
        today.push(c);
      } else if (c.scheduledDate === tomorrowStr) {
        tomorrow.push(c);
      } else if (c.scheduledDate > tomorrowStr) {
        upcoming.push(c);
      } else if (c.scheduledDate < todayStr) {
        overdue.push(c);
      } else {
        upcoming.push(c);
      }
    });

    return {
      todayList: today,
      tomorrowList: tomorrow,
      upcomingList: upcoming,
      overdueList: overdue,
      completedList: completed
    };
  }, [scheduledClients, todayStr, tomorrowStr]);

  // Filtered by active tab, search, and action type
  const displayedClients = useMemo(() => {
    let list: ExcelScheduledClient[] = [];

    switch (activeTab) {
      case 'today':
        list = todayList;
        break;
      case 'tomorrow':
        list = tomorrowList;
        break;
      case 'upcoming':
        list = upcomingList;
        break;
      case 'overdue':
        list = overdueList;
        break;
      case 'completed':
        list = completedList;
        break;
      case 'all':
      default:
        list = scheduledClients;
        break;
    }

    return list.filter(c => {
      const matchSearch = 
        c.clientNameOrWebsite.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery) ||
        c.meetingNotes.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.statusOrOffer && c.statusOrOffer.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchAction = actionTypeFilter === 'all' || c.actionType === actionTypeFilter;

      return matchSearch && matchAction;
    });
  }, [activeTab, todayList, tomorrowList, upcomingList, overdueList, completedList, scheduledClients, searchQuery, actionTypeFilter]);

  // Delete client
  const handleDeleteClient = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الموعد من الشيت؟')) {
      setScheduledClients(prev => prev.filter(c => c.id !== id));
    }
  };

  // Mark completed
  const handleConfirmComplete = () => {
    if (!completedModalClient) return;
    setScheduledClients(prev => prev.map(c => {
      if (c.id === completedModalClient.id) {
        return {
          ...c,
          isCompleted: true,
          completedAt: new Date().toISOString(),
          completedOutcome: completionOutcome || 'تمت المكالمة والمتابعة بنجاح'
        };
      }
      return c;
    }));
    setCompletedModalClient(null);
    setCompletionOutcome('');
  };

  // Reopen completed
  const handleReopenClient = (id: string) => {
    setScheduledClients(prev => prev.map(c => {
      if (c.id === id) {
        return {
          ...c,
          isCompleted: false,
          completedAt: undefined,
          completedOutcome: undefined
        };
      }
      return c;
    }));
  };

  // Open WhatsApp Modal
  const handleOpenWhatsApp = (client: ExcelScheduledClient) => {
    const isMeeting = client.actionType === 'meeting';
    const dayLabel = client.scheduledDayName ? `يوم ${client.scheduledDayName}` : client.scheduledDate;
    const timeLabel = client.scheduledTime ? `الساعة ${client.scheduledTime}` : '';

    const defaultMsg = `أهلاً بحضرتك يا فندم بخصوص ${client.clientNameOrWebsite}،
مع حضرتك فريق سويفت مايند للتسويق الرقمي وتطوير المواقع وخدمات SEO & GEO.
بخصوص ${client.meetingNotes}..
أود التأكيد مع حضرتك على الموعد المحدد ${dayLabel} ${timeLabel}.
هل الموعد ما زال مناسباً لحضرتك؟`;

    setWhatsAppModalClient(client);
    setCustomWhatsAppMsg(defaultMsg);
  };

  // Send WhatsApp
  const handleSendWhatsApp = () => {
    if (!whatsAppModalClient) return;
    const validated = validateAndFormatPhone(whatsAppModalClient.phone);
    const cleanPhone = validated.cleanDigits || whatsAppModalClient.phone.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(customWhatsAppMsg)}`;
    window.open(url, '_blank');
    setWhatsAppModalClient(null);
  };

  // Import single client to CRM
  const handleImportToCRM = (client: ExcelScheduledClient) => {
    if (!onImportLeads) return;

    const newLead: Lead = {
      id: `lead-excel-${Date.now()}`,
      name: client.clientNameOrWebsite,
      phone: client.phone,
      email: '',
      gender: 'other',
      location: 'مصر',
      governorate: 'القاهرة',
      work: client.clientNameOrWebsite,
      source: 'csv_import',
      status: client.actionType === 'meeting' ? 'meeting_scheduled' : 'contacted',
      leadScore: client.isUrgent ? 95 : 80,
      qualityTier: client.isUrgent ? 'hot' : 'warm',
      interest: client.meetingNotes,
      createdAt: client.importedAt || new Date().toISOString(),
      lastActivityDate: new Date().toISOString().split('T')[0],
      dealValue: client.actionType === 'meeting' ? 35000 : 20000,
      consentOptIn: true,
      notes: [
        {
          id: `note-${Date.now()}`,
          author: 'شيت الإكسيل',
          text: `تم استيراد العميل من شيت المتابعات. الملاحظة: ${client.meetingNotes} - الموعد: ${client.scheduledDate} ${client.scheduledTime || ''}`,
          createdAt: new Date().toISOString(),
          tag: 'متابعة شيت'
        }
      ]
    };

    onImportLeads([newLead]);
    setUploadNotice(`تم استيراد "${client.clientNameOrWebsite}" إلى نظام الـ CRM الرئيسي بنجاح!`);
    setTimeout(() => setUploadNotice(null), 3000);
  };

  // Reset to default demo data
  const handleResetToDemo = () => {
    if (confirm('هل تريد استعادة بيانات الشيت التجريبي المأخوذة من صورة شيت المتابعات؟')) {
      setScheduledClients(INITIAL_EXCEL_SCHEDULES);
      playNotificationChime();
      setUploadNotice('تمت استعادة شيت المتابعات النموذجي بنجاح!');
      setTimeout(() => setUploadNotice(null), 3000);
    }
  };

  // Clear all schedules in the sheet
  const handleClearAllSchedules = () => {
    if (confirm('هل أنت متأكد من تفريغ كافة مواعيد وتنبيهات شيت الإكسيل؟\nسيتم مسح جميع المواعيد المسجلة في الشيت لتبدأ برفع شيت إكسيل خاص بك.')) {
      setScheduledClients([]);
      try {
        localStorage.setItem('swiftmind_excel_reminders', JSON.stringify([]));
      } catch (e) {
        console.error(e);
      }
      window.dispatchEvent(new Event('swiftmind_data_reset'));
      setUploadNotice('تم تفريغ شيت المواعيد بالكامل بنجاح! يمكنك الآن رفع شيت إكسيل جديد نظيف.');
      setTimeout(() => setUploadNotice(null), 3500);
    }
  };

  // Export updated sheet to Excel
  const handleExportExcel = () => {
    exportRemindersToExcel(scheduledClients);
    setUploadNotice('تم تصدير شيت المتابعات المحدث بصيغة Excel (.xlsx) بنجاح!');
    setTimeout(() => setUploadNotice(null), 3000);
  };

  // Action badge colors
  const getActionBadge = (actionType: ExcelScheduledClient['actionType']) => {
    switch (actionType) {
      case 'meeting':
        return { label: 'ميتنج واجتماع 🤝', bg: 'bg-rose-500/15 text-rose-300 border-rose-500/30' };
      case 'seo_audit':
        return { label: 'تحليل سيو وموقع 🔍', bg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' };
      case 'social_plan':
        return { label: 'خطة سوشيال ميديا 📱', bg: 'bg-purple-500/15 text-purple-300 border-purple-500/30' };
      case 'offer_review':
        return { label: 'عرض سعر وأوفر 💼', bg: 'bg-amber-500/15 text-amber-300 border-amber-500/30' };
      case 'follow_up_call':
      default:
        return { label: 'مكالمة متابعة 📞', bg: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' };
    }
  };

  // Reminder lead time label
  const getReminderLeadTimeLabel = (leadTime: ReminderLeadTime) => {
    switch (leadTime) {
      case '1_day_before':
        return 'قبل الموعد بيوم';
      case '2_hours_before':
        return 'قبل الموعد بساعتين';
      case '1_hour_before':
        return 'قبل الموعد بساعة';
      case '15_min_before':
        return 'قبل الموعد بـ 15 دقيقة';
      case 'same_day_morning':
        return 'صباح نفس اليوم (9:00 ص)';
      default:
        return 'قبل الموعد بساعة';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-[#0d1424] via-[#101c2e] to-[#0f1017] border-2 border-cyan-500/30 p-5 sm:p-6 rounded-3xl shadow-2xl relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4 z-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-[0_0_25px_rgba(6,182,212,0.4)] shrink-0">
            <CalendarClock className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-xl font-black text-white">
                متابعات ومواعيد شيتات الإكسيل (Excel Follow-up & Meetings)
              </h1>
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black flex items-center gap-1 shadow-sm">
                <BellRing className="w-3 h-3 text-emerald-400 animate-bounce" />
                <span>منبه ذكي نشط</span>
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              ارفع شيت إكسيل متابعات المبيعات الخاص بك، وسيتعرف النظام تلقائياً على أرقام الهواتف والمواعيد (مثل: <span className="text-cyan-300 font-bold">متابعة يوم الثلاثاء 9/15 الساعة 2</span>)، مع إشعارات وتنبيهات صوتية ذكية قبل الموعد بيوم أو ساعة لتذكيرك بالعميل والميتنج فوراً.
            </p>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 z-10 shrink-0">
          {/* File Upload Button */}
          <label className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-black font-black text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)] cursor-pointer transition-all hover:scale-102">
            <Upload className="w-4 h-4 text-black" />
            <span>{isUploading ? 'جارٍ قراءة الشيت...' : 'رفع شيت إكسيل جديد (.xlsx)'}</span>
            <input 
              type="file" 
              accept=".xlsx, .xls, .csv" 
              onChange={handleFileUpload} 
              className="hidden" 
              disabled={isUploading}
            />
          </label>

          {/* Add Manual Button */}
          <button
            onClick={() => {
              setEditingClient(null);
              setIsAddModalOpen(true);
            }}
            className="px-3.5 py-2.5 rounded-2xl bg-[#181a28] hover:bg-[#222438] text-white border border-white/[0.1] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Plus className="w-4 h-4 text-cyan-400" />
            <span>+ موعد يدوي</span>
          </button>

          {/* Test Chime Sound */}
          <button
            onClick={handleTestSound}
            className="p-2.5 rounded-2xl bg-[#181a28] hover:bg-[#222438] text-amber-300 border border-white/[0.1] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            title="اختبار نغمة التنبيه الصوتية"
          >
            <Volume2 className="w-4 h-4" />
          </button>

          {/* Browser Notification Toggle */}
          {browserNotifPermission !== 'granted' && (
            <button
              onClick={handleRequestNotificationPermission}
              className="px-3 py-2.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Bell className="w-3.5 h-3.5 animate-pulse" />
              <span>تفعيل إشعارات الويندوز</span>
            </button>
          )}

          {/* Export to Excel */}
          <button
            onClick={handleExportExcel}
            className="p-2.5 rounded-2xl bg-[#181a28] hover:bg-[#222438] text-emerald-400 border border-white/[0.1] font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            title="تصدير الشيت الحالي كملف إكسيل (.xlsx)"
          >
            <FileSpreadsheet className="w-4 h-4" />
          </button>

          {/* Clear / Empty Sheet */}
          <button
            onClick={handleClearAllSchedules}
            className="px-3 py-2.5 rounded-2xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 hover:text-white border border-rose-500/30 hover:border-rose-500/50 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
            title="تفريغ كافة المواعيد في الشيت للبدء بشيت جديد نظيف"
          >
            <Trash2 className="w-4 h-4 text-rose-400" />
            <span>تفريغ الشيت</span>
          </button>
        </div>
      </div>

      {/* Upload Notification / Success Toast */}
      {uploadNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-between gap-2 animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{uploadNotice}</span>
          </div>
          <button onClick={() => setUploadNotice(null)} className="text-emerald-400 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* TODAY & TOMORROW URGENT ALERT BANNER */}
      {(todayList.length > 0 || tomorrowList.length > 0) && (
        <div className="bg-gradient-to-r from-rose-950/40 via-[#181018] to-amber-950/30 border-2 border-rose-500/40 rounded-3xl p-5 shadow-2xl space-y-3 animate-fadeIn">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.3)]">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-2">
                  <span>منبه المواعيد والميتنجات العاجلة</span>
                  <span className="px-2 py-0.2 rounded-full bg-rose-500/30 text-rose-200 text-[10px] font-mono font-bold">
                    اليوم ({todayList.length}) • غداً ({tomorrowList.length})
                  </span>
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  لديك مواعيد وميتنجات مجدولة تتطلب التواصل الآن أو التذكير المسبق لضمان إغلاق الصفقات.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setActiveTab('today')}
                className="px-3.5 py-1.5 rounded-xl bg-rose-500 text-black font-black text-xs cursor-pointer shadow hover:bg-rose-400 transition-colors"
              >
                عرض عملاء اليوم ({todayList.length})
              </button>
              <button
                onClick={() => setActiveTab('tomorrow')}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold text-xs cursor-pointer hover:bg-amber-500/30 transition-colors"
              >
                عرض غداً ({tomorrowList.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tabs & Filters Console */}
      <div className="bg-[#0f1017] border border-white/[0.08] p-4 sm:p-5 rounded-3xl space-y-4 shadow-xl">
        {/* Time Tabs Row */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Today */}
            <button
              onClick={() => setActiveTab('today')}
              className={`px-3.5 py-2 rounded-2xl font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'today'
                  ? 'bg-rose-500 text-black shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                  : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>مواعيد اليوم ({todayList.length})</span>
            </button>

            {/* Tomorrow */}
            <button
              onClick={() => setActiveTab('tomorrow')}
              className={`px-3.5 py-2 rounded-2xl font-black transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'tomorrow'
                  ? 'bg-amber-400 text-black shadow-[0_0_15px_rgba(251,191,36,0.4)]'
                  : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>مواعيد غداً ({tomorrowList.length})</span>
            </button>

            {/* Upcoming this week */}
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-3.5 py-2 rounded-2xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'upcoming'
                  ? 'bg-cyan-500 text-black font-black shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>المقبلة هذا الأسبوع ({upcomingList.length})</span>
            </button>

            {/* Overdue */}
            <button
              onClick={() => setActiveTab('overdue')}
              className={`px-3.5 py-2 rounded-2xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'overdue'
                  ? 'bg-purple-600 text-white font-black shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                  : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>فائتة / متأخرة ({overdueList.length})</span>
            </button>

            {/* All */}
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-2 rounded-2xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'all'
                  ? 'bg-blue-600 text-white font-black'
                  : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <span>كافة الشيت ({scheduledClients.length})</span>
            </button>

            {/* Completed */}
            <button
              onClick={() => setActiveTab('completed')}
              className={`px-3.5 py-2 rounded-2xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'completed'
                  ? 'bg-emerald-600 text-white font-black'
                  : 'bg-white/[0.04] text-slate-300 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>المكتملة ({completedList.length})</span>
            </button>
          </div>

          {/* View Mode Toggle: Cards vs Table */}
          <div className="flex items-center gap-1 bg-[#141522] border border-white/[0.08] p-1 rounded-2xl shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-cyan-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>بطاقات</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-cyan-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>جدول منظم</span>
            </button>
          </div>
        </div>

        {/* Search & Action Filters Row */}
        <div className="pt-2 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالاسم، الموقع، الهاتف، أو الملاحظات..."
              className="w-full bg-[#141522] border border-white/[0.08] focus:border-cyan-500 rounded-2xl pr-10 pl-4 py-2 text-white text-xs focus:outline-none placeholder:text-slate-500"
            />
          </div>

          {/* Filter by Action Type */}
          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <span className="text-slate-400 text-xs font-bold shrink-0">نوع الإجراء:</span>
            <select
              value={actionTypeFilter}
              onChange={(e) => setActionTypeFilter(e.target.value)}
              className="bg-[#141522] border border-white/[0.08] focus:border-cyan-500 rounded-2xl px-3 py-2 text-white text-xs focus:outline-none cursor-pointer"
            >
              <option value="all">كافة الإجراءات</option>
              <option value="meeting">اجتماع / ميتنج 🤝</option>
              <option value="follow_up_call">مكالمة متابعة 📞</option>
              <option value="offer_review">عرض سعر وأوفر 💼</option>
              <option value="seo_audit">تحليل سيو وموقع 🔍</option>
              <option value="social_plan">خطة سوشيال ميديا 📱</option>
            </select>

            {/* Reset to Demo Button */}
            <button
              onClick={handleResetToDemo}
              className="px-3 py-2 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 hover:text-white border border-white/[0.08] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              title="استعادة شيت المتابعات النموذجي المطابق لصورة الشاشة"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>شيت الصورة التجريبي</span>
            </button>
          </div>
        </div>
      </div>

      {/* EMPTY STATE */}
      {displayedClients.length === 0 && (
        <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mx-auto">
            <CalendarClock className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-black text-white">لا توجد مواعيد في هذا التصنيف حالياً</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              يمكنك رفع شيت إكسيل جديد، أو الضغط على زر "شيت الصورة التجريبي" لتجربة المنبه، أو إضافة موعد متابعة يدوياً.
            </p>
          </div>
          <button
            onClick={handleResetToDemo}
            className="px-4 py-2 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs cursor-pointer inline-flex items-center gap-2 shadow"
          >
            <RefreshCw className="w-4 h-4" />
            <span>تحميل بيانات الشيت التجريبي</span>
          </button>
        </div>
      )}

      {/* VIEW 1: CARDS GRID */}
      {viewMode === 'cards' && displayedClients.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedClients.map((client) => {
            const badge = getActionBadge(client.actionType);
            const isToday = client.scheduledDate === todayStr;
            const isTomorrow = client.scheduledDate === tomorrowStr;
            const isOverdue = client.scheduledDate < todayStr && !client.isCompleted;

            return (
              <div
                key={client.id}
                className={`bg-[#0f1017] border rounded-3xl p-5 space-y-4 transition-all flex flex-col justify-between group shadow-xl relative overflow-hidden ${
                  client.isCompleted
                    ? 'border-emerald-500/20 opacity-75'
                    : isToday
                    ? 'border-rose-500/60 bg-gradient-to-b from-[#140f16] to-[#0f1017]'
                    : isTomorrow
                    ? 'border-amber-500/50 bg-gradient-to-b from-[#14120e] to-[#0f1017]'
                    : isOverdue
                    ? 'border-purple-500/50 bg-gradient-to-b from-[#130f18] to-[#0f1017]'
                    : 'border-white/[0.08] hover:border-cyan-500/40'
                }`}
              >
                {/* Status Indicator Stripe */}
                {isToday && !client.isCompleted && (
                  <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-rose-500 via-red-500 to-amber-500"></div>
                )}
                {isTomorrow && !client.isCompleted && (
                  <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500"></div>
                )}

                <div className="space-y-3">
                  {/* Header: Name + Action Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-black text-white truncate group-hover:text-cyan-300 transition-colors">
                          {client.clientNameOrWebsite}
                        </h3>
                        {client.isUrgent && (
                          <span className="px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 text-[9px] font-black border border-rose-500/40">
                            عاجل
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {client.sourceSheetName || 'شيت إكسيل'}
                      </div>
                    </div>

                    <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black border shrink-0 ${badge.bg}`}>
                      {badge.label}
                    </span>
                  </div>

                  {/* Scheduled Date & Time Pill */}
                  <div className="p-3 rounded-2xl bg-[#141522] border border-white/[0.06] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-xl ${
                        isToday ? 'bg-rose-500/20 text-rose-300' : isTomorrow ? 'bg-amber-500/20 text-amber-300' : 'bg-cyan-500/20 text-cyan-300'
                      }`}>
                        <CalendarClock className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-white flex items-center gap-1">
                          <span>{client.scheduledDayName ? `يوم ${client.scheduledDayName}` : ''}</span>
                          <span className="font-mono text-cyan-300 text-[11px]">({client.scheduledDate})</span>
                        </div>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <span>الساعة:</span>
                          <strong className="text-amber-300 font-mono">{client.scheduledTime || '14:00'}</strong>
                        </div>
                      </div>
                    </div>

                    <div className="text-left">
                      {isToday && !client.isCompleted && (
                        <span className="px-2 py-0.5 rounded-lg bg-rose-500/20 text-rose-300 font-black text-[10px] animate-pulse">
                          اليوم ⚡
                        </span>
                      )}
                      {isTomorrow && !client.isCompleted && (
                        <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 font-black text-[10px]">
                          غداً ⏰
                        </span>
                      )}
                      {isOverdue && !client.isCompleted && (
                        <span className="px-2 py-0.5 rounded-lg bg-purple-500/20 text-purple-300 font-black text-[10px]">
                          فائت ⚠️
                        </span>
                      )}
                      {client.isCompleted && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 font-black text-[10px]">
                          مكتمل ✅
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Notes / Follow-up Content */}
                  <div className="p-3 rounded-2xl bg-[#12131d] border border-white/[0.04] space-y-1.5 text-xs">
                    <div className="text-slate-200 text-xs font-medium leading-relaxed">
                      📝 {client.meetingNotes}
                    </div>
                    {client.statusOrOffer && (
                      <div className="text-amber-300/90 text-[11px] font-semibold pt-1 border-t border-white/[0.04] flex items-center gap-1">
                        <span className="text-slate-400">حالة الأوفر:</span>
                        <span>{client.statusOrOffer}</span>
                      </div>
                    )}
                  </div>

                  {/* Phone Row */}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <div className="flex items-center gap-1.5 dir-ltr">
                      <button
                        type="button"
                        onClick={() => handleCopyPhone(client)}
                        className="p-1 rounded bg-white/[0.05] hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-300 cursor-pointer"
                        title="نسخ رقم الهاتف"
                      >
                        {copiedId === client.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                      <a
                        href={`tel:${client.phone}`}
                        className="font-mono text-emerald-400 font-bold hover:underline"
                      >
                        {client.phone}
                      </a>
                    </div>

                    <span className="text-[10px] text-slate-400">
                      التنبيه: {getReminderLeadTimeLabel(client.reminderNoticeLeadTime)}
                    </span>
                  </div>

                  {/* Completed Outcome Note if any */}
                  {client.isCompleted && client.completedOutcome && (
                    <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300">
                      ✅ النتيجة: {client.completedOutcome}
                    </div>
                  )}
                </div>

                {/* Card Bottom Actions */}
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {/* WhatsApp Button */}
                    <button
                      onClick={() => handleOpenWhatsApp(client)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-400 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                      title="مراسلة العميل عبر الواتساب لتأكيد الميتنج"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>واتساب</span>
                    </button>

                    {/* Import to CRM */}
                    <button
                      onClick={() => handleImportToCRM(client)}
                      className="p-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 transition-colors cursor-pointer"
                      title="استيراد هذا العميل للـ CRM الرئيسي"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeleteClient(client.id)}
                      className="p-1.5 rounded-xl hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                      title="حذف الموعد"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Complete / Reopen Action */}
                  {client.isCompleted ? (
                    <button
                      onClick={() => handleReopenClient(client.id)}
                      className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 font-bold text-xs cursor-pointer"
                    >
                      إعادة فتح الموعد
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setCompletedModalClient(client);
                        setCompletionOutcome('');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-black font-black text-xs flex items-center gap-1 shadow cursor-pointer transition-all"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>تمت المكالمة ✅</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: COMPACT STRUCTURED TABLE VIEW */}
      {viewMode === 'table' && displayedClients.length > 0 && (
        <div className="bg-[#0c0e17] border border-white/[0.08] rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead className="bg-[#121422] text-slate-300 font-black text-[11px] border-b border-white/[0.08]">
                <tr>
                  <th className="p-3.5 w-10 text-center">#</th>
                  <th className="p-3.5 min-w-[170px]">العميل / الموقع</th>
                  <th className="p-3.5 min-w-[140px]">رقم الهاتف</th>
                  <th className="p-3.5 min-w-[220px]">الملاحظات وتفاصيل الميتنج</th>
                  <th className="p-3.5 min-w-[130px]">تاريخ الموعد</th>
                  <th className="p-3.5 min-w-[110px]">الوقت</th>
                  <th className="p-3.5 min-w-[130px]">نوع الإجراء</th>
                  <th className="p-3.5 min-w-[110px] text-center">الحالة</th>
                  <th className="p-3.5 min-w-[140px] text-center">إجراءات سريعة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] text-slate-200">
                {displayedClients.map((client, idx) => {
                  const badge = getActionBadge(client.actionType);
                  const isToday = client.scheduledDate === todayStr;

                  return (
                    <tr
                      key={client.id}
                      className={`hover:bg-white/[0.02] transition-colors ${
                        isToday && !client.isCompleted ? 'bg-rose-500/[0.05]' : idx % 2 === 0 ? 'bg-transparent' : 'bg-white/[0.01]'
                      }`}
                    >
                      <td className="p-3.5 text-center font-mono text-slate-500 text-[11px]">
                        {idx + 1}
                      </td>

                      <td className="p-3.5 font-bold text-white">
                        <div className="flex items-center gap-1.5">
                          <span>{client.clientNameOrWebsite}</span>
                          {client.isUrgent && (
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                          )}
                        </div>
                      </td>

                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5 dir-ltr justify-end">
                          <button
                            type="button"
                            onClick={() => handleCopyPhone(client)}
                            className="p-1 rounded bg-white/[0.05] hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-300 cursor-pointer"
                            title="نسخ"
                          >
                            {copiedId === client.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          </button>
                          <span className="font-mono text-emerald-400 font-bold">
                            {client.phone}
                          </span>
                        </div>
                      </td>

                      <td className="p-3.5 text-slate-300 leading-relaxed max-w-[260px]">
                        <div>{client.meetingNotes}</div>
                        {client.statusOrOffer && (
                          <span className="text-[10px] text-amber-300/80 block mt-0.5">{client.statusOrOffer}</span>
                        )}
                      </td>

                      <td className="p-3.5 font-mono">
                        <div className="flex items-center gap-1">
                          <span className="font-sans font-bold text-white">{client.scheduledDayName || ''}</span>
                          <span className="text-slate-400 text-[11px]">{client.scheduledDate}</span>
                        </div>
                      </td>

                      <td className="p-3.5 font-mono text-amber-300 font-bold">
                        {client.scheduledTime || '14:00'}
                      </td>

                      <td className="p-3.5">
                        <span className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${badge.bg}`}>
                          {badge.label}
                        </span>
                      </td>

                      <td className="p-3.5 text-center">
                        {client.isCompleted ? (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                            مكتمل ✅
                          </span>
                        ) : isToday ? (
                          <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 font-bold text-[10px] animate-pulse">
                            اليوم ⚡
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md bg-white/[0.05] text-slate-300 font-bold text-[10px]">
                            قيد الانتظار
                          </span>
                        )}
                      </td>

                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenWhatsApp(client)}
                            className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-400 cursor-pointer"
                            title="واتساب مباشر"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setCompletedModalClient(client);
                              setCompletionOutcome('');
                            }}
                            className="p-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 cursor-pointer"
                            title="تسجيل إنجاز الموعد"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleImportToCRM(client)}
                            className="p-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-300 cursor-pointer"
                            title="استيراد للـ CRM"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: ADD / EDIT SCHEDULED CLIENT */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#121422] border border-white/[0.1] w-full max-w-lg rounded-3xl p-6 space-y-4 text-right shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-cyan-400" />
                <span>إضافة موعد متابعة / ميتنج عميل جديد</span>
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const clientName = (form.elements.namedItem('clientName') as HTMLInputElement).value;
                const phone = (form.elements.namedItem('phone') as HTMLInputElement).value;
                const notes = (form.elements.namedItem('notes') as HTMLTextAreaElement).value;
                const scheduledDate = (form.elements.namedItem('scheduledDate') as HTMLInputElement).value;
                const scheduledDayName = (form.elements.namedItem('scheduledDayName') as HTMLSelectElement).value;
                const scheduledTime = (form.elements.namedItem('scheduledTime') as HTMLInputElement).value;
                const actionType = (form.elements.namedItem('actionType') as HTMLSelectElement).value as ExcelScheduledClient['actionType'];
                const reminderLeadTime = (form.elements.namedItem('reminderLeadTime') as HTMLSelectElement).value as ReminderLeadTime;

                const newClient: ExcelScheduledClient = {
                  id: `sched-manual-${Date.now()}`,
                  clientNameOrWebsite: clientName || 'عميل جديد',
                  phone: phone || '+201000000000',
                  meetingNotes: notes || 'متابعة بخصوص خدمات سويفت مايند',
                  scheduledDate: scheduledDate || todayStr,
                  scheduledDayName: scheduledDayName || undefined,
                  scheduledTime: scheduledTime || '14:00',
                  actionType: actionType,
                  reminderNoticeLeadTime: reminderLeadTime,
                  isCompleted: false,
                  isUrgent: true,
                  sourceSheetName: 'إدخال يدوي',
                  importedAt: new Date().toISOString()
                };

                setScheduledClients(prev => [newClient, ...prev]);
                playNotificationChime();
                setIsAddModalOpen(false);
                setUploadNotice(`تم حفظ موعد المتابعة لـ "${newClient.clientNameOrWebsite}" بنجاح!`);
                setTimeout(() => setUploadNotice(null), 3000);
              }}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="block text-slate-300 font-bold mb-1">اسم العميل / الموقع الإلكتروني / الحساب:</label>
                <input
                  type="text"
                  name="clientName"
                  required
                  placeholder="مثال: cosmotrad.com أو @MostafaRamadan.eg"
                  className="w-full bg-[#181a28] border border-white/[0.08] focus:border-cyan-500 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">رقم الهاتف (الواتساب):</label>
                <input
                  type="text"
                  name="phone"
                  required
                  dir="ltr"
                  placeholder="+20 10 00000000"
                  className="w-full bg-[#181a28] border border-white/[0.08] focus:border-cyan-500 rounded-xl px-3 py-2 text-white text-xs focus:outline-none text-right font-mono"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">تاريخ الموعد:</label>
                  <input
                    type="date"
                    name="scheduledDate"
                    defaultValue={todayStr}
                    className="w-full bg-[#181a28] border border-white/[0.08] focus:border-cyan-500 rounded-xl px-2 py-2 text-white text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">اليوم:</label>
                  <select
                    name="scheduledDayName"
                    defaultValue="الثلاثاء"
                    className="w-full bg-[#181a28] border border-white/[0.08] focus:border-cyan-500 rounded-xl px-2 py-2 text-white text-xs focus:outline-none"
                  >
                    <option value="الأحد">الأحد</option>
                    <option value="الاثنين">الاثنين</option>
                    <option value="الثلاثاء">الثلاثاء</option>
                    <option value="الأربعاء">الأربعاء</option>
                    <option value="الخميس">الخميس</option>
                    <option value="الجمعة">الجمعة</option>
                    <option value="السبت">السبت</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">وقت الميتنج:</label>
                  <input
                    type="time"
                    name="scheduledTime"
                    defaultValue="14:00"
                    className="w-full bg-[#181a28] border border-white/[0.08] focus:border-cyan-500 rounded-xl px-2 py-2 text-white text-xs focus:outline-none text-center font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">نوع الإجراء:</label>
                  <select
                    name="actionType"
                    defaultValue="meeting"
                    className="w-full bg-[#181a28] border border-white/[0.08] focus:border-cyan-500 rounded-xl px-2 py-2 text-white text-xs focus:outline-none"
                  >
                    <option value="meeting">اجتماع / ميتنج 🤝</option>
                    <option value="follow_up_call">مكالمة متابعة 📞</option>
                    <option value="offer_review">عرض سعر وأوفر 💼</option>
                    <option value="seo_audit">تحليل سيو وموقع 🔍</option>
                    <option value="social_plan">خطة سوشيال ميديا 📱</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">توقيت التذكير المفضل:</label>
                  <select
                    name="reminderLeadTime"
                    defaultValue="1_day_before"
                    className="w-full bg-[#181a28] border border-white/[0.08] focus:border-cyan-500 rounded-xl px-2 py-2 text-white text-xs focus:outline-none"
                  >
                    <option value="1_day_before">يفكرني قبلها بيوم 📅</option>
                    <option value="2_hours_before">يفكرني قبلها بساعتين ⏱️</option>
                    <option value="1_hour_before">يفكرني قبلها بساعة ⏰</option>
                    <option value="15_min_before">يفكرني قبلها بـ 15 دقيقة ⚡</option>
                    <option value="same_day_morning">في صباح نفس اليوم (9 ص)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">الملاحظات وتفاصيل ما تم الاتفاق عليه:</label>
                <textarea
                  name="notes"
                  rows={3}
                  required
                  placeholder="مثال: دخلت ميتنج وعرفت السعر والاوفر ومتابعه يوم الثلاثاء 9/15 لمعرفة الرد على عرض السيو."
                  className="w-full bg-[#181a28] border border-white/[0.08] focus:border-cyan-500 rounded-xl p-3 text-white text-xs focus:outline-none leading-relaxed"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 text-xs font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-black text-xs cursor-pointer shadow"
                >
                  حفظ الموعد وتفعيل المنبه 🔔
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: COMPLETE OUTCOME */}
      {completedModalClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#121422] border border-white/[0.1] w-full max-w-md rounded-3xl p-6 space-y-4 text-right shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>تسجيل إنجاز الموعد والمكالمة</span>
              </h3>
              <button onClick={() => setCompletedModalClient(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#181a28] border border-white/[0.06]">
                <div className="font-bold text-white">{completedModalClient.clientNameOrWebsite}</div>
                <div className="text-slate-400 text-[11px] mt-0.5">{completedModalClient.meetingNotes}</div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">ما هي نتيجة المكالمة / الميتنج؟</label>
                <textarea
                  rows={3}
                  value={completionOutcome}
                  onChange={(e) => setCompletionOutcome(e.target.value)}
                  placeholder="مثال: تم الاتفاق على التعاقد بقيمة 30 ألف ج.م / طلب مهلة حتى الأسبوع القادم.."
                  className="w-full bg-[#181a28] border border-white/[0.08] focus:border-emerald-500 rounded-xl p-3 text-white text-xs focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCompletedModalClient(null)}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] text-slate-300 text-xs font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleConfirmComplete}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs cursor-pointer shadow"
                >
                  تأكيد الإنجاز ✅
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: WHATSAPP CUSTOM MESSAGE */}
      {whatsAppModalClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#121422] border border-white/[0.1] w-full max-w-lg rounded-3xl p-6 space-y-4 text-right shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>إرسال رسالة تذكير بالميتنج عبر WhatsApp</span>
              </h3>
              <button onClick={() => setWhatsAppModalClient(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#181a28] border border-white/[0.06] flex items-center justify-between">
                <div>
                  <div className="font-bold text-white">{whatsAppModalClient.clientNameOrWebsite}</div>
                  <div className="text-slate-400 text-[11px] font-mono mt-0.5">{whatsAppModalClient.phone}</div>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                  {whatsAppModalClient.scheduledDayName ? `يوم ${whatsAppModalClient.scheduledDayName}` : ''} {whatsAppModalClient.scheduledTime}
                </span>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">نص الرسالة المجهز:</label>
                <textarea
                  rows={5}
                  value={customWhatsAppMsg}
                  onChange={(e) => setCustomWhatsAppMsg(e.target.value)}
                  className="w-full bg-[#181a28] border border-white/[0.08] focus:border-emerald-500 rounded-xl p-3 text-white text-xs focus:outline-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setWhatsAppModalClient(null)}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] text-slate-300 text-xs font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="button"
                  onClick={handleSendWhatsApp}
                  className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs cursor-pointer shadow flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>فتح محادثة واتساب وإرسال</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
