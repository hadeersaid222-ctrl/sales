import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Printer,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Calendar,
  Target,
  ExternalLink,
} from 'lucide-react';
import type { ClientAuditReport } from '../../types';

interface PublicAuditPortalViewProps {
  mode: 'free_audit' | 'audit_report';
  reportId?: string;
  onBackToApp?: () => void;
}

export const PublicAuditPortalView: React.FC<PublicAuditPortalViewProps> = ({
  mode,
  reportId,
  onBackToApp,
}) => {
  // Form state for Lead Magnet
  const [businessName, setBusinessName] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [category, setCategory] = useState('');
  const [city, setCity] = useState('القاهرة');
  const [country, setCountry] = useState('مصر');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [report, setReport] = useState<ClientAuditReport | null>(null);
  const [isLoadingReport, setIsLoadingReport] = useState(mode === 'audit_report');

  // Automation #3: Embedded Discovery Call Booking Form
  const [bookName, setBookName] = useState('');
  const [bookEmail, setBookEmail] = useState('');
  const [bookPhone, setBookPhone] = useState('');
  const [bookDate, setBookDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    return tomorrow.toISOString().slice(0, 10);
  });
  const [bookTime, setBookTime] = useState('14:00');
  const [bookNotes, setBookNotes] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  useEffect(() => {
    if (mode !== 'audit_report' || !reportId) {
      setIsLoadingReport(false);
      return;
    }
    let cancelled = false;
    setIsLoadingReport(true);
    setErrorMsg(null);
    // Track public client opens (skip tracking during internal dashboard preview)
    const trackSuffix = onBackToApp ? '' : '?track=1';
    fetch(`/api/audit-report/${encodeURIComponent(reportId)}${trackSuffix}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'لم يتم العثور على هذا التقرير.');
        if (!cancelled) setReport(data.report);
      })
      .catch((err) => {
        if (!cancelled) setErrorMsg(err instanceof Error ? err.message : 'تعذر تحميل التقرير.');
      })
      .finally(() => {
        if (!cancelled) setIsLoadingReport(false);
      });
    return () => {
      cancelled = true;
    };
  }, [mode, reportId, onBackToApp]);

  const handleBookMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!report) return;
    setBookingError(null);
    setIsBooking(true);
    try {
      const res = await fetch('/api/public/book-meeting', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportId: report.id,
          businessName: report.businessName,
          contactName: bookName.trim(),
          contactEmail: bookEmail.trim(),
          contactPhone: bookPhone.trim() || undefined,
          preferredDate: bookDate,
          preferredTime: bookTime,
          notes: bookNotes.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر تسجيل طلب الموعد.');
      setBookingDone(true);
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'تعذر إرسال طلب الحجز.');
    } finally {
      setIsBooking(false);
    }
  };

  const handleSubmitFreeAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/inbound-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: businessName.trim(),
          websiteUrl: websiteUrl.trim(),
          category: category.trim() || 'نشاط تجاري',
          city: city.trim() || 'القاهرة',
          country: country.trim() || 'مصر',
          contactName: contactName.trim(),
          email: email.trim(),
          contactPhone: contactPhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'تعذر تنفيذ الفحص المجاني حالياً.');
      }
      setReport(data.report);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'حدث خطأ أثناء الفحص.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const scoreTone =
    !report
      ? 'text-slate-300'
      : report.healthScore < 50
      ? 'text-red-400'
      : report.healthScore < 72
      ? 'text-amber-400'
      : 'text-emerald-400';

  return (
    <div className="min-h-screen bg-[#0a0c13] text-slate-100" dir="rtl">
      {/* Clean 3-zone top bar */}
      <header className="border-b border-white/[0.08] bg-[#0d1019]">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <span className="text-lg font-bold text-white whitespace-nowrap shrink-0">سويفت مايند</span>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-400">
            <span className="whitespace-nowrap shrink-0">فحص السيو (SEO)</span>
            <span className="whitespace-nowrap shrink-0">الظهور في الذكاء الاصطناعي (GEO)</span>
            <span className="whitespace-nowrap shrink-0">تحسين التحويل والمبيعات</span>
          </nav>

          <div className="shrink-0">
            {onBackToApp ? (
              <button
                type="button"
                onClick={onBackToApp}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#161925] text-slate-200 border border-white/[0.1] hover:border-blue-500/40 flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>العودة للوحة التحكم</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة التقرير</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {isLoadingReport && (
          <div className="p-12 rounded-2xl bg-[#10131d] border border-white/[0.08] text-center text-sm text-slate-400">
            جارٍ تحميل التقرير الفني...
          </div>
        )}

        {!isLoadingReport && mode === 'audit_report' && !report && (
          <div className="p-10 rounded-2xl bg-[#10131d] border border-white/[0.08] text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-amber-400 mx-auto" />
            <h1 className="text-lg font-bold text-white">تعذر فتح التقرير</h1>
            <p className="text-sm text-slate-400">{errorMsg || 'رابط التقرير غير صحيح أو لم يعد متاحاً.'}</p>
          </div>
        )}

        {/* LEAD MAGNET FORM (when mode is free_audit and report not generated yet) */}
        {!isLoadingReport && mode === 'free_audit' && !report && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-5">
              <h1 className="text-3xl font-bold text-white leading-tight [text-wrap:balance]">
                احصل على فحص فني مجاني لموقع شركتك وظهورك في جوجل والذكاء الاصطناعي
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                في أقل من 30 ثانية، نقوم بفحص تقني حقيقي لموقعك الإلكتروني، سرعة الاستجابة، تهيئة محركات البحث (SEO)، والبيانات المنظمة (GEO) لنكشف لك أهم الأسباب التي تجعل العملاء يتوجهون لمنافسيك.
              </p>

              <div className="space-y-3 pt-2 border-t border-white/[0.08] text-sm text-slate-300">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>فحص فوري لشهادة الأمان HTTPS، سرعة الموقع، وتوافق الهواتف المحمولة.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>كشف أخطاء العناوين والوصف وغياب Schema التي تمنع ظهورك في الصفحة الأولى.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>خطة عملية من 3 خطوات فورية لمضاعفة الاستفسارات والمبيعات خلال 30 يوماً.</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmitFreeAudit}
              className="lg:col-span-6 p-6 rounded-2xl bg-[#10131d] border border-white/[0.1] space-y-4"
            >
              <h2 className="text-base font-bold text-white">ابدأ الفحص المجاني الآن</h2>

              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/25 text-xs text-red-300">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1">اسم الشركة أو النشاط التجاري *</label>
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="مثال: مركز النخبة لطب الأسنان"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1">رابط الموقع الإلكتروني (إن وجد)</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500 text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">المجال</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="مثال: عيادات، مقاولات، مبيدات"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">المدينة</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="القاهرة / الرياض / دبي"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="sm:col-span-2 pt-2 border-t border-white/[0.08]">
                  <label className="block text-xs text-slate-400 mb-1">اسمك الكامل *</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="أ/ محمد أحمد"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">البريد الإلكتروني</label>
                  <input
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500 text-left"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">رقم الهاتف للتواصل *</label>
                  <input
                    type="tel"
                    dir="ltr"
                    required={!email}
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+20 10..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0a0c13] border border-white/[0.1] rounded-lg text-white focus:outline-none focus:border-blue-500 text-left"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 text-sm font-bold rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>جارٍ فحص موقعك وإعداد التقرير الفني...</span>
                  </>
                ) : (
                  <span>استخراج تقرير الفحص المجاني فوراً</span>
                )}
              </button>
            </form>
          </div>
        )}

        {/* GENERATED OR SHARED EXECUTIVE AUDIT REPORT */}
        {!isLoadingReport && report && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-[#10131d] border border-white/[0.1] flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="text-xs text-blue-400 font-semibold">تقرير فحص الجاهزية الرقمية و SEO & GEO</div>
                <h1 className="text-2xl font-bold text-white">{report.businessName}</h1>
                <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
                  <span>{report.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{report.city}، {report.country}</span>
                  {report.websiteUrl && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="text-blue-300">{report.websiteUrl}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="px-6 py-4 rounded-xl bg-[#0a0c13] border border-white/[0.08] text-center shrink-0">
                <div className="text-xs text-slate-400">درجة الجاهزية الحالية</div>
                <div className={`text-4xl font-bold font-mono tabular-nums mt-1 ${scoreTone}`}>
                  {report.healthScore}
                  <span className="text-base text-slate-500">/100</span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#10131d] border border-white/[0.08] space-y-3">
              <h2 className="text-sm font-bold text-white">الملخص التنفيذي</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{report.summaryAr}</p>
            </div>

            {report.technicalCheck && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-[#10131d] border border-white/[0.08]">
                  <div className="text-slate-400">الاتصال بالموقع</div>
                  <div className={`mt-1.5 font-bold ${report.technicalCheck.reachable ? 'text-emerald-400' : 'text-red-400'}`}>
                    {report.technicalCheck.reachable ? 'نشط ويستجيب' : 'لا يستجيب / خطأ'}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#10131d] border border-white/[0.08]">
                  <div className="text-slate-400">أمان SSL (HTTPS)</div>
                  <div className={`mt-1.5 font-bold ${report.technicalCheck.usesHttps ? 'text-emerald-400' : 'text-red-400'}`}>
                    {report.technicalCheck.usesHttps ? 'مفعّل' : 'غير مفعّل'}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#10131d] border border-white/[0.08]">
                  <div className="text-slate-400">وصف جوجل (Meta)</div>
                  <div className={`mt-1.5 font-bold ${report.technicalCheck.metaDescription ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {report.technicalCheck.metaDescription ? 'متوفر' : 'غير موجود'}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-[#10131d] border border-white/[0.08]">
                  <div className="text-slate-400">تهيئة الذكاء الاصطناعي (Schema)</div>
                  <div className={`mt-1.5 font-bold ${report.technicalCheck.hasSchemaJsonLd ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {report.technicalCheck.hasSchemaJsonLd ? 'موجودة' : 'غير مهيأة'}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-6 rounded-2xl bg-[#10131d] border border-white/[0.08] space-y-3">
                <h3 className="text-sm font-bold text-red-400 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span>نقاط الضعف المكتشفة حالياً</span>
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-300 list-disc pr-5">
                  {report.criticalIssues.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="p-6 rounded-2xl bg-[#10131d] border border-white/[0.08] space-y-3">
                <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  <span>خطة التحسين السريعة لجلب العملاء</span>
                </h3>
                <ul className="space-y-2.5 text-sm text-slate-300 list-disc pr-5">
                  {report.quickWins.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            {report.competitorAnalysis && report.competitorAnalysis.competitors.length > 0 && (
              <div className="p-6 rounded-2xl bg-[#10131d] border border-amber-500/25 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    <span>تحليل فجوة المنافسين المباشرين في {report.city}</span>
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    مقارنة حية لنتائج البحث الحالية
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {report.competitorAnalysis.summaryAr}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {report.competitorAnalysis.competitors.map((comp, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-[#0a0c13] border border-white/[0.08] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white">{comp.name}</span>
                        {comp.websiteUrl && (
                          <a
                            href={comp.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            dir="ltr"
                            className="text-[11px] text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>الموقع</span>
                          </a>
                        )}
                      </div>
                      <div className="text-xs text-emerald-300">
                        <span className="text-slate-400">نقطة تفوقه: </span>
                        {comp.strengthAr}
                      </div>
                      <div className="text-xs text-amber-300">
                        <span className="text-slate-400">الفجوة مقارنة بكم: </span>
                        {comp.gapVsClientAr}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-100">
                  <strong className="text-amber-300">الخلاصة التنافسية: </strong>
                  {report.competitorAnalysis.whyCompetitorsWinAr}
                </div>
              </div>
            )}

            <div className="p-6 rounded-2xl bg-blue-600/10 border border-blue-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  <span>الحل المقترح: {report.recommendedPackage}</span>
                </div>
                <p className="text-xs text-slate-300">{report.estimatedImpactAr}</p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-500 text-white flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer print:hidden"
              >
                <Printer className="w-4 h-4" />
                <span>حفظ / طباعة التقرير PDF</span>
              </button>
            </div>

            {/* Embedded 15-Minute Discovery Call Booking Card */}
            <div className="p-6 rounded-2xl bg-[#10131d] border border-emerald-500/30 space-y-4 print:hidden">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    احجز مكالمة استشارية مجانية (15 دقيقة) لمناقشة التقرير
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    اختر الموعد المناسب لك وسنرسل لك دعوة Google Calendar + رابط Google Meet مباشرةً على بريدك.
                  </p>
                </div>
              </div>

              {bookingDone ? (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>
                    تم استلام طلب حجز مكالمتك ليوم <strong>{bookDate}</strong> الساعة{' '}
                    <strong>{bookTime}</strong> بنجاح! ستصلك دعوة الاجتماع على بريدك قريباً.
                  </span>
                </div>
              ) : (
                <form onSubmit={handleBookMeeting} className="space-y-3">
                  {bookingError && (
                    <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                      {bookingError}
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={bookName}
                      onChange={(e) => setBookName(e.target.value)}
                      placeholder="اسمك الكامل *"
                      required
                      className="px-3.5 py-2.5 rounded-lg bg-[#090b10] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="email"
                      dir="ltr"
                      value={bookEmail}
                      onChange={(e) => setBookEmail(e.target.value)}
                      placeholder="name@company.com *"
                      required
                      className="px-3.5 py-2.5 rounded-lg bg-[#090b10] border border-white/15 text-xs text-white text-left focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="text"
                      value={bookPhone}
                      onChange={(e) => setBookPhone(e.target.value)}
                      placeholder="رقم الهاتف (اختياري)"
                      className="px-3.5 py-2.5 rounded-lg bg-[#090b10] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">التاريخ المناسب *</label>
                      <input
                        type="date"
                        value={bookDate}
                        onChange={(e) => setBookDate(e.target.value)}
                        required
                        className="w-full px-3 py-2 rounded-lg bg-[#090b10] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">الوقت المناسب *</label>
                      <select
                        value={bookTime}
                        onChange={(e) => setBookTime(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-[#090b10] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500"
                      >
                        <option value="11:00">11:00 صباحاً</option>
                        <option value="12:30">12:30 ظهراً</option>
                        <option value="14:00">02:00 عصراً</option>
                        <option value="16:00">04:00 عصراً</option>
                        <option value="18:00">06:00 مساءً</option>
                        <option value="20:00">08:00 مساءً</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={isBooking}
                        className="w-full h-[36px] px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {isBooking ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Calendar className="w-3.5 h-3.5" />
                        )}
                        <span>تأكيد حجز المكالمة المجانية</span>
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={bookNotes}
                    onChange={(e) => setBookNotes(e.target.value)}
                    placeholder="هل هناك هدف محدد تريد التركيز عليه خلال المكالمة؟ (اختياري)"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#090b10] border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                  />
                </form>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
