/// <reference types="vite/client" />
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Search,
  MapPin,
  Globe,
  Star,
  ExternalLink,
  RefreshCw,
  FileSearch,
  CheckCircle2,
  AlertTriangle,
  Zap,
} from 'lucide-react';

export interface LiveMapsPlaceItem {
  placeId: string;
  businessName: string;
  formattedAddress: string;
  location?: { lat: number; lng: number };
  rating?: number;
  userRatingCount?: number;
  websiteUrl?: string;
  googleMapsUrl: string;
  primaryType?: string;
  businessStatus?: string;
  city: string;
  country: string;
  category: string;
}

interface GoogleMapsLiveProspectorProps {
  onImportAndAuditPlaces: (places: LiveMapsPlaceItem[]) => Promise<void>;
  importingPlaceIds: Record<string, boolean>;
  importedPlaceIds: Record<string, boolean>;
}

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
const DEFAULT_CENTER = { lat: 30.0444, lng: 31.2357 }; // Cairo

function getSafeUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function isQuotaError(err: unknown): boolean {
  const msg = String(err || '').toUpperCase();
  return (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QUOTA')
  );
}

const PRESET_QUERIES = [
  { label: 'شركات مبيدات ومكافحة حشرات - القاهرة', industry: 'شركات مبيدات زراعية ومكافحة حشرات', city: 'القاهرة', country: 'مصر' },
  { label: 'عيادات أسنان وتجميل - القاهرة', industry: 'عيادات أسنان وتجميل', city: 'القاهرة', country: 'مصر' },
  { label: 'شركات مقاولات وتشطيبات - الرياض', industry: 'شركات مقاولات وتشطيبات', city: 'الرياض', country: 'السعودية' },
  { label: 'شركات شحن وتخليص جمركي - دبي', industry: 'شركات شحن وتخليص جمركي', city: 'دبي', country: 'الإمارات' },
];

const MapBoundsUpdater: React.FC<{ places: LiveMapsPlaceItem[] }> = ({ places }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    const withCoords = places.filter((p) => p.location);
    if (withCoords.length === 0) return;

    if (withCoords.length === 1 && withCoords[0].location) {
      map.panTo(withCoords[0].location);
      map.setZoom(14);
      return;
    }

    if (typeof google !== 'undefined' && google.maps?.LatLngBounds) {
      const bounds = new google.maps.LatLngBounds();
      for (const p of withCoords) {
        if (p.location) bounds.extend(p.location);
      }
      map.fitBounds(bounds, 48);
    }
  }, [map, places]);

  return null;
};

interface InnerProspectorProps extends GoogleMapsLiveProspectorProps {}

const PlacesProspectorInner: React.FC<InnerProspectorProps> = ({
  onImportAndAuditPlaces,
  importingPlaceIds,
  importedPlaceIds,
}) => {
  const placesLib = useMapsLibrary('places');
  const apiStatus = useApiLoadingStatus();

  const [industry, setIndustry] = useState('شركات مبيدات زراعية ومكافحة حشرات');
  const [city, setCity] = useState('القاهرة');
  const [country, setCountry] = useState('مصر');
  const [maxCount, setMaxCount] = useState(10);
  const [onlyWithWebsite, setOnlyWithWebsite] = useState(false);

  const [places, setPlaces] = useState<LiveMapsPlaceItem[]>([]);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isBatchAuditing, setIsBatchAuditing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  // Latch failed query key to prevent duplicate auto-retries on 429/403/400
  const lastFailedQueryRef = useRef<string | null>(null);

  useEffect(() => {
    if (apiStatus === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [apiStatus]);

  const handleSearch = useCallback(
    async (e?: React.FormEvent) => {
      if (e) e.preventDefault();
      setErrorMsg(null);
      setInfoMsg(null);

      const qIndustry = industry.trim();
      const qCity = city.trim();
      const qCountry = country.trim();
      if (!qIndustry || !qCity) {
        setErrorMsg('يرجى إدخال نوع النشاط والمدينة للبحث في خرائط جوجل.');
        return;
      }

      if (!placesLib || !placesLib.Place?.searchByText) {
        setErrorMsg('مكتبة خرائط جوجل ما زالت قيد التحميل، حاول مرة أخرى بعد لحظة.');
        return;
      }

      const textQuery = `${qIndustry} في ${qCity} ${qCountry}`.trim();
      const requestKey = `${textQuery}::${maxCount}`;

      if (lastFailedQueryRef.current === requestKey) {
        // Explicit user click clears latch only after warning or allows new input
        lastFailedQueryRef.current = null;
      }

      setIsSearching(true);
      setSelectedPlaceId(null);

      try {
        // Modern Places API (New) — Place.searchByText via Maps JS SDK
        // Docs: https://developers.google.com/maps/documentation/javascript/place-search?utm_campaign=gmp_mcp_codeassist_v1_aistudio
        const response = await placesLib.Place.searchByText({
          textQuery,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'rating',
            'userRatingCount',
            'websiteURI',
            'googleMapsURI',
            'businessStatus',
            'primaryTypeDisplayName',
          ],
          language: 'ar',
          maxResultCount: Math.min(20, Math.max(3, maxCount)),
        });

        const rawPlaces = Array.isArray(response?.places) ? response.places : [];
        const mapped: LiveMapsPlaceItem[] = rawPlaces
          .filter((p) => Boolean(p?.id && p?.displayName))
          .map((p) => {
            const lat = typeof p.location?.lat === 'function' ? p.location.lat() : undefined;
            const lng = typeof p.location?.lng === 'function' ? p.location.lng() : undefined;
            const name = String(p.displayName || '').trim();
            const websiteUrl = getSafeUrl(p.websiteURI);
            const mapsUrl =
              getSafeUrl(p.googleMapsURI) ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${qCity}`)}`;

            return {
              placeId: String(p.id),
              businessName: name,
              formattedAddress: String(p.formattedAddress || `${qCity}، ${qCountry}`),
              location:
                typeof lat === 'number' && typeof lng === 'number' ? { lat, lng } : undefined,
              rating: typeof p.rating === 'number' ? p.rating : undefined,
              userRatingCount:
                typeof p.userRatingCount === 'number' ? p.userRatingCount : undefined,
              websiteUrl,
              googleMapsUrl: mapsUrl,
              primaryType: p.primaryTypeDisplayName ? String(p.primaryTypeDisplayName) : undefined,
              businessStatus: p.businessStatus ? String(p.businessStatus) : undefined,
              city: qCity,
              country: qCountry || 'مصر',
              category: qIndustry,
            };
          });

        setPlaces(mapped);
        if (mapped.length === 0) {
          setInfoMsg('لم يتم العثور على نتائج مطابقة في خرائط جوجل لهذا البحث. جرب كلمات أوسع.');
        } else {
          const withSiteCount = mapped.filter((p) => Boolean(p.websiteUrl)).length;
          setInfoMsg(
            `تم سحب ${mapped.length} شركة حقيقية من خرائط جوجل (${withSiteCount} منها لديها موقع إلكتروني جاهز للفحص واستخراج الإيميل).`
          );
        }
      } catch (err) {
        lastFailedQueryRef.current = requestKey;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          setErrorMsg(
            'تم الوصول للحد المسموح به لطلبات خرائط جوجل حالياً. راجع تنبيه الحصة في أعلى الصفحة.'
          );
        } else {
          const msg =
            err instanceof Error
              ? err.message
              : 'تعذر إتمام البحث في خرائط جوجل. تأكد من الاتصال وحاول مرة أخرى.';
          setErrorMsg(msg);
        }
      } finally {
        setIsSearching(false);
      }
    },
    [industry, city, country, maxCount, placesLib]
  );

  const visiblePlaces = onlyWithWebsite ? places.filter((p) => Boolean(p.websiteUrl)) : places;
  const selectedPlace = visiblePlaces.find((p) => p.placeId === selectedPlaceId) || null;
  const unimportedWithWebsite = visiblePlaces.filter(
    (p) => Boolean(p.websiteUrl) && !importedPlaceIds[p.placeId]
  );

  const handleBatchAudit = async () => {
    const batch = unimportedWithWebsite.slice(0, 6);
    if (batch.length === 0) return;
    setIsBatchAuditing(true);
    setErrorMsg(null);
    try {
      await onImportAndAuditPlaces(batch);
      setInfoMsg(
        `تم فحص ${batch.length} مواقع حقيقية واستخراج الإيميلات وتجهيز تقارير وعروض Gmail! انتقل لتبويب «العملاء والفحص التلقائي» للإرسال المباشر.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر فحص الدفعة.');
    } finally {
      setIsBatchAuditing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Search Form Card */}
      <div className="bg-[#0e1017] border border-white/[0.08] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-400" />
              سحب حقيقي مباشر من خرائط جوجل (Places API)
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              يسحب الشركات الفعلية، عناوينها، تقييماتها، وروابط مواقعها الرسمية — ثم يفحص الموقع تلقائياً ويستخرج الإيميل ويجهز رسالة Gmail.
            </p>
          </div>
        </div>

        {/* Quick presets */}
        <div className="flex flex-wrap gap-1.5">
          {PRESET_QUERIES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setIndustry(preset.industry);
                setCity(preset.city);
                setCountry(preset.country);
              }}
              className="px-2.5 py-1 rounded-md bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] text-slate-300 cursor-pointer transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-5">
            <label className="block text-[11px] text-slate-400 mb-1">النشاط التجاري المستهدف</label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              placeholder="مثال: شركات مبيدات زراعية، عيادات أسنان، مطاعم..."
              className="w-full px-3 py-2 rounded-lg bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[11px] text-slate-400 mb-1">المدينة</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="القاهرة"
              className="w-full px-3 py-2 rounded-lg bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] text-slate-400 mb-1">الدولة</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="مصر"
              className="w-full px-3 py-2 rounded-lg bg-[#090b10] border border-white/10 text-xs text-white focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div className="md:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={isSearching || apiStatus === APILoadingStatus.LOADING}
              className="w-full h-[34px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSearching ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Search className="w-3.5 h-3.5" />
              )}
              <span>بحث جوجل ماب</span>
            </button>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={onlyWithWebsite}
                onChange={(e) => setOnlyWithWebsite(e.target.checked)}
                className="accent-emerald-500"
              />
              <span>إظهار الشركات التي لها موقع إلكتروني فقط</span>
            </label>
            <label className="inline-flex items-center gap-1.5 text-slate-400">
              <span>العدد:</span>
              <select
                value={maxCount}
                onChange={(e) => setMaxCount(Number(e.target.value))}
                className="bg-[#090b10] border border-white/10 rounded px-1.5 py-0.5 text-slate-200 text-[11px]"
              >
                <option value={6}>6</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
                <option value={20}>20</option>
              </select>
            </label>
          </div>

          {unimportedWithWebsite.length > 0 && (
            <button
              type="button"
              disabled={isBatchAuditing}
              onClick={handleBatchAudit}
              className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isBatchAuditing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Zap className="w-3.5 h-3.5" />
              )}
              <span>
                فحص تلقائي وتجهيز عروض Gmail ({Math.min(6, unimportedWithWebsite.length)} مواقع)
              </span>
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{infoMsg}</span>
          </div>
        )}
      </div>

      {/* Interactive Google Map + Real Places List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Interactive Google Map */}
        <div className="lg:col-span-5 bg-[#0e1017] border border-white/[0.08] rounded-xl overflow-hidden flex flex-col">
          <div className="px-3.5 py-2.5 border-b border-white/[0.08] flex items-center justify-between text-xs">
            <span className="font-bold text-slate-200">خريطة النتائج الحية</span>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {visiblePlaces.length} موقع
            </span>
          </div>
          <div className="w-full h-[360px] relative">
            <GoogleMap
              mapId="DEMO_MAP_ID"
              defaultCenter={DEFAULT_CENTER}
              defaultZoom={11}
              gestureHandling="greedy"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              <MapBoundsUpdater places={visiblePlaces} />
              {visiblePlaces.map((place) => {
                if (!place.location) return null;
                const isSelected = selectedPlaceId === place.placeId;
                const hasSite = Boolean(place.websiteUrl);
                return (
                  <AdvancedMarker
                    key={place.placeId}
                    position={place.location}
                    title={place.businessName}
                    onClick={() => setSelectedPlaceId(place.placeId)}
                  >
                    <Pin
                      background={isSelected ? '#f59e0b' : hasSite ? '#10b981' : '#64748b'}
                      borderColor={isSelected ? '#b45309' : hasSite ? '#047857' : '#334155'}
                      glyphColor="#ffffff"
                      scale={isSelected ? 1.2 : 1}
                    />
                  </AdvancedMarker>
                );
              })}

              {selectedPlace && selectedPlace.location && (
                <InfoWindow
                  position={selectedPlace.location}
                  onCloseClick={() => setSelectedPlaceId(null)}
                >
                  <div className="text-slate-900 p-1 max-w-[220px] space-y-1 text-right" dir="rtl">
                    <div className="font-bold text-xs">{selectedPlace.businessName}</div>
                    <div className="text-[11px] text-slate-600">{selectedPlace.formattedAddress}</div>
                    {typeof selectedPlace.rating === 'number' && (
                      <div className="text-[11px] font-semibold text-amber-600">
                        ★ {selectedPlace.rating} ({selectedPlace.userRatingCount || 0} تقييم)
                      </div>
                    )}
                    {selectedPlace.websiteUrl && (
                      <a
                        href={selectedPlace.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block text-[11px] text-blue-600 underline truncate"
                        dir="ltr"
                      >
                        {selectedPlace.websiteUrl}
                      </a>
                    )}
                  </div>
                </InfoWindow>
              )}
            </GoogleMap>
          </div>
        </div>

        {/* Real Places Results Table/Cards */}
        <div className="lg:col-span-7 bg-[#0e1017] border border-white/[0.08] rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-white/[0.08] flex items-center justify-between text-xs">
            <span className="font-bold text-white">الشركات المستخرجة من خرائط جوجل</span>
            <span className="text-[11px] text-slate-400">
              النقطة الخضراء = لديها موقع إلكتروني
            </span>
          </div>

          {visiblePlaces.length === 0 ? (
            <div className="flex-1 min-h-[360px] flex flex-col items-center justify-center p-6 text-center text-slate-400 text-xs space-y-2">
              <MapPin className="w-8 h-8 text-slate-600" />
              <p className="font-semibold text-slate-300">
                اختر النشاط والمدينة واضغط «بحث جوجل ماب» لسحب الشركات الحقيقية
              </p>
              <p className="text-[11px] text-slate-500 max-w-md">
                بعد ظهور الشركات، يمكنك فحص مواقعها تلقائياً لاستخراج الإيميلات وتوليد تقارير فحص مخصصة وإرسالها عبر Gmail.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06] max-h-[360px] overflow-y-auto">
              {visiblePlaces.map((place) => {
                const isSelected = selectedPlaceId === place.placeId;
                const isImporting = Boolean(importingPlaceIds[place.placeId]);
                const isImported = Boolean(importedPlaceIds[place.placeId]);

                return (
                  <div
                    key={place.placeId}
                    onClick={() => setSelectedPlaceId(place.placeId)}
                    className={`p-3.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-emerald-500/10' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              place.websiteUrl ? 'bg-emerald-400' : 'bg-slate-500'
                            }`}
                          />
                          <h4 className="text-xs font-bold text-white truncate">
                            {place.businessName}
                          </h4>
                          {typeof place.rating === 'number' && (
                            <span className="inline-flex items-center gap-0.5 text-[11px] text-amber-400 font-semibold tabular-nums">
                              <Star className="w-3 h-3 fill-amber-400" />
                              {place.rating}
                              {place.userRatingCount ? (
                                <span className="text-slate-500 font-normal">
                                  ({place.userRatingCount})
                                </span>
                              ) : null}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-slate-400 line-clamp-1">
                          {place.formattedAddress}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px]">
                          {place.websiteUrl ? (
                            <a
                              href={place.websiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              dir="ltr"
                              className="inline-flex items-center gap-1 text-emerald-400 hover:underline max-w-[230px] truncate"
                            >
                              <Globe className="w-3 h-3 shrink-0" />
                              <span className="truncate">
                                {place.websiteUrl.replace(/^https?:\/\/(www\.)?/, '')}
                              </span>
                            </a>
                          ) : (
                            <span className="text-amber-400/90 text-[11px]">
                              بدون موقع إلكتروني (فرصة تصميم موقع)
                            </span>
                          )}

                          <a
                            href={place.googleMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-sky-400 hover:underline"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>خرائط جوجل</span>
                          </a>
                        </div>
                      </div>

                      <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
                        {isImported ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            تم الفحص
                          </span>
                        ) : (
                          <button
                            type="button"
                            disabled={isImporting || isBatchAuditing}
                            onClick={() => onImportAndAuditPlaces([place])}
                            className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                          >
                            {isImporting ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <FileSearch className="w-3 h-3" />
                            )}
                            <span>فحص وتجهيز عرض</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const GoogleMapsLiveProspector: React.FC<GoogleMapsLiveProspectorProps> = (props) => {
  if (!MAPS_API_KEY) {
    return (
      <div className="bg-[#0e1017] border border-amber-500/30 rounded-xl p-6 text-center space-y-2 text-xs">
        <AlertTriangle className="w-7 h-7 text-amber-400 mx-auto" />
        <p className="font-bold text-white">مفتاح خرائط جوجل غير متاح حالياً</p>
        <p className="text-slate-400">
          تأكد من تفعيل خرائط جوجل وتوفر متغير البيئة VITE_GOOGLE_MAPS_API_KEY لإجراء البحث المباشر.
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      libraries={['places', 'marker']}
      language="ar"
      region="EG"
    >
      <PlacesProspectorInner {...props} />
    </APIProvider>
  );
};
