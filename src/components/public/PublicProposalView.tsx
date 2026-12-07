import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import type { ClientProposal } from '../../types';

interface PublicProposalViewProps {
  proposalId?: string;
  onBackToApp?: () => void;
}

export const PublicProposalView: React.FC<PublicProposalViewProps> = ({
  proposalId,
  onBackToApp,
}) => {
  const [proposal, setProposal] = useState<ClientProposal | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedPackage, setSelectedPackage] = useState('');
  const [acceptedByName, setAcceptedByName] = useState('');
  const [isAccepting, setIsAccepting] = useState(false);
  const [acceptSuccess, setAcceptSuccess] = useState(false);

  useEffect(() => {
    if (!proposalId) {
      setIsLoading(false);
      setErrorMsg('معرف عرض السعر غير موجود في الرابط.');
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setErrorMsg(null);
    // Only increment public open count when viewed outside internal dashboard preview
    const trackQuery = onBackToApp ? '' : '?track=1';
    fetch(`/api/proposal/${encodeURIComponent(proposalId)}${trackQuery}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'لم يتم العثور على عرض السعر.');
        if (!cancelled) {
          const loaded = data.proposal as ClientProposal;
          setProposal(loaded);
          const rec =
            loaded.packages.find((p) => p.recommended)?.name ||
            loaded.packages[0]?.name ||
            '';
          setSelectedPackage(loaded.acceptedPackageName || rec);
          if (loaded.acceptedAt) setAcceptSuccess(true);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : 'تعذر تحميل عرض السعر.');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [proposalId, onBackToApp]);

  const handleAcceptProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposal || !selectedPackage || !acceptedByName.trim()) {
      setErrorMsg('يرجى كتابة اسمك واختيار الباقة المطلوبة للاعتماد.');
      return;
    }
    setIsAccepting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/proposal/${encodeURIComponent(proposal.id)}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          acceptedByName: acceptedByName.trim(),
          acceptedPackageName: selectedPackage,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تعذر تسجيل الموافقة.');
      setProposal(data.proposal);
      setAcceptSuccess(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'حدث خطأ أثناء الاعتماد.');
    } finally {
      setIsAccepting(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#07090f] text-slate-100 font-['Cairo',sans-serif] selection:bg-blue-600 selection:text-white"
      dir="rtl"
    >
      {/* Top Bar */}
      <header className="border-b border-white/[0.08] bg-[#0a0c13]/90 backdrop-blur-md sticky top-0 z-20 print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold text-sm">
              SM
            </div>
            <div>
              <div className="text-sm font-bold text-white">سويفت مايند للتسويق الرقمي</div>
              <div className="text-[11px] text-slate-400">عرض سعر وخطة نمو تفاعلية</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {proposal && (
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة / PDF</span>
              </button>
            )}
            {onBackToApp && (
              <button
                type="button"
                onClick={onBackToApp}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>العودة للوحة التحكم</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {isLoading ? (
          <div className="p-12 rounded-2xl bg-[#10131d] border border-white/[0.08] flex flex-col items-center justify-center gap-3 text-sm text-slate-400">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-400" />
            <span>جاري تحميل عرض السعر المخصص...</span>
          </div>
        ) : !proposal ? (
          <div className="p-10 rounded-2xl bg-[#10131d] border border-rose-500/25 text-center space-y-3">
            <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto" />
            <h2 className="text-base font-bold text-white">تعذر عرض هذا الرابط</h2>
            <p className="text-xs text-slate-400">{errorMsg}</p>
          </div>
        ) : (
          <>
            {/* Executive Hero */}
            <section className="p-6 md:p-8 rounded-2xl bg-[#10131d] border border-white/[0.08] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <Sparkles className="w-4 h-4" />
                  عرض مخصص لشركة: {proposal.businessName}
                </span>
                <span>
                  {proposal.city}، {proposal.country} • {proposal.category}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-white leading-snug">
                {proposal.headlineAr}
              </h1>

              <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
                {proposal.executiveSummaryAr}
              </p>

              {/* Goals */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
                {proposal.goalsAr.map((goal, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-[#0a0c13] border border-white/[0.06] flex items-start gap-2.5 text-xs text-slate-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{goal}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 3 Packages */}
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-white">الباقات المقترحة للتنفيذ</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {proposal.packages.map((pkg) => {
                  const isChosen = selectedPackage === pkg.name;
                  return (
                    <div
                      key={pkg.name}
                      onClick={() => !acceptSuccess && setSelectedPackage(pkg.name)}
                      className={`p-5 rounded-2xl border flex flex-col justify-between transition-all cursor-pointer ${
                        isChosen
                          ? 'bg-blue-600/10 border-blue-500 shadow-[0_0_24px_rgba(37,99,235,0.18)]'
                          : pkg.recommended
                          ? 'bg-[#121625] border-emerald-500/40'
                          : 'bg-[#10131d] border-white/[0.08] hover:border-white/20'
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-base font-bold text-white">{pkg.name}</h3>
                          {pkg.recommended && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              الأكثر طلباً
                            </span>
                          )}
                        </div>
                        <div className="text-xl font-bold text-blue-400">{pkg.priceLabel}</div>
                        <div className="text-xs text-slate-400 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{pkg.duration}</span>
                        </div>
                        <ul className="space-y-2 pt-2 border-t border-white/[0.06] text-xs text-slate-300">
                          {pkg.deliverables.map((d, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-4 mt-4 border-t border-white/[0.06]">
                        <div
                          className={`w-full py-2 text-center rounded-lg text-xs font-bold ${
                            isChosen
                              ? 'bg-blue-600 text-white'
                              : 'bg-white/5 text-slate-300'
                          }`}
                        >
                          {isChosen ? 'الباقة المختارة ✓' : 'اختيار هذه الباقة'}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Timeline */}
            <section className="p-6 rounded-2xl bg-[#10131d] border border-white/[0.08] space-y-3">
              <h2 className="text-base font-bold text-white">خطة التنفيذ الزمنية</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {proposal.timelineAr.map((step, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-[#0a0c13] border border-white/[0.06] text-xs text-slate-300 leading-relaxed"
                  >
                    <div className="text-[11px] font-bold text-blue-400 mb-1">
                      المرحلة {i + 1}
                    </div>
                    {step}
                  </div>
                ))}
              </div>
            </section>

            {/* Client Approval CTA */}
            <section className="p-6 rounded-2xl bg-[#10131d] border border-emerald-500/30 space-y-4 print:hidden">
              {acceptSuccess ? (
                <div className="py-4 space-y-4">
                  <div className="text-center space-y-2">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                    <h3 className="text-lg font-bold text-white">
                      تم اعتماد العرض بنجاح!
                    </h3>
                    <p className="text-xs text-slate-300">
                      تم تسجيل موافقة <strong>{proposal.acceptedByName}</strong> على{' '}
                      <strong className="text-emerald-400">{proposal.acceptedPackageName}</strong>.
                      سيتواصل معكم مدير الحساب خلال ساعات لبدء التنفيذ.
                    </p>
                  </div>
                  {Array.isArray(proposal.onboardingChecklistAr) &&
                    proposal.onboardingChecklistAr.length > 0 && (
                      <div className="max-w-2xl mx-auto p-4 rounded-xl bg-[#0a0c13] border border-emerald-500/25 space-y-2">
                        <div className="text-xs font-bold text-emerald-300">
                          الخطوات التنفيذية المباشرة الآن:
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-300">
                          {proposal.onboardingChecklistAr.map((step, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              ) : (
                <form onSubmit={handleAcceptProposal} className="space-y-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="text-base font-bold text-white">
                        اعتماد الباقة وبدء التنفيذ
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">{proposal.callToActionAr}</p>
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      type="text"
                      value={acceptedByName}
                      onChange={(e) => setAcceptedByName(e.target.value)}
                      placeholder="اسمك الكامل / المسمى الوظيفي"
                      required
                      className="px-3.5 py-2.5 rounded-lg bg-[#090b10] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="text"
                      value={selectedPackage}
                      readOnly
                      className="px-3.5 py-2.5 rounded-lg bg-[#090b10] border border-white/10 text-xs text-emerald-300 font-semibold"
                    />
                    <button
                      type="submit"
                      disabled={isAccepting}
                      className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      {isAccepting ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" />
                      )}
                      <span>تأكيد الاعتماد والبدء الآن</span>
                    </button>
                  </div>
                </form>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};
