export type LeadSource = 
  | 'meta_lead_ads' 
  | 'page_engagement' 
  | 'facebook_post' 
  | 'google_maps'
  | 'instagram'
  | 'telegram'
  | 'csv_import' 
  | 'manual_entry' 
  | 'whatsapp_inbound'
  | 'autopilot_live'
  | 'inbound_audit_magnet';

export type LeadStatus = 
  | 'new' 
  | 'review_queue' 
  | 'contacted' 
  | 'negotiating' 
  | 'meeting_scheduled' 
  | 'won' 
  | 'lost' 
  | 'unsubscribed';

export type QualityTier = 'hot' | 'warm' | 'cold';

export type ActiveView = 
  // Main Views
  | 'home'
  | 'login_portal'
  | 'review_queue'
  | 'pipeline'
  | 'leads'
  | 'campaigns'
  | 'audiences'
  // Tool Views (Left Menu)
  | 'tool_autopilot'
  | 'tool_excel_reminders'
  | 'tool_bot_x'
  | 'tool_facebook'
  | 'tool_whatsapp'
  | 'tool_instagram'
  | 'tool_telegram'
  | 'tool_google'
  | 'tool_platforms'
  | 'tool_email_hunter'
  | 'tool_b2b_email_outreach'
  | 'tool_business'
  | 'tool_marketing_ideas'
  // Admin Views (Right Menu)
  | 'admin_files'
  | 'admin_contacts'
  | 'admin_content'
  | 'admin_accounts'
  | 'admin_wallet'
  | 'admin_products'
  | 'admin_developers'
  | 'admin_settings';

export interface RbmExtractedItem {
  id: string;
  sourceType: 'post_comment' | 'group_member' | 'group_react' | 'page_react' | 'ad_comment' | 'competitor_page_lead' | 'wzila_inbox';
  targetName: string; // e.g. "بوست إعلانات العقارات", "جروب تجار الخليج"
  authorName: string;
  phone: string;
  facebookId?: string;
  profileUrl?: string;
  commentText?: string;
  interactionType?: 'comment' | 'like' | 'love' | 'member' | 'inbox_message' | 'share';
  city?: string;
  jobOrBusiness?: string;
  sentiment?: 'high_intent' | 'asking_price' | 'inquiry' | 'interested';
  extractedAt: string;
  leadScore: number;
  lastInboxDate?: string;
  previousMessageSnippet?: string;
  status: 'extracted' | 'contacted' | 're_targeted';
}

export interface WzilaInboxLead {
  id: string;
  conversationId: string;
  senderName: string;
  senderPhone?: string;
  lastMessage: string;
  lastInteractionDaysAgo: number;
  reTargetStatus: 'pending' | 'sent' | 'replied' | 'converted';
  pageName: string;
  suggestedOffer: string;
  customPitch: string;
}

export interface FbGroupPostSchedule {
  id: string;
  groupName: string;
  groupId: string;
  membersCount: string;
  category: string;
  postContent: string;
  status: 'queued' | 'posting' | 'published' | 'failed';
  delaySeconds: number;
  scheduledTime?: string;
  publishedUrl?: string;
}

export interface FacebookSecretProfile {
  id: string;
  facebookId: string; // IDS
  email: string; // البريد
  phone: string; // رقم الهاتف
  religion: string; // الديانة
  birthDate: string; // تاريخ الميلاد
  gender: 'male' | 'female'; // الجنس
  profileUrl: string; // لينك البروفايل
  firstName: string; // الاسم الأول
  lastName: string; // الاسم الأخير
  username: string; // اليوزر
  jobTitle: string; // الوظيفة
  hometown: string; // مكان المنشأ
  currentCity: string; // المكان الحالي
  specialization: string; // التخصص
  university: string; // الجامعة
  relationshipStatus?: string;
  financialCapacity?: 'مرتفع جداً (VIP)' | 'مرتفع (A)' | 'متوسط (B)' | 'اقتصادي (C)';
  realEstateIntentScore?: number; // 0-100
  aiAnalysisSummary?: string;
  avatarUrl?: string;
  isExtracted?: boolean;
}

export type PlatformSourceId =
  | 'google_maps_global'
  | 'maroof'
  | 'instagram_business'
  | 'linkedin_directory'
  | 'tiktok_business'
  | 'yellow_pages'
  | 'haraj'
  | 'olx'
  | 'property_finder'
  | 'bayut'
  | 'opensooq'
  | 'four_sale'
  | 'kashofat'
  | 'vezeeta'
  | 'altibbi'
  | 'aqarmap'
  | 'aqarcity'
  | 'dubizzle_uae'
  | 'mzad_qatar'
  | 'boshamlan'
  | 'mourjan'
  | 'google_travel'
  | 'search_engines_email'
  | 'web_email_extractor'
  | 'waseet'
  | 'ejar';

export interface BusinessLeadItem {
  id: string;
  companyName: string; // اسم الشركة أو النشاط
  phone: string; // رقم الهاتف المتاح للعامة
  email?: string; // البريد الإلكتروني التجاري
  ownerOrManagerName?: string; // اسم المسؤول أو المالك
  address: string; // العنوان وموقع النشاط
  country: string; // الدولة
  city: string; // المدينة
  website?: string; // رابط الموقع الإلكتروني
  socialLinks?: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    tiktok?: string;
    googleMaps?: string;
  };
  industry: string; // التخصص ونوع النشاط
  businessSize: 'صغيرة' | 'متوسطة' | 'كبرى' | 'ناشئة';
  rating: number; // تقييم النشاط
  reviewsCount: number; // عدد التقييمات
  servicesAndProducts: string[]; // بيانات الخدمات والمنتجات
  pricingRange?: string; // الأسعار عند توفرها
  source: 'google_maps' | 'business_directory' | 'yellow_pages' | 'classifieds' | 'web_search' | 'local_listings';
  sourceName: string; // اسم المنصة المصدر
  isVerified: boolean; // تم التحقق من صحة البيانات
  isDuplicate?: boolean;
  leadScore: number; // 0 - 100
  recommendedServices: ('seo' | 'geo' | 'web_design' | 'social_media' | 'digital_marketing')[];
  extractedAt: string;
}

export interface MultiPlatformListing {
  id: string;
  platform: PlatformSourceId;
  platformNameAr: string;
  platformLogo?: string;
  country: string;
  city: string;
  companyName: string; // اسم الشركة / المكتب / النشاط
  phone: string; // رقم الهاتف
  ownerName: string; // اسم المالك / المعلن
  address: string; // العنوان
  rating: number; // التقييم
  reviewsCount?: number;
  listingUrl: string; // لينك العرض
  price: string; // السعر / الميزانية المتوقعة
  priceNum?: number;
  currency: string;
  listingTime: string; // وقت إضافة العرض
  category: string; // التصنيف (متاجر، عيادات، مقاولات، شركات...)
  email?: string; // البريد إن وجد
  website?: string;
  googleMapsUrl?: string;
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    tiktok?: string;
    linkedin?: string;
    twitter?: string;
    googleMaps?: string;
  };
  description?: string;
  isVerified?: boolean;
  status?: 'extracted' | 'assigned' | 'contacted';
  recommendedService?: 'social_media' | 'web_dev' | 'seo_geo' | 'all_in_one';
  recommendedServiceAr?: string;
  whatsappPitch?: string;
  hasWhatsApp?: boolean;
  phoneType?: 'mobile_whatsapp' | 'call_only' | 'landline' | 'hotline';
  whatsAppStatus?: 'verified' | 'call_only' | 'untested';
  callOnlyReason?: string;
  officialSearchUrl?: string;
  isCustomPhone?: boolean;
  phoneExtractedFromWebsite?: boolean;
  customNotes?: string;
}

export interface LeadNote {
  id: string;
  author: string;
  text: string;
  createdAt: string;
  tag?: string;
}

export interface Lead {
  id: string;
  facebookId?: string;
  name: string;
  phone: string;
  email?: string;
  gender: 'male' | 'female' | 'other';
  location: string;
  governorate: string;
  relationship?: string;
  education?: string;
  work?: string;
  interest: string;
  budget?: string;
  leadScore: number;
  qualityTier: QualityTier;
  source: LeadSource;
  status: LeadStatus;
  assignedSalesId?: string;
  assignedSalesName?: string;
  lastContactDate?: string;
  lastActivityDate?: string; // Date of last status update or contact/WhatsApp
  nextFollowUpDate?: string;
  serviceType?: 'seo_geo' | 'social_media' | 'web_design' | 'general_digital_marketing';
  createdAt: string;
  interactionSnippet?: string;
  consentOptIn: boolean;
  notes: LeadNote[];
  dealValue?: number;
  rating?: number;
  businessName?: string;
  hasWhatsApp?: boolean;
  phoneType?: 'mobile_whatsapp' | 'call_only' | 'landline' | 'hotline';
  whatsAppStatus?: 'verified' | 'call_only' | 'untested';
}

export interface SalesAgent {
  id: string;
  name: string;
  role: string;
  avatar: string;
  phone: string;
  email: string;
  activeLeadsCount: number;
  conversionRate: number;
  dealsWonCount: number;
}

export interface WhatsAppTemplate {
  id: string;
  title: string;
  category: 'welcome' | 'real_estate' | 'followup' | 'offer' | 'meeting';
  content: string;
  suggestedVariables: string[];
}

export interface Campaign {
  id: string;
  title: string;
  channel: 'whatsapp' | 'telegram' | 'facebook';
  targetAudienceName: string;
  audienceCount: number;
  sentCount: number;
  deliveredCount: number;
  responseCount: number;
  status: 'active' | 'completed' | 'paused' | 'draft';
  messageTemplate: string;
  mediaType: 'text' | 'image' | 'video' | 'pdf';
  mediaUrl?: string;
  intervalSeconds: number;
  senderAccount: string;
  createdAt: string;
}

export interface AudienceList {
  id: string;
  name: string;
  description: string;
  category: string;
  leadCount: number;
  leadIds: string[];
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  leadId: string;
  leadName: string;
  type: 'message_sent' | 'status_changed' | 'note_added' | 'assigned' | 'deal_won';
  description: string;
  timestamp: string;
  agentName: string;
}

export interface GooglePlaceResult {
  id: string;
  name: string;
  category: string;
  phone: string;
  rating: number;
  reviewsCount: number;
  address: string;
  city: string;
  district?: string;
  website?: string;
  googleMapsUrl?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  tiktok?: string;
  isOpenNow?: boolean;
  hasWhatsApp?: boolean;
  phoneType?: 'mobile_whatsapp' | 'call_only' | 'landline' | 'hotline';
  whatsAppStatus?: 'verified' | 'call_only' | 'untested';
  callOnlyReason?: string;
  verified?: boolean;
  ownerOrManager?: string;
  recommendedService?: string;
  estimatedDealValue?: number;
  dealCurrency?: string;
  isExtracted?: boolean;
  leadScore?: number;
  officialSearchUrl?: string;
  isCustomPhone?: boolean;
  phoneExtractedFromWebsite?: boolean;
  customNotes?: string;
}

export interface ProductUnit {
  id: string;
  title: string;
  category: 'سوشيال ميديا وإعلانات' | 'تصميم مواقع ومتاجر' | 'سيو وجيو (SEO & GEO)' | 'باقات النمو المتكاملة' | string;
  serviceType?: 'social_media' | 'web_dev' | 'seo_geo' | 'all_in_one' | 'general_digital_marketing';
  description?: string;
  targetAudience?: string;
  price: string;
  priceNum: number;
  period?: string; // e.g. "شهرياً" | "دفعة واحدة"
  deliveryTime?: string; // e.g. "تفعيل فوري" | "10 - 14 يوم"
  status: 'available' | 'popular' | 'featured' | 'enterprise';
  badge?: string;
  image: string;
  features: string[];
  whatsappPitch?: string;
  discountPrice?: string;
  deliverables?: string[];
}

export interface ConnectedAccount {
  id: string;
  platform: 'facebook' | 'whatsapp' | 'instagram' | 'telegram' | 'smtp_email';
  accountName: string;
  identifier: string;
  status: 'connected' | 'needs_reauth' | 'disconnected';
  lastSync: string;
  totalInteractions: number;
}

export interface EmailDripStage {
  stageNumber: number; // 1, 2, 3, 4
  title: string;
  delayDays: number;
  subject: string;
  body: string;
  purpose: 'initial_pitch' | 'proof_case_study' | 'meeting_urgency' | 'breakup_nudge';
  active: boolean;
}

export interface EmailOutreachCampaign {
  id: string;
  name: string;
  targetIndustry: string;
  targetCountry: string;
  senderAccount: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  serviceOffer: 'seo_geo' | 'web_development' | 'meta_ads' | 'ai_chatbot' | 'all_in_one';
  serviceOfferName: string;
  stats: {
    totalRecipients: number;
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    replied: number;
    bounced: number;
    meetingsBooked: number;
  };
  dripStages: EmailDripStage[];
  sendingSpeedPerHour: number;
  createdAt: string;
  lastRunAt?: string;
}

export interface EmailOutreachLog {
  id: string;
  companyName: string;
  recipientEmail: string;
  recipientName: string;
  phone?: string;
  country: string;
  city: string;
  industry: string;
  campaignName: string;
  currentDripStage: number;
  totalDripStages: number;
  status: 'queued' | 'sent' | 'delivered' | 'opened' | 'clicked' | 'replied' | 'meeting_booked' | 'bounced';
  sentAt: string;
  openedAt?: string;
  openCount: number;
  clickedLink?: string;
  replySnippet?: string;
  replySentiment?: 'hot_lead' | 'pricing_question' | 'booked_demo' | 'neutral' | 'unsubscribed';
  geminiSparkFollowUpSuggestion?: string;
  nextFollowUpDate: string;
  lastSubject: string;
}

export type ReminderLeadTime = 
  | '1_day_before' 
  | '2_hours_before' 
  | '1_hour_before' 
  | '15_min_before' 
  | 'same_day_morning';

export interface ExcelScheduledClient {
  id: string;
  clientNameOrWebsite: string; // e.g. cosmotrad.com, @MostafaRamadan.eg
  phone: string; // primary phone e.g. +20 12 27584048
  secondaryPhone?: string; // e.g. +20 10 67840249
  meetingNotes: string; // e.g. "دخلت ميتنج وعرفت السعر والاوفر ومتابعه يوم الثلاثاء 9/15"
  statusOrOffer?: string; // e.g. "تم ارسال عرض سعر 9/13", "تم ارسال الاوفر بالتكلفه"
  scheduledDate: string; // ISO date YYYY-MM-DD (e.g. 2026-09-15)
  scheduledDayName?: string; // e.g. "الثلاثاء"
  scheduledTime?: string; // e.g. "14:00" or "02:00 م"
  actionType: 'meeting' | 'follow_up_call' | 'offer_review' | 'seo_audit' | 'social_plan';
  reminderNoticeLeadTime: ReminderLeadTime;
  isCompleted: boolean;
  completedAt?: string;
  completedOutcome?: string;
  sourceSheetName?: string;
  isUrgent?: boolean;
  importedAt: string;
}

export interface WebsiteTechnicalCheck {
  checkedUrl: string;
  reachable: boolean;
  httpStatus: number | null;
  usesHttps: boolean;
  responseTimeMs: number | null;
  title: string | null;
  metaDescription: string | null;
  hasViewportMeta: boolean;
  hasH1: boolean;
  hasSchemaJsonLd: boolean;
  hasOpenGraph: boolean;
  hasContactForm: boolean;
  detectedEmails: string[];
  detectedSocials: {
    facebook?: string;
    instagram?: string;
    linkedin?: string;
    tiktok?: string;
  };
  errorReason?: string;
}

export interface CompetitorComparisonItem {
  name: string;
  websiteUrl?: string;
  strengthAr: string;
  gapVsClientAr: string;
}

export interface CompetitorGapAnalysis {
  summaryAr: string;
  competitors: CompetitorComparisonItem[];
  whyCompetitorsWinAr: string;
}

export interface ClientAuditReport {
  id: string;
  businessName: string;
  category: string;
  city: string;
  country: string;
  websiteUrl?: string;
  createdAt: string;
  healthScore: number;
  summaryAr: string;
  criticalIssues: string[];
  quickWins: string[];
  recommendedPackage: string;
  estimatedImpactAr: string;
  personalizedEmailSubject: string;
  personalizedEmailBody: string;
  personalizedShortPitch: string;
  technicalCheck: WebsiteTechnicalCheck | null;
  competitorAnalysis?: CompetitorGapAnalysis | null;
  source: 'autopilot' | 'manual' | 'inbound_magnet';
}

export type ReplyIntent =
  | 'very_interested'
  | 'asking_price'
  | 'later'
  | 'not_interested'
  | 'needs_info';

export interface AutoDiscoveredLead {
  id: string;
  scheduleId?: string;
  scheduleName?: string;
  businessName: string;
  category: string;
  city: string;
  country: string;
  address?: string;
  websiteUrl?: string;
  email?: string;
  contactName?: string;
  contactPhone?: string;
  googleMapsUrl: string;
  sourceUrls: { title: string; uri: string }[];
  discoveredAt: string;
  source: 'autopilot_search' | 'inbound_magnet' | 'google_maps_live';
  placeId?: string;
  auditStatus: 'pending' | 'completed' | 'failed';
  auditReportId?: string;
  healthScore?: number;
  topIssue?: string;
  recommendedPackage?: string;
  personalizedEmailSubject?: string;
  personalizedEmailBody?: string;
  personalizedShortPitch?: string;
  importedToCrm: boolean;
  outreachStatus: 'new' | 'copied' | 'sent' | 'replied';
  notes?: string;
  reportOpenCount?: number;
  lastReportOpenedAt?: string;
  isHotOpened?: boolean;
  hotScore?: number;
  hotTriggeredAt?: string;
  hotWhatsappPitch?: string;
  hotNudgeEmailSubject?: string;
  hotNudgeEmailBody?: string;
  lastSentAt?: string;
  gmailThreadId?: string;
  gmailMessageId?: string;
  followUpStep?: number;
  nextFollowUpDueAt?: string;
  followUpEmailSubject?: string;
  followUpEmailBody?: string;
  dripPaused?: boolean;
  dripStopReason?: string;
  lastReplySnippet?: string;
  lastReplyAt?: string;
  replyIntent?: ReplyIntent;
  replyIntentLabelAr?: string;
  replyNextActionAr?: string;
  suggestedReplySubject?: string;
  suggestedReplyBody?: string;
  proposalId?: string;
}

export interface PreCallBrief {
  generatedAt: string;
  qualificationScore: number;
  leadIntentSummaryAr: string;
  talkingPointsAr: string[];
  likelyObjectionsAr: { objection: string; response: string }[];
  recommendedClosingOfferAr: string;
}

export interface MeetingBookingRequest {
  id: string;
  leadId?: string;
  reportId?: string;
  businessName: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  preferredDate: string;
  preferredTime: string;
  notes?: string;
  status: 'pending_calendar' | 'scheduled' | 'cancelled';
  calendarEventId?: string;
  calendarEventUrl?: string;
  meetLink?: string;
  preCallBrief?: PreCallBrief;
  autoProposalId?: string;
  createdAt: string;
}

export interface ProposalPackage {
  name: string;
  priceLabel: string;
  duration: string;
  deliverables: string[];
  recommended?: boolean;
}

export interface ClientProposal {
  id: string;
  leadId?: string;
  businessName: string;
  category: string;
  city: string;
  country: string;
  createdAt: string;
  headlineAr: string;
  executiveSummaryAr: string;
  goalsAr: string[];
  packages: ProposalPackage[];
  timelineAr: string[];
  callToActionAr: string;
  openCount: number;
  lastOpenedAt?: string;
  acceptedAt?: string;
  acceptedByName?: string;
  acceptedPackageName?: string;
  reminderSubject?: string;
  reminderBody?: string;
  reminderGeneratedAt?: string;
  onboardingChecklistAr?: string[];
}

export interface WorkspaceSyncMeta {
  googleSheetId?: string;
  googleSheetUrl?: string;
  lastSheetSyncAt?: string;
}

export interface SalesAutomationSettings {
  dripAutoPrepare: boolean;
  step1DelayDays: number;
  step2DelayDays: number;
  autoStopOnReplyOrBooking: boolean;
  hotTriggerEnabled: boolean;
  competitorGapEnabled: boolean;
  preCallBriefEnabled: boolean;
  proposalAutoNudgeHours: number;
  lastAutomationCycleAt?: string;
}

export interface AutoPilotSchedule {
  id: string;
  name: string;
  industry: string;
  city: string;
  country: string;
  intervalMinutes: number;
  maxResultsPerRun: number;
  autoAudit: boolean;
  active: boolean;
  createdAt: string;
  lastRunAt?: string;
  nextRunAt: string;
  totalDiscovered: number;
  runsCount: number;
  lastError?: string;
}

export interface AutoPilotRunLog {
  id: string;
  scheduleId?: string;
  scheduleName: string;
  trigger: 'scheduled' | 'manual' | 'inbound_magnet';
  startedAt: string;
  finishedAt: string;
  discoveredCount: number;
  auditedCount: number;
  status: 'success' | 'error';
  message: string;
}



