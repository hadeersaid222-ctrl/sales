import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  Sparkles, 
  CheckCircle2, 
  Share2, 
  Copy, 
  ExternalLink, 
  MessageSquare, 
  Globe, 
  Share, 
  TrendingUp, 
  Search, 
  Zap, 
  Code2, 
  Bot, 
  Crown, 
  Clock, 
  Tag, 
  Layers,
  X,
  Send,
  SlidersHorizontal,
  Check
} from 'lucide-react';
import { ProductUnit } from '../../types';
import { initialProducts } from '../../data/mockData';

export const ProductsCatalogView: React.FC = () => {
  const [products, setProducts] = useState<ProductUnit[]>(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modals & Drawers
  const [selectedProductForPitch, setSelectedProductForPitch] = useState<ProductUnit | null>(null);
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [clientCustomName, setClientCustomName] = useState('أستاذ / شريك النجاح');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New Product Form State
  const [newProduct, setNewProduct] = useState<Partial<ProductUnit>>({
    title: '',
    category: 'سوشيال ميديا وإعلانات',
    price: '',
    priceNum: 0,
    period: 'شهرياً',
    deliveryTime: 'خلال 7-10 أيام',
    description: '',
    targetAudience: '',
    status: 'available',
    badge: 'جديد 🌟',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
    features: ['']
  });

  const categories = [
    { id: 'all', label: 'جميع الباقات والخدمات', icon: Layers },
    { id: 'سوشيال ميديا وإعلانات', label: 'سوشيال ميديا وإعلانات', icon: Share2 },
    { id: 'تصميم مواقع ومتاجر', label: 'تصميم مواقع ومتاجر', icon: Globe },
    { id: 'سيو وجيو (SEO & GEO)', label: 'سيو وجيو (SEO & GEO)', icon: Bot },
    { id: 'باقات النمو المتكاملة', label: 'باقات النمو المتكاملة', icon: Crown }
  ];

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.features.some(f => f.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const handleCopyPitch = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2500);
  };

  const handleAddFeatureField = () => {
    setNewProduct(prev => ({
      ...prev,
      features: [...(prev.features || []), '']
    }));
  };

  const handleFeatureChange = (index: number, val: string) => {
    const updated = [...(newProduct.features || [])];
    updated[index] = val;
    setNewProduct(prev => ({ ...prev, features: updated }));
  };

  const handleSaveNewProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.title || !newProduct.price) return;

    const itemToAdd: ProductUnit = {
      id: `prod-custom-${Date.now()}`,
      title: newProduct.title || '',
      category: newProduct.category || 'سوشيال ميديا وإعلانات',
      price: newProduct.price || '',
      priceNum: Number(newProduct.priceNum) || 0,
      period: newProduct.period || 'شهرياً',
      deliveryTime: newProduct.deliveryTime || 'خلال 7 أيام',
      description: newProduct.description || '',
      targetAudience: newProduct.targetAudience || 'الشركات وأصحاب الأنشطة التجارية',
      status: (newProduct.status as any) || 'available',
      badge: newProduct.badge || 'خدمة مخصصة ✨',
      image: newProduct.image || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
      features: (newProduct.features || []).filter(f => f.trim().length > 0),
      whatsappPitch: `مرحباً بك! بخصوص باقة ${newProduct.title} من سويفت مايند: ${newProduct.description || ''} بسعر ${newProduct.price}.`
    };

    setProducts([itemToAdd, ...products]);
    setIsAddModalOpen(false);
    setNewProduct({
      title: '',
      category: 'سوشيال ميديا وإعلانات',
      price: '',
      priceNum: 0,
      period: 'شهرياً',
      deliveryTime: 'خلال 7-10 أيام',
      description: '',
      targetAudience: '',
      status: 'available',
      badge: 'جديد 🌟',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
      features: ['']
    });
  };

  const generateWhatsAppMessage = (prod: ProductUnit, clientName: string) => {
    return `أهلاً بك يا ${clientName} 🌸\n\nمعك فريق المبيعات والاستشارات الرقمية من *سويفت مايند (Swift Mind)* 🚀\n\nيسعدنا تقديم تفاصيل: *${prod.title}*\n\n📌 *أهم مميزات الباقة ومخرجاتها:*\n${prod.features.map(f => `✨ ${f}`).join('\n')}\n\n💰 *الاستثمار:* ${prod.price} (${prod.period || 'شهرياً'})\n⏳ *الجدول الزمني والتنفيذ:* ${prod.deliveryTime || 'تفعيل فوري'}\n\nلو حابب نحدد موعد مكالمة استشارية مجانية أو نرسل لك سابقة أعمالنا في نفس مجالك؟ يسعدنا تواصلك دائماً! 🤝`;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#0d1322] via-[#0f1017] to-[#121829] border border-cyan-500/20 p-6 md:p-8 rounded-3xl shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
        {/* Background glow effects */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.25)]">
              <Package className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h2 className="text-xl md:text-2xl font-black text-white">
                  كتالوج باقات وخدمات سويفت مايند
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold">
                  Swift Mind Products Hub
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
                إدارة باقات إدارة السوشيال ميديا، تصميم وتطوير المواقع والمتاجر، خدمات تصدر نتائج بحث Google وذكاء GEO AI Ranking مع نماذج العروض الفورية للواتساب.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.35)] transition-all cursor-pointer hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة باقة جديدة</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#0f1017] border border-white/[0.08] p-3 md:p-4 rounded-2xl">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_12px_rgba(6,182,212,0.3)] border border-cyan-400/40'
                    : 'bg-[#141622] text-slate-400 border border-white/[0.06] hover:text-white hover:bg-[#1a1d2c]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="بحث في الباقات والمميزات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-3 pr-9 py-2 rounded-xl bg-[#141622] border border-white/[0.08] focus:border-cyan-500 text-xs text-white placeholder-slate-500 outline-none transition-all"
          />
        </div>
      </div>

      {/* Quick Stats Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-[#0f1017] border border-white/[0.08] p-3.5 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
            <Share2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold">باقات السوشيال ميديا</div>
            <div className="text-sm font-black text-white">إدارة محتوى وإعلانات</div>
          </div>
        </div>

        <div className="bg-[#0f1017] border border-white/[0.08] p-3.5 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400">
            <Globe className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold">المواقع والمتاجر</div>
            <div className="text-sm font-black text-white">UI/UX & سرعة فائقة</div>
          </div>
        </div>

        <div className="bg-[#0f1017] border border-white/[0.08] p-3.5 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold">السيو والجيو (GEO)</div>
            <div className="text-sm font-black text-white">جوجل + ChatGPT Ranking</div>
          </div>
        </div>

        <div className="bg-[#0f1017] border border-white/[0.08] p-3.5 rounded-2xl flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
            <Crown className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] text-slate-400 font-bold">باقات النمو المتكاملة</div>
            <div className="text-sm font-black text-white">All-in-One Enterprise</div>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProducts.map((prod) => {
          return (
            <div
              key={prod.id}
              className="bg-[#0f1017] border border-white/[0.08] hover:border-cyan-500/40 rounded-3xl overflow-hidden transition-all duration-300 flex flex-col group shadow-lg hover:shadow-[0_8px_30px_rgba(6,182,212,0.1)]"
            >
              {/* Card Top / Banner */}
              <div className="relative h-44 w-full overflow-hidden bg-slate-900 shrink-0">
                <img
                  src={prod.image}
                  alt={prod.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f1017] via-[#0f1017]/50 to-transparent" />

                {/* Top Badges */}
                <div className="absolute top-3 right-3 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-xl bg-black/70 backdrop-blur-md border border-white/10 text-white text-[11px] font-black">
                    {prod.category}
                  </span>
                  {prod.badge && (
                    <span className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white text-[10px] font-extrabold shadow-md">
                      {prod.badge}
                    </span>
                  )}
                </div>

                <div className="absolute bottom-3 right-4 left-4 flex items-end justify-between">
                  <div>
                    <span className="text-[10px] text-cyan-300 font-bold block mb-0.5">
                      {prod.targetAudience ? `الفئة المستهدفة: ${prod.targetAudience}` : 'خدمة معتمدة من سويفت مايند'}
                    </span>
                    <h3 className="text-base font-black text-white leading-tight drop-shadow-md">
                      {prod.title}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                {/* Description */}
                {prod.description && (
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {prod.description}
                  </p>
                )}

                {/* Pricing and Timing Row */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 bg-[#141624] border border-white/[0.06] p-3 rounded-2xl text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] mb-0.5">قيمة الاستثمار:</span>
                    <span className="font-black text-cyan-400 font-mono text-sm">{prod.price}</span>
                    {prod.period && <span className="text-[10px] text-slate-400 block">/ {prod.period}</span>}
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] mb-0.5">مدة التسليم والبدء:</span>
                    <span className="font-bold text-white flex items-center gap-1 text-[11px]">
                      <Clock className="w-3 h-3 text-cyan-400" />
                      {prod.deliveryTime || 'تفعيل فوري'}
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <span className="text-slate-400 block text-[10px] mb-0.5">حالة الباقة:</span>
                    <span className="inline-flex items-center gap-1 text-emerald-400 text-[11px] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>متاحة للتعاقد</span>
                    </span>
                  </div>
                </div>

                {/* Features List */}
                <div className="space-y-2">
                  <span className="text-[11px] font-black text-slate-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    المخرجات والمميزات الرئيسية:
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {prod.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0 shadow-[0_0_6px_rgba(6,182,212,0.8)]" />
                        <span className="leading-snug">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2.5">
                  <div className="text-[11px] text-slate-400 font-mono">
                    ID: {prod.id}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedProductForPitch(prod)}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:scale-[1.02]"
                    >
                      <MessageSquare className="w-3.5 h-3.5 fill-white" />
                      <span>تضمين في رسالة WhatsApp</span>
                    </button>

                    <button
                      onClick={() => handleCopyPitch(generateWhatsAppMessage(prod, 'العميل العزيز'))}
                      className="px-3 py-2 rounded-xl bg-[#1a1c2a] hover:bg-[#222538] border border-white/[0.08] text-slate-300 hover:text-white font-bold text-xs flex items-center gap-1 transition-all cursor-pointer"
                      title="نسخ نص العرض المباشر"
                    >
                      <Copy className="w-3.5 h-3.5 text-cyan-400" />
                      <span>نسخ العرض</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* WhatsApp Pitch Generation Drawer / Modal */}
      {selectedProductForPitch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0f1017] border border-cyan-500/30 rounded-3xl w-full max-w-2xl overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.25)] flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-[#0f1017] via-[#141a2e] to-[#0f1017] border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    توليد رسالة عرض مبيعات عبر WhatsApp
                  </h3>
                  <p className="text-xs text-slate-400">
                    باقة: {selectedProductForPitch.title}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedProductForPitch(null)}
                className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 overflow-y-auto">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1.5">
                  اسم العميل أو اسم المنشأة المستهدفة:
                </label>
                <input
                  type="text"
                  value={clientCustomName}
                  onChange={(e) => setClientCustomName(e.target.value)}
                  placeholder="مثال: أ. محمد الشريف / شركة النماء للمقاولات"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#141624] border border-white/[0.1] focus:border-cyan-500 text-xs text-white outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-300">
                    معاينة نص الرسالة الجاهزة للإرسال:
                  </label>
                  <span className="text-[10px] text-cyan-400 font-bold">
                    جاهزة للنسخ أو الإرسال الفوري
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-[#090a10] border border-white/[0.08] font-sans text-xs text-slate-200 whitespace-pre-line leading-relaxed selection:bg-cyan-500 selection:text-white">
                  {generateWhatsAppMessage(selectedProductForPitch, clientCustomName)}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-5 border-t border-white/[0.08] bg-[#0c0d14] flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => setSelectedProductForPitch(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 text-xs font-bold cursor-pointer"
              >
                إغلاق
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopyPitch(generateWhatsAppMessage(selectedProductForPitch, clientCustomName))}
                  className="px-4 py-2.5 rounded-xl bg-[#1a1d2e] hover:bg-[#22273d] border border-cyan-500/30 text-cyan-300 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  {copiedPitch ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">تم النسخ بنجاح!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>نسخ النص</span>
                    </>
                  )}
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(generateWhatsAppMessage(selectedProductForPitch, clientCustomName))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.4)] cursor-pointer transition-all"
                >
                  <Send className="w-4 h-4" />
                  <span>فتح وإرسال عبر WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Product Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-[#0f1017] border border-white/[0.1] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 bg-gradient-to-r from-[#0f1017] via-[#151726] to-[#0f1017] border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">إضافة باقة أو خدمة جديدة لشركة سويفت مايند</h3>
                  <p className="text-xs text-slate-400">تخصيص الأسعار، المخرجات، والمميزات</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewProduct} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">اسم الباقة / الخدمة:</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: باقة إعلانات سناب شات وتيك توك"
                    value={newProduct.title}
                    onChange={(e) => setNewProduct({ ...newProduct, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#141624] border border-white/[0.1] text-xs text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">الفئة والتصنيف:</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-[#141624] border border-white/[0.1] text-xs text-white outline-none focus:border-cyan-500"
                  >
                    <option value="سوشيال ميديا وإعلانات">سوشيال ميديا وإعلانات</option>
                    <option value="تصميم مواقع ومتاجر">تصميم مواقع ومتاجر</option>
                    <option value="سيو وجيو (SEO & GEO)">سيو وجيو (SEO & GEO)</option>
                    <option value="باقات النمو المتكاملة">باقات النمو المتكاملة</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">سعر الباقة (نصي):</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: 12,000 ج.م"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#141624] border border-white/[0.1] text-xs text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">الدورية / نظام الدفع:</label>
                  <input
                    type="text"
                    placeholder="مثال: شهرياً / دفعة واحدة"
                    value={newProduct.period}
                    onChange={(e) => setNewProduct({ ...newProduct, period: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#141624] border border-white/[0.1] text-xs text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">مدة التسليم / البدء:</label>
                  <input
                    type="text"
                    placeholder="مثال: خلال 5 أيام عمل"
                    value={newProduct.deliveryTime}
                    onChange={(e) => setNewProduct({ ...newProduct, deliveryTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#141624] border border-white/[0.1] text-xs text-white outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">الشارة المميزة (Badge):</label>
                  <input
                    type="text"
                    placeholder="مثال: باقة حصرية 🔥"
                    value={newProduct.badge}
                    onChange={(e) => setNewProduct({ ...newProduct, badge: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#141624] border border-white/[0.1] text-xs text-white outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">الوصف العام للباقة:</label>
                <textarea
                  rows={2}
                  placeholder="نبذة تشرح قيمة الباقة للعميل وما ستحققه لنشاطه التجاري..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#141624] border border-white/[0.1] text-xs text-white outline-none focus:border-cyan-500"
                />
              </div>

              {/* Features Builder */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-300">أبرز المميزات والمخرجات:</label>
                  <button
                    type="button"
                    onClick={handleAddFeatureField}
                    className="text-[11px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة ميزة</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {(newProduct.features || []).map((feat, idx) => (
                    <input
                      key={idx}
                      type="text"
                      placeholder={`ميزة رقم ${idx + 1} (مثال: إطلاق 12 حملة إعلانية ممولة)`}
                      value={feat}
                      onChange={(e) => handleFeatureChange(idx, e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl bg-[#141624] border border-white/[0.1] text-xs text-white outline-none focus:border-cyan-500"
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 text-xs font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-black cursor-pointer shadow-lg"
                >
                  حفظ وإضافة الباقة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
