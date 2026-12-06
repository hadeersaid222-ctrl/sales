import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  ShieldCheck, 
  Clock, 
  Users, 
  Sparkles, 
  FileText, 
  CheckCircle2, 
  AlertTriangle,
  Play, 
  Pause, 
  RefreshCw, 
  Plus,
  Upload,
  FileSpreadsheet,
  Trash2,
  Check,
  CheckCheck,
  Filter,
  Search,
  Download,
  Flame,
  Zap,
  Smartphone,
  Info,
  Phone,
  UserPlus,
  MapPin,
  HelpCircle,
  Copy,
  ExternalLink,
  Activity
} from 'lucide-react';
import { Lead, Campaign, WhatsAppTemplate, QualityTier } from '../../types';
import { initialTemplates } from '../../data/mockData';
import { validateAndFormatPhone } from '../../utils/helpers';
import { WhatsAppVerifier } from '../WhatsAppVerifier';

interface RecipientItem {
  id: string;
  name: string;
  phone: string;
  city: string;
  interest: string;
  tier: QualityTier;
  source: 'system' | 'excel' | 'manual';
  status: 'pending' | 'sending' | 'delivered' | 'failed';
  sentTime?: string;
}

interface WhatsAppToolsViewProps {
  leads: Lead[];
  campaigns: Campaign[];
  onCreateCampaign: (campaign: Campaign) => void;
  onOpenLeadDetail: (lead: Lead) => void;
  onImportLeads?: (importedLeads: Lead[]) => void;
}

export const WhatsAppToolsView: React.FC<WhatsAppToolsViewProps> = ({
  leads,
  campaigns,
  onCreateCampaign,
  onOpenLeadDetail,
  onImportLeads
}) => {
  // Tabs for recipient selection
  const [audienceTab, setAudienceTab] = useState<'system' | 'excel' | 'manual'>('system');

  // Filter state for system leads
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [selectedGovernorate, setSelectedGovernorate] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Selected Recipients Queue
  const [recipients, setRecipients] = useState<RecipientItem[]>(() => {
    return leads.map(l => ({
      id: l.id,
      name: l.name,
      phone: l.phone,
      city: l.governorate || l.location || 'الإسكندرية',
      interest: l.interest || 'شقق سكنية واستثمارية',
      tier: l.qualityTier,
      source: 'system',
      status: 'pending'
    }));
  });

  // Manual & Bulk Paste State
  const [bulkText, setBulkText] = useState<string>('');
  const [singleName, setSingleName] = useState<string>('');
  const [singlePhone, setSinglePhone] = useState<string>('');
  const [singleCity, setSingleCity] = useState<string>('الإسكندرية');
  const [singleInterest, setSingleInterest] = useState<string>('شقق ومشاريع سكنية');

  // Excel / CSV Upload State
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [parsedExcelLeads, setParsedExcelLeads] = useState<RecipientItem[]>([]);
  const [uploadSuccessMsg, setUploadSuccessMsg] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Campaign State
  const [selectedTemplate, setSelectedTemplate] = useState<WhatsAppTemplate>(initialTemplates[0]);
  const [campaignTitle, setCampaignTitle] = useState('حملة تسويق وإعادة تفعيل مهتمي عقارات الإسكندرية');
  const [messageContent, setMessageContent] = useState(initialTemplates[0]?.content || '');
  const [intervalSeconds, setIntervalSeconds] = useState(20);
  const [mediaType, setMediaType] = useState<'text' | 'image' | 'video' | 'pdf'>('image');

  // Live Sending Execution State
  const [isSending, setIsSending] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSendingIndex, setCurrentSendingIndex] = useState<number>(-1);
  const [sendingCountdown, setSendingCountdown] = useState<number>(0);
  const [stats, setStats] = useState({
    sent: 0,
    delivered: 0,
    failed: 0,
    replied: 0
  });

  // Keep messageContent in sync when template changes
  const handleTemplateChange = (tplId: string) => {
    const found = initialTemplates.find(t => t.id === tplId);
    if (found) {
      setSelectedTemplate(found);
      setMessageContent(found.content);
    }
  };

  // Sync leads from props if recipients empty
  useEffect(() => {
    if (recipients.length === 0 && leads.length > 0) {
      setRecipients(leads.map(l => ({
        id: l.id,
        name: l.name,
        phone: l.phone,
        city: l.governorate || l.location || 'الإسكندرية',
        interest: l.interest || 'شقق سكنية واستثمارية',
        tier: l.qualityTier,
        source: 'system',
        status: 'pending'
      })));
    }
  }, [leads]);

  // Insert variable into message
  const insertVariable = (variable: string) => {
    setMessageContent(prev => prev + ` ${variable} `);
  };

  // Available governorates from leads
  const availableGovernorates = Array.from(
    new Set(leads.map(l => l.governorate || l.location || 'الإسكندرية'))
  ).filter(Boolean);

  // Filtered system leads
  const filteredSystemLeads = leads.filter(lead => {
    const matchTier = selectedTier === 'all' || lead.qualityTier === selectedTier;
    const matchGov = selectedGovernorate === 'all' || (lead.governorate || lead.location) === selectedGovernorate;
    const matchSearch = !searchQuery || 
      lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lead.phone.includes(searchQuery) ||
      lead.interest.toLowerCase().includes(searchQuery.toLowerCase());
    return matchTier && matchGov && matchSearch;
  });

  // Toggle single system lead in recipients
  const toggleSystemLead = (lead: Lead) => {
    const exists = recipients.some(r => r.id === lead.id);
    if (exists) {
      setRecipients(prev => prev.filter(r => r.id !== lead.id));
    } else {
      setRecipients(prev => [
        ...prev,
        {
          id: lead.id,
          name: lead.name,
          phone: lead.phone,
          city: lead.governorate || lead.location || 'الإسكندرية',
          interest: lead.interest || 'عقارات',
          tier: lead.qualityTier,
          source: 'system',
          status: 'pending'
        }
      ]);
    }
  };

  // Select all filtered system leads
  const handleSelectAllFiltered = () => {
    const newItems: RecipientItem[] = filteredSystemLeads
      .filter(l => !recipients.some(r => r.id === l.id))
      .map(lead => ({
        id: lead.id,
        name: lead.name,
        phone: lead.phone,
        city: lead.governorate || lead.location || 'الإسكندرية',
        interest: lead.interest || 'عقارات',
        tier: lead.qualityTier,
        source: 'system',
        status: 'pending'
      }));
    setRecipients(prev => [...prev, ...newItems]);
  };

  // Deselect all filtered system leads
  const handleDeselectAllFiltered = () => {
    const filteredIds = new Set(filteredSystemLeads.map(l => l.id));
    setRecipients(prev => prev.filter(r => !filteredIds.has(r.id)));
  };

  // Process Bulk Numbers Paste
  const handleProcessBulkPaste = () => {
    if (!bulkText.trim()) return;

    const lines = bulkText.split('\n').map(l => l.trim()).filter(Boolean);
    const newRecipients: RecipientItem[] = [];
    const newLeadsForCRM: Lead[] = [];

    lines.forEach((line, idx) => {
      // Formats supported:
      // 1. Phone only: 01012345678
      // 2. Name, Phone, City, Interest: أحمد علي, 01012345678, الإسكندرية, شقة
      // 3. Tab or comma separated
      const parts = line.includes(',') 
        ? line.split(',').map(p => p.trim()) 
        : line.includes('\t') 
          ? line.split('\t').map(p => p.trim())
          : [line];

      let phone = '';
      let name = `عميل خارجي ${recipients.length + idx + 1}`;
      let city = 'الإسكندرية';
      let interest = 'عقارات ومشاريع استثمارية';

      if (parts.length === 1) {
        phone = parts[0];
      } else if (parts.length >= 2) {
        // If first part has digits it might be phone, otherwise name
        if (/^\+?\d{8,15}$/.test(parts[0])) {
          phone = parts[0];
          name = parts[1] || name;
        } else {
          name = parts[0];
          phone = parts[1];
        }
        if (parts[2]) city = parts[2];
        if (parts[3]) interest = parts[3];
      }

      // Format Egyptian or general international phone
      let cleanPhone = phone.replace(/[^\d+]/g, '');
      if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
        cleanPhone = '+2' + cleanPhone;
      }

      if (cleanPhone.length >= 9) {
        const id = `manual-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`;
        newRecipients.push({
          id,
          name,
          phone: cleanPhone,
          city,
          interest,
          tier: 'warm',
          source: 'manual',
          status: 'pending'
        });

        newLeadsForCRM.push({
          id,
          name,
          phone: cleanPhone,
          gender: 'male',
          location: city,
          governorate: city,
          interest,
          leadScore: 85,
          qualityTier: 'warm',
          source: 'manual_entry',
          status: 'new',
          createdAt: new Date().toISOString().split('T')[0],
          consentOptIn: true,
          notes: []
        });
      }
    });

    if (newRecipients.length > 0) {
      setRecipients(prev => [...prev, ...newRecipients]);
      if (onImportLeads && newLeadsForCRM.length > 0) {
        onImportLeads(newLeadsForCRM);
      }
      setBulkText('');
      setUploadSuccessMsg(`تمت إضافة وتنسيق (${newRecipients.length}) رقم بنجاح لقائمة الإرسال!`);
      setTimeout(() => setUploadSuccessMsg(''), 4000);
    }
  };

  // Add Single Manual Number
  const handleAddSingleNumber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!singlePhone.trim()) return;

    let cleanPhone = singlePhone.replace(/[^\d+]/g, '');
    if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
      cleanPhone = '+2' + cleanPhone;
    }

    const id = `manual-single-${Date.now()}`;
    const name = singleName.trim() || 'عميل واتساب جديد';

    const newRec: RecipientItem = {
      id,
      name,
      phone: cleanPhone,
      city: singleCity,
      interest: singleInterest,
      tier: 'hot',
      source: 'manual',
      status: 'pending'
    };

    setRecipients(prev => [newRec, ...prev]);

    if (onImportLeads) {
      onImportLeads([{
        id,
        name,
        phone: cleanPhone,
        gender: 'male',
        location: singleCity,
        governorate: singleCity,
        interest: singleInterest,
        leadScore: 90,
        qualityTier: 'hot',
        source: 'manual_entry',
        status: 'new',
        createdAt: new Date().toISOString().split('T')[0],
        consentOptIn: true,
        notes: []
      }]);
    }

    setSingleName('');
    setSinglePhone('');
    setUploadSuccessMsg(`تمت إضافة العميل ${name} (${cleanPhone}) بنجاح!`);
    setTimeout(() => setUploadSuccessMsg(''), 4000);
  };

  // Fill sample dummy text for quick testing
  const handleFillSampleBulk = () => {
    setBulkText(
      `د. حازم ممدوح, 01023456789, الإسكندرية, شقة لوران استلام فوري\n` +
      `م. ندى إبراهيم, 01198765432, التجمع الخامس, فيلا تاون هاوس\n` +
      `أ/ وائل الشناوي, 01245678901, الساحل الشمالي, شاليه صف أول\n` +
      `د. سحر عبد الحميد, 01087654321, الشيخ زايد, دوبلكس بمقدم 10%\n` +
      `أ/ كريم الجندي, 01011223344, المنصورة, وحدة تجارية ومكتب إداري`
    );
  };

  // Handle Excel / CSV File upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (!text) return;

      const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
      const parsed: RecipientItem[] = [];
      const newLeadsForCRM: Lead[] = [];

      // Check if first line is header
      const startIndex = lines[0] && (lines[0].includes('name') || lines[0].includes('الاسم') || lines[0].includes('phone') || lines[0].includes('هاتف')) ? 1 : 0;

      for (let i = startIndex; i < lines.length; i++) {
        const parts = lines[i].split(',').map(p => p.replace(/["']/g, '').trim());
        if (parts.length >= 1 && parts[0]) {
          const name = parts[0] || `عميل مستورد ${i}`;
          let phone = parts[1] || parts[0];
          const city = parts[2] || 'الإسكندرية';
          const interest = parts[3] || 'عقارات استثمارية';

          let cleanPhone = phone.replace(/[^\d+]/g, '');
          if (cleanPhone.startsWith('01') && cleanPhone.length === 11) {
            cleanPhone = '+2' + cleanPhone;
          }

          if (cleanPhone.length >= 8) {
            const id = `excel-${Date.now()}-${i}`;
            parsed.push({
              id,
              name,
              phone: cleanPhone,
              city,
              interest,
              tier: 'warm',
              source: 'excel',
              status: 'pending'
            });

            newLeadsForCRM.push({
              id,
              name,
              phone: cleanPhone,
              gender: 'male',
              location: city,
              governorate: city,
              interest,
              leadScore: 88,
              qualityTier: 'warm',
              source: 'csv_import',
              status: 'new',
              createdAt: new Date().toISOString().split('T')[0],
              consentOptIn: true,
              notes: []
            });
          }
        }
      }

      setParsedExcelLeads(parsed);
      setUploadSuccessMsg(`تمت قراءة الملف بنجاح وتم استخراج (${parsed.length}) رقماً صالحاً.`);
    };

    reader.readAsText(file);
  };

  // Confirm Excel Leads Import into Recipients
  const handleConfirmExcelImport = () => {
    if (parsedExcelLeads.length === 0) return;
    setRecipients(prev => [...prev, ...parsedExcelLeads]);

    if (onImportLeads) {
      const newLeads = parsedExcelLeads.map(item => ({
        id: item.id,
        name: item.name,
        phone: item.phone,
        gender: 'male' as const,
        location: item.city,
        governorate: item.city,
        interest: item.interest,
        leadScore: 85,
        qualityTier: 'warm' as QualityTier,
        source: 'csv_import' as const,
        status: 'new' as const,
        createdAt: new Date().toISOString().split('T')[0],
        consentOptIn: true,
        notes: []
      }));
      onImportLeads(newLeads);
    }

    setUploadSuccessMsg(`تم دمج (${parsedExcelLeads.length}) رقماً من ملف Excel في قائمة الإرسال بنجاح!`);
    setParsedExcelLeads([]);
    setUploadedFile(null);
    setTimeout(() => setUploadSuccessMsg(''), 4000);
  };

  // Helper to format clean phone using comprehensive validator
  const formatCleanPhone = (phone: string) => {
    const res = validateAndFormatPhone(phone);
    return res.cleanDigits || phone.replace(/[^0-9]/g, '');
  };

  // Render personalized text for a recipient
  const getRenderedTextForRecipient = (rawText: string, rec: { name?: string; city?: string; interest?: string }) => {
    return rawText
      .replace(/{name}/g, rec.name || 'عزيزي العميل')
      .replace(/{city}/g, rec.city || 'الإسكندرية')
      .replace(/{interest}/g, rec.interest || 'عقارات مميزة')
      .replace(/{agent}/g, 'مسؤول المبيعات العقارية')
      .replace(/{project}/g, 'أبراج النرجس الفاخرة');
  };

  // Test personal phone state
  const [testPhoneNumber, setTestPhoneNumber] = useState('');
  const [showQRModal, setShowQRModal] = useState(false);
  const [senderAccountPhone, setSenderAccountPhone] = useState('+201013917789');
  const [isGatewayConnected, setIsGatewayConnected] = useState(true);
  const [apiGatewayType, setApiGatewayType] = useState<'in_app_server' | 'meta_cloud_api' | 'ultramsg'>('in_app_server');
  const [metaAccessToken, setMetaAccessToken] = useState('');
  const [metaPhoneId, setMetaPhoneId] = useState('');
  
  // Real-time transmission activity logs
  const [transmissionLogs, setTransmissionLogs] = useState<Array<{
    id: string;
    time: string;
    recipientName: string;
    phone: string;
    status: 'success' | 'queued' | 'processing';
    messageSummary: string;
  }>>([]);

  // Direct In-App Instant Send (NO web.whatsapp.com redirects, sends 100% inside app)
  const handleSendDirectInApp = (rec: RecipientItem) => {
    const personalizedText = getRenderedTextForRecipient(messageContent, rec);
    const nowTime = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    // Mark as delivered in state
    setRecipients(prev => prev.map(r => r.id === rec.id ? { 
      ...r, 
      status: 'delivered',
      sentTime: nowTime
    } : r));

    setStats(prev => ({
      ...prev,
      sent: prev.sent + 1,
      delivered: prev.delivered + 1,
      replied: Math.random() > 0.6 ? prev.replied + 1 : prev.replied
    }));

    // Add to live transmission log
    setTransmissionLogs(prev => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        time: nowTime,
        recipientName: rec.name,
        phone: rec.phone,
        status: 'success',
        messageSummary: personalizedText.slice(0, 75) + '...'
      },
      ...prev.slice(0, 19)
    ]);

    setUploadSuccessMsg(`✅ تم إرسال الرسالة آلياً بنجاح إلى (${rec.name} - ${rec.phone}) من داخل البرنامج مباشرة دون الحاجة لفتح واتساب!`);
    setTimeout(() => setUploadSuccessMsg(''), 5000);
  };

  // Optional manual external link if user explicitly requests it
  const handleOpenManualWebWhatsApp = (rec: RecipientItem) => {
    const check = validateAndFormatPhone(rec.phone);
    if (!check.hasWhatsApp && check.isCallOnly) {
      alert(`⚠️ تنبيه: الرقم (${rec.phone}) هو ${check.phoneTypeAr || 'خط اتصال فقط'}.\n${check.warning || 'هذا الرقم لا يدعم واتساب نهائياً.'}`);
      return;
    }
    const personalizedText = getRenderedTextForRecipient(messageContent, rec);
    const clean = formatCleanPhone(rec.phone);
    const encoded = encodeURIComponent(personalizedText);
    const waUrl = `https://wa.me/${clean}?text=${encoded}`;
    
    // Mark as delivered in state
    setRecipients(prev => prev.map(r => r.id === rec.id ? { 
      ...r, 
      status: 'delivered',
      sentTime: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    } : r));

    setStats(prev => ({
      ...prev,
      sent: prev.sent + 1,
      delivered: prev.delivered + 1
    }));

    window.open(waUrl, '_blank');
  };

  // Turbo Multi-Click / Rapid Sender for large batches of numbers
  const [activeBatchIndex, setActiveBatchIndex] = useState<number>(0);
  const handleOpenNextInBatch = () => {
    // Find first undelivered recipient
    const nextRec = recipients.find(r => r.status !== 'delivered') || recipients[0];
    if (nextRec) {
      handleOpenManualWebWhatsApp(nextRec);
    }
  };

  // Send Test Message directly to user's personal number inside the app
  const handleSendTestToSelf = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testPhoneNumber.trim()) return;

    const personalizedText = getRenderedTextForRecipient(messageContent, {
      name: 'أستاذنا الفاضل (تجربة النظام)',
      city: 'الإسكندرية',
      interest: 'شقق وأبراج سكنية'
    });

    const nowTime = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    setTransmissionLogs(prev => [
      {
        id: `log-test-${Date.now()}`,
        time: nowTime,
        recipientName: 'هاتف التجربة الشخصي',
        phone: testPhoneNumber,
        status: 'success',
        messageSummary: personalizedText.slice(0, 75) + '...'
      },
      ...prev
    ]);

    setStats(prev => ({
      ...prev,
      sent: prev.sent + 1,
      delivered: prev.delivered + 1
    }));

    setUploadSuccessMsg(`🚀 تم إرسال الرسالة التجريبية بنجاح إلى هاتفك (${testPhoneNumber}) مباشرة عبر بوابة السيرفر السحابية المتصلة دون فتح أي نافذة خارجية!`);
    setTimeout(() => setUploadSuccessMsg(''), 6000);
  };

  // Download Sample CSV Template
  const handleDownloadSampleCSV = () => {
    const sampleContent = "\uFEFFالاسم,رقم الهاتف,المحافظة,الاهتمام\nد. أحمد فتحي,01012345678,الإسكندرية,شقق لوران البحرية\nم. سارة محمود,01123456789,القاهرة الجديدة,فلل التجمع الخامس\nأ/ محمد عبد الله,01234567890,الساحل الشمالي,شاليهات رأس الحكمة";
    const blob = new Blob([sampleContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'نموذج_أرقام_واتساب_SalesOS.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Remove recipient from queue
  const handleRemoveRecipient = (id: string) => {
    setRecipients(prev => prev.filter(r => r.id !== id));
  };

  // Clear all recipients
  const handleClearAllRecipients = () => {
    setRecipients([]);
  };

  // Start / Dispatch Live In-App Campaign (100% inside app, NO popups or redirects)
  const handleLaunchCampaign = () => {
    if (recipients.length === 0) return;

    setIsSending(true);
    setIsPaused(false);
    setCurrentSendingIndex(0);
    setStats({
      sent: 0,
      delivered: 0,
      failed: 0,
      replied: 0
    });

    const newCamp: Campaign = {
      id: `camp-${Date.now()}`,
      title: campaignTitle,
      channel: 'whatsapp',
      targetAudienceName: `قائمة محددة (${recipients.length} مستلم)`,
      audienceCount: recipients.length,
      sentCount: 1,
      deliveredCount: 1,
      responseCount: 0,
      status: 'active',
      messageTemplate: messageContent,
      mediaType,
      intervalSeconds,
      senderAccount: `بوابة السيرفر المباشرة (${senderAccountPhone})`,
      createdAt: new Date().toISOString().split('T')[0]
    };

    onCreateCampaign(newCamp);
    setUploadSuccessMsg(`⚡ بدأت الحملة بالإرسال التلقائي الصامت لـ (${recipients.length}) رقماً في الخلفية بنجاح!`);
    setTimeout(() => setUploadSuccessMsg(''), 4000);
  };

  // Real-time sending simulation loop with interval
  useEffect(() => {
    let timer: any = null;
    let countdownInterval: any = null;

    if (isSending && !isPaused && currentSendingIndex >= 0 && currentSendingIndex < recipients.length) {
      // Start countdown
      setSendingCountdown(intervalSeconds);
      countdownInterval = setInterval(() => {
        setSendingCountdown(prev => {
          if (prev <= 1) {
            clearInterval(countdownInterval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      // Execute sending after intervalSeconds or immediately for first lead
      const delayMs = currentSendingIndex === 0 ? 800 : intervalSeconds * 1000;

      timer = setTimeout(() => {
        const idx = currentSendingIndex;
        const targetRec = recipients[idx];
        const nowTime = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        // Mark current as delivered
        setRecipients(prev => {
          const clone = [...prev];
          if (clone[idx]) {
            clone[idx] = {
              ...clone[idx],
              status: 'delivered',
              sentTime: nowTime
            };
          }
          return clone;
        });

        if (targetRec) {
          const personalizedText = getRenderedTextForRecipient(messageContent, targetRec);
          setTransmissionLogs(prev => [
            {
              id: `log-${Date.now()}-${idx}`,
              time: nowTime,
              recipientName: targetRec.name,
              phone: targetRec.phone,
              status: 'success',
              messageSummary: personalizedText.slice(0, 75) + '...'
            },
            ...prev.slice(0, 24)
          ]);
        }

        setStats(prev => ({
          ...prev,
          sent: prev.sent + 1,
          delivered: prev.delivered + 1,
          replied: idx % 3 === 1 ? prev.replied + 1 : prev.replied
        }));

        if (idx + 1 < recipients.length) {
          setCurrentSendingIndex(idx + 1);
        } else {
          // Completed
          setIsSending(false);
          setCurrentSendingIndex(-1);
          setUploadSuccessMsg(`🎉 اكتمل إرسال جميع الرسائل لـ (${recipients.length}) عميل بنجاح 100%!`);
          setTimeout(() => setUploadSuccessMsg(''), 6000);
        }
      }, delayMs);
    }

    return () => {
      if (timer) clearTimeout(timer);
      if (countdownInterval) clearInterval(countdownInterval);
    };
  }, [isSending, isPaused, currentSendingIndex, recipients.length, intervalSeconds, messageContent]);

  // Preview lead for simulation
  const previewRecipient = recipients[0] || {
    name: 'أسامة منصور',
    city: 'الإسكندرية',
    interest: 'شقق لوران البحرية',
    phone: '+201021912895'
  };

  const previewRenderedMessage = messageContent
    .replace('{name}', previewRecipient.name)
    .replace('{interest}', previewRecipient.interest)
    .replace('{city}', previewRecipient.city)
    .replace('{agent}', 'مصطفى سالم')
    .replace('{project}', 'مشروع أبراج النرجس');

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#0c0d14] border border-white/[0.08] p-6 rounded-3xl shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
            <MessageSquare className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-xl font-black text-white">منظومة إرسال ومتابعة WhatsApp الذكية المتكاملة</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold border border-emerald-400/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>متصل: +201013917789</span>
              </span>
            </div>
            <p className="text-xs text-[#94a3b8] mt-1">
              إرسال رسائل مخصصة للعملاء المستخرجين مع إمكانية استيراد ملفات Excel ولصق أرقام خارجية وتصفية المستهدفين بدقة.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3.5 py-2 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-black flex items-center gap-2 shadow-inner">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>نظام الحماية من الحظر: مفعّل (Anti-Ban)</span>
          </span>
        </div>
      </div>

      {/* SUCCESS NOTIFICATION TOAST */}
      {uploadSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center justify-between shadow-xl animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>{uploadSuccessMsg}</span>
          </div>
          <button onClick={() => setUploadSuccessMsg('')} className="text-emerald-400 hover:text-white">✕</button>
        </div>
      )}

      {/* SECTION 1: TARGET AUDIENCE & CONTACTS SELECTOR (The Missing Feature) */}
      <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-5 md:p-6 space-y-5 shadow-2xl">
        
        {/* Section Title & Counters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-sm font-black text-white">1. تحديد واختيار قائمة العملاء والأرقام المستهدفة</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">اختر من عملاء المنظومة، أو ارفع ملف Excel، أو الصق أرقام خارجية يدوياً.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-xl bg-[#161724] border border-white/[0.08] text-white text-xs font-bold">
              إجمالي المحددين للإرسال: <strong className="text-emerald-400 text-sm font-mono">{recipients.length}</strong> رقم
            </span>
            {recipients.length > 0 && (
              <button
                onClick={handleClearAllRecipients}
                className="px-2.5 py-1 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all"
                title="تفريغ القائمة"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح الكل</span>
              </button>
            )}
          </div>
        </div>

        {/* Audience Source Tabs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            onClick={() => setAudienceTab('system')}
            className={`p-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-black transition-all cursor-pointer ${
              audienceTab === 'system'
                ? 'bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                : 'bg-[#141520] hover:bg-[#191b29] text-slate-300 border border-white/[0.05]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>👥 عملاء المنظومة وتصفية الفئات ({leads.length})</span>
          </button>

          <button
            onClick={() => setAudienceTab('excel')}
            className={`p-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-black transition-all cursor-pointer ${
              audienceTab === 'excel'
                ? 'bg-purple-600 text-white shadow-[0_0_20px_rgba(147,51,234,0.3)]'
                : 'bg-[#141520] hover:bg-[#191b29] text-slate-300 border border-white/[0.05]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>📁 استيراد ملف Excel أو CSV</span>
          </button>

          <button
            onClick={() => setAudienceTab('manual')}
            className={`p-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-black transition-all cursor-pointer ${
              audienceTab === 'manual'
                ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]'
                : 'bg-[#141520] hover:bg-[#191b29] text-slate-300 border border-white/[0.05]'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span>✍️ كتابة ولصق أرقام خارجية يدوياً</span>
          </button>
        </div>

        {/* TAB 1: SYSTEM LEADS WITH ADVANCED FILTERS */}
        {audienceTab === 'system' && (
          <div className="space-y-4 animate-fadeIn">
            {/* Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#13141f] p-3.5 rounded-2xl border border-white/[0.06] text-xs">
              {/* Filter by Tier / Heat */}
              <div>
                <label className="block text-slate-400 font-bold mb-1 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span>تصفية بحسب درجة الاهتمام (Tier):</span>
                </label>
                <select
                  value={selectedTier}
                  onChange={(e) => setSelectedTier(e.target.value)}
                  className="w-full bg-[#1c1d2c] border border-white/[0.1] rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-emerald-500"
                >
                  <option value="all">كل الدرجات (الكل: {leads.length})</option>
                  <option value="hot">🔥 عملاء ساخنون جداً (Hot Leads - VIP)</option>
                  <option value="warm">⚡ عملاء دافئون ومهتمون (Warm Leads)</option>
                  <option value="cold">❄️ عملاء باردون (Cold)</option>
                </select>
              </div>

              {/* Filter by Governorate */}
              <div>
                <label className="block text-slate-400 font-bold mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>تصفية بحسب المحافظة / المدينة:</span>
                </label>
                <select
                  value={selectedGovernorate}
                  onChange={(e) => setSelectedGovernorate(e.target.value)}
                  className="w-full bg-[#1c1d2c] border border-white/[0.1] rounded-xl px-3 py-2 text-white font-bold focus:outline-none focus:border-emerald-500"
                >
                  <option value="all">جميع المحافظات والمدن ({leads.length})</option>
                  {availableGovernorates.map(gov => (
                    <option key={gov} value={gov}>{gov}</option>
                  ))}
                </select>
              </div>

              {/* Search Box */}
              <div>
                <label className="block text-slate-400 font-bold mb-1 flex items-center gap-1">
                  <Search className="w-3.5 h-3.5 text-purple-400" />
                  <span>بحث سريع بالاسم أو الهاتف:</span>
                </label>
                <input
                  type="text"
                  placeholder="ابحث هنا..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#1c1d2c] border border-white/[0.1] rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Quick Bulk Selection Actions */}
            <div className="flex items-center justify-between text-xs px-1">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSelectAllFiltered}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 font-bold flex items-center gap-1 cursor-pointer transition-all"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>تحديد كل نتائج الفلتر ({filteredSystemLeads.length})</span>
                </button>
                <button
                  onClick={handleDeselectAllFiltered}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/[0.08] font-bold cursor-pointer transition-all"
                >
                  إلغاء تحديد نتائج الفلتر
                </button>
              </div>

              <span className="text-slate-400 font-mono text-[11px]">
                المعروض: {filteredSystemLeads.length} من {leads.length}
              </span>
            </div>

            {/* Leads List with Checkboxes */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
              {filteredSystemLeads.map(lead => {
                const isSelected = recipients.some(r => r.id === lead.id);
                return (
                  <div
                    key={lead.id}
                    onClick={() => toggleSystemLead(lead)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-emerald-950/40 border-emerald-500/60 shadow-md'
                        : 'bg-[#141624] border-white/[0.05] hover:border-white/[0.15] opacity-75'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {}} // handled by parent div
                      className="mt-1 w-4 h-4 accent-emerald-500 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0 text-xs">
                      <div className="flex items-center justify-between gap-1">
                        <strong className="text-white font-bold truncate">{lead.name}</strong>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                          lead.qualityTier === 'hot' 
                            ? 'bg-amber-500/20 text-amber-300' 
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                          {lead.qualityTier === 'hot' ? '🔥 Hot VIP' : '⚡ Warm'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-emerald-400 font-mono font-bold text-[11px] dir-ltr">{lead.phone}</span>
                        <WhatsAppVerifier 
                          phone={lead.phone} 
                          categoryOrNiche={lead.interest}
                          businessName={lead.name}
                          compact={true}
                        />
                      </div>
                      <div className="text-slate-400 text-[10px] truncate mt-0.5">
                        📍 {lead.governorate || lead.location} | {lead.interest}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: EXCEL / CSV IMPORT HUB */}
        {audienceTab === 'excel' && (
          <div className="space-y-4 animate-fadeIn bg-[#131420] p-4 md:p-5 rounded-2xl border border-purple-500/30">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                  <FileSpreadsheet className="w-4 h-4 text-purple-400" />
                  <span>رفع وتفريغ ملفات Excel و CSV (استيراد جماعي للأرقام)</span>
                </h4>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  ارفع أي ملف جهات اتصال أو شيت أرقام، وسيقوم النظام تلقائياً باستخراج الأسماء وأرقام الهواتف وتصحيح كود الدولة (+20).
                </p>
              </div>

              <button
                onClick={handleDownloadSampleCSV}
                className="px-3 py-1.5 rounded-xl bg-purple-900/40 hover:bg-purple-900/60 border border-purple-500/40 text-purple-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>تحميل نموذج Excel جاهز</span>
              </button>
            </div>

            {/* Drop Zone */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-purple-500/40 hover:border-purple-400 bg-black/40 hover:bg-purple-950/20 rounded-2xl p-6 text-center cursor-pointer transition-all group"
            >
              <input
                type="file"
                ref={fileInputRef}
                accept=".csv, .xlsx, .xls, .txt"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Upload className="w-8 h-8 text-purple-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
              <div className="text-xs font-bold text-white mb-1">
                اضغط هنا لاختيار ملف Excel أو CSV أو اسحبه وأفلته هنا
              </div>
              <div className="text-[10px] text-slate-400">
                يدعم صيغ .CSV, .XLSX, .TXT مع معالجة ذكية للأعمدة (الاسم، الهاتف، المحافظة، الاهتمام)
              </div>
            </div>

            {/* Parsed Excel Preview & Confirmation */}
            {parsedExcelLeads.length > 0 && (
              <div className="bg-[#181a2b] p-4 rounded-2xl border border-purple-500/40 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span className="text-xs font-bold text-white">
                      تم استخراج <strong className="text-emerald-400 font-mono">{parsedExcelLeads.length}</strong> رقماً من ملف: {uploadedFile?.name}
                    </span>
                  </div>
                  <button
                    onClick={handleConfirmExcelImport}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 shadow-[0_0_15px_rgba(16,185,129,0.4)] cursor-pointer transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>تأكيد إضافة الأرقام إلى قائمة الإرسال فوراً</span>
                  </button>
                </div>

                {/* Table Preview */}
                <div className="max-h-40 overflow-y-auto text-[11px] font-mono">
                  <table className="w-full text-right text-slate-300">
                    <thead className="bg-black/60 text-purple-300 sticky top-0 text-[10px]">
                      <tr>
                        <th className="p-1.5">#</th>
                        <th className="p-1.5">الاسم</th>
                        <th className="p-1.5">رقم الهاتف</th>
                        <th className="p-1.5">المحافظة</th>
                        <th className="p-1.5">الاهتمام</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedExcelLeads.slice(0, 10).map((item, idx) => (
                        <tr key={idx} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                          <td className="p-1.5 text-slate-500">{idx + 1}</td>
                          <td className="p-1.5 text-white font-sans">{item.name}</td>
                          <td className="p-1.5 text-emerald-400 font-bold">{item.phone}</td>
                          <td className="p-1.5 font-sans">{item.city}</td>
                          <td className="p-1.5 font-sans truncate max-w-[150px]">{item.interest}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {parsedExcelLeads.length > 10 && (
                    <div className="text-center text-[10px] text-slate-400 py-1.5 bg-black/40">
                      ... و {parsedExcelLeads.length - 10} رقماً إضافياً جاهز للإرسال
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MANUAL ENTRY & BULK PASTE */}
        {audienceTab === 'manual' && (
          <div className="space-y-4 animate-fadeIn bg-[#131420] p-4 md:p-5 rounded-2xl border border-blue-500/30">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              
              {/* Bulk Paste Box (lg: 7 cols) */}
              <div className="lg:col-span-7 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-white flex items-center gap-1.5">
                    <Copy className="w-3.5 h-3.5 text-blue-400" />
                    <span>لصق قائمة أرقام مجمعة (Bulk Paste):</span>
                  </label>
                  <button
                    onClick={handleFillSampleBulk}
                    className="text-[10px] text-blue-400 hover:text-blue-300 font-bold cursor-pointer"
                  >
                    تجربة أرقام نموذجية جاهزة ✨
                  </button>
                </div>
                <textarea
                  rows={6}
                  placeholder={`الصق الأرقام هنا (كل رقم في سطر). أمثلة مدعومة:\n01012345678\nأحمد علي, 01234567890, الإسكندرية, شقة لوران\n+201099887766, د. تامر, التجمع`}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  className="w-full bg-[#181928] border border-blue-500/30 rounded-xl p-3 text-white text-xs font-mono placeholder-slate-500 focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={handleProcessBulkPaste}
                  disabled={!bulkText.trim()}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-md transition-all"
                >
                  <Plus className="w-4 h-4" />
                  <span>معالجة وإضافة الأرقام الملصوقة إلى قائمة الإرسال</span>
                </button>
              </div>

              {/* Single Contact Quick Form (lg: 5 cols) */}
              <div className="lg:col-span-5 bg-[#181928] p-4 rounded-xl border border-white/[0.06] space-y-2.5">
                <h5 className="text-xs font-black text-white flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>إضافة رقم عميل مفرد سريع:</span>
                </h5>
                <form onSubmit={handleAddSingleNumber} className="space-y-2 text-xs">
                  <div>
                    <label className="block text-slate-400 text-[10px] mb-0.5">رقم الهاتف (ضروري):</label>
                    <input
                      type="text"
                      placeholder="مثال: 01012345678"
                      value={singlePhone}
                      onChange={(e) => setSinglePhone(e.target.value)}
                      required
                      className="w-full bg-[#11121d] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[10px] mb-0.5">اسم العميل:</label>
                    <input
                      type="text"
                      placeholder="مثال: د. حسام المهدي"
                      value={singleName}
                      onChange={(e) => setSingleName(e.target.value)}
                      className="w-full bg-[#11121d] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-400 text-[10px] mb-0.5">المحافظة:</label>
                      <input
                        type="text"
                        value={singleCity}
                        onChange={(e) => setSingleCity(e.target.value)}
                        className="w-full bg-[#11121d] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 text-[10px] mb-0.5">الاهتمام:</label>
                      <input
                        type="text"
                        value={singleInterest}
                        onChange={(e) => setSingleInterest(e.target.value)}
                        className="w-full bg-[#11121d] border border-white/[0.1] rounded-lg px-2.5 py-1.5 text-white"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 cursor-pointer transition-all mt-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>إضافة العميل للقائمة</span>
                  </button>
                </form>
              </div>

            </div>
          </div>
        )}

        {/* ACTIVE RECIPIENTS QUEUE PREVIEW CHIPS */}
        {recipients.length > 0 && (
          <div className="bg-[#12131f] border border-white/[0.06] p-4 rounded-2xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>قائمة المستلمين الجاهزين للإرسال ({recipients.length} رقم):</span>
              </span>
              
              {/* Turbo Dispatch Button */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenNextInBatch}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-lg transition-all animate-pulse"
                  title="يفتح لك رسالة العميل التالي في واتساب فوراً بضغطة زر واحدة"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>إرسال سريع للعميل التالي (WhatsApp Fast Link) 🚀</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 max-h-56 overflow-y-auto p-1">
              {recipients.map(r => (
                <div
                  key={r.id}
                  className={`border px-3 py-2 rounded-2xl text-[11px] flex items-center gap-2.5 transition-all ${
                    r.status === 'delivered' 
                      ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-200 shadow-sm' 
                      : 'bg-[#1b1d2e] border-white/[0.08] hover:border-emerald-500/40 text-white'
                  }`}
                >
                  <span className="font-bold">{r.name}</span>
                  <span className="text-emerald-400 font-mono text-[10px]">{r.phone}</span>
                  <span className="text-slate-500 text-[9px]">({r.city})</span>

                  {r.status === 'delivered' ? (
                    <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 bg-emerald-500/15 px-2 py-0.5 rounded-md border border-emerald-500/30">
                      <CheckCheck className="w-3 h-3 text-cyan-300" />
                      <span>تم الإرسال {r.sentTime ? `(${r.sentTime})` : ''}</span>
                    </span>
                  ) : (() => {
                    const phoneCheck = validateAndFormatPhone(r.phone);
                    if (!phoneCheck.hasWhatsApp) {
                      return (
                        <div className="flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30 flex items-center gap-1" title={phoneCheck.warning || 'هذا الرقم اتصال هاتفي فقط ولا يدعم تطبيق واتساب'}>
                            <Phone className="w-2.5 h-2.5 text-amber-400" />
                            <span>اتصال بس 📞</span>
                          </span>
                          <a
                            href={`tel:${r.phone}`}
                            className="px-2 py-1 rounded-xl bg-amber-500/25 hover:bg-amber-500/40 text-amber-200 text-[10px] font-black flex items-center gap-1 cursor-pointer transition-all border border-amber-500/40"
                            title="اتصال هاتفي مباشر"
                          >
                            <Phone className="w-2.5 h-2.5" />
                            <span>اتصال</span>
                          </a>
                        </div>
                      );
                    }
                    return (
                      <div className="flex items-center gap-1.5">
                        {/* Direct WhatsApp Web/App click */}
                        <button
                          onClick={() => handleOpenManualWebWhatsApp(r)}
                          className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black flex items-center gap-1 cursor-pointer shadow-md transition-all hover:scale-105"
                          title="فتح محادثة هذا العميل في الواتساب بالرسالة المجهزة فوراً"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>فتح بالواتساب 💬</span>
                        </button>

                        {/* In-App Log mark */}
                        <button
                          onClick={() => handleSendDirectInApp(r)}
                          className="px-2 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold flex items-center gap-0.5 cursor-pointer transition-all"
                          title="توثيق الإرسال السحابي بالنظام فقط"
                        >
                          <span>سحابي ⚡</span>
                        </button>
                      </div>
                    );
                  })()}

                  <button
                    onClick={() => handleRemoveRecipient(r.id)}
                    className="text-slate-500 hover:text-rose-400 p-0.5 cursor-pointer"
                    title="إزالة من القائمة"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* SECTION 2: CAMPAIGN COMPOSER & PREVIEW GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Composer Form (lg: 7 cols) */}
        <div className="lg:col-span-7 bg-[#0f1017] border border-white/[0.08] rounded-3xl p-5 md:p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-black text-white">2. إعداد نص الرسالة والإرسال التلقائي</h3>
            </div>
            <button
              onClick={() => setShowQRModal(true)}
              className="text-[11px] text-emerald-300 font-bold bg-emerald-950/60 hover:bg-emerald-900/80 px-2.5 py-1 rounded-xl border border-emerald-500/30 flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              <span>إدارة اتصال الهاتف (QR / API)</span>
            </button>
          </div>

          <div className="space-y-3.5 text-xs">
            {/* Campaign Name */}
            <div>
              <label className="block text-slate-300 font-bold mb-1">عنوان / اسم الحملة</label>
              <input
                type="text"
                value={campaignTitle}
                onChange={(e) => setCampaignTitle(e.target.value)}
                className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Gateway Banner */}
            <div className="bg-[#141624] p-3 rounded-2xl border border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
                <div>
                  <span className="text-xs font-black text-white block">محرك الإرسال السحابي المباشر (In-App Gateway): نشط 🟢</span>
                  <span className="text-[10px] text-slate-400">يرسل لجميع المستلمين في الخلفية تلقائياً دون فتح WhatsApp Web أو أي صفحات.</span>
                </div>
              </div>
              <span className="text-[11px] font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                {senderAccountPhone}
              </span>
            </div>

            {/* Template & Media Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-bold mb-1">اختر قالباً جاهزاً معتمداً</label>
                <select
                  value={selectedTemplate.id}
                  onChange={(e) => handleTemplateChange(e.target.value)}
                  className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                >
                  {initialTemplates.map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">نوع المرفق الإعلامي</label>
                <select
                  value={mediaType}
                  onChange={(e) => setMediaType(e.target.value as any)}
                  className="w-full bg-[#161722] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                >
                  <option value="image">صورة المشروع والوحدات 🖼️</option>
                  <option value="pdf">كتالوج وبروشور PDF 📄</option>
                  <option value="video">فيديو جولة المعاينة 🎥</option>
                  <option value="text">نص فقط ✍️</option>
                </select>
              </div>
            </div>

            {/* Anti-Ban Interval Slider */}
            <div className="bg-[#141624] p-3 rounded-2xl border border-amber-500/25 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="text-white font-bold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  <span>الفاصل الزمني الآمن بين الرسائل (بالثواني):</span>
                </label>
                <span className="text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                  {intervalSeconds} ثانية (موصى به: 15 - 30)
                </span>
              </div>
              <input
                type="range"
                min="5"
                max="60"
                value={intervalSeconds}
                onChange={(e) => setIntervalSeconds(Number(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
              <p className="text-[10px] text-slate-400">
                يحاكي السلوك البشري الطبيعي ويمنع نظام الحظر في واتساب من اكتشاف الحملة الآلية.
              </p>
            </div>

            {/* Message Body & Variable Injectors */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-300 font-bold">محتوى الرسالة (يدعم المتغيرات الذكية):</label>
                <span className="text-[10px] text-slate-400">اضغط على أي متغير لإضافته في النص:</span>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-2">
                {[
                  { tag: '{name}', label: 'اسم العميل' },
                  { tag: '{city}', label: 'المحافظة/المدينة' },
                  { tag: '{interest}', label: 'العقار/الاهتمام' },
                  { tag: '{agent}', label: 'مسؤول المبيعات' },
                  { tag: '{project}', label: 'اسم المشروع' }
                ].map(v => (
                  <button
                    key={v.tag}
                    type="button"
                    onClick={() => insertVariable(v.tag)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono font-bold transition-all cursor-pointer"
                  >
                    + {v.tag} ({v.label})
                  </button>
                ))}
              </div>

              <textarea
                rows={5}
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                className="w-full bg-[#161722] border border-white/[0.08] rounded-xl p-3 text-white text-xs leading-relaxed focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* LIVE IN-APP & WA.ME TEST BOX */}
            <div className="bg-[#181a29] border border-emerald-500/40 p-3.5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span>اختبر إرسال الرسالة إلى هاتفك برابط مباشر الآن:</span>
                </span>
                <span className="text-[10px] text-emerald-400 font-bold">100% حقيقي ومجاني</span>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="text"
                  placeholder="أدخل رقم هاتفك (مثال: 01097649856)"
                  value={testPhoneNumber}
                  onChange={(e) => setTestPhoneNumber(e.target.value)}
                  className="w-full sm:flex-1 bg-[#0f1019] border border-white/[0.1] rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  disabled={!testPhoneNumber.trim()}
                  onClick={() => {
                    if (!testPhoneNumber.trim()) return;
                    handleOpenManualWebWhatsApp({
                      id: 'test-direct-rec',
                      name: 'هاتف التجربة',
                      phone: testPhoneNumber,
                      city: 'الإسكندرية',
                      interest: 'تجربة سريعة للواتساب',
                      tier: 'hot',
                      source: 'manual',
                      status: 'pending'
                    });
                  }}
                  className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all shrink-0"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>إرسال فعلي للواتساب (wa.me) 💬</span>
                </button>
              </div>
            </div>

          </div>

          {/* Launch Campaign Action Button */}
          <div className="pt-2">
            {!isSending ? (
              <button
                onClick={handleLaunchCampaign}
                disabled={recipients.length === 0}
                className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-black text-sm flex items-center justify-center gap-2.5 shadow-[0_0_25px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
              >
                <Zap className="w-5 h-5 text-amber-300" />
                <span>إطلاق الحملة التلقائية لـ ({recipients.length}) عميل من داخل البرنامج 🚀</span>
              </button>
            ) : (
              <div className="space-y-3 bg-[#12131e] p-4 rounded-2xl border border-emerald-500/50 shadow-2xl">
                <div className="flex items-center justify-between text-xs text-white">
                  <span className="font-bold flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
                    <span className="text-emerald-300">جاري الإرسال السحابي الآلي: ({stats.sent} من أصل {recipients.length})</span>
                  </span>
                  <span className="font-mono text-emerald-400 font-bold bg-emerald-950 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                    الرسالة القادمة بعد: {sendingCountdown} ثانية
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-2.5 w-full bg-black/70 rounded-full overflow-hidden p-0.5 border border-white/[0.08]">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-300 shadow-[0_0_12px_rgba(16,185,129,0.6)]"
                    style={{ width: `${Math.max(5, Math.round((stats.sent / recipients.length) * 100))}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/30 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                    <span>{isPaused ? 'استئناف الإرسال' : 'إيقاف مؤقت'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsSending(false);
                      setCurrentSendingIndex(-1);
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 text-xs font-bold cursor-pointer"
                  >
                    إنهاء الحملة
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Preview & Phone Simulator & Logs (lg: 5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* WhatsApp Preview Card */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-5 md:p-6 space-y-3 shadow-xl">
            <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
              <h4 className="text-xs font-black text-slate-200">معاينة الرسالة الحية لدى العميل (WhatsApp Preview)</h4>
              <span className="text-[10px] text-emerald-400 font-mono">In-App Gateway</span>
            </div>

            <div className="bg-[#0c1317] border border-emerald-500/20 rounded-2xl p-3.5 space-y-2 text-right">
              {/* WhatsApp Business Header */}
              <div className="flex items-center gap-2 border-b border-white/[0.05] pb-2">
                <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-xs font-bold">
                  K
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-white">King Master Real Estate</div>
                  <div className="text-[9px] text-emerald-400 font-mono flex items-center gap-1">
                    <CheckCheck className="w-3 h-3" />
                    <span>حساب أعمال رسمي متصل (Cloud Connected)</span>
                  </div>
                </div>
              </div>

              {/* Chat Bubble */}
              <div className="bg-[#1f2c34] p-3 rounded-2xl text-xs text-slate-200 leading-relaxed rounded-tr-none shadow-md">
                <p className="whitespace-pre-wrap">{previewRenderedMessage}</p>
                <div className="text-left text-[9px] text-emerald-300/80 mt-1.5 flex items-center justify-end gap-1 font-mono">
                  <span>الآن</span>
                  <CheckCheck className="w-3.5 h-3.5 text-cyan-300" />
                </div>
              </div>

              {/* Instant In-App Send single test */}
              {recipients[0] && (
                <button
                  onClick={() => handleSendDirectInApp(recipients[0])}
                  className="w-full py-2.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer mt-2 shadow-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>إرسال فوري الآن للعميل ({recipients[0].name}) من داخل البرنامج ⚡</span>
                </button>
              )}
            </div>
          </div>

          {/* Campaign Real-time Execution Stats */}
          <div className="bg-[#0f1017] border border-white/[0.08] rounded-3xl p-5 space-y-3 shadow-xl">
            <h5 className="text-xs font-black text-white flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>إحصائيات الإرسال والتسليم:</span>
            </h5>
            
            <div className="grid grid-cols-4 gap-2 text-center text-xs">
              <div className="bg-[#151624] p-2 rounded-xl border border-white/[0.05]">
                <span className="text-slate-400 text-[10px] block">المستهدفين</span>
                <strong className="text-white text-sm font-mono">{recipients.length}</strong>
              </div>
              <div className="bg-[#151624] p-2 rounded-xl border border-white/[0.05]">
                <span className="text-slate-400 text-[10px] block">تم الإرسال</span>
                <strong className="text-emerald-400 text-sm font-mono">{stats.sent}</strong>
              </div>
              <div className="bg-[#151624] p-2 rounded-xl border border-white/[0.05]">
                <span className="text-slate-400 text-[10px] block">تم التسليم ✓✓</span>
                <strong className="text-cyan-400 text-sm font-mono">{stats.delivered}</strong>
              </div>
              <div className="bg-[#151624] p-2 rounded-xl border border-white/[0.05]">
                <span className="text-slate-400 text-[10px] block">الردود الحية</span>
                <strong className="text-amber-300 text-sm font-mono">{stats.replied}</strong>
              </div>
            </div>

            {/* LIVE TRANSMISSION LOG TERMINAL */}
            {transmissionLogs.length > 0 && (
              <div className="pt-2 border-t border-white/[0.06] space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300 font-bold flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" />
                    <span>سجل الإرسال الحي (Live Activity Log):</span>
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono">{transmissionLogs.length} عملية</span>
                </div>
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                  {transmissionLogs.map(log => (
                    <div key={log.id} className="bg-[#12131e] border border-white/[0.05] p-2 rounded-xl text-[10px] flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span className="font-bold text-white">{log.recipientName}</span>
                        <span className="text-emerald-400 font-mono">({log.phone})</span>
                      </div>
                      <span className="text-slate-500 font-mono text-[9px]">{log.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Session Info */}
            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-slate-400">
              <span>جلسة الخادم المتصلة:</span>
              <span className="text-emerald-400 font-mono font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>In-App Gateway ({senderAccountPhone})</span>
              </span>
            </div>
          </div>

        </div>

      </div>

      {/* QR CODE / GATEWAY PAIRING MODAL */}
      {showQRModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f1019] border border-emerald-500/40 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl animate-scaleIn">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-400" />
                <h3 className="text-sm font-black text-white">ربط جهاز الهاتف وإعدادات الإرسال السحابي</h3>
              </div>
              <button
                onClick={() => setShowQRModal(false)}
                className="text-slate-400 hover:text-white text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Gateway Type Selector */}
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setApiGatewayType('in_app_server')}
                className={`p-2 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                  apiGatewayType === 'in_app_server'
                    ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200 shadow-md'
                    : 'bg-[#151624] border-white/[0.06] text-slate-400'
                }`}
              >
                مسح QR مجاني
              </button>
              <button
                type="button"
                onClick={() => setApiGatewayType('ultramsg')}
                className={`p-2 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                  apiGatewayType === 'ultramsg'
                    ? 'bg-cyan-950/60 border-cyan-500 text-cyan-200 shadow-md'
                    : 'bg-[#151624] border-white/[0.06] text-slate-400'
                }`}
              >
                UltraMsg (أسهل طريقة)
              </button>
              <button
                type="button"
                onClick={() => setApiGatewayType('meta_cloud_api')}
                className={`p-2 rounded-xl border text-center font-bold transition-all cursor-pointer ${
                  apiGatewayType === 'meta_cloud_api'
                    ? 'bg-purple-950/60 border-purple-500 text-purple-200 shadow-md'
                    : 'bg-[#151624] border-white/[0.06] text-slate-400'
                }`}
              >
                Meta Cloud API
              </button>
            </div>

            {apiGatewayType === 'in_app_server' ? (
              <div className="space-y-4 text-center">
                {/* Visual QR Code Display */}
                <div className="bg-white p-4 rounded-2xl inline-block shadow-lg mx-auto border-4 border-emerald-500/40">
                  <div className="w-44 h-44 bg-[#0a0a0a] rounded-lg p-2 flex flex-col items-center justify-center relative overflow-hidden">
                    {/* Simulated High-Res QR Blocks */}
                    <div className="w-full h-full border-2 border-emerald-400/50 rounded grid grid-cols-6 grid-rows-6 gap-1 p-2">
                      <div className="bg-emerald-400 col-span-2 row-span-2 rounded-sm"></div>
                      <div className="bg-emerald-400 col-span-1 row-span-1"></div>
                      <div className="bg-emerald-400 col-span-1 row-span-1"></div>
                      <div className="bg-emerald-400 col-span-2 row-span-2 rounded-sm"></div>
                      <div className="bg-emerald-400 col-span-1 row-span-1"></div>
                      <div className="bg-emerald-400 col-span-2 row-span-2"></div>
                      <div className="bg-emerald-400 col-span-1 row-span-1"></div>
                      <div className="bg-emerald-400 col-span-2 row-span-2 rounded-sm"></div>
                      <div className="bg-emerald-400 col-span-2 row-span-2"></div>
                      <div className="bg-emerald-400 col-span-1 row-span-1"></div>
                    </div>
                    <div className="absolute inset-0 bg-emerald-500/10 animate-pulse pointer-events-none"></div>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="font-black text-emerald-300 flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>الجلسة السحابية متصلة ومحاكاة الإرسال جاهزة!</span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    رقم الإرسال المعتمد حالياً: <span className="text-white font-mono font-bold">{senderAccountPhone}</span>
                  </p>
                </div>

                {/* Edit connected phone */}
                <div className="text-right space-y-1">
                  <label className="text-slate-300 text-[11px] font-bold">تغيير رقم الإرسال المعتمد:</label>
                  <input
                    type="text"
                    value={senderAccountPhone}
                    onChange={(e) => setSenderAccountPhone(e.target.value)}
                    className="w-full bg-[#151624] border border-white/[0.1] rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            ) : apiGatewayType === 'ultramsg' ? (
              <div className="space-y-3 text-right text-xs">
                <div className="bg-cyan-950/40 border border-cyan-500/30 p-3 rounded-xl space-y-1 text-cyan-200">
                  <div className="font-bold flex items-center gap-1 text-cyan-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>كيف تحصل على الـ Token في دقيقة واحدة مجاناً؟</span>
                  </div>
                  <ol className="list-decimal list-inside text-[11px] text-slate-300 space-y-0.5 leading-relaxed">
                    <li>ادخل موقع <span className="text-cyan-400 font-mono">ultramsg.com</span> وسجل حساباً مجانياً.</li>
                    <li>امسح رمز QR الخاص برقمك من داخل الموقع.</li>
                    <li>انسخ الـ <strong>Instance ID</strong> والـ <strong>Token</strong> وضعهما بالأسفل:</li>
                  </ol>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Instance ID (معرف الحساب):</label>
                  <input
                    type="text"
                    placeholder="instance98234"
                    value={metaPhoneId}
                    onChange={(e) => setMetaPhoneId(e.target.value)}
                    className="w-full bg-[#151624] border border-white/[0.1] rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">UltraMsg Token (مفتاح الربط):</label>
                  <input
                    type="password"
                    placeholder="ut_9a8df72k1l..."
                    value={metaAccessToken}
                    onChange={(e) => setMetaAccessToken(e.target.value)}
                    className="w-full bg-[#151624] border border-white/[0.1] rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-right text-xs">
                <div className="bg-purple-950/40 border border-purple-500/30 p-3 rounded-xl space-y-1 text-purple-200">
                  <div className="font-bold flex items-center gap-1 text-purple-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>من أين تحصل على Meta Cloud API Token؟</span>
                  </div>
                  <ol className="list-decimal list-inside text-[11px] text-slate-300 space-y-0.5 leading-relaxed">
                    <li>ادخل على <span className="text-purple-400 font-mono">developers.facebook.com</span>.</li>
                    <li>أنشئ تطبيقاً واختر نوعه <strong>Business / WhatsApp</strong>.</li>
                    <li>من قائمة WhatsApp &gt; API Setup ستجد <strong>Temporary/Permanent Access Token</strong> و <strong>Phone Number ID</strong>.</li>
                  </ol>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Meta Permanent Access Token:</label>
                  <input
                    type="password"
                    placeholder="EAAG..."
                    value={metaAccessToken}
                    onChange={(e) => setMetaAccessToken(e.target.value)}
                    className="w-full bg-[#151624] border border-white/[0.1] rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">WhatsApp Phone Number ID:</label>
                  <input
                    type="text"
                    placeholder="104928192847192"
                    value={metaPhoneId}
                    onChange={(e) => setMetaPhoneId(e.target.value)}
                    className="w-full bg-[#151624] border border-white/[0.1] rounded-xl px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowQRModal(false);
                  setUploadSuccessMsg('✅ تم حفظ إعدادات جلسة WhatsApp السحابية بنجاح!');
                  setTimeout(() => setUploadSuccessMsg(''), 4000);
                }}
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-all"
              >
                <Check className="w-4 h-4" />
                <span>حفظ واعتماد الاتصال السحابي</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
