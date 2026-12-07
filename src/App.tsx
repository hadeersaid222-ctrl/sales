import React, { useState } from 'react';
import { TopNavbar } from './components/TopNavbar';
import { LeftToolsSidebar } from './components/LeftToolsSidebar';
import { RightAdminSidebar } from './components/RightAdminSidebar';
import { MainHeroDashboard } from './components/MainHeroDashboard';

// Tool Views
import { BotXMarketingRBMView } from './components/tools/BotXMarketingRBMView';
import { FacebookToolsView } from './components/tools/FacebookToolsView';
import { WhatsAppToolsView } from './components/tools/WhatsAppToolsView';
import { GoogleToolsView } from './components/tools/GoogleToolsView';
import { InstagramToolsView } from './components/tools/InstagramToolsView';
import { TelegramToolsView } from './components/tools/TelegramToolsView';
import { MultiPlatformScraperView } from './components/tools/MultiPlatformScraperView';
import { EmailHunterView } from './components/tools/EmailHunterView';
import { B2BEmailOutreachView } from './components/tools/B2BEmailOutreachView';
import { BusinessDataIntelligenceView } from './components/tools/BusinessDataIntelligenceView';
import { ExcelFollowUpRemindersView } from './components/tools/ExcelFollowUpRemindersView';
import { MarketingSalesIdeasView } from './components/tools/MarketingSalesIdeasView';
import { AutoPilotEngineView } from './components/tools/AutoPilotEngineView';
import { PublicAuditPortalView } from './components/public/PublicAuditPortalView';
import { PublicProposalView } from './components/public/PublicProposalView';
import { LoginPortalView } from './components/LoginPortalView';

// Admin Views
import { FilesManagerView } from './components/admin/FilesManagerView';
import { ContactsDBView } from './components/admin/ContactsDBView';
import { ContentHubView } from './components/admin/ContentHubView';
import { ConnectedAccountsView } from './components/admin/ConnectedAccountsView';
import { WalletCreditsView } from './components/admin/WalletCreditsView';
import { ProductsCatalogView } from './components/admin/ProductsCatalogView';
import { DevelopersApiView } from './components/admin/DevelopersApiView';

// Existing CRM modules
import { LeadReviewQueue } from './components/LeadReviewQueue';
import { LeadsManagement } from './components/LeadsManagement';
import { WhatsAppCampaigns } from './components/WhatsAppCampaigns';
import { SalesPipelineKanban } from './components/SalesPipelineKanban';
import { AudienceSegmenter } from './components/AudienceSegmenter';
import { MetaSettingsCompliance } from './components/MetaSettingsCompliance';

// Modals
import { VideoTutorialsModal } from './components/modals/VideoTutorialsModal';
import { PlanDetailsModal } from './components/modals/PlanDetailsModal';
import { RechargeModal } from './components/modals/RechargeModal';
import { ImportExportModal } from './components/ImportExportModal';
import { LeadDetailModal } from './components/LeadDetailModal';
import { AIHookGeneratorModal } from './components/AIHookGeneratorModal';
import { NewLeadModal } from './components/NewLeadModal';
import { SystemResetModal } from './components/modals/SystemResetModal';

import { 
  initialLeads, 
  initialSalesAgents, 
  initialCampaigns, 
  initialTemplates, 
  initialAudienceLists, 
  initialActivityLogs 
} from './data/mockData';
import { INITIAL_EXCEL_SCHEDULES } from './utils/excelReminderParser';
import { Lead, LeadStatus, Campaign, AudienceList, ActiveView, AutoDiscoveredLead, MeetingBookingRequest, ClientProposal } from './types';
import { ShieldCheck, Activity, Send } from 'lucide-react';
import { useEffect } from 'react';

export default function App() {
  // Check if URL has direct dashboard param or if user is already authenticated
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'dashboard' || params.get('dashboard') === 'true' || params.get('auth') === 'true') {
        return true;
      }
      return localStorage.getItem('swiftmind_logged_in') === 'true';
    } catch {
      return false;
    }
  });

  const [activeView, setActiveView] = useState<ActiveView>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const rawView = params.get('view');
      if (rawView === 'dashboard' || params.get('dashboard') === 'true') {
        return 'home';
      }
      if (rawView && rawView !== 'login_portal') {
        return rawView as ActiveView;
      }
      if (params.get('page') === 'login' || params.get('login') === 'true') {
        return 'login_portal';
      }
      const savedAuth = localStorage.getItem('swiftmind_logged_in') === 'true';
      if (!savedAuth) {
        return 'login_portal';
      }
      const savedView = localStorage.getItem('swiftmind_active_view') as ActiveView | null;
      if (savedView && savedView !== 'login_portal') {
        return savedView;
      }
      return 'home';
    } catch {
      return 'login_portal';
    }
  });

  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: string } | null>(() => {
    try {
      const saved = localStorage.getItem('swiftmind_auth_user');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      name: 'Hadeer Said',
      email: 'hadeersaid222@gmail.com',
      role: 'المدير العام (Super Admin)'
    };
  });

  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Public standalone portal state (?page=free_audit, ?page=audit_report&id=..., or ?page=proposal&id=...)
  const [publicPortal, setPublicPortal] = useState<{
    mode: 'free_audit' | 'audit_report' | 'proposal';
    reportId?: string;
    openedFromApp?: boolean;
  } | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const page = params.get('page');
      if (page === 'free_audit') {
        return { mode: 'free_audit', openedFromApp: false };
      }
      if (page === 'audit_report') {
        const id = params.get('id') || undefined;
        return { mode: 'audit_report', reportId: id, openedFromApp: false };
      }
      if (page === 'proposal') {
        const id = params.get('id') || undefined;
        return { mode: 'proposal', reportId: id, openedFromApp: false };
      }
    } catch {}
    return null;
  });

  // Listen to URL params for direct navigation
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const page = params.get('page');
    if (page === 'free_audit') {
      setPublicPortal({ mode: 'free_audit', openedFromApp: false });
      return;
    }
    if (page === 'audit_report') {
      setPublicPortal({ mode: 'audit_report', reportId: params.get('id') || undefined, openedFromApp: false });
      return;
    }
    if (page === 'proposal') {
      setPublicPortal({ mode: 'proposal', reportId: params.get('id') || undefined, openedFromApp: false });
      return;
    }
    if (params.get('view') === 'dashboard' || params.get('dashboard') === 'true') {
      setIsAuthenticated(true);
      setActiveView('home');
    } else if (page === 'login' || params.get('login') === 'true') {
      setActiveView('login_portal');
    }
  }, []);
  
  // Persistent state backed by localStorage
  const [leads, setLeads] = useState<Lead[]>(() => {
    try {
      const saved = localStorage.getItem('swiftmind_leads');
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading saved leads:', e);
    }
    return initialLeads;
  });

  const [salesAgents, setSalesAgents] = useState(initialSalesAgents);

  const [campaigns, setCampaigns] = useState<Campaign[]>(() => {
    try {
      const saved = localStorage.getItem('swiftmind_campaigns');
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading saved campaigns:', e);
    }
    return initialCampaigns;
  });

  const [audienceLists, setAudienceLists] = useState<AudienceList[]>(() => {
    try {
      const saved = localStorage.getItem('swiftmind_audiences');
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return initialAudienceLists;
  });

  const [activityLogs, setActivityLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('swiftmind_activity_logs');
      if (saved !== null) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error(e);
    }
    return initialActivityLogs;
  });

  const [creditsCount, setCreditsCount] = useState(320);

  // Sync active view to localStorage
  useEffect(() => {
    try {
      if (activeView && activeView !== 'login_portal') {
        localStorage.setItem('swiftmind_active_view', activeView);
      }
    } catch (e) {
      console.error(e);
    }
  }, [activeView]);

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('swiftmind_leads', JSON.stringify(leads));
    } catch (e) {
      console.error(e);
    }
  }, [leads]);

  useEffect(() => {
    try {
      localStorage.setItem('swiftmind_campaigns', JSON.stringify(campaigns));
    } catch (e) {
      console.error(e);
    }
  }, [campaigns]);

  useEffect(() => {
    try {
      localStorage.setItem('swiftmind_audiences', JSON.stringify(audienceLists));
    } catch (e) {
      console.error(e);
    }
  }, [audienceLists]);

  useEffect(() => {
    try {
      localStorage.setItem('swiftmind_activity_logs', JSON.stringify(activityLogs));
    } catch (e) {
      console.error(e);
    }
  }, [activityLogs]);

  // Auto-sync inbound Lead Magnet requests into CRM as Hot Leads
  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;

    const syncInboundLeads = async () => {
      try {
        const res = await fetch('/api/autopilot/state');
        if (!res.ok) return;
        const data = await res.json();
        const discovered: AutoDiscoveredLead[] = Array.isArray(data?.discoveredLeads)
          ? data.discoveredLeads
          : [];
        const bookings: MeetingBookingRequest[] = Array.isArray(data?.meetingBookings)
          ? data.meetingBookings
          : [];
        const proposalsMap: Record<string, ClientProposal> =
          data?.proposals && typeof data.proposals === 'object' ? data.proposals : {};
        if (cancelled) return;

        const pendingInbound = discovered.filter(
          (item) => item.source === 'inbound_magnet' && !item.importedToCrm
        );
        const repliedLeadIds = new Set(
          discovered
            .filter((item) => item.outreachStatus === 'replied')
            .map((item) => `crm-${item.id}`)
        );
        const bookedLeadIds = new Set(
          bookings
            .filter((b) => Boolean(b.leadId))
            .map((b) => `crm-${b.leadId}`)
        );
        const wonLeadMap = new Map<string, ClientProposal>();
        for (const p of Object.values(proposalsMap)) {
          if (p.acceptedAt && p.leadId) {
            wonLeadMap.set(`crm-${p.leadId}`, p);
          }
        }
        const hotLeadIds = new Set(
          discovered
            .filter(
              (item) =>
                item.isHotOpened &&
                ((item.reportOpenCount || 0) >= 2 || (item.hotScore || 0) >= 50)
            )
            .map((item) => `crm-${item.id}`)
        );

        const today = new Date().toISOString().split('T')[0];

        setLeads((prev) => {
          let changed = false;
          const existingIds = new Set(prev.map((l) => l.id));

          // 1. Update statuses for won proposals, booked meetings, replied prospects & hot opens
          const updated = prev.map((l) => {
            const wonProp = wonLeadMap.get(l.id);
            if (wonProp && l.status !== 'won') {
              changed = true;
              const existingNotes = l.notes || [];
              const hasWonNote = existingNotes.some((n) => n.id === `note-won-${wonProp.id}`);
              const nextNotes = hasWonNote
                ? existingNotes
                : [
                    {
                      id: `note-won-${wonProp.id}`,
                      author: 'أتمتة إغلاق الصفقات',
                      text: `اعتمد العميل (${wonProp.acceptedByName || 'المسؤول'}) باقة "${wonProp.acceptedPackageName || 'النمو'}" وتم إنشاء خطة البدء التلقائية.`,
                      createdAt: new Date().toLocaleString('ar-EG'),
                      tag: 'Deal Won',
                    },
                    ...existingNotes,
                  ];
              return {
                ...l,
                status: 'won' as LeadStatus,
                qualityTier: 'hot' as const,
                lastActivityDate: today,
                notes: nextNotes,
              };
            }
            if (
              bookedLeadIds.has(l.id) &&
              (l.status === 'new' || l.status === 'review_queue' || l.status === 'contacted' || l.status === 'negotiating')
            ) {
              changed = true;
              return { ...l, status: 'meeting_scheduled' as LeadStatus, qualityTier: 'hot' as const, lastActivityDate: today };
            }
            if (
              repliedLeadIds.has(l.id) &&
              (l.status === 'new' || l.status === 'review_queue' || l.status === 'contacted')
            ) {
              changed = true;
              return { ...l, status: 'negotiating' as LeadStatus, qualityTier: 'hot' as const, lastActivityDate: today };
            }
            if (hotLeadIds.has(l.id)) {
              const shouldPromoteStatus =
                l.status === 'new' || l.status === 'review_queue' || l.status === 'contacted';
              if (shouldPromoteStatus || l.qualityTier !== 'hot') {
                changed = true;
                return {
                  ...l,
                  qualityTier: 'hot' as const,
                  status: shouldPromoteStatus ? ('negotiating' as LeadStatus) : l.status,
                  lastActivityDate: today,
                };
              }
            }
            return l;
          });

          const toAdd: Lead[] = [];

          // 2. Add new inbound magnet leads
          for (const item of pendingInbound) {
            const crmId = `crm-${item.id}`;
            if (existingIds.has(crmId)) continue;
            existingIds.add(crmId);
            changed = true;
            toAdd.push({
              id: crmId,
              name: item.contactName || item.businessName,
              businessName: item.businessName,
              phone: item.contactPhone || 'من صفحة الفحص المجاني',
              email: item.email,
              gender: 'other',
              location: item.city || 'القاهرة',
              governorate: item.country || 'مصر',
              work: item.category,
              interest: item.recommendedPackage || `طلب فحص مجاني — ${item.category}`,
              leadScore: 95,
              qualityTier: 'hot',
              source: 'inbound_audit_magnet',
              status: bookedLeadIds.has(crmId) ? 'meeting_scheduled' : 'new',
              createdAt: today,
              lastActivityDate: today,
              serviceType: 'seo_geo',
              interactionSnippet: item.topIssue || `طلب فحص مجاني للموقع: ${item.websiteUrl || item.businessName}`,
              consentOptIn: true,
              notes: [
                {
                  id: `note-${item.id}`,
                  author: 'نظام الجلب التلقائي',
                  text: `عميل ساخن طلب فحصاً مجانياً عبر مغناطيس العملاء.${item.websiteUrl ? ` الموقع: ${item.websiteUrl}` : ''}${typeof item.healthScore === 'number' ? ` | التقييم: ${item.healthScore}/100` : ''}`,
                  createdAt: new Date().toLocaleString('ar-EG'),
                  tag: 'Inbound Hot Lead',
                },
              ],
            });
          }

          // 3. Add meeting booking leads that are not yet in CRM
          for (const booking of bookings) {
            const crmId = booking.leadId ? `crm-${booking.leadId}` : `crm-meeting-${booking.id}`;
            if (existingIds.has(crmId)) continue;
            existingIds.add(crmId);
            changed = true;
            toAdd.push({
              id: crmId,
              name: booking.contactName || booking.businessName,
              businessName: booking.businessName,
              phone: booking.contactPhone || 'حجز موعد من التقرير',
              email: booking.contactEmail,
              gender: 'other',
              location: 'طلب اجتماع عبر التقرير',
              governorate: 'مصر',
              work: 'عميل طلب مكالمة استشارية',
              interest: `اجتماع مقترح: ${booking.preferredDate} الساعة ${booking.preferredTime}`,
              leadScore: 98,
              qualityTier: 'hot',
              source: 'inbound_audit_magnet',
              status: 'meeting_scheduled',
              createdAt: today,
              lastActivityDate: today,
              serviceType: 'seo_geo',
              interactionSnippet: booking.notes || `طلب مكالمة استشارية 15 دقيقة (${booking.preferredDate} ${booking.preferredTime})`,
              consentOptIn: true,
              notes: [
                {
                  id: `note-meet-${booking.id}`,
                  author: 'أتمتة حجز المواعيد',
                  text: `طلب مكالمة استشارية بتاريخ ${booking.preferredDate} الساعة ${booking.preferredTime}.${booking.meetLink ? ` رابط Google Meet: ${booking.meetLink}` : ''}`,
                  createdAt: new Date().toLocaleString('ar-EG'),
                  tag: 'Meeting Request',
                },
              ],
            });
          }

          if (!changed) return prev;
          return toAdd.length > 0 ? [...toAdd, ...updated] : updated;
        });

        for (const item of pendingInbound) {
          if (cancelled) break;
          fetch(`/api/autopilot/leads/${encodeURIComponent(item.id)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ importedToCrm: true }),
          }).catch(() => {});
        }
      } catch {
        // Ignore transient network errors while polling
      }
    };

    syncInboundLeads();
    const timer = window.setInterval(syncInboundLeads, 60000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [isAuthenticated]);

  // Modals state
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isNewLeadModalOpen, setIsNewLeadModalOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [isTutorialsModalOpen, setIsTutorialsModalOpen] = useState(false);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isRechargeModalOpen, setIsRechargeModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [selectedLeadForDetail, setSelectedLeadForDetail] = useState<Lead | null>(null);

  // System Reset Handlers
  const handleResetAllData = () => {
    setLeads([]);
    setCampaigns([]);
    setAudienceLists([]);
    setActivityLogs([]);
    try {
      localStorage.setItem('swiftmind_leads', JSON.stringify([]));
      localStorage.setItem('swiftmind_campaigns', JSON.stringify([]));
      localStorage.setItem('swiftmind_audiences', JSON.stringify([]));
      localStorage.setItem('swiftmind_activity_logs', JSON.stringify([]));
      localStorage.setItem('swiftmind_excel_reminders', JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
    window.dispatchEvent(new Event('swiftmind_data_reset'));
  };

  const handleResetExcelOnly = () => {
    try {
      localStorage.setItem('swiftmind_excel_reminders', JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
    window.dispatchEvent(new Event('swiftmind_data_reset'));
  };

  const handleResetLeadsOnly = () => {
    setLeads([]);
    try {
      localStorage.setItem('swiftmind_leads', JSON.stringify([]));
    } catch (e) {
      console.error(e);
    }
  };

  const handleRestoreDemoData = () => {
    setLeads(initialLeads);
    setCampaigns(initialCampaigns);
    setAudienceLists(initialAudienceLists);
    setActivityLogs(initialActivityLogs);
    try {
      localStorage.setItem('swiftmind_leads', JSON.stringify(initialLeads));
      localStorage.setItem('swiftmind_campaigns', JSON.stringify(initialCampaigns));
      localStorage.setItem('swiftmind_audiences', JSON.stringify(initialAudienceLists));
      localStorage.setItem('swiftmind_activity_logs', JSON.stringify(initialActivityLogs));
      localStorage.setItem('swiftmind_excel_reminders', JSON.stringify(INITIAL_EXCEL_SCHEDULES));
    } catch (e) {
      console.error(e);
    }
    window.dispatchEvent(new Event('swiftmind_data_reset'));
  };

  const getExcelRemindersCount = () => {
    try {
      const saved = localStorage.getItem('swiftmind_excel_reminders');
      if (saved !== null) {
        return JSON.parse(saved).length;
      }
    } catch {}
    return INITIAL_EXCEL_SCHEDULES.length;
  };

  // Lead Operations Handlers
  const handleUpdateLead = (updatedLead: Lead) => {
    setLeads(prev => prev.map(l => l.id === updatedLead.id ? updatedLead : l));
    if (selectedLeadForDetail?.id === updatedLead.id) {
      setSelectedLeadForDetail(updatedLead);
    }
  };

  const handleUpdateLeadStatus = (leadId: string, status: LeadStatus) => {
    const today = new Date().toISOString().split('T')[0];
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        return {
          ...l,
          status,
          lastContactDate: today,
          lastActivityDate: today
        };
      }
      return l;
    }));
  };

  const handleLeadWhatsAppSent = (leadId: string) => {
    const today = new Date().toISOString().split('T')[0];
    setLeads(prev => prev.map(l => {
      if (l.id === leadId) {
        return {
          ...l,
          status: l.status === 'new' || l.status === 'review_queue' ? 'contacted' : l.status,
          lastContactDate: today,
          lastActivityDate: today,
          notes: [
            {
              id: 'note-' + Date.now(),
              author: 'فريق سويفت مايند',
              text: 'تم إرسال رسالة متابعة واتساب بالخدمات والعروض وتجديد التنبيه.',
              createdAt: `${today} ${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`,
              tag: 'متابعة واتساب'
            },
            ...(l.notes || [])
          ]
        };
      }
      return l;
    }));
  };

  const handleDeleteLead = (leadId: string) => {
    setLeads(prev => prev.filter(l => l.id !== leadId));
  };

  const handleBulkAssign = (leadIds: string[], agentId: string, agentName: string) => {
    setLeads(prev => prev.map(l => {
      if (leadIds.includes(l.id)) {
        return {
          ...l,
          status: 'contacted',
          assignedSalesId: agentId,
          assignedSalesName: agentName,
          lastContactDate: new Date().toISOString().split('T')[0]
        };
      }
      return l;
    }));
  };

  const handleImportLeads = (newLeads: Lead[]) => {
    setLeads(prev => [...newLeads, ...prev]);
    setActiveView('review_queue');
  };

  const handleAddSingleLead = (newLead: Lead) => {
    setLeads(prev => [newLead, ...prev]);
  };

  const handleCreateCampaign = (newCamp: Campaign) => {
    setCampaigns(prev => [newCamp, ...prev]);
  };

  const handleCreateAudienceList = (newList: AudienceList) => {
    setAudienceLists(prev => [newList, ...prev]);
  };

  const handleAddCredits = (amount: number) => {
    setCreditsCount(prev => prev + amount);
  };

  // Public standalone portals: Lead Magnet, Shareable Audit Report, or Interactive Client Proposal
  if (publicPortal) {
    if (publicPortal.mode === 'proposal') {
      return (
        <PublicProposalView
          proposalId={publicPortal.reportId}
          onBackToApp={publicPortal.openedFromApp ? () => setPublicPortal(null) : undefined}
        />
      );
    }
    return (
      <PublicAuditPortalView
        mode={publicPortal.mode}
        reportId={publicPortal.reportId}
        onBackToApp={publicPortal.openedFromApp ? () => setPublicPortal(null) : undefined}
      />
    );
  }

  // If activeView is login_portal, render the dedicated System Intro & Login Gateway (No internal system details shown)
  if (activeView === 'login_portal') {
    return (
      <div className="min-h-screen bg-[#07090e] text-[#e2e8f0] font-['Cairo',sans-serif] selection:bg-[#2a6df2] selection:text-white" dir="rtl">
        <LoginPortalView
          currentUser={currentUser}
          isAuthenticated={isAuthenticated}
          onEnterDashboard={() => {
            setIsAuthenticated(true);
            try {
              localStorage.setItem('swiftmind_logged_in', 'true');
            } catch {}
            setActiveView('home');
          }}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            setIsAuthenticated(true);
            try {
              localStorage.setItem('swiftmind_auth_user', JSON.stringify(user));
              localStorage.setItem('swiftmind_logged_in', 'true');
            } catch {}
            setActiveView('home');
          }}
          onLogout={() => {
            setIsAuthenticated(false);
            try {
              localStorage.removeItem('swiftmind_logged_in');
            } catch {}
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050507] text-[#e2e8f0] flex flex-col font-['Cairo',sans-serif] immersive-bg antialiased selection:bg-[#2a6df2] selection:text-white" dir="rtl">
      {gmpQuotaExceeded && (
        <div
          dir="ltr"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm flex items-center justify-center gap-3"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
          <button
            type="button"
            onClick={() => setGmpQuotaExceeded(false)}
            className="text-amber-800 hover:text-amber-950 font-bold text-xs cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Main Navigation Bar */}
      <TopNavbar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenRechargeModal={() => setIsRechargeModalOpen(true)}
        onOpenDataModal={() => setIsImportModalOpen(true)}
        onOpenSettingsModal={() => setActiveView('admin_settings')}
        onOpenResetModal={() => setIsResetModalOpen(true)}
        onOpenAIModal={() => setIsAIModalOpen(true)}
        creditsCount={creditsCount}
        leads={leads}
        onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
        currentUser={currentUser}
        onLogout={() => {
          setIsAuthenticated(false);
          try {
            localStorage.removeItem('swiftmind_logged_in');
          } catch {}
          setActiveView('login_portal');
        }}
      />

      {/* Tri-Pane Architecture: Left Tools Sidebar + Central Dashboard Canvas + Right Admin Sidebar */}
      <div className="flex-1 flex flex-row overflow-hidden relative">
        {/* Left Vertical Sidebar (قائمة الأدوات) */}
        <LeftToolsSidebar
          activeView={activeView}
          setActiveView={setActiveView}
        />

        {/* Central Dynamic Content Canvas */}
        <main className="flex-1 overflow-y-auto px-4 py-5 md:px-8 md:py-6 max-w-7xl mx-auto w-full pb-20">

          {/* Main Hero Overview */}
          {activeView === 'home' && (
            <MainHeroDashboard
              leads={leads}
              campaigns={campaigns}
              salesAgents={salesAgents}
              activityLogs={activityLogs}
              setActiveView={setActiveView}
              onOpenPlanModal={() => setIsPlanModalOpen(true)}
              onOpenTutorialsModal={() => setIsTutorialsModalOpen(true)}
              onOpenImportModal={() => setIsImportModalOpen(true)}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
            />
          )}

          {/* Left Menu Tools */}
          {activeView === 'tool_autopilot' && (
            <AutoPilotEngineView
              leads={leads}
              onImportLeads={handleImportLeads}
              onOpenPublicPortal={(mode, reportId) =>
                setPublicPortal({ mode, reportId, openedFromApp: true })
              }
            />
          )}

          {activeView === 'tool_excel_reminders' && (
            <ExcelFollowUpRemindersView
              onImportLeads={handleImportLeads}
              leads={leads}
            />
          )}

          {activeView === 'tool_bot_x' && (
            <BotXMarketingRBMView
              onImportLeads={handleImportLeads}
              leads={leads}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
              onNavigateToWhatsApp={() => setActiveView('tool_whatsapp')}
            />
          )}

          {activeView === 'tool_facebook' && (
            <FacebookToolsView
              onImportLeads={handleImportLeads}
              leads={leads}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
            />
          )}

          {activeView === 'tool_platforms' && (
            <MultiPlatformScraperView
              onImportLeads={handleImportLeads}
              leads={leads}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
              onNavigateToWhatsApp={() => setActiveView('tool_whatsapp')}
              onNavigateToGoogleMaps={() => setActiveView('tool_google')}
            />
          )}

          {activeView === 'tool_email_hunter' && (
            <EmailHunterView
              onImportLeads={handleImportLeads}
              leads={leads}
              onNavigateToOutreach={() => setActiveView('tool_b2b_email_outreach')}
            />
          )}

          {activeView === 'tool_b2b_email_outreach' && (
            <B2BEmailOutreachView
              onOpenAIStudio={() => setIsAIModalOpen(true)}
            />
          )}

          {activeView === 'tool_whatsapp' && (
            <WhatsAppToolsView
              leads={leads}
              campaigns={campaigns}
              onCreateCampaign={handleCreateCampaign}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
              onImportLeads={handleImportLeads}
            />
          )}

          {activeView === 'tool_google' && (
            <GoogleToolsView
              onImportLeads={handleImportLeads}
              leads={leads}
            />
          )}

          {activeView === 'tool_instagram' && (
            <InstagramToolsView
              onImportLeads={handleImportLeads}
              leads={leads}
            />
          )}

          {activeView === 'tool_telegram' && (
            <TelegramToolsView
              onImportLeads={handleImportLeads}
              leads={leads}
            />
          )}

          {activeView === 'tool_business' && (
            <BusinessDataIntelligenceView
              onImportLeads={handleImportLeads}
              leads={leads}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
              onNavigateToCRM={() => setActiveView('leads')}
            />
          )}

          {activeView === 'tool_marketing_ideas' && (
            <MarketingSalesIdeasView
              setActiveView={setActiveView}
            />
          )}

          {/* Right Menu Admin Views */}
          {activeView === 'admin_files' && (
            <FilesManagerView />
          )}

          {activeView === 'admin_contacts' && (
            <ContactsDBView
              leads={leads}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
            />
          )}

          {activeView === 'admin_content' && (
            <ContentHubView />
          )}

          {activeView === 'admin_accounts' && (
            <ConnectedAccountsView />
          )}

          {activeView === 'admin_wallet' && (
            <WalletCreditsView
              onOpenRechargeModal={() => setIsRechargeModalOpen(true)}
              creditsCount={creditsCount}
            />
          )}

          {activeView === 'admin_products' && (
            <ProductsCatalogView />
          )}

          {activeView === 'admin_developers' && (
            <DevelopersApiView />
          )}

          {activeView === 'admin_settings' && (
            <MetaSettingsCompliance
              onOpenResetModal={() => setIsResetModalOpen(true)}
            />
          )}

          {/* Secondary Views */}
          {activeView === 'review_queue' && (
            <LeadReviewQueue
              leads={leads}
              salesAgents={salesAgents}
              onUpdateLead={handleUpdateLead}
              onBulkAssign={handleBulkAssign}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
            />
          )}

          {activeView === 'pipeline' && (
            <SalesPipelineKanban
              leads={leads}
              salesAgents={salesAgents}
              onUpdateLeadStatus={handleUpdateLeadStatus}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
            />
          )}

          {activeView === 'leads' && (
            <LeadsManagement
              leads={leads}
              salesAgents={salesAgents}
              onOpenNewLeadModal={() => setIsNewLeadModalOpen(true)}
              onOpenLeadDetail={(lead) => setSelectedLeadForDetail(lead)}
              onUpdateLeadStatus={handleUpdateLeadStatus}
              onDeleteLead={handleDeleteLead}
              onLeadWhatsAppSent={handleLeadWhatsAppSent}
            />
          )}

          {activeView === 'campaigns' && (
            <WhatsAppCampaigns
              campaigns={campaigns}
              leads={leads}
              templates={initialTemplates}
              audienceLists={audienceLists}
              onCreateCampaign={handleCreateCampaign}
              onOpenAIModal={() => setIsAIModalOpen(true)}
            />
          )}

          {activeView === 'audiences' && (
            <AudienceSegmenter
              audienceLists={audienceLists}
              leads={leads}
              onCreateList={handleCreateAudienceList}
              onNavigateToCampaigns={() => setActiveView('campaigns')}
            />
          )}
        </main>

        {/* Right Vertical Sidebar (قائمة الإدارة) */}
        <RightAdminSidebar
          activeView={activeView}
          setActiveView={setActiveView}
          totalLeadsCount={leads.length}
        />
      </div>

      {/* Bottom Live Status Strip Footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-20 bg-[#0a0c13]/90 backdrop-blur-md border-t border-white/[0.08] px-6 py-2 flex items-center justify-between text-xs text-[#94a3b8]">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-200 font-semibold text-[11px]">نظام الأتمتة المعتمد متصل</span>
          </div>
          <span className="hidden sm:inline text-slate-700">|</span>
          <div className="hidden sm:flex items-center gap-1 text-[11px]">
            <Activity className="w-3.5 h-3.5 text-[#2a6df2]" />
            <span>العملاء النشطون: <strong className="text-white">{leads.length}</strong></span>
          </div>
          <span className="hidden sm:inline text-slate-700">|</span>
          <div className="hidden md:flex items-center gap-1 text-[11px]">
            <Send className="w-3.5 h-3.5 text-emerald-400" />
            <span>رسائل اليوم: <strong className="text-emerald-400">112 إرسال ناجح</strong></span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px]">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-slate-400">حماية الخصوصية ومعدل التسليم 99.4%</span>
        </div>
      </footer>

      {/* Interactive Global Modals */}
      <VideoTutorialsModal
        isOpen={isTutorialsModalOpen}
        onClose={() => setIsTutorialsModalOpen(false)}
        onNavigateToTool={(view) => {
          setActiveView(view);
          setIsTutorialsModalOpen(false);
        }}
      />

      <PlanDetailsModal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
      />

      <RechargeModal
        isOpen={isRechargeModalOpen}
        onClose={() => setIsRechargeModalOpen(false)}
        onAddCredits={handleAddCredits}
        currentCredits={creditsCount}
      />

      <ImportExportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImportLeads={handleImportLeads}
        onOpenResetModal={() => setIsResetModalOpen(true)}
      />

      <NewLeadModal
        isOpen={isNewLeadModalOpen}
        onClose={() => setIsNewLeadModalOpen(false)}
        onAddLead={handleAddSingleLead}
        salesAgents={salesAgents}
      />

      <LeadDetailModal
        lead={selectedLeadForDetail}
        isOpen={!!selectedLeadForDetail}
        onClose={() => setSelectedLeadForDetail(null)}
        onUpdateLead={handleUpdateLead}
        salesAgents={salesAgents}
      />

      <AIHookGeneratorModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
      />

      <SystemResetModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        leadsCount={leads.length}
        excelRemindersCount={getExcelRemindersCount()}
        campaignsCount={campaigns.length}
        onResetAllData={handleResetAllData}
        onResetExcelOnly={handleResetExcelOnly}
        onResetLeadsOnly={handleResetLeadsOnly}
        onRestoreDemoData={handleRestoreDemoData}
        onOpenExcelTool={() => setActiveView('tool_excel_reminders')}
        onOpenImportModal={() => setIsImportModalOpen(true)}
      />
    </div>
  );
}
