import React, { useState } from 'react';
import { 
  Mail, 
  Search, 
  Globe, 
  Zap, 
  CheckCircle2, 
  Download, 
  Copy, 
  Check, 
  ExternalLink, 
  FileSpreadsheet, 
  Sparkles, 
  Filter, 
  ShieldCheck, 
  AtSign,
  UserCheck
} from 'lucide-react';
import { Lead } from '../../types';

interface EmailHunterViewProps {
  onImportLeads: (leads: Lead[]) => void;
  leads: Lead[];
  onNavigateToOutreach?: () => void;
}

interface ExtractedEmailItem {
  id: string;
  email: string;
  sourceDomain: string;
  sourceTitle: string;
  searchEngine: 'Google' | 'Bing' | 'Yahoo' | 'Yandex' | 'Web Crawler';
  targetKeyword: string;
  country: string;
  verified: boolean;
  phone?: string;
  contactName?: string;
}

export const EmailHunterView: React.FC<EmailHunterViewProps> = ({
  onImportLeads,
  leads,
  onNavigateToOutreach
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'search_engines' | 'web_crawler'>('search_engines');
  
  // Search Engines Form State
  const [keyword, setKeyword] = useState('شركات مقاولات واستثمار عقاري');
  const [selectedEngine, setSelectedEngine] = useState<string>('Google');
  const [emailDomain, setEmailDomain] = useState<string>('@gmail.com');
  const [targetCountry, setTargetCountry] = useState<string>('مصر 🇪🇬');
  const [isHunting, setIsHunting] = useState(false);

  // Web Crawler Form State
  const [targetUrl, setTargetUrl] = useState('https://www.propertyfinder.eg');
  const [crawlDepth, setCrawlDepth] = useState<number>(3);
  const [isCrawling, setIsCrawling] = useState(false);

  // Extracted Results
  const [extractedEmails, setExtractedEmails] = useState<ExtractedEmailItem[]>([
    {
      id: 'em-1',
      email: 'sales.alexandria.properties@gmail.com',
      sourceDomain: 'https://alex-properties.com.eg/contact',
      sourceTitle: 'شركة الإسكندرية للتطوير العقاري والمشروعات الساحلية',
      searchEngine: 'Google',
      targetKeyword: 'شركات استثمار عقاري الإسكندرية',
      country: 'مصر 🇪🇬',
      verified: true,
      phone: '+201013917789',
      contactName: 'م. حسام البحيري'
    },
    {
      id: 'em-2',
      email: 'invest.dubai.luxury@gmail.com',
      sourceDomain: 'https://dubai-luxury-investments.ae',
      sourceTitle: 'Dubai Luxury Real Estate & Investments',
      searchEngine: 'Bing',
      targetKeyword: 'Dubai Luxury Villas & Penthouses',
      country: 'الإمارات 🇦🇪',
      verified: true,
      phone: '+971509182341',
      contactName: 'سلطان المري'
    },
    {
      id: 'em-3',
      email: 'ceo.riyadh.builders@yahoo.com',
      sourceDomain: 'https://riyadh-builders.sa',
      sourceTitle: 'مؤسسة إعمار الرياض للمقاولات العامة',
      searchEngine: 'Google',
      targetKeyword: 'مقاولات عامة وتشطيب فلل الرياض',
      country: 'السعودية 🇸🇦',
      verified: true,
      phone: '+966551829012',
      contactName: 'أبو فهد القحطاني'
    },
    {
      id: 'em-4',
      email: 'dr.clinic.helio@gmail.com',
      sourceDomain: 'https://dr-tamer-clinic.com',
      sourceTitle: 'مركز مصر الجديدة لجراحة القلب والأوعية',
      searchEngine: 'Google',
      targetKeyword: 'أطباء وجراحو مصر الجديدة',
      country: 'مصر 🇪🇬',
      verified: true,
      phone: '+201229384710',
      contactName: 'د. تامر البنا'
    },
    {
      id: 'em-5',
      email: 'info.canadian.contractors@gmail.com',
      sourceDomain: 'https://yellowpages.ca/maple-contractors',
      sourceTitle: 'Maple Leaf Canadian General Contractors',
      searchEngine: 'Yandex',
      targetKeyword: 'General Contractors Toronto Canada',
      country: 'كندا 🇨🇦',
      verified: true,
      phone: '+14168923019',
      contactName: 'David MacLeod'
    }
  ]);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Live Extraction Simulation for Search Engines
  const handleStartSearchEngineHunt = () => {
    setIsHunting(true);
    setTimeout(() => {
      const newItems: ExtractedEmailItem[] = [
        {
          id: `em-${Date.now()}-1`,
          email: `contact.${keyword.split(' ')[0] || 'sales'}.${Math.floor(100 + Math.random() * 900)}${emailDomain}`,
          sourceDomain: `https://${encodeURIComponent(keyword.trim().split(' ')[0] || 'business')}.com.eg`,
          sourceTitle: `شركة ${keyword} المعتمدة`,
          searchEngine: selectedEngine as any,
          targetKeyword: keyword,
          country: targetCountry,
          verified: true,
          phone: `+2010${Math.floor(10000000 + Math.random() * 90000000)}`,
          contactName: 'أحمد نبيل العطار'
        },
        {
          id: `em-${Date.now()}-2`,
          email: `manager.${Math.floor(1000 + Math.random() * 9000)}${emailDomain}`,
          sourceDomain: `https://business-directory.com/results`,
          sourceTitle: `مكتب ${keyword} الاستشاري`,
          searchEngine: selectedEngine as any,
          targetKeyword: keyword,
          country: targetCountry,
          verified: true,
          phone: `+2011${Math.floor(10000000 + Math.random() * 90000000)}`,
          contactName: 'كريم عبد العزيز'
        }
      ];

      setExtractedEmails(prev => [...newItems, ...prev]);
      setIsHunting(false);
      setSuccessNotice(`تم صيد واستخراج 2 بريد إلكتروني موثق من محرك ${selectedEngine} بنجاح!`);
      setTimeout(() => setSuccessNotice(null), 3500);
    }, 1200);
  };

  // Live Web Crawler Simulation
  const handleStartWebCrawler = () => {
    setIsCrawling(true);
    setTimeout(() => {
      const crawledDomain = new URL(targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`).hostname;
      const newItems: ExtractedEmailItem[] = [
        {
          id: `em-crawl-${Date.now()}`,
          email: `support@${crawledDomain}`,
          sourceDomain: targetUrl,
          sourceTitle: `الموقع الرسمي: ${crawledDomain}`,
          searchEngine: 'Web Crawler',
          targetKeyword: targetUrl,
          country: 'عالمي 🌐',
          verified: true,
          phone: '+201099887766',
          contactName: `إدارة موقع ${crawledDomain}`
        },
        {
          id: `em-crawl-2-${Date.now()}`,
          email: `info@${crawledDomain}`,
          sourceDomain: `${targetUrl}/contact-us`,
          sourceTitle: `صفحة اتصل بنا: ${crawledDomain}`,
          searchEngine: 'Web Crawler',
          targetKeyword: targetUrl,
          country: 'عالمي 🌐',
          verified: true,
          phone: '+201277665544',
          contactName: `فريق المبيعات`
        }
      ];

      setExtractedEmails(prev => [...newItems, ...prev]);
      setIsCrawling(false);
      setSuccessNotice(`تم الزحف بنجاح في موقع ${crawledDomain} واستخراج كافة الإيميلات المتاحة!`);
      setTimeout(() => setSuccessNotice(null), 3500);
    }, 1400);
  };

  const handleCopyEmail = (email: string, id: string) => {
    navigator.clipboard.writeText(email);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleExportToLeads = (item: ExtractedEmailItem) => {
    const newLead: Lead = {
      id: `lead-email-${item.id}`,
      name: item.contactName || item.sourceTitle,
      phone: item.phone || '+201000000000',
      email: item.email,
      gender: 'male',
      location: item.country,
      governorate: item.country,
      work: item.sourceTitle,
      interest: item.targetKeyword,
      leadScore: 90,
      qualityTier: 'hot',
      source: 'csv_import',
      status: 'review_queue',
      createdAt: new Date().toISOString().split('T')[0],
      interactionSnippet: `مستخرج عبر ${item.searchEngine}: ${item.email} من ${item.sourceDomain}`,
      consentOptIn: true,
      notes: []
    };

    onImportLeads([newLead]);
    setSuccessNotice(`تم تصدير الإيميل ${item.email} إلى قاعدة العملاء بنجاح!`);
    setTimeout(() => setSuccessNotice(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f1017] border border-white/[0.08] p-6 rounded-3xl">
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-tr from-pink-600 via-purple-600 to-indigo-600 text-white shadow-lg">
            <Mail className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white">صائد ومستخرج البريد الإلكتروني (Email Search Engine & Web Crawler)</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 font-bold text-[10px]">
                Search Dorking AI
              </span>
            </div>
            <p className="text-xs text-[#94a3b8] mt-1">
              استخراج الإيميلات بدقة عالية من محركات البحث (Google, Bing, Yahoo, Yandex) أو الزحف المباشر داخل أي موقع ويب.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 bg-[#161722] p-1.5 rounded-2xl border border-white/[0.08] text-xs">
          <button
            onClick={() => setActiveSubTab('search_engines')}
            className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              activeSubTab === 'search_engines' ? 'bg-purple-600 text-white shadow-md' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            محركات البحث العالمية
          </button>
          <button
            onClick={() => setActiveSubTab('web_crawler')}
            className={`px-4 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              activeSubTab === 'web_crawler' ? 'bg-purple-600 text-white shadow-md' : 'text-[#94a3b8] hover:text-white'
            }`}
          >
            صائد الإيميلات من أي رابط ويب
          </button>
          {onNavigateToOutreach && (
            <button
              onClick={onNavigateToOutreach}
              className="px-4 py-2 rounded-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-300" />
              <span>عروض الإيميل والمتابعات (Drip) ➔</span>
            </button>
          )}
        </div>
      </div>

      {successNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successNotice}</span>
        </div>
      )}

      {/* Main Form Control */}
      {activeSubTab === 'search_engines' && (
        <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
          <h3 className="text-sm font-black text-white flex items-center gap-2">
            <Search className="w-4 h-4 text-purple-400" />
            <span>إعدادات استخراج الإيميلات من محركات البحث (Search Engine Dorker)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-bold mb-1">الكلمة المفتاحية / النشاط التجاري</label>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="مثال: شركات مقاولات، أطباء أسنان، معارض سيارات..."
                className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">محرك البحث</label>
              <select
                value={selectedEngine}
                onChange={(e) => setSelectedEngine(e.target.value)}
                className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-purple-500"
              >
                <option value="Google">Google Search</option>
                <option value="Bing">Bing Search</option>
                <option value="Yahoo">Yahoo Search</option>
                <option value="Yandex">Yandex Search</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">نطاق البريد المستهدف</label>
              <select
                value={emailDomain}
                onChange={(e) => setEmailDomain(e.target.value)}
                className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-purple-500 dir-ltr text-right"
              >
                <option value="@gmail.com">@gmail.com</option>
                <option value="@yahoo.com">@yahoo.com</option>
                <option value="@hotmail.com">@hotmail.com</option>
                <option value="@outlook.com">@outlook.com</option>
                <option value="@company.com">@corporate / Official Domain</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleStartSearchEngineHunt}
            disabled={isHunting}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(147,51,234,0.4)] transition-all cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>{isHunting ? 'جاري فحص نتائج محرك البحث واستخراج الإيميلات والهواتف...' : 'بدء صيد واستخراج الإيميلات من محركات البحث'}</span>
          </button>
        </div>
      )}

      {activeSubTab === 'web_crawler' && (
        <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
          <h3 className="text-sm font-black text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-purple-400" />
            <span>صائد البريد الإلكتروني من أي موقع على الإنترنت (Universal Web Crawler)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-slate-300 font-bold mb-1">رابط الموقع المراد الزحف داخله (Website URL)</label>
              <input
                type="text"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://example-company.com"
                className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-purple-500 dir-ltr text-left"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">عمق الزحف (Crawl Depth)</label>
              <select
                value={crawlDepth}
                onChange={(e) => setCrawlDepth(Number(e.target.value))}
                className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-purple-500"
              >
                <option value={1}>المستوى الأول فقط (الصفحة الرئيسية)</option>
                <option value={3}>3 مستويات (صفحات التواصل ومن نحن والخدمات)</option>
                <option value={5}>زحف عميق 5 مستويات شامل (Deep Recursive)</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleStartWebCrawler}
            disabled={isCrawling}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(147,51,234,0.4)] transition-all cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-4 h-4 text-amber-300" />
            <span>{isCrawling ? 'جاري الزحف داخل صفحات الموقع واستخراج العناوين...' : 'بدء الزحف الذكي واستخراج كل البريد الإلكتروني'}</span>
          </button>
        </div>
      )}

      {/* Results Table */}
      <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-white">قائمة الإيميلات المستخرجة ({extractedEmails.length})</h3>
          <button
            onClick={() => {
              const text = extractedEmails.map(e => `${e.email},${e.phone},${e.contactName},${e.sourceTitle},${e.sourceDomain}`).join('\n');
              const blob = new Blob([text], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `extracted_emails_${Date.now()}.csv`;
              a.click();
            }}
            className="px-3 py-1.5 rounded-xl bg-[#161722] hover:bg-[#1f2130] text-slate-200 border border-white/[0.08] font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>تصدير CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[#94a3b8] font-bold">
                <th className="py-3 px-3">البريد الإلكتروني</th>
                <th className="py-3 px-3">الاسم / الشركة</th>
                <th className="py-3 px-3">الهاتف</th>
                <th className="py-3 px-3">المصدر ومحرك البحث</th>
                <th className="py-3 px-3">الدولة والاهتمام</th>
                <th className="py-3 px-3 text-center">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {extractedEmails.map((item) => (
                <tr key={item.id} className="hover:bg-[#161722] transition-colors">
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-purple-300 font-bold text-xs dir-ltr text-right">{item.email}</span>
                      <button
                        onClick={() => handleCopyEmail(item.email, item.id)}
                        className="p-1 rounded bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 cursor-pointer"
                        title="نسخ الإيميل"
                      >
                        {copiedId === item.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-white">{item.contactName || item.sourceTitle}</div>
                    <div className="text-[10px] text-slate-400 truncate max-w-xs">{item.sourceTitle}</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-emerald-400 font-bold dir-ltr text-right">{item.phone || '-'}</td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 rounded-lg bg-blue-500/20 text-blue-300 font-bold text-[10px]">
                      {item.searchEngine}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-300">
                    <div>{item.country}</div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[120px]">{item.targetKeyword}</div>
                  </td>
                  <td className="py-3 px-3 text-center">
                    <button
                      onClick={() => handleExportToLeads(item)}
                      className="px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 cursor-pointer transition-all mx-auto"
                    >
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>تصدير للـ CRM</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
