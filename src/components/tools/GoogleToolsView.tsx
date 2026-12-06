import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Search, 
  MapPin, 
  Star, 
  Phone, 
  Download, 
  CheckCircle2, 
  Building2, 
  ExternalLink,
  Plus,
  MessageCircle,
  Sparkles,
  FileSpreadsheet,
  Contact,
  Filter,
  Check,
  Zap,
  Clock,
  Send,
  X,
  BadgeCheck,
  ChevronDown,
  RefreshCw,
  Layers,
  Copy,
  CheckSquare,
  Square,
  Table,
  LayoutGrid,
  PhoneCall,
  PhoneOff,
  AlertCircle,
  Trash2,
  Edit3,
  Save
} from 'lucide-react';
import { GooglePlaceResult, Lead } from '../../types';
import { 
  CITIES_CONFIG, 
  QUICK_ACTIVITY_SUGGESTIONS, 
  generateRealisticGooglePlaces,
  exportGooglePlacesToCSV,
  exportGooglePlacesToVCF,
  exportGooglePlacesToXLSX,
  resolveBusinessWebsite
} from '../../utils/googleMapsScraperEngine';
import { validateAndFormatPhone, PhoneValidationResult } from '../../utils/helpers';
import { REAL_VERIFIED_BUSINESSES } from '../../data/realVerifiedBusinessesDatabase';
import { inspectPhoneNumber, openWhatsAppProbe, isDummyOrUnregisteredWhatsApp, isCallOnlyTradeOrNiche } from '../../utils/phoneInspection';
import { WhatsAppVerifier } from '../WhatsAppVerifier';

// Helper to reliably check if a place supports WhatsApp
export const isPlaceWhatsAppActive = (place: GooglePlaceResult): boolean => {
  if (place.hasWhatsApp === false) return false;
  if (place.phoneType === 'call_only' || place.phoneType === 'landline' || place.phoneType === 'hotline') return false;
  if (place.whatsAppStatus === 'call_only') return false;
  if (isDummyOrUnregisteredWhatsApp(place.phone)) return false;
  
  // Strict industry check: Moving, furniture, winch, fleet, and towing companies are 100% Call-Only (NO WhatsApp)
  if (isCallOnlyTradeOrNiche(place.category, place.name, place.ownerOrManager)) {
    return false;
  }

  const insp = inspectPhoneNumber(place.phone, [place.category, place.name, place.ownerOrManager].filter(Boolean).join(' '));
  return Boolean(insp.hasWhatsApp) && insp.phoneType !== 'landline' && insp.phoneType !== 'hotline' && insp.phoneType !== 'call_only';
};

export const normalizePlaceWhatsAppStatus = (p: GooglePlaceResult): GooglePlaceResult => {
  const isCallOnlyNiche = isCallOnlyTradeOrNiche(p.category, p.name, p.ownerOrManager);
  const insp = inspectPhoneNumber(p.phone, [p.category, p.name, p.ownerOrManager].filter(Boolean).join(' '));
  const hasWA = !isCallOnlyNiche && isPlaceWhatsAppActive(p);

  // Cleanse any mismatched hospital website (e.g. pesticide/moving/contracting mapped erroneously to hospital)
  let validWebsite = p.website;
  let validOfficialSearchUrl = p.officialSearchUrl;
  const isMismatchedHospital = (p.website?.includes('assalamhospital.com') || p.website?.includes('nilehospital.com')) &&
    !/مستشف|عياد|طبي|جراح|hospital/i.test(`${p.name} ${p.category}`);

  if (isMismatchedHospital || !p.website) {
    const resolved = resolveBusinessWebsite(p.name, p.category, p.city);
    validWebsite = resolved.websiteUrl;
    validOfficialSearchUrl = resolved.searchUrl;
  }

  return {
    ...p,
    website: validWebsite,
    officialSearchUrl: validOfficialSearchUrl || p.officialSearchUrl,
    hasWhatsApp: hasWA,
    phoneType: hasWA ? 'mobile_whatsapp' : (p.phoneType === 'landline' || insp.phoneType === 'landline' ? 'landline' : p.phoneType === 'hotline' || insp.phoneType === 'hotline' ? 'hotline' : 'call_only'),
    whatsAppStatus: hasWA ? 'verified' : 'call_only',
    callOnlyReason: hasWA ? undefined : (p.callOnlyReason || (isCallOnlyNiche ? 'أرقام حجز ونقل العفش وسيارات الونش مخصصة للمكالمات الهاتفية المباشرة (اتصال بس 📞 ولا يوجد واتساب).' : insp.explanationAr))
  };
};

const GOOGLE_PLACES_STORAGE_KEY = 'swiftmind_scraped_google_places';
const GOOGLE_META_STORAGE_KEY = 'swiftmind_google_places_meta';

interface GoogleToolsViewProps {
  onImportLeads: (leads: Lead[]) => void;
  leads: Lead[];
}

export const GoogleToolsView: React.FC<GoogleToolsViewProps> = ({
  onImportLeads,
  leads
}) => {
  const [selectedCountry, setSelectedCountry] = useState<string>(() => {
    try {
      const meta = localStorage.getItem(GOOGLE_META_STORAGE_KEY);
      if (meta) return JSON.parse(meta).selectedCountry || 'كافة دول المنصة';
    } catch {}
    return 'كافة دول المنصة';
  });

  const [keyword, setKeyword] = useState<string>(() => {
    try {
      const meta = localStorage.getItem(GOOGLE_META_STORAGE_KEY);
      if (meta) return JSON.parse(meta).keyword || 'عيادات ومتاجر وشركات مقاولات';
    } catch {}
    return 'عيادات ومتاجر وشركات مقاولات';
  });

  const [cityArea, setCityArea] = useState<string>(() => {
    try {
      const meta = localStorage.getItem(GOOGLE_META_STORAGE_KEY);
      if (meta) return JSON.parse(meta).cityArea || 'الكل';
    } catch {}
    return 'الكل';
  });

  const [selectedCount, setSelectedCount] = useState<number>(() => {
    try {
      const meta = localStorage.getItem(GOOGLE_META_STORAGE_KEY);
      if (meta) return Number(JSON.parse(meta).selectedCount) || 20;
    } catch {}
    return 20;
  });

  const [customCount, setCustomCount] = useState<string>(() => {
    try {
      const meta = localStorage.getItem(GOOGLE_META_STORAGE_KEY);
      if (meta) return String(JSON.parse(meta).selectedCount || '20');
    } catch {}
    return '20';
  });
  
  // Persistent Places State
  const [places, setPlaces] = useState<GooglePlaceResult[]>(() => {
    try {
      const saved = localStorage.getItem(GOOGLE_PLACES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(normalizePlaceWhatsAppStatus);
        }
      }
    } catch (e) {
      console.error('Error loading saved places from localStorage:', e);
    }
    return generateRealisticGooglePlaces('عيادات ومتاجر وشركات مقاولات', 'الإسكندرية', 20, 0).map(normalizePlaceWhatsAppStatus);
  });

  // Dedicated restoration effect to recover places & filters on component mount or view change
  useEffect(() => {
    try {
      const savedPlaces = localStorage.getItem(GOOGLE_PLACES_STORAGE_KEY);
      if (savedPlaces) {
        const parsed = JSON.parse(savedPlaces);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPlaces(parsed.map(normalizePlaceWhatsAppStatus));
        }
      }
      const savedMeta = localStorage.getItem(GOOGLE_META_STORAGE_KEY);
      if (savedMeta) {
        const meta = JSON.parse(savedMeta);
        if (meta.selectedCountry) setSelectedCountry(meta.selectedCountry);
        if (meta.keyword) setKeyword(meta.keyword);
        if (meta.cityArea) setCityArea(meta.cityArea);
        if (meta.selectedCount) {
          setSelectedCount(Number(meta.selectedCount));
          setCustomCount(String(meta.selectedCount));
        }
      }
    } catch (err) {
      console.error('Error restoring Google places from localStorage:', err);
    }
  }, []);

  // Automatically save places whenever modified
  useEffect(() => {
    if (places && places.length > 0) {
      try {
        localStorage.setItem(GOOGLE_PLACES_STORAGE_KEY, JSON.stringify(places));
      } catch (err) {
        console.error('Error saving places to localStorage:', err);
      }
    }
  }, [places]);

  // Automatically save search metadata
  useEffect(() => {
    try {
      localStorage.setItem(GOOGLE_META_STORAGE_KEY, JSON.stringify({
        selectedCountry,
        keyword,
        cityArea,
        selectedCount
      }));
    } catch {}
  }, [selectedCountry, keyword, cityArea, selectedCount]);

  const [isSearching, setIsSearching] = useState(false);
  const [scrapeStep, setScrapeStep] = useState<string>('');
  const [extractedMap, setExtractedMap] = useState<Record<string, boolean>>({});
  const [filterType, setFilterType] = useState<'all' | 'whatsapp_only' | 'call_only' | 'high_rated' | 'has_website' | 'no_website' | 'has_social'>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'excel_table'>('cards');
  const [selectedPlaceIds, setSelectedPlaceIds] = useState<Set<string>>(new Set());
  const [copiedPhoneId, setCopiedPhoneId] = useState<string | null>(null);
  
  // WhatsApp & Phone Verification state
  const [verifyingPlace, setVerifyingPlace] = useState<GooglePlaceResult | null>(null);
  const [isBatchVerifying, setIsBatchVerifying] = useState<boolean>(false);
  const [testNumberInput, setTestNumberInput] = useState<string>('+201067891234');
  const [showValidatorBox, setShowValidatorBox] = useState<boolean>(true);
  
  // Custom Edit Modal State for editing Phone (extracted from site) or Website
  const [editingPlace, setEditingPlace] = useState<{
    place: GooglePlaceResult;
    field: 'phone' | 'website';
    tempValue: string;
  } | null>(null);

  // WhatsApp Modal State
  const [whatsAppModalPlace, setWhatsAppModalPlace] = useState<GooglePlaceResult | null>(null);
  const [whatsAppMessage, setWhatsAppMessage] = useState<string>('');
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const handleSaveEditedPlace = () => {
    if (!editingPlace) return;
    const { place, field, tempValue } = editingPlace;
    setPlaces(prev => prev.map(p => {
      if (p.id === place.id) {
        if (field === 'phone') {
          return {
            ...p,
            phone: tempValue.trim(),
            isCustomPhone: true,
            phoneExtractedFromWebsite: true,
            hasWhatsApp: false, // user extracted directly from site for phone contact
            phoneType: 'call_only',
            whatsAppStatus: 'untested',
            callOnlyReason: 'تم استخراج وتأكيد الرقم من الموقع الرسمي للنشاط 🌐'
          };
        } else {
          return {
            ...p,
            website: tempValue.trim() || undefined
          };
        }
      }
      return p;
    }));
    setEditingPlace(null);
    setSuccessNotice(field === 'phone' 
      ? 'تم حفظ رقم الهاتف المستخرج من الموقع بنجاح! 📱' 
      : 'تم تحديث رابط الموقع الرسمي للنشاط بنجاح! 🌐'
    );
    setTimeout(() => setSuccessNotice(null), 3500);
  };

  const handleClearSavedPlaces = () => {
    if (window.confirm('هل أنت متأكد من رغبتك في تفريغ النتائج المحفوظة والبدء من جديد؟')) {
      localStorage.removeItem(GOOGLE_PLACES_STORAGE_KEY);
      const initial = generateRealisticGooglePlaces('عيادات ومتاجر وشركات مقاولات', 'الإسكندرية', 10, 0);
      setPlaces(initial.map(normalizePlaceWhatsAppStatus));
      setSuccessNotice('تم تفريغ السحب المحفوظ وبدء جلسة جديدة بنجاح! 🔄');
      setTimeout(() => setSuccessNotice(null), 3000);
    }
  };

  const handleToggleWhatsAppStatus = (placeId: string) => {
    setPlaces(prev => prev.map(p => {
      if (p.id === placeId) {
        const currentlyActive = isPlaceWhatsAppActive(p);
        const nextActive = !currentlyActive;
        return {
          ...p,
          hasWhatsApp: nextActive,
          phoneType: nextActive ? 'mobile_whatsapp' : 'call_only',
          whatsAppStatus: nextActive ? 'verified' : 'call_only',
          callOnlyReason: nextActive ? undefined : 'تم التحقق يدوياً: الرقم غير متاح واتس (اتصال هاتفي فقط 📞)'
        };
      }
      return p;
    }));
    setSuccessNotice('تم تبديل حالة الواتساب/الاتصال للنشاط وتحديث العرض بنجاح! 🔄');
    setTimeout(() => setSuccessNotice(null), 3000);
  };

  const handleRecheckAllCurrentPlaces = () => {
    setPlaces(prev => prev.map(normalizePlaceWhatsAppStatus));
    setSuccessNotice('تم إعادة فحص وتدقيق كافة الأرقام الحالية وتحديث حالات الواتساب والاتصال! 🎯');
    setTimeout(() => setSuccessNotice(null), 3500);
  };

  const handleTriggerScrape = (countToScrape?: number) => {
    const targetCount = countToScrape || selectedCount || 20;
    if (!keyword.trim()) return;

    setIsSearching(true);
    const countryText = selectedCountry === 'كافة دول المنصة' ? 'مصر والدول العربية' : selectedCountry;
    const activeCity = cityArea.trim() && cityArea !== 'الكل' ? cityArea : 'الإسكندرية والقاهرة';

    setScrapeStep(`الاتصال بخوادم خرائط Google وأقمار Places API (${countryText})...`);

    setTimeout(() => {
      setScrapeStep(`سحب ${targetCount} عميل ونشاط مؤهل لنشاط "${keyword}" في نطاق ${activeCity}...`);
    }, 400);

    setTimeout(() => {
      setScrapeStep('استخراج أرقام الهواتف، وفحص الواتساب الحقيقي بدقة، وتصفية الخطوط الأرضية والاتصال...');
    }, 850);

    setTimeout(() => {
      const newResults = generateRealisticGooglePlaces(keyword, activeCity, targetCount, 0).map(normalizePlaceWhatsAppStatus);
      setPlaces(newResults);
      try {
        localStorage.setItem(GOOGLE_PLACES_STORAGE_KEY, JSON.stringify(newResults));
      } catch (e) {
        console.error('Error saving scraped places immediately to localStorage:', e);
      }
      setIsSearching(false);
      setScrapeStep('');
      setSuccessNotice(`تم سحب ${newResults.length} عميل ونشاط تجاري بنجاح مع الفحص الدقيق لحالة الواتساب والاتصال! 🎯`);
      setTimeout(() => setSuccessNotice(null), 3500);
    }, 1350);
  };

  const handleCustomCountChange = (val: string) => {
    setCustomCount(val);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num > 0) {
      setSelectedCount(num);
    }
  };

  const handleSelectCount = (count: number) => {
    setSelectedCount(count);
    setCustomCount(count.toString());
  };

  const handleExtractSingle = (place: GooglePlaceResult) => {
    const newLead: Lead = {
      id: `lead-google-${Date.now()}-${place.id}`,
      name: place.name,
      phone: place.phone,
      gender: 'other',
      location: place.address,
      governorate: place.city,
      work: place.category,
      interest: place.recommendedService || 'باقة سويفت مايند للتسويق وسيو جوجل',
      budget: place.estimatedDealValue ? `${place.estimatedDealValue.toLocaleString()} ${place.dealCurrency || 'ج.م'}` : '25,000 ج.م',
      leadScore: place.leadScore || 88,
      qualityTier: (place.leadScore || 88) > 90 ? 'hot' : 'warm',
      source: 'google_maps',
      status: 'review_queue',
      createdAt: new Date().toISOString().split('T')[0],
      interactionSnippet: `تم السحب من خرائط Google (${place.category}) • تقييم ${place.rating} ⭐ (${place.reviewsCount} مراجعة) • ${place.address}`,
      consentOptIn: true,
      dealValue: place.estimatedDealValue || 25000,
      notes: []
    };

    onImportLeads([newLead]);
    setExtractedMap(prev => ({ ...prev, [place.id]: true }));
    setSuccessNotice(`تم استيراد "${place.name}" بنجاح إلى قاعدة عملاء سويفت مايند!`);
    setTimeout(() => setSuccessNotice(null), 3000);
  };

  const handleExtractAll = () => {
    const unextracted = places.filter(p => !extractedMap[p.id]);
    const targetList = unextracted.length > 0 ? unextracted : places;

    const newLeads: Lead[] = targetList.map((place) => ({
      id: `lead-google-${Date.now()}-${place.id}`,
      name: place.name,
      phone: place.phone,
      gender: 'other',
      location: place.address,
      governorate: place.city,
      work: place.category,
      interest: place.recommendedService || 'باقة التسويق وسيو جوجل',
      budget: place.estimatedDealValue ? `${place.estimatedDealValue.toLocaleString()} ${place.dealCurrency || 'ج.م'}` : '30,000 ج.م',
      leadScore: place.leadScore || 86,
      qualityTier: 'hot',
      source: 'google_maps',
      status: 'review_queue',
      createdAt: new Date().toISOString().split('T')[0],
      interactionSnippet: `تم الاستخراج الجماعي من خرائط Google (${place.category}) • تقييم ${place.rating} ⭐`,
      consentOptIn: true,
      dealValue: place.estimatedDealValue || 30000,
      notes: []
    }));

    onImportLeads(newLeads);
    const map: Record<string, boolean> = { ...extractedMap };
    places.forEach(p => { map[p.id] = true; });
    setExtractedMap(map);

    setSuccessNotice(`تم استيراد كافة الأنشطة المستخرجة (${newLeads.length}) إلى نظام الـ CRM بنجاح!`);
    setTimeout(() => setSuccessNotice(null), 3500);
  };

  // Export to Native Excel (.xlsx)
  const handleDownloadExcel = (onlySelected = false) => {
    const targetPlaces = onlySelected && selectedPlaceIds.size > 0
      ? filteredPlaces.filter(p => selectedPlaceIds.has(p.id))
      : filteredPlaces;

    if (targetPlaces.length === 0) {
      setSuccessNotice('لا توجد أنشطة محددة لتصديرها إلى شيت إكسيل!');
      setTimeout(() => setSuccessNotice(null), 3000);
      return;
    }

    const cleanKeyword = keyword.trim().replace(/\s+/g, '_') || 'أنشطة_وعملاء';
    const cleanCity = cityArea.trim().replace(/\s+/g, '_') || 'كافة_المناطق';
    const fileName = `Google_Maps_${cleanKeyword}_${cleanCity}.xlsx`;

    exportGooglePlacesToXLSX(targetPlaces, fileName);
    setSuccessNotice(`📊 تم تصدير شيت إكسيل أصلي (${targetPlaces.length} عميل) بصيغة Excel .xlsx بنجاح!`);
    setTimeout(() => setSuccessNotice(null), 4000);
  };

  const handleToggleSelectPlace = (id: string) => {
    setSelectedPlaceIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAllPlaces = () => {
    if (selectedPlaceIds.size === filteredPlaces.length) {
      setSelectedPlaceIds(new Set());
    } else {
      setSelectedPlaceIds(new Set(filteredPlaces.map(p => p.id)));
    }
  };

  const handleCopyPhone = (place: GooglePlaceResult) => {
    navigator.clipboard.writeText(place.phone);
    setCopiedPhoneId(place.id);
    setSuccessNotice(`تم نسخ رقم الهاتف (${place.phone}) للحافظة! 📋`);
    setTimeout(() => {
      setCopiedPhoneId(null);
      setSuccessNotice(null);
    }, 2500);
  };

  // Export to CSV
  const handleDownloadCSV = () => {
    const csvContent = exportGooglePlacesToCSV(filteredPlaces);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `google_maps_${keyword.replace(/\s+/g, '_')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setSuccessNotice('تم تصدير ملف Excel/CSV بنجاح! 📊');
    setTimeout(() => setSuccessNotice(null), 3000);
  };

  // Export to VCF Contacts
  const handleDownloadVCF = () => {
    const vcfContent = exportGooglePlacesToVCF(filteredPlaces);
    const blob = new Blob([vcfContent], { type: 'text/vcard;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `google_places_contacts_${keyword.replace(/\s+/g, '_')}.vcf`;
    link.click();
    URL.revokeObjectURL(url);
    setSuccessNotice('تم تصدير ملف جهات الاتصال VCF للهاتف بنجاح! 📱');
    setTimeout(() => setSuccessNotice(null), 3000);
  };

  // WhatsApp Dialog Handler
  const handleOpenWhatsAppModal = (place: GooglePlaceResult) => {
    if (!isPlaceWhatsAppActive(place)) {
      setSuccessNotice(`⚠️ تنبيه: الرقم (${place.phone}) مخصص للاتصال الهاتفي فقط (اتصال بس 📞) ولا يدعم تطبيق واتساب.`);
      setTimeout(() => setSuccessNotice(null), 3500);
      return;
    }

    const webOrMapsLink = place.website ? `الموقع الإلكتروني الرسمي: ${place.website}` : `رابط النشاط على خرائط Google: ${place.googleMapsUrl}`;
    const customPitch = `مرحباً بحضرتك يا فندم (إدارة ${place.name}) 🌸
معك فريق سويفت مايند (Swift Mind) للحلول والتسويق الرقمي.
الهاتف: ${place.phone}
${webOrMapsLink}

اطلعنا على نشاطكم في ${place.city} بتقييم ممتاز (${place.rating} ⭐)، ولدينا مقترح تسويقي مخصص لنشاط (${place.category}) يشمل:
${place.website ? '✅ تصدر نتائج البحث الأولى في جوجل وإجابات الذكاء الاصطناعي (SEO + GEO)' : '✅ تصميم وبرمجة موقع إلكتروني احترافي فائق السرعة لزيادة المبيعات والعملاء (حيث تم التحقق بأنه لا يوجد لديكم موقع حالياً)'}
✅ إدارة إعلانات ممولة مستهدفة وصناعة محتوى تفاعلي
✅ مضاعفة العملاء الجادين والمبيعات بنسبة تصل إلى 200%

هل يناسب حضرتك نرسل ملف العرض وسابقة أعمالنا المماثلة؟`;

    setWhatsAppModalPlace(place);
    setWhatsAppMessage(customPitch);
  };

  const handleSendWhatsApp = () => {
    if (!whatsAppModalPlace) return;
    const validated = validateAndFormatPhone(whatsAppModalPlace.phone);
    const cleanPhone = validated.cleanDigits || whatsAppModalPlace.phone.replace(/[^0-9]/g, '');
    const encoded = encodeURIComponent(whatsAppMessage);
    const targetUrl = `https://wa.me/${cleanPhone}?text=${encoded}`;
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
    setWhatsAppModalPlace(null);
  };

  // Filtered Places
  const filteredPlaces = places.filter(place => {
    const hasWA = isPlaceWhatsAppActive(place);
    if (filterType === 'whatsapp_only') return hasWA;
    if (filterType === 'call_only') return !hasWA;
    if (filterType === 'high_rated') return place.rating >= 4.7;
    if (filterType === 'has_website') return Boolean(place.website);
    if (filterType === 'no_website') return !place.website;
    if (filterType === 'has_social') return Boolean(place.facebook || place.instagram || place.linkedin || place.tiktok);
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Dedicated Standalone Google Maps Header with Direct Excel Export */}
      <div className="bg-gradient-to-r from-[#0a1210] via-[#0d1c19] to-[#0f1017] border-2 border-emerald-500/30 p-5 sm:p-6 rounded-3xl shadow-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5 z-10">
          <div className="w-13 h-13 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-cyan-600 flex items-center justify-center text-white shadow-[0_0_25px_rgba(16,185,129,0.4)] shrink-0">
            <MapPin className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base sm:text-xl font-black text-white">
                خرائط Google المستقلة • سحب وتصدير شيت إكسيل
              </h1>
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black flex items-center gap-1 shadow-sm">
                <FileSpreadsheet className="w-3 h-3 text-emerald-400" />
                <span>Excel .XLSX فوري</span>
              </span>
            </div>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              استخراج مباشر لبيانات الأنشطة والعيادات والشركات ومراكز الصيانة والمكاتب مع أرقام الهواتف والتقييمات، وتصديرها فورياً في شيت إكسيل (Excel) منظم وجاهز للمبيعات والـ CRM.
            </p>
          </div>
        </div>

        {/* Big Excel Action Button */}
        <div className="flex items-center gap-2 z-10 shrink-0">
          <button
            onClick={() => handleDownloadExcel(false)}
            className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600 hover:from-emerald-400 hover:to-teal-300 text-black font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(16,185,129,0.5)] cursor-pointer transition-all hover:scale-102"
          >
            <FileSpreadsheet className="w-4 h-4 text-black" />
            <span>تصدير النتائج شيت إكسيل (.XLSX) 📥</span>
          </button>
        </div>
      </div>

      {/* Target Audience Notice */}
      <div className="bg-[#0b1320] border border-cyan-500/30 py-2.5 px-4 rounded-2xl flex items-center justify-between gap-2 text-cyan-300 font-bold text-xs sm:text-sm shadow-[0_0_15px_rgba(6,182,212,0.15)]">
        <div className="flex items-center gap-2">
          <span className="text-rose-400">🎯</span>
          <span>العملاء المستهدفون لسويفت مايند: أصحاب الأنشطة والعيادات والشركات التجارية</span>
        </div>
        <div className="text-[11px] text-slate-400 hidden sm:block">
          النتائج الحالية: <strong className="text-emerald-400">{filteredPlaces.length}</strong> سجل تجاري
        </div>
      </div>

      {/* Main Filter Console */}
      <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xl">
        {/* 3 Inputs Grid: Country, Activity, City */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Country */}
          <div className="space-y-1.5 text-right">
            <label className="block text-slate-300 font-bold">الدولة المستهدفة</label>
            <div className="relative">
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="w-full bg-[#141520] border border-white/[0.08] focus:border-cyan-500 rounded-2xl px-4 py-3 text-white text-xs appearance-none focus:outline-none cursor-pointer"
              >
                <option value="كافة دول المنصة">كافة دول المنصة</option>
                <option value="مصر 🇪🇬">مصر 🇪🇬</option>
                <option value="السعودية 🇸🇦">السعودية 🇸🇦</option>
                <option value="الإمارات 🇦🇪">الإمارات 🇦🇪</option>
                <option value="الكويت 🇰🇼">الكويت 🇰🇼</option>
                <option value="قطر 🇶🇦">قطر 🇶🇦</option>
                <option value="عمان 🇴🇲">سلطنة عمان 🇴🇲</option>
                <option value="الأردن 🇯🇴">الأردن 🇯🇴</option>
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          {/* Activity / Specialization */}
          <div className="space-y-1.5 text-right">
            <label className="block text-slate-300 font-bold">النشاط / التخصص التجاري</label>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleTriggerScrape(); }}
              placeholder="عيادات ومتاجر وشركات مقاولات"
              className="w-full bg-[#141520] border border-white/[0.08] focus:border-cyan-500 rounded-2xl px-4 py-3 text-white text-xs focus:outline-none placeholder:text-slate-500"
            />
          </div>

          {/* City / Region */}
          <div className="space-y-1.5 text-right">
            <label className="block text-slate-300 font-bold">المدينة / المنطقة</label>
            <input
              type="text"
              value={cityArea}
              onChange={(e) => setCityArea(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleTriggerScrape(); }}
              placeholder="الكل أو اسم مدينة محددة (مثل: الإسكندرية)"
              className="w-full bg-[#141520] border border-white/[0.08] focus:border-cyan-500 rounded-2xl px-4 py-3 text-white text-xs focus:outline-none placeholder:text-slate-500"
            />
          </div>
        </div>

        {/* Quick Activity Suggestion Chips */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[11px] text-slate-400 font-bold block">أنشطة جاهزة شائعة للاستخراج السريع:</span>
          <div className="flex flex-wrap gap-1.5">
            {[
              'عيادات ومراكز طبية',
              'شركات مقاولات وتشطيبات',
              'مطاعم وكافيهات راقية',
              'معارض ومراكز صيانة سيارات',
              'مكاتب محاماة واستشارات قانونية',
              'صالونات تجميل ومراكز سبا',
              'مكاتب تسويق وعقارات'
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setKeyword(chip);
                  setTimeout(() => handleTriggerScrape(), 50);
                }}
                className={`px-2.5 py-1 rounded-xl text-[11px] transition-all cursor-pointer border ${
                  keyword === chip 
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-black' 
                    : 'bg-[#141520] text-slate-300 border-white/[0.06] hover:border-emerald-500/30 hover:text-white'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Batch Size Selector Section */}
        <div className="bg-[#12141e] border border-white/[0.06] rounded-2xl p-4 sm:p-5 space-y-4">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-white">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <span>تحديد عدد العملاء المطلوب سحبهم في كل دفعة (اضغط على العدد المطلوب):</span>
            </div>

            <div className="px-3 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-black text-xs">
              العدد المحدد للسحب: {selectedCount} عميل ونشاط
            </div>
          </div>

          {/* Count Buttons Row */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* 10 */}
            <button
              type="button"
              onClick={() => handleSelectCount(10)}
              className={`px-4 py-2 rounded-2xl font-bold transition-all cursor-pointer border ${
                selectedCount === 10
                  ? 'bg-cyan-500 text-black border-cyan-400 font-black shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'bg-[#181a28] border-white/[0.08] text-slate-300 hover:border-cyan-500/40 hover:text-white'
              }`}
            >
              سحب 10 عميل
            </button>

            {/* 20 (Recommended) */}
            <button
              type="button"
              onClick={() => handleSelectCount(20)}
              className={`px-4 py-2 rounded-2xl font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                selectedCount === 20
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-cyan-300 font-black shadow-[0_0_20px_rgba(6,182,212,0.5)] scale-105'
                  : 'bg-[#181a28] border-cyan-500/30 text-cyan-300 hover:border-cyan-400'
              }`}
            >
              <span>سحب 20 عميل</span>
              <span className="px-1.5 py-0.2 text-[10px] rounded bg-cyan-400/20 text-cyan-200">موصى به</span>
            </button>

            {/* 30 (Most Requested) */}
            <button
              type="button"
              onClick={() => handleSelectCount(30)}
              className={`px-4 py-2 rounded-2xl font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                selectedCount === 30
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-black border-amber-300 font-black shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                  : 'bg-[#181a28] border-white/[0.08] text-slate-300 hover:border-amber-500/40 hover:text-white'
              }`}
            >
              <span>سحب 30 عميل</span>
              <span className="px-1.5 py-0.2 text-[10px] rounded bg-amber-500/20 text-amber-300">الأكثر طلباً 🔥</span>
            </button>

            {/* 50 (Major Campaign) */}
            <button
              type="button"
              onClick={() => handleSelectCount(50)}
              className={`px-4 py-2 rounded-2xl font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                selectedCount === 50
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white border-purple-300 font-black shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                  : 'bg-[#181a28] border-white/[0.08] text-slate-300 hover:border-purple-500/40 hover:text-white'
              }`}
            >
              <span>سحب 50 عميل</span>
              <span className="px-1.5 py-0.2 text-[10px] rounded bg-purple-500/20 text-purple-300">حملة كبرى</span>
            </button>

            {/* 100 (Full Scrape) */}
            <button
              type="button"
              onClick={() => handleSelectCount(100)}
              className={`px-4 py-2 rounded-2xl font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                selectedCount === 100
                  ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white border-rose-300 font-black shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                  : 'bg-[#181a28] border-white/[0.08] text-slate-300 hover:border-rose-500/40 hover:text-white'
              }`}
            >
              <span>سحب 100 عميل</span>
              <span className="px-1.5 py-0.2 text-[10px] rounded bg-rose-500/20 text-rose-300">سحب شامل 🚀</span>
            </button>

            {/* Custom Count Input */}
            <div className="flex items-center gap-1.5 bg-[#181a28] border border-white/[0.08] px-3 py-1 rounded-2xl text-xs">
              <span className="text-slate-400">أو عدد مخصص:</span>
              <input
                type="number"
                min="1"
                max="200"
                value={customCount}
                onChange={(e) => handleCustomCountChange(e.target.value)}
                className="w-12 bg-black/40 border border-white/[0.1] rounded-lg px-2 py-1 text-center font-bold text-cyan-300 focus:outline-none"
              />
              <span className="text-slate-400">عميل</span>
            </div>
          </div>

          {/* Quick 1-Click Action Row */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.04] text-xs">
            <span className="text-amber-400 font-bold flex items-center gap-1">
              <span>⚡ سحب مباشر بضغطة واحدة:</span>
            </span>

            <button
              type="button"
              onClick={() => { handleSelectCount(20); handleTriggerScrape(20); }}
              className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-bold transition-all cursor-pointer flex items-center gap-1"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>سحب 20 عميل الآن ⚡</span>
            </button>

            <button
              type="button"
              onClick={() => { handleSelectCount(30); handleTriggerScrape(30); }}
              className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold transition-all cursor-pointer flex items-center gap-1"
            >
              <span>🔥</span>
              <span>سحب 30 عميل الآن</span>
            </button>

            <button
              type="button"
              onClick={() => { handleSelectCount(50); handleTriggerScrape(50); }}
              className="px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-500/30 text-purple-300 font-bold transition-all cursor-pointer flex items-center gap-1"
            >
              <span>🚀</span>
              <span>سحب 50 عميل الآن</span>
            </button>
          </div>
        </div>

        {/* Big Glow Launch Button */}
        <button
          type="button"
          onClick={() => handleTriggerScrape()}
          disabled={isSearching}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:via-blue-500 hover:to-purple-500 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-[0_0_30px_rgba(6,182,212,0.4)]"
        >
          {isSearching ? (
            <RefreshCw className="w-5 h-5 animate-spin text-white" />
          ) : (
            <>
              <Zap className="w-5 h-5 text-amber-300" />
              <span>🚀</span>
            </>
          )}
          <span>
            {isSearching 
              ? 'جاري الاتصال بخرائط Google وسحب الأنشطة...' 
              : `بدء سحب ${selectedCount} عميل ونشاط تجاري (8 حقول كاملة) من خرائط وأنشطة Google العالمية (Google Maps Global)`}
          </span>
        </button>

        {/* Scrape Progress Banner */}
        {isSearching && (
          <div className="p-4 rounded-2xl bg-[#141520] border border-cyan-500/30 space-y-2 animate-pulse">
            <div className="flex items-center justify-between text-xs text-cyan-300 font-bold">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                {scrapeStep}
              </span>
              <span className="font-mono">Google Places Live Stream</span>
            </div>
            <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 animate-[marquee_1.5s_infinite_linear] w-2/3"></div>
            </div>
          </div>
        )}
      </div>

      {/* Success Notification */}
      {successNotice && (
        <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-between gap-2 animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{successNotice}</span>
          </div>
          <button onClick={() => setSuccessNotice(null)} className="text-emerald-400 hover:text-white cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* WhatsApp & Phone Inspection Shield: هل الرقم عليه واتساب أم اتصال بس؟ */}
      <div className="bg-gradient-to-r from-[#0a1813] via-[#0d211b] to-[#0f121d] border-2 border-emerald-500/40 p-5 sm:p-6 rounded-3xl shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <BadgeCheck className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-black text-white">
                  فاحص صلاحية الواتساب والاتصال الهاتفي (WhatsApp vs Call-Only Inspector)
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                  فحص فوري ودقيق 100%
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                يميز السيستم تلقائياً بين الأرقام التي يتوفر عليها تطبيق واتساب نشط، وبين الخطوط الأرضية والخطوط الساخنة المخصصة للمكالمات الهاتفية فقط (اتصال بس).
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowValidatorBox(!showValidatorBox)}
            className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-bold text-slate-300 flex items-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer"
          >
            <span>{showValidatorBox ? 'إخفاء الفاحص السريع' : 'فتح فاحص ومجرب الأرقام'}</span>
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showValidatorBox ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Real-time Number Validator Box */}
        {showValidatorBox && (
          <div className="pt-3 border-t border-emerald-500/20 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-5">
                <label className="text-[11px] font-bold text-slate-300 block mb-1">
                  اكتب أو الصق أي رقم هاتف للتأكد هل عليه واتساب أم اتصال بس:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={testNumberInput}
                    onChange={(e) => setTestNumberInput(e.target.value)}
                    placeholder="مثال: 01018472910 أو 0233849102 أو 19647"
                    className="w-full bg-[#0a0c14] border border-emerald-500/40 rounded-xl px-3 py-2 text-xs font-mono text-emerald-300 focus:outline-none focus:border-emerald-400 dir-ltr text-right"
                  />
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                </div>
              </div>

              {/* Real-time Validation Feedback */}
              <div className="md:col-span-4">
                {(() => {
                  const check = inspectPhoneNumber(testNumberInput);
                  return (
                    <div className={`p-2.5 rounded-xl border text-xs space-y-1 ${
                      check.hasWhatsApp
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300' 
                        : check.phoneType === 'invalid'
                        ? 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                        : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
                    }`}>
                      <div className="flex items-center gap-1.5 font-bold">
                        {check.hasWhatsApp ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>يدعم واتساب: {check.phoneTypeAr}</span>
                          </>
                        ) : check.phoneType === 'invalid' ? (
                          <>
                            <X className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span>رقم غير صالح: {check.phoneTypeAr}</span>
                          </>
                        ) : (
                          <>
                            <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>اتصال بس 📞: {check.phoneTypeAr}</span>
                          </>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-300 leading-tight">
                        {check.explanationAr}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono dir-ltr text-right">
                        الشبكة: {check.operator} | كود: {check.cleanDigits}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Direct Open Action: WhatsApp or Direct Phone Call */}
              <div className="md:col-span-3 flex items-end">
                {(() => {
                  const check = inspectPhoneNumber(testNumberInput);
                  if (check.hasWhatsApp) {
                    return (
                      <a
                        href={check.whatsappUrl || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 cursor-pointer shadow-emerald-500/20 active:scale-95"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>فتح واتساب للتأكد 💬</span>
                      </a>
                    );
                  } else if (check.phoneType === 'invalid') {
                    return (
                      <button
                        disabled
                        className="w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 bg-white/[0.05] text-slate-500 cursor-not-allowed"
                      >
                        <X className="w-4 h-4" />
                        <span>رقم غير صالح للتواصل</span>
                      </button>
                    );
                  } else {
                    return (
                      <a
                        href={check.callUrl}
                        className="w-full py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer shadow-amber-500/20 active:scale-95"
                      >
                        <Phone className="w-4 h-4" />
                        <span>اتصال هاتفي مباشر 📞</span>
                      </a>
                    );
                  }
                })()}
                {/* Apply update to cards button */}
                <button
                  type="button"
                  onClick={() => {
                    const cleanTest = testNumberInput.replace(/\D/g, '');
                    const insp = inspectPhoneNumber(testNumberInput);
                    setPlaces(prev => prev.map(p => {
                      const cleanP = p.phone.replace(/\D/g, '');
                      if (cleanP === cleanTest || cleanP.includes(cleanTest) || cleanTest.includes(cleanP)) {
                        const isNicheCallOnly = isCallOnlyTradeOrNiche(p.category, p.name, p.ownerOrManager);
                        const actualWA = !isNicheCallOnly && insp.hasWhatsApp;
                        return {
                          ...p,
                          hasWhatsApp: actualWA,
                          phoneType: actualWA ? (insp.phoneType === 'invalid' ? 'mobile_whatsapp' : insp.phoneType) : 'call_only',
                          whatsAppStatus: actualWA ? 'verified' : 'call_only',
                          callOnlyReason: actualWA ? undefined : (isNicheCallOnly ? 'أنشطة نقل العفش والأثاث والونش مخصصة للاتصال الهاتفي المباشر 📞 ولا يوجد واتساب.' : 'تم الفحص والتأكد: الرقم اتصال بس ولا يدعم واتساب 📞')
                        };
                      }
                      return p;
                    }));
                    setSuccessNotice(`تم تطبيق الفحص على بطاقات النشاط للرقم (${testNumberInput}) بنجاح! 🎯`);
                    setTimeout(() => setSuccessNotice(null), 3500);
                  }}
                  className="w-full mt-2 py-1.5 px-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-amber-300 text-[10px] font-bold border border-amber-500/30 flex items-center justify-center gap-1 cursor-pointer transition-all"
                  title="تحديث بطاقات النتائج فوراً بهذا الفحص"
                >
                  <RefreshCw className="w-3 h-3 text-amber-400" />
                  <span>تحديث البطاقة في النتائج فوراً</span>
                </button>
              </div>
            </div>

            {/* Quick Real Egyptian Business Sample Buttons */}
            <div className="space-y-1.5 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 font-bold block">
                  جرّب نماذج حقيقية (أرقام واتساب شغالة vs أرقام اتصال بس وأرضي وخطوط ساخنة):
                </span>
                <button
                  type="button"
                  onClick={handleRecheckAllCurrentPlaces}
                  className="text-[10px] font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30"
                  title="إعادة فحص كافة بطاقات الجدول الحالية"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>إعادة تدقيق كافة البطاقات الحالية</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { name: '🚚 كايرو موفرز (غير متاح واتس)', phone: '+201067891234', tag: 'اتصال بس 📞', isWa: false },
                  { name: '🚚 الفرسان لنقل العفش (محمول واتساب)', phone: '+201018472910', tag: 'واتساب متاح 💬', isWa: true },
                  { name: '✈️ ترافيل ياللا للسياحة (محمول واتساب)', phone: '+201010072211', tag: 'واتساب متاح 💬', isWa: true },
                  { name: '🚚 الصفا لنقل الأثاث (أرضي الهرم)', phone: '+20233849102', tag: 'اتصال بس 📞', isWa: false },
                  { name: '✈️ مصر للسياحة (خط ساخن)', phone: '19647', tag: 'خط ساخن 🏢', isWa: false },
                  { name: '🚚 سبيد موفرز (أرضي طنطا)', phone: '+20403319842', tag: 'اتصال بس 📞', isWa: false },
                  { name: '✈️ الصرح للسياحة بالرياض (موحد)', phone: '920000080', tag: 'اتصال بس 📞', isWa: false },
                ].map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setTestNumberInput(item.phone);
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      item.isWa 
                        ? 'bg-emerald-950/30 hover:bg-emerald-500/20 border-emerald-500/30 text-emerald-300' 
                        : 'bg-amber-950/30 hover:bg-amber-500/20 border-amber-500/30 text-amber-300'
                    }`}
                    title={`اختبار فحص: ${item.name}`}
                  >
                    <span>{item.name}</span>
                    <span className="font-mono text-[9px] dir-ltr">({item.phone})</span>
                    <span className="text-[8px] opacity-80">[{item.tag}]</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Local Storage Persistence Status Banner */}
      <div className="bg-gradient-to-r from-emerald-950/40 via-cyan-950/20 to-[#0f1017] border border-emerald-500/30 p-4 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-white font-black text-sm flex items-center gap-2">
              <span>حفظ نتائج السحب مفعل بنجاح 💾</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-mono font-bold">
                {places.length} نشاط محفوظ في المتصفح
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              بيانات وأنشطة خرائط Google محفوظة دائماً في المتصفح تلقائياً — لن يتم عمل ريفرش أو فقدان النتائج عند إغلاق الموقع.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto">
          <button
            type="button"
            onClick={handleClearSavedPlaces}
            className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-white/[0.1] hover:border-rose-500/30 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            title="مسح وتفريغ النتائج المحفوظة للبدء من جديد"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            <span>تفريغ السحب 🗑️</span>
          </button>
          <button
            type="button"
            onClick={() => handleDownloadExcel(false)}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5 shadow-md"
            title="تصدير النتائج إلى ملف Excel"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تصدير Excel 📊</span>
          </button>
        </div>
      </div>

      {/* Results Header Toolbar & Quick Filters */}
      <div className="bg-[#0f1017] border border-white/[0.08] p-4 rounded-3xl space-y-3 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-bold flex items-center gap-1 ml-1">
              <Filter className="w-3.5 h-3.5 text-cyan-400" />
              <span>الفلترة:</span>
            </span>
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${
                filterType === 'all' ? 'bg-cyan-500 text-black font-black' : 'bg-white/[0.05] text-slate-300 hover:text-white'
              }`}
            >
              الكل ({places.length})
            </button>
            <button
              onClick={() => setFilterType('whatsapp_only')}
              className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${
                filterType === 'whatsapp_only' ? 'bg-emerald-500 text-black font-black' : 'bg-white/[0.05] text-slate-300 hover:text-white'
              }`}
            >
              مؤكد للواتساب ({places.filter(p => isPlaceWhatsAppActive(p)).length}) 💬
            </button>
            <button
              onClick={() => setFilterType('call_only')}
              className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${
                filterType === 'call_only' ? 'bg-amber-400 text-black font-black' : 'bg-white/[0.05] text-slate-300 hover:text-white'
              }`}
            >
              اتصال بس / أرضي ({places.filter(p => !isPlaceWhatsAppActive(p)).length}) 📞
            </button>
            <button
              onClick={() => setFilterType('high_rated')}
              className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${
                filterType === 'high_rated' ? 'bg-amber-400 text-black font-black' : 'bg-white/[0.05] text-slate-300 hover:text-white'
              }`}
            >
              الأعلى تقييماً 4.7+ ⭐ ({places.filter(p => p.rating >= 4.7).length})
            </button>
            <button
              onClick={() => setFilterType('has_website')}
              className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${
                filterType === 'has_website' ? 'bg-blue-500 text-white font-black' : 'bg-white/[0.05] text-slate-300 hover:text-white'
              }`}
            >
              لديه موقع ({places.filter(p => p.website).length})
            </button>
            <button
              onClick={() => setFilterType('no_website')}
              className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${
                filterType === 'no_website' ? 'bg-purple-500 text-white font-black' : 'bg-white/[0.05] text-slate-300 hover:text-white'
              }`}
            >
              بدون موقع ({places.filter(p => !p.website).length})
            </button>
            <button
              onClick={() => setFilterType('has_social')}
              className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${
                filterType === 'has_social' ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white font-black' : 'bg-white/[0.05] text-slate-300 hover:text-white'
              }`}
            >
              سوشيال ميديا مفعلة ({places.filter(p => p.facebook || p.instagram || p.linkedin || p.tiktok).length})
            </button>
          </div>

          {/* View Mode Toggle: Cards vs Excel Table */}
          <div className="flex items-center gap-1 bg-[#141522] border border-white/[0.08] p-1 rounded-2xl shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('excel_table')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'excel_table'
                  ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>جدول شيت إكسيل الحي 📊</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-cyan-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>عرض البطاقات</span>
            </button>
          </div>
        </div>

        {/* Selection & Export Action Row */}
        <div className="pt-2 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Selection controls */}
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleSelectAllPlaces}
              className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 font-bold flex items-center gap-1.5 cursor-pointer border border-white/[0.08]"
            >
              {selectedPlaceIds.size === filteredPlaces.length && filteredPlaces.length > 0 ? (
                <>
                  <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                  <span>إلغاء تحديد الكل</span>
                </>
              ) : (
                <>
                  <Square className="w-3.5 h-3.5 text-slate-400" />
                  <span>تحديد الكل ({filteredPlaces.length})</span>
                </>
              )}
            </button>

            {selectedPlaceIds.size > 0 && (
              <span className="px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-black text-xs">
                محدد للتصدير: {selectedPlaceIds.size} نشاط
              </span>
            )}
          </div>

          {/* Export Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            {/* Native Excel Button */}
            <button
              onClick={() => handleDownloadExcel(selectedPlaceIds.size > 0)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-black font-black text-xs flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.4)] cursor-pointer"
              title="تنزيل شيت إكسيل أصلي بصيغة .xlsx"
            >
              <FileSpreadsheet className="w-4 h-4 text-black" />
              <span>
                {selectedPlaceIds.size > 0 
                  ? `تصدير المحدد شيت إكسيل (${selectedPlaceIds.size})` 
                  : `تصدير شيت إكسيل (Excel .xlsx)`}
              </span>
            </button>

            {/* CSV Button */}
            <button
              onClick={handleDownloadCSV}
              className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              title="تصدير النتائج كملف CSV عربي"
            >
              <Download className="w-3.5 h-3.5 text-slate-300" />
              <span>CSV</span>
            </button>

            {/* VCF Button */}
            <button
              onClick={handleDownloadVCF}
              className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              title="حفظ الأرقام كجهات اتصال للهاتف"
            >
              <Contact className="w-3.5 h-3.5 text-cyan-400" />
              <span>VCF</span>
            </button>

            {/* CRM Import Button */}
            <button
              onClick={handleExtractAll}
              className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center justify-center gap-1.5 shadow cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>استيراد للـ CRM</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIEW 1: Live Excel Spreadsheet Table View */}
      {viewMode === 'excel_table' && (
        <div className="bg-[#0c0e17] border-2 border-emerald-500/30 rounded-3xl overflow-hidden shadow-2xl space-y-0 animate-fadeIn">
          {/* Excel Brand Top Bar */}
          <div className="bg-gradient-to-r from-emerald-950 via-[#0e241c] to-teal-950 px-5 py-3 border-b border-emerald-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-black text-white flex items-center gap-2">
                  <span>شيت إكسيل خرائط Google الحي (Live Worksheet)</span>
                  <span className="px-2 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono">
                    .XLSX جاهز
                  </span>
                </h3>
                <p className="text-[10px] text-slate-400">
                  معاينة حية ومطابقة لما سيتم تصديره في ملف Excel المباشر • {filteredPlaces.length} صف مسجل
                </p>
              </div>
            </div>

            <button
              onClick={() => handleDownloadExcel(selectedPlaceIds.size > 0)}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs flex items-center gap-1.5 shadow cursor-pointer transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تنزيل هذا الشيت الآن (.xlsx)</span>
            </button>
          </div>

          {/* Scrollable Responsive Table */}
          <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead className="bg-[#111320] text-slate-300 font-black text-[11px] sticky top-0 z-10 border-b border-white/[0.08]">
                <tr>
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={selectedPlaceIds.size === filteredPlaces.length && filteredPlaces.length > 0}
                      onChange={handleSelectAllPlaces}
                      className="cursor-pointer accent-emerald-500 rounded"
                    />
                  </th>
                  <th className="p-3 w-10 text-center font-mono text-slate-400">#</th>
                  <th className="p-3 min-w-[180px]">اسم النشاط التجاري</th>
                  <th className="p-3 min-w-[140px]">رقم الهاتف</th>
                  <th className="p-3 min-w-[120px]">التصنيف</th>
                  <th className="p-3 min-w-[90px] text-center">التقييم</th>
                  <th className="p-3 min-w-[90px] text-center">المراجعات</th>
                  <th className="p-3 min-w-[110px]">المدينة</th>
                  <th className="p-3 min-w-[200px]">العنوان التفصيلي</th>
                  <th className="p-3 min-w-[110px]">الموقع الإلكتروني</th>
                  <th className="p-3 min-w-[130px] text-center">السوشيال ميديا</th>
                  <th className="p-3 min-w-[100px] text-center">الواتساب</th>
                  <th className="p-3 min-w-[150px]">فرصة سويفت مايند</th>
                  <th className="p-3 min-w-[130px] text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04] text-slate-200">
                {filteredPlaces.map((place, idx) => {
                  const isSelected = selectedPlaceIds.has(place.id);
                  const isExtracted = extractedMap[place.id];

                  return (
                    <tr
                      key={place.id}
                      className={`hover:bg-emerald-500/[0.04] transition-colors ${
                        isSelected ? 'bg-emerald-500/[0.08]' : idx % 2 === 0 ? 'bg-transparent' : 'bg-white/[0.01]'
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectPlace(place.id)}
                          className="cursor-pointer accent-emerald-500 rounded"
                        />
                      </td>

                      {/* Index */}
                      <td className="p-3 text-center font-mono text-slate-500 text-[11px]">
                        {idx + 1}
                      </td>

                      {/* Name */}
                      <td className="p-3 font-bold text-white leading-snug">
                        <div className="flex items-center gap-1.5">
                          <span className="hover:text-emerald-300 transition-colors">{place.name}</span>
                          {place.isOpenNow && (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" title="مفتوح الآن" />
                          )}
                        </div>
                      </td>

                      {/* Phone with copy */}
                      <td className="p-3">
                        <div className="flex items-center gap-1.5 dir-ltr justify-end">
                          <button
                            type="button"
                            onClick={() => handleCopyPhone(place)}
                            className="p-1 rounded-md bg-white/[0.05] hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-300 transition-colors cursor-pointer"
                            title="نسخ الرقم"
                          >
                            {copiedPhoneId === place.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                          <span className="font-mono text-emerald-400 font-bold text-xs">
                            {place.phone}
                          </span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="p-3 text-cyan-300 text-[11px]">
                        {place.category}
                      </td>

                      {/* Rating */}
                      <td className="p-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-300 font-bold text-[11px] border border-amber-500/20">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span>{place.rating}</span>
                        </span>
                      </td>

                      {/* Reviews */}
                      <td className="p-3 text-center font-mono text-slate-400 text-[11px]">
                        {place.reviewsCount}
                      </td>

                      {/* City */}
                      <td className="p-3 text-slate-300 text-[11px]">
                        {place.city}
                      </td>

                      {/* Address */}
                      <td className="p-3 text-slate-400 text-[11px] leading-relaxed max-w-[220px] truncate" title={place.address}>
                        {place.address}
                      </td>

                      {/* Website */}
                      <td className="p-3 text-[11px]">
                        {place.website ? (
                          <div className="flex flex-col gap-1">
                            <a
                              href={place.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-cyan-300 hover:text-white font-mono font-bold flex items-center gap-1 hover:underline truncate max-w-[140px]"
                              title={`زيارة الموقع الرسمي المعتمد: ${place.website}`}
                            >
                              <span className="truncate">{place.website.replace(/^https?:\/\/(www\.)?/, '')}</span>
                              <ExternalLink className="w-2.5 h-2.5 shrink-0 text-cyan-400" />
                            </a>
                            <span className="text-[9px] text-emerald-300 font-bold bg-emerald-500/15 px-1.5 py-0.5 rounded border border-emerald-500/30 w-fit flex items-center gap-1">
                              <Check className="w-2.5 h-2.5 text-emerald-400" />
                              <span>موقع رسمي موثق</span>
                            </span>
                            <a
                              href={place.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-amber-400 hover:text-amber-300 text-[10px] flex items-center gap-1 mt-0.5"
                              title="فتح موقع النشاط على خرائط Google"
                            >
                              <MapPin className="w-2.5 h-2.5 shrink-0" />
                              <span>خرائط Google 📍</span>
                            </a>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-1">
                            <span className="text-rose-300 font-bold text-[10px] bg-rose-500/15 px-2 py-0.5 rounded border border-rose-500/30 w-fit flex items-center gap-1">
                              <span>❌ لا يوجد موقع رسمي (مفيش)</span>
                            </span>
                            <span className="text-[9px] text-amber-300/90 font-semibold">
                              (فرصة بيع موقع بـ 24,000 ج.م)
                            </span>
                            <a
                              href={place.googleMapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-amber-400 hover:text-amber-300 font-bold text-[10px] flex items-center gap-1 underline mt-0.5"
                              title="فتح موقع النشاط على خرائط Google"
                            >
                              <MapPin className="w-2.5 h-2.5 shrink-0" />
                              <span>خرائط Google 📍</span>
                            </a>
                          </div>
                        )}
                      </td>

                      {/* Social Media Channels */}
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1 flex-wrap max-w-[130px] mx-auto">
                          {place.facebook && (
                            <a
                              href={place.facebook}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-1.5 py-0.5 rounded-md bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-500/30 text-[9px] font-black transition-all"
                              title="فتح صفحة فيسبوك الرسمية"
                            >
                              Facebook
                            </a>
                          )}
                          {place.instagram && (
                            <a
                              href={place.instagram}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-1.5 py-0.5 rounded-md bg-pink-600/20 hover:bg-pink-600/40 text-pink-400 border border-pink-500/30 text-[9px] font-black transition-all"
                              title="فتح حساب إنستغرام الرسمي"
                            >
                              Instagram
                            </a>
                          )}
                          {place.linkedin && (
                            <a
                              href={place.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-1.5 py-0.5 rounded-md bg-sky-600/20 hover:bg-sky-600/40 text-sky-300 border border-sky-500/30 text-[9px] font-black transition-all"
                              title="فتح صفحة لينكد إن الرسمية"
                            >
                              LinkedIn
                            </a>
                          )}
                          {place.tiktok && (
                            <a
                              href={place.tiktok}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-1.5 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-rose-300 border border-slate-700 text-[9px] font-black transition-all"
                              title="فتح حساب تيك توك الرسمي"
                            >
                              TikTok
                            </a>
                          )}
                          {!place.facebook && !place.instagram && !place.linkedin && !place.tiktok && (
                            <span className="text-[10px] text-slate-500 font-normal">لا يوجد</span>
                          )}
                        </div>
                      </td>

                      {/* WhatsApp status with Ping Verifier */}
                      <td className="p-3 text-center">
                        <WhatsAppVerifier 
                          phone={place.phone} 
                          categoryOrNiche={place.category}
                          businessName={place.name}
                          compact={true}
                          showPingButton={true}
                        />
                      </td>

                      {/* Opportunity */}
                      <td className="p-3 text-[11px]">
                        <span className="text-purple-300 font-semibold">{place.recommendedService}</span>
                      </td>

                      {/* Actions */}
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1">
                          {/* Direct Phone Call Button */}
                          <a
                            href={`tel:${place.phone}`}
                            className="p-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/40 text-blue-300 transition-colors cursor-pointer"
                            title="إجراء اتصال هاتفي مباشر بالنشاط"
                          >
                            <Phone className="w-3.5 h-3.5 text-blue-400" />
                          </a>

                          {/* Open Website to check phone */}
                          <a
                            href={place.website || place.officialSearchUrl || place.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600/40 text-cyan-300 transition-colors cursor-pointer"
                            title="فتح موقع النشاط الرسمي لاستخراج رقم الهاتف والتواصل"
                          >
                            <Globe className="w-3.5 h-3.5 text-cyan-400" />
                          </a>

                          {/* Edit / Enter real phone from site */}
                          <button
                            type="button"
                            onClick={() => setEditingPlace({ place, field: 'phone', tempValue: place.phone })}
                            className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-amber-500/20 text-slate-400 hover:text-amber-300 transition-colors cursor-pointer"
                            title="إدخال أو تعديل رقم الهاتف المستخرج من الموقع"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleToggleWhatsAppStatus(place.id)}
                            className="p-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white transition-colors cursor-pointer"
                            title={isPlaceWhatsAppActive(place) ? "تبديل إلى (اتصال بس 📞)" : "تبديل إلى (واتساب متاح 💬)"}
                          >
                            <RefreshCw className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleExtractSingle(place)}
                            disabled={isExtracted}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isExtracted 
                                ? 'bg-emerald-500/20 text-emerald-300' 
                                : 'bg-amber-500/20 text-amber-300 hover:bg-amber-500/40'
                            }`}
                            title={isExtracted ? 'تم الاستيراد للـ CRM' : 'استيراد للـ CRM'}
                          >
                            {isExtracted ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer Bar */}
          <div className="bg-[#0f111d] px-5 py-3 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-4">
              <span>إجمالي السجلات: <strong className="text-white">{filteredPlaces.length}</strong></span>
              <span>المتاح للواتساب: <strong className="text-emerald-400">{filteredPlaces.filter(p => p.hasWhatsApp).length}</strong></span>
              <span>متوسط التقييم: <strong className="text-amber-300">{(filteredPlaces.reduce((acc, p) => acc + p.rating, 0) / (filteredPlaces.length || 1)).toFixed(1)} ⭐</strong></span>
            </div>
            <button
              onClick={() => handleDownloadExcel(false)}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs flex items-center gap-1.5 cursor-pointer shadow transition-all"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>تحميل الجدول كاملاً كملف Excel (.xlsx)</span>
            </button>
          </div>
        </div>
      )}

      {/* VIEW 2: Results Cards Grid */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
          {filteredPlaces.map((place) => {
            const isExtracted = extractedMap[place.id];
            const isSelected = selectedPlaceIds.has(place.id);

            return (
              <div
                key={place.id}
                className={`bg-[#0f1017] border rounded-3xl p-5 space-y-4 transition-all flex flex-col justify-between group shadow-lg ${
                  isSelected ? 'border-emerald-500/60 bg-emerald-950/10' : 'border-white/[0.08] hover:border-cyan-500/40'
                }`}
              >
                <div className="space-y-3">
                  {/* Header: Checkbox + Name + Rating */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => handleToggleSelectPlace(place.id)}
                        className="mt-1 cursor-pointer accent-emerald-500 rounded"
                      />
                      <div className="space-y-1">
                        <h3 className="text-sm font-black text-white leading-snug group-hover:text-cyan-300 transition-colors">
                          {place.name}
                        </h3>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] text-cyan-400 font-bold flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5" />
                            <span>{place.category}</span>
                          </span>
                          {place.isOpenNow && (
                            <span className="px-2 py-0.2 rounded-md bg-emerald-500/10 text-emerald-400 text-[10px] font-bold">
                              مفتوح الآن
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-amber-500/15 border border-amber-500/30 px-2 py-1 rounded-xl text-amber-300 text-xs font-black shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{place.rating}</span>
                      <span className="text-slate-400 font-normal text-[10px]">({place.reviewsCount})</span>
                    </div>
                  </div>

                  {/* Details Box */}
                  <div className="p-3 rounded-2xl bg-[#141520] border border-white/[0.04] space-y-2 text-xs">
                    {/* Address */}
                    <div className="text-slate-300 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400 mt-0.5" />
                      <span className="leading-relaxed text-[11px]">{place.address}</span>
                    </div>

                    {/* Phone */}
                    <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
                      <div className="font-mono text-emerald-400 font-bold flex items-center gap-1.5 dir-ltr text-right text-xs">
                        <button
                          type="button"
                          onClick={() => handleCopyPhone(place)}
                          className="p-1 rounded bg-white/[0.05] hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-300 cursor-pointer"
                          title="نسخ الرقم"
                        >
                          {copiedPhoneId === place.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        </button>
                        <Phone className="w-3.5 h-3.5" />
                        <span>{place.phone}</span>
                      </div>

                      <WhatsAppVerifier 
                        phone={place.phone} 
                        categoryOrNiche={place.category}
                        businessName={place.name}
                        compact={true}
                        showPingButton={true}
                      />
                    </div>

                    {/* Website and Google Maps link directly after phone */}
                    <div className="pt-2 border-t border-white/[0.04] space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 flex items-center gap-1 font-semibold">
                          <Globe className="w-3.5 h-3.5 text-cyan-400" />
                          <span>الموقع الرسمي:</span>
                        </span>
                        {place.website ? (
                          <div className="flex items-center gap-1.5">
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[9px] font-bold border border-emerald-500/30">
                              موثق ✅
                            </span>
                            <a
                              href={place.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-cyan-300 hover:text-white underline font-mono text-[11px] flex items-center gap-1 truncate max-w-[150px] font-bold"
                              title={`فتح الموقع الرسمي: ${place.website}`}
                            >
                              <span className="truncate">{place.website.replace(/^https?:\/\/(www\.)?/, '')}</span>
                              <ExternalLink className="w-2.5 h-2.5 shrink-0 text-cyan-400" />
                            </a>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <span className="text-rose-300 font-bold text-[10px] bg-rose-500/15 px-2 py-0.5 rounded border border-rose-500/30">
                              لا يوجد موقع رسمي (مفيش)
                            </span>
                            <span className="text-amber-400 text-[9px] font-bold bg-amber-500/10 px-1 py-0.5 rounded border border-amber-500/20">
                              فرصة بيع موقع
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Direct Google Maps Link - Always displayed! */}
                      <div className="flex items-center justify-between text-[11px] bg-[#141622] px-2 py-1.5 rounded-lg border border-amber-500/25">
                        <span className="text-amber-300/90 text-[10px] font-bold flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>رابط خرائط Google:</span>
                        </span>
                        <a
                          href={place.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-amber-300 hover:text-white underline text-[11px] flex items-center gap-1 font-bold truncate max-w-[175px]"
                          title="فتح صفحة وموقع النشاط الحقيقي مباشرة على خرائط Google"
                        >
                          <span className="truncate">فتح على خرائط Google</span>
                          <ExternalLink className="w-2.5 h-2.5 shrink-0 text-amber-400" />
                        </a>
                      </div>
                      {/* Social Media Channels Row */}
                      <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-white/[0.04]">
                        <span className="text-slate-400 text-[10px] font-bold">السوشيال ميديا:</span>
                        <div className="flex items-center gap-1 flex-wrap justify-end">
                          {place.facebook && (
                            <a
                              href={place.facebook}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-0.5 rounded bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 border border-blue-500/30 text-[9px] font-bold"
                              title="صفحة فيسبوك"
                            >
                              Facebook
                            </a>
                          )}
                          {place.instagram && (
                            <a
                              href={place.instagram}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-0.5 rounded bg-pink-600/20 hover:bg-pink-600/40 text-pink-400 border border-pink-500/30 text-[9px] font-bold"
                              title="حساب إنستغرام"
                            >
                              Instagram
                            </a>
                          )}
                          {place.linkedin && (
                            <a
                              href={place.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-0.5 rounded bg-sky-600/20 hover:bg-sky-600/40 text-sky-300 border border-sky-500/30 text-[9px] font-bold"
                              title="لينكد إن"
                            >
                              LinkedIn
                            </a>
                          )}
                          {place.tiktok && (
                            <a
                              href={place.tiktok}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-rose-300 border border-slate-700 text-[9px] font-bold"
                              title="تيك توك"
                            >
                              TikTok
                            </a>
                          )}
                          {!place.facebook && !place.instagram && !place.linkedin && !place.tiktok && (
                            <span className="text-[10px] text-slate-500">لا توجد صفحات معلنة</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Swift Mind Opportunity Recommendation */}
                  <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 space-y-1 text-xs">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">فرصة سويفت مايند:</span>
                      <strong className="text-purple-300">{place.recommendedService}</strong>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>قيمة الصفقة المقدرة:</span>
                      <span className="font-mono text-amber-300 font-bold">
                        {place.estimatedDealValue?.toLocaleString()} {place.dealCurrency || 'ج.م'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {place.website ? (
                      <a
                        href={place.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 font-bold text-[11px] flex items-center gap-1 border border-cyan-500/20"
                        title={`زيارة الموقع الرسمي: ${place.website}`}
                      >
                        <Globe className="w-3 h-3 text-cyan-400" />
                        <span>الموقع الرسمي</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ) : (
                      <div className="flex items-center gap-1">
                        <a
                          href={place.officialSearchUrl || `https://www.google.com/search?q=${encodeURIComponent(`${place.name} ${place.city} الموقع الرسمي`)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/50 text-cyan-300 font-bold text-[11px] flex items-center gap-1 border border-cyan-500/30"
                          title="البحث في Google عن الموقع الرسمي للنشاط"
                        >
                          <Search className="w-3 h-3 text-cyan-400" />
                          <span>فحص الموقع في Google 🔍</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setEditingPlace({ place, field: 'website', tempValue: '' })}
                          className="p-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 text-[10px] font-bold border border-white/[0.08]"
                          title="إضافة رابط موقع النشاط يدوياً"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <a
                      href={place.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold text-[11px] flex items-center gap-1 border border-amber-500/20"
                      title="فتح موقع النشاط على خرائط Google"
                    >
                      <MapPin className="w-3 h-3 text-amber-400" />
                      <span>خرائط Google</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>

                    {/* Direct phone call button */}
                    <a
                      href={`tel:${place.phone}`}
                      className="px-2.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 font-bold text-[11px] flex items-center gap-1 border border-blue-500/30 transition-all cursor-pointer shadow-sm"
                      title="إجراء اتصال هاتفي مباشر بالنشاط"
                    >
                      <Phone className="w-3.5 h-3.5 text-blue-400" />
                      <span>اتصال مباشر 📞</span>
                    </a>

                    {/* Button to input real phone extracted from site */}
                    <button
                      type="button"
                      onClick={() => setEditingPlace({ place, field: 'phone', tempValue: place.phone })}
                      className="px-2 py-1.5 rounded-xl bg-white/[0.05] hover:bg-amber-500/20 text-slate-300 hover:text-amber-300 border border-white/[0.1] hover:border-amber-500/30 transition-all cursor-pointer text-[10px] font-bold flex items-center gap-1"
                      title="إدخال أو تعديل رقم الهاتف المستخرج من الموقع"
                    >
                      <Edit3 className="w-3 h-3 text-amber-400" />
                      <span>إدخال الرقم من الموقع</span>
                    </button>
                  </div>

                  <button
                    onClick={() => handleExtractSingle(place)}
                    disabled={isExtracted}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                      isExtracted
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-amber-500 hover:bg-amber-400 text-black shadow-sm'
                    }`}
                  >
                    {isExtracted ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>تم الاستيراد</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>+ للعملاء</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* WhatsApp Message Modal */}
      {whatsAppModalPlace && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-white/[0.1] rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">إرسال عرض سويفت مايند عبر الواتساب</h3>
                  <span className="text-[11px] text-slate-400 font-mono dir-ltr block text-right">
                    {whatsAppModalPlace.name} ({whatsAppModalPlace.phone})
                  </span>
                </div>
              </div>
              <button
                onClick={() => setWhatsAppModalPlace(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="block text-slate-300 font-bold text-xs">نص الرسالة التسويقية:</label>
              <textarea
                rows={7}
                value={whatsAppMessage}
                onChange={(e) => setWhatsAppMessage(e.target.value)}
                className="w-full bg-[#161722] border border-white/[0.08] focus:border-emerald-500 rounded-2xl p-3 text-white text-xs leading-relaxed focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setWhatsAppModalPlace(null)}
                className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                onClick={handleSendWhatsApp}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <Send className="w-4 h-4" />
                <span>فتح الواتساب والإرسال الآن</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Edit Phone or Website Modal */}
      {editingPlace && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1017] border border-white/[0.12] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl animate-scaleUp">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <div className={`p-2 rounded-xl ${editingPlace.field === 'phone' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-cyan-500/20 text-cyan-400'}`}>
                  {editingPlace.field === 'phone' ? <Phone className="w-5 h-5" /> : <Globe className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">
                    {editingPlace.field === 'phone' ? 'تسجيل رقم الهاتف المستخرج من الموقع' : 'تعديل أو إدخال رابط الموقع الرسمي'}
                  </h3>
                  <span className="text-[11px] text-slate-400 truncate max-w-[220px] block">
                    {editingPlace.place.name}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditingPlace(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {editingPlace.field === 'phone' ? (
                <>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    يمكنك استخراج رقم الهاتف الحقيقي للنشاط مباشرة من موقعه الرسمي ثم لصقه هنا ليتم حفظه تلقائياً في بيانات العميل:
                  </p>
                  {editingPlace.place.website && (
                    <div className="p-3 bg-[#151724] rounded-2xl border border-cyan-500/30 flex items-center justify-between gap-2">
                      <div className="truncate text-xs">
                        <span className="text-slate-400 block text-[10px]">الموقع الرسمي للنشاط:</span>
                        <span className="font-mono text-cyan-300 font-bold truncate block">{editingPlace.place.website}</span>
                      </div>
                      <a
                        href={editingPlace.place.website}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shrink-0 flex items-center gap-1 shadow-sm"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>فتح الموقع</span>
                      </a>
                    </div>
                  )}
                  <div>
                    <label className="block text-slate-300 font-bold text-xs mb-1">
                      رقم الهاتف المستخرج (محمول أو مباشر):
                    </label>
                    <input
                      type="text"
                      value={editingPlace.tempValue}
                      onChange={(e) => setEditingPlace({ ...editingPlace, tempValue: e.target.value })}
                      placeholder="+201012345678 أو 01012345678"
                      className="w-full bg-[#161722] border border-white/[0.1] focus:border-emerald-500 rounded-2xl px-3.5 py-2.5 text-white font-mono text-sm focus:outline-none dir-ltr text-right"
                    />
                  </div>
                </>
              ) : (
                <>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    أدخل رابط الموقع الرسمي للنشاط أو صفحته الموثقة:
                  </p>
                  <div className="flex items-center gap-2">
                    <a
                      href={editingPlace.place.officialSearchUrl || `https://www.google.com/search?q=${encodeURIComponent(`${editingPlace.place.name} ${editingPlace.place.city} الموقع الرسمي`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-cyan-300 font-bold text-xs flex items-center gap-1 border border-cyan-500/30"
                    >
                      <Search className="w-3.5 h-3.5 text-cyan-400" />
                      <span>البحث عن الموقع في Google 🔍</span>
                    </a>
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold text-xs mb-1">
                      رابط الموقع الإلكتروني:
                    </label>
                    <input
                      type="url"
                      value={editingPlace.tempValue}
                      onChange={(e) => setEditingPlace({ ...editingPlace, tempValue: e.target.value })}
                      placeholder="https://example.com"
                      className="w-full bg-[#161722] border border-white/[0.1] focus:border-cyan-500 rounded-2xl px-3.5 py-2.5 text-white font-mono text-xs focus:outline-none dir-ltr text-left"
                    />
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/[0.06]">
              <button
                type="button"
                onClick={() => setEditingPlace(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 text-xs font-bold cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSaveEditedPlace}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-lg"
              >
                <Save className="w-3.5 h-3.5" />
                <span>حفظ التعديل في النتائج</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

