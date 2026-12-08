import React, { useState, useMemo, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Product, Order, OrderStatus, DiscountCode } from '../types';
import { MOROCCAN_CITIES } from '../data/moroccanCities';
import { AdminSidebar, AdminSection } from '../components/admin/AdminSidebar';
import { AdminLoginScreen } from '../components/admin/AdminLoginScreen';
import { RevenueTimelineChart, CategoryBreakdownChart } from '../components/admin/AdminCharts';
import { ProductEditorModal, OrderInspectorModal } from '../components/admin/AdminModals';
import {
  Menu,
  Plus,
  Download,
  RefreshCw,
  Search,
  Edit3,
  Trash2,
  Check,
  Eye,
  AlertTriangle,
  Truck,
  CheckCircle2,
  Clock,
  Tag,
  MessageSquare,
  ShieldAlert,
  Pause,
  Play,
  SlidersHorizontal,
  User,
  UserPlus,
  ShieldCheck,
  Lock,
  LogOut
} from 'lucide-react';

const SECTION_LABELS: Record<AdminSection, string> = {
  overview: "Vue d'Ensemble",
  analytics: 'Analytique & Rapports',
  orders: 'Gestion des Commandes',
  logistics: 'Livraisons Maroc',
  products: 'Catalogue & Stocks',
  discounts: 'Codes Privilège',
  customers: 'Clientèle VIP',
  activity: "Journal d'Activité",
  settings: 'Paramètres Maison',
};

const STATUS_META: Record<OrderStatus, { label: string; tone: string }> = {
  validee: { label: 'Validée', tone: 'text-amber-300 bg-amber-500/10 border-amber-500/30' },
  atelier: { label: 'En Atelier', tone: 'text-amber-200 bg-amber-500/15 border-amber-500/40' },
  expediee: { label: 'Expédiée', tone: 'text-sky-300 bg-sky-500/10 border-sky-500/30' },
  en_livraison: { label: 'En Livraison', tone: 'text-[#D4AF37] bg-[#D4AF37]/15 border-[#D4AF37]/40' },
  livree: { label: 'Livrée', tone: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30' },
  annulee: { label: 'Annulée', tone: 'text-red-300 bg-red-500/10 border-red-500/30' },
};

export const AdminPage: React.FC = () => {
  const {
    products,
    orders,
    discountCodes,
    activityLogs,
    freeShippingThresholdMAD,
    updateOrderStatus,
    deleteOrder,
    clearAllOrders,
    clearActivityLogs,
    updateProductStock,
    updateProductPrice,
    updateProduct,
    addNewProduct,
    deleteProduct,
    addDiscountCode,
    toggleDiscountCode,
    deleteDiscountCode,
    setFreeShippingThresholdMAD,
    resetToDefaultData,
    navigateTo,
    showToast,
    adminAccount,
    adminAccounts,
    isAdminAuthenticated,
    logoutAdmin,
    addAdminAccount,
    removeAdminAccount,
    updateAdminProfile,
    changeAdminPassword,
    businessSettings,
    updateBusinessSettings,
  } = useStore();

  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Modals
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [inspectedOrderId, setInspectedOrderId] = useState<string | null>(null);

  // Orders filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderStatus>('all');
  const [confirmClearOrders, setConfirmClearOrders] = useState(false);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);

  // Products filters & inline edits
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('all');
  const [productStockFilter, setProductStockFilter] = useState<'all' | 'low' | 'out'>('all');
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [tempStockValue, setTempStockValue] = useState<number>(0);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPriceValue, setTempPriceValue] = useState<number>(0);
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(null);

  // Customers search
  const [customerSearch, setCustomerSearch] = useState('');

  // Activity log filter
  const [logCategoryFilter, setLogCategoryFilter] = useState<'all' | 'commande' | 'catalogue' | 'promotion' | 'systeme'>('all');

  // Discount creation form
  const [newCodeStr, setNewCodeStr] = useState('');
  const [newCodeType, setNewCodeType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCodeValue, setNewCodeValue] = useState<number>(10);
  const [newCodeMinSpend, setNewCodeMinSpend] = useState<number>(1000);
  const [newCodeDesc, setNewCodeDesc] = useState('');
  const [discountFormError, setDiscountFormError] = useState<string | null>(null);

  // Settings form
  const [shippingInput, setShippingInput] = useState<number>(freeShippingThresholdMAD);
  const [confirmReset, setConfirmReset] = useState(false);

  // Admin Account profile & password settings
  const [adminNameInput, setAdminNameInput] = useState(adminAccount.fullName);
  const [adminEmailInput, setAdminEmailInput] = useState(adminAccount.email);
  const [adminRoleInput, setAdminRoleInput] = useState(adminAccount.role);
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');
  const [passwordFormError, setPasswordFormError] = useState<string | null>(null);

  // Add new admin account form (internal console only)
  const [addAdminName, setAddAdminName] = useState('');
  const [addAdminRole, setAddAdminRole] = useState('Administrateur Maison');
  const [addAdminEmail, setAddAdminEmail] = useState('');
  const [addAdminPassword, setAddAdminPassword] = useState('');
  const [addAdminConfirmPassword, setAddAdminConfirmPassword] = useState('');
  const [addAdminError, setAddAdminError] = useState<string | null>(null);

  useEffect(() => {
    setAdminNameInput(adminAccount.fullName);
    setAdminEmailInput(adminAccount.email);
    setAdminRoleInput(adminAccount.role);
  }, [adminAccount]);

  // Business / WhatsApp Settings
  const [bizBrandInput, setBizBrandInput] = useState(businessSettings.brandName);
  const [bizWhatsappInput, setBizWhatsappInput] = useState(businessSettings.whatsappNumber);
  const [bizPhoneInput, setBizPhoneInput] = useState(businessSettings.displayPhone);
  const [bizEmailInput, setBizEmailInput] = useState(businessSettings.contactEmail);
  const [bizInstaInput, setBizInstaInput] = useState(businessSettings.instagramHandle);

  useEffect(() => {
    setBizBrandInput(businessSettings.brandName);
    setBizWhatsappInput(businessSettings.whatsappNumber);
    setBizPhoneInput(businessSettings.displayPhone);
    setBizEmailInput(businessSettings.contactEmail);
    setBizInstaInput(businessSettings.instagramHandle);
  }, [businessSettings]);

  // ============================================
  // COMPUTED METRICS & AGGREGATIONS
  // ============================================
  const activeOrders = useMemo(() => orders.filter(o => o.status !== 'annulee'), [orders]);
  const totalRevenueMAD = useMemo(() => activeOrders.reduce((acc, o) => acc + o.totalMAD, 0), [activeOrders]);
  const deliveredRevenueMAD = useMemo(
    () => orders.filter(o => o.status === 'livree').reduce((acc, o) => acc + o.totalMAD, 0),
    [orders]
  );
  const pendingCodMAD = Math.max(0, totalRevenueMAD - deliveredRevenueMAD);
  const pendingOrdersCount = useMemo(
    () => orders.filter(o => ['validee', 'atelier', 'expediee', 'en_livraison'].includes(o.status)).length,
    [orders]
  );
  const averageOrderValueMAD = activeOrders.length > 0 ? Math.round(totalRevenueMAD / activeOrders.length) : 0;
  const lowStockProducts = useMemo(() => products.filter(p => p.stockCount <= 5), [products]);
  const outOfStockCount = useMemo(() => products.filter(p => p.stockCount === 0).length, [products]);
  const totalCatalogValueMAD = useMemo(
    () => products.reduce((sum, p) => sum + p.priceMAD * p.stockCount, 0),
    [products]
  );

  // Top Selling Products Aggregation
  const topProducts = useMemo(() => {
    const map = new Map<string, { product: Product; units: number; revenue: number }>();
    orders.forEach((order) => {
      if (order.status === 'annulee') return;
      order.items.forEach((item) => {
        const unitPrice = item.product.priceMAD + (item.selectedVariant.priceModifierMAD || 0);
        const existing = map.get(item.product.id);
        if (existing) {
          existing.units += item.quantity;
          existing.revenue += unitPrice * item.quantity;
        } else {
          map.set(item.product.id, {
            product: item.product,
            units: item.quantity,
            revenue: unitPrice * item.quantity,
          });
        }
      });
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [orders]);

  // City Analytics Aggregation
  const cityStats = useMemo(() => {
    const map = new Map<string, { city: string; ordersCount: number; revenueMAD: number }>();
    orders.forEach((order) => {
      if (order.status === 'annulee') return;
      const key = order.customer.city;
      const prev = map.get(key) || { city: key, ordersCount: 0, revenueMAD: 0 };
      prev.ordersCount += 1;
      prev.revenueMAD += order.totalMAD;
      map.set(key, prev);
    });
    return Array.from(map.values()).sort((a, b) => b.revenueMAD - a.revenueMAD);
  }, [orders]);

  // VIP Customer Directory Aggregation
  const customersDirectory = useMemo(() => {
    const map = new Map<
      string,
      {
        fullName: string;
        phone: string;
        email: string;
        city: string;
        ordersCount: number;
        totalSpentMAD: number;
        lastOrderDate: string;
      }
    >();

    orders.forEach((order) => {
      const key = order.customer.phone.trim() || order.customer.fullName;
      const existing = map.get(key);
      if (existing) {
        existing.ordersCount += 1;
        if (order.status !== 'annulee') existing.totalSpentMAD += order.totalMAD;
        if (new Date(order.createdAt) > new Date(existing.lastOrderDate)) {
          existing.lastOrderDate = order.createdAt;
        }
      } else {
        map.set(key, {
          fullName: order.customer.fullName,
          phone: order.customer.phone,
          email: order.customer.email,
          city: order.customer.city,
          ordersCount: 1,
          totalSpentMAD: order.status !== 'annulee' ? order.totalMAD : 0,
          lastOrderDate: order.createdAt,
        });
      }
    });

    return Array.from(map.values())
      .filter((c) => {
        if (!customerSearch.trim()) return true;
        const q = customerSearch.toLowerCase();
        return (
          c.fullName.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.totalSpentMAD - a.totalSpentMAD);
  }, [orders, customerSearch]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase();
        const match =
          o.trackingNumber.toLowerCase().includes(q) ||
          o.customer.fullName.toLowerCase().includes(q) ||
          o.customer.city.toLowerCase().includes(q) ||
          o.customer.phone.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productCatFilter !== 'all' && p.category !== productCatFilter) return false;
      if (productStockFilter === 'low' && p.stockCount > 5) return false;
      if (productStockFilter === 'out' && p.stockCount > 0) return false;
      if (productSearch.trim()) {
        const q = productSearch.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.subtitle.toLowerCase().includes(q) &&
          !p.id.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, productSearch, productCatFilter, productStockFilter]);

  // Filtered Logs
  const filteredLogs = useMemo(() => {
    if (logCategoryFilter === 'all') return activityLogs;
    return activityLogs.filter(l => l.category === logCategoryFilter);
  }, [activityLogs, logCategoryFilter]);

  const inspectedOrder = useMemo(
    () => orders.find(o => o.id === inspectedOrderId) || null,
    [orders, inspectedOrderId]
  );

  // ============================================
  // HANDLERS
  // ============================================
  const handleExportCSV = () => {
    const isCatalog = activeSection === 'products';
    let csvContent = '';

    if (isCatalog) {
      const headers = ['ID', 'Nom', 'Catégorie', 'Prix (MAD)', 'Stock', 'Origine'];
      const rows = products.map(p => [
        p.id,
        `"${p.name.replace(/"/g, '""')}"`,
        `"${p.categoryLabel}"`,
        p.priceMAD,
        p.stockCount,
        `"${p.details.origin}"`,
      ]);
      csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    } else {
      const headers = ['Suivi', 'Date', 'Client', 'Téléphone', 'Ville', 'Articles', 'Total (MAD)', 'Statut'];
      const rows = orders.map(o => [
        o.trackingNumber,
        new Date(o.createdAt).toLocaleDateString('fr-FR'),
        `"${o.customer.fullName.replace(/"/g, '""')}"`,
        `"${o.customer.phone}"`,
        `"${o.customer.city}"`,
        o.items.reduce((s, i) => s + i.quantity, 0),
        o.totalMAD,
        o.status,
      ]);
      csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = isCatalog ? 'lumiere-inventaire.csv' : 'lumiere-commandes.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast(isCatalog ? 'Export CSV du catalogue téléchargé' : 'Export CSV des commandes téléchargé');
  };

  const handleExportJSONBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products,
      orders,
      discountCodes,
      freeShippingThresholdMAD,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lumiere-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Sauvegarde JSON complète téléchargée');
  };

  const handleSaveStock = (prodId: string) => {
    updateProductStock(prodId, Number(tempStockValue));
    setEditingStockId(null);
  };

  const handleSavePrice = (prodId: string) => {
    updateProductPrice(prodId, Number(tempPriceValue));
    setEditingPriceId(null);
  };

  const handleCreateDiscount = (e: React.FormEvent) => {
    e.preventDefault();
    setDiscountFormError(null);
    const codePayload: DiscountCode = {
      code: newCodeStr.trim().toUpperCase(),
      percentage: newCodeType === 'percentage' ? Math.min(90, Math.max(1, Number(newCodeValue))) : undefined,
      fixedMAD: newCodeType === 'fixed' ? Math.max(10, Number(newCodeValue)) : undefined,
      minSpendMAD: Math.max(0, Number(newCodeMinSpend)),
      description:
        newCodeDesc.trim() ||
        (newCodeType === 'percentage'
          ? `${newCodeValue}% de réduction (Dès ${Number(newCodeMinSpend).toLocaleString('fr-FR')} MAD)`
          : `${Number(newCodeValue).toLocaleString('fr-FR')} MAD offerts (Dès ${Number(newCodeMinSpend).toLocaleString('fr-FR')} MAD)`),
    };

    const res = addDiscountCode(codePayload);
    if (!res.success) {
      setDiscountFormError(res.message);
      return;
    }
    setNewCodeStr('');
    setNewCodeDesc('');
  };

  if (!isAdminAuthenticated) {
    return <AdminLoginScreen />;
  }

  return (
    <div className="min-h-screen flex bg-[#0D0D11] text-zinc-100">
      {/* Left Workspace Sidebar */}
      <AdminSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onBackToStore={() => navigateTo('accueil')}
        onLogout={logoutAdmin}
        adminAccount={adminAccount}
        ordersCount={orders.length}
        pendingOrdersCount={pendingOrdersCount}
        lowStockCount={lowStockProducts.length}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Right Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header Bar (Breadcrumb Left, Actions Right) */}
        <header className="sticky top-0 z-30 bg-[#0D0D11]/95 border-b border-white/10 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-300 hover:text-white border border-white/10 cursor-pointer shrink-0"
              aria-label="Ouvrir le menu administration"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs font-mono truncate">
              <span className="text-zinc-500 hidden md:inline">Maison Lumière</span>
              <span className="text-zinc-600 hidden md:inline">/</span>
              <span className="text-zinc-400 hidden sm:inline">Console Direction</span>
              <span className="text-zinc-600 hidden sm:inline">/</span>
              <span className="text-[#D4AF37] font-semibold truncate">{SECTION_LABELS[activeSection]}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 min-h-[38px] bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-zinc-200 transition-colors cursor-pointer whitespace-nowrap"
              title="Exporter CSV"
              aria-label="Exporter CSV"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden sm:inline">Exporter CSV</span>
            </button>

            <button
              onClick={() => {
                setEditingProduct(null);
                setIsProductModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3 sm:px-4 py-2 min-h-[38px] bg-[#D4AF37] hover:bg-[#AA820A] text-black text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="sm:hidden">Créer</span>
              <span className="hidden sm:inline">Nouvelle Création</span>
            </button>
          </div>
        </header>

        {/* Main Scrollable Content Area */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-[1380px] w-full mx-auto space-y-6 sm:space-y-8">
          {/* ========================================================== */}
          {/* SECTION 1: OVERVIEW (VUE D'ENSEMBLE)                       */}
          {/* ========================================================== */}
          {activeSection === 'overview' && (
            <div className="space-y-6 sm:space-y-8">
              {/* Top Title Row */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] block mb-1">
                    Synthèse Exécutive
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-editorial text-white">
                    Tableau de Bord Direction
                  </h1>
                </div>
                <div className="text-xs font-mono text-zinc-400">
                  Valorisation stock atelier :{' '}
                  <strong className="text-white tabular-nums">
                    {totalCatalogValueMAD.toLocaleString('fr-FR')} MAD
                  </strong>
                </div>
              </div>

              {/* 4-Column Executive KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 font-mono">
                <div className="p-5 bg-[#121218] border border-white/10">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 uppercase tracking-wider">
                    <span>Chiffre d'Affaires</span>
                    <span className="text-emerald-400">{activeOrders.length} validée{activeOrders.length > 1 ? 's' : ''}</span>
                  </div>
                  <div className="text-2xl font-bold text-[#D4AF37] tabular-nums mt-2">
                    {totalRevenueMAD.toLocaleString('fr-FR')} MAD
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-2">
                    Dont {deliveredRevenueMAD.toLocaleString('fr-FR')} MAD encaissés
                  </div>
                </div>

                <div className="p-5 bg-[#121218] border border-white/10">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 uppercase tracking-wider">
                    <span>Commandes en Cours</span>
                    <span className="text-[#D4AF37]">{orders.length} total</span>
                  </div>
                  <div className="text-2xl font-bold text-white tabular-nums mt-2">
                    {pendingOrdersCount} actives
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-2">
                    {pendingCodMAD.toLocaleString('fr-FR')} MAD à encaisser (COD)
                  </div>
                </div>

                <div className="p-5 bg-[#121218] border border-white/10">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 uppercase tracking-wider">
                    <span>Panier Moyen</span>
                    <span className="text-emerald-400">Haute Gamme</span>
                  </div>
                  <div className="text-2xl font-bold text-white tabular-nums mt-2">
                    {averageOrderValueMAD.toLocaleString('fr-FR')} MAD
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-2">
                    Sur {activeOrders.length} commandes validées
                  </div>
                </div>

                <div className="p-5 bg-[#121218] border border-white/10">
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 uppercase tracking-wider">
                    <span>Alertes Inventaire</span>
                    <span className={outOfStockCount > 0 ? 'text-red-400' : 'text-amber-400'}>
                      Seuil ≤ 5
                    </span>
                  </div>
                  <div
                    className={`text-2xl font-bold tabular-nums mt-2 ${
                      lowStockProducts.length > 0 ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {lowStockProducts.length} référence{lowStockProducts.length > 1 ? 's' : ''}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-2">
                    {outOfStockCount} en rupture · {products.length} actives
                  </div>
                </div>
              </div>

              {/* Charts Row (8/4 Split) */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7">
                  <RevenueTimelineChart orders={orders} />
                </div>
                <div className="xl:col-span-5">
                  <CategoryBreakdownChart orders={orders} products={products} />
                </div>
              </div>

              {/* Bottom Operational Row: Recent Orders + Low Stock & Activity */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Recent Orders Table */}
                <div className="xl:col-span-8 bg-[#121218] border border-white/10 p-4 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37] block">
                        Flux Opérationnel
                      </span>
                      <h3 className="text-lg font-editorial text-white">Commandes Récentes</h3>
                    </div>
                    <button
                      onClick={() => setActiveSection('orders')}
                      className="text-xs font-mono text-[#D4AF37] hover:underline cursor-pointer"
                    >
                      Tout gérer ({orders.length}) →
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <div className="py-10 text-center text-xs font-mono text-zinc-500 border border-white/5 bg-black/20">
                      Aucune commande client enregistrée pour le moment.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[540px] text-left text-xs font-mono">
                        <thead className="border-b border-white/10 text-zinc-400">
                          <tr>
                            <th className="py-2.5 pr-3">Suivi</th>
                            <th className="py-2.5 pr-3">Client</th>
                            <th className="py-2.5 pr-3">Ville</th>
                            <th className="py-2.5 pr-3 text-right">Montant</th>
                            <th className="py-2.5 pr-3">Statut</th>
                            <th className="py-2.5 text-right">Détail</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {orders.slice(0, 6).map((o) => {
                            const meta = STATUS_META[o.status] || STATUS_META.validee;
                            return (
                              <tr
                                key={o.id}
                                onClick={() => setInspectedOrderId(o.id)}
                                className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                              >
                                <td className="py-3 pr-3 text-[#D4AF37] font-semibold">{o.trackingNumber}</td>
                                <td className="py-3 pr-3 text-white font-sans">{o.customer.fullName}</td>
                                <td className="py-3 pr-3 text-zinc-400">{o.customer.city}</td>
                                <td className="py-3 pr-3 text-right text-white tabular-nums font-semibold">
                                  {o.totalMAD.toLocaleString('fr-FR')} MAD
                                </td>
                                <td className="py-3 pr-3">
                                  <span className={`text-[10px] uppercase px-2 py-0.5 border ${meta.tone}`}>
                                    {meta.label}
                                  </span>
                                </td>
                                <td className="py-3 text-right">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setInspectedOrderId(o.id);
                                    }}
                                    className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                                    title="Inspecter la commande"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Right Column: Low Stock Quick Restock */}
                <div className="xl:col-span-4 bg-[#121218] border border-white/10 p-4 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 block">
                        Réapprovisionnement
                      </span>
                      <h3 className="text-lg font-editorial text-white">Stocks Critiques</h3>
                    </div>
                    <button
                      onClick={() => {
                        setProductStockFilter('low');
                        setActiveSection('products');
                      }}
                      className="text-xs font-mono text-zinc-400 hover:text-white cursor-pointer"
                    >
                      Voir tout →
                    </button>
                  </div>

                  {lowStockProducts.length === 0 ? (
                    <div className="py-10 text-center text-xs font-mono text-zinc-400 border border-white/5 bg-black/20">
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                      Tous les niveaux de stock sont confortables.
                    </div>
                  ) : (
                    <div className="divide-y divide-white/5">
                      {lowStockProducts.slice(0, 5).map((p) => (
                        <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xs text-white font-medium truncate">{p.name}</div>
                            <div className="text-[11px] font-mono text-amber-400 tabular-nums">
                              {p.stockCount === 0 ? 'Rupture de stock' : `${p.stockCount} unité(s) restante(s)`}
                            </div>
                          </div>
                          <button
                            onClick={() => updateProductStock(p.id, p.stockCount + 5)}
                            className="px-2.5 py-1 bg-white/5 hover:bg-[#D4AF37] hover:text-black border border-white/10 text-[11px] font-mono transition-colors cursor-pointer shrink-0"
                            title="Ajouter 5 unités au stock"
                          >
                            +5 u.
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* SECTION 2: ANALYTICS & REPORTS                             */}
          {/* ========================================================== */}
          {activeSection === 'analytics' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] block mb-1">
                    Intelligence Commerciale
                  </span>
                  <h1 className="text-3xl font-editorial text-white">Analytique & Rapports Financiers</h1>
                </div>
                <button
                  onClick={handleExportCSV}
                  className="px-4 py-2 bg-[#D4AF37] text-black text-xs font-mono font-semibold uppercase tracking-wider cursor-pointer self-start"
                >
                  Télécharger Rapport CSV
                </button>
              </div>

              {/* COD Financial Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-mono">
                <div className="p-5 bg-[#121218] border border-white/10">
                  <span className="text-[11px] uppercase text-zinc-400 block">Volume Total Commandé</span>
                  <div className="text-2xl font-bold text-white tabular-nums mt-1.5">
                    {totalRevenueMAD.toLocaleString('fr-FR')} MAD
                  </div>
                  <span className="text-[11px] text-zinc-500 block mt-1">Hors commandes annulées</span>
                </div>
                <div className="p-5 bg-[#121218] border border-white/10">
                  <span className="text-[11px] uppercase text-zinc-400 block">Cash Encaissé (Livré)</span>
                  <div className="text-2xl font-bold text-emerald-400 tabular-nums mt-1.5">
                    {deliveredRevenueMAD.toLocaleString('fr-FR')} MAD
                  </div>
                  <span className="text-[11px] text-zinc-500 block mt-1">
                    {orders.filter(o => o.status === 'livree').length} livraison(s) finalisée(s)
                  </span>
                </div>
                <div className="p-5 bg-[#121218] border border-white/10">
                  <span className="text-[11px] uppercase text-zinc-400 block">En Attente d'Encaissement (COD)</span>
                  <div className="text-2xl font-bold text-[#D4AF37] tabular-nums mt-1.5">
                    {pendingCodMAD.toLocaleString('fr-FR')} MAD
                  </div>
                  <span className="text-[11px] text-zinc-500 block mt-1">
                    {pendingOrdersCount} colis en préparation ou transit
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                {/* Top Selling Creations */}
                <div className="xl:col-span-7 bg-[#121218] border border-white/10 p-6 space-y-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37] block">
                      Palmarès Produits
                    </span>
                    <h3 className="text-lg font-editorial text-white">Créations les Plus Demandées</h3>
                  </div>

                  {topProducts.length === 0 ? (
                    <p className="text-xs font-mono text-zinc-500 py-8 text-center">
                      Aucune vente enregistrée pour le moment.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="border-b border-white/10 text-zinc-400">
                          <tr>
                            <th className="py-2.5">Création</th>
                            <th className="py-2.5">Univers</th>
                            <th className="py-2.5 text-right">Unités</th>
                            <th className="py-2.5 text-right">CA Généré</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {topProducts.map(({ product, units, revenue }) => (
                            <tr key={product.id} className="hover:bg-white/[0.02]">
                              <td className="py-3 flex items-center gap-3">
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="w-8 h-10 object-cover border border-white/10 shrink-0"
                                />
                                <span className="text-white font-sans font-medium">{product.name}</span>
                              </td>
                              <td className="py-3 text-zinc-400">{product.categoryLabel}</td>
                              <td className="py-3 text-right text-zinc-200 tabular-nums">{units}</td>
                              <td className="py-3 text-right text-[#D4AF37] font-semibold tabular-nums">
                                {revenue.toLocaleString('fr-FR')} MAD
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* City Breakdown */}
                <div className="xl:col-span-5 bg-[#121218] border border-white/10 p-6 space-y-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37] block">
                      Géographie Maroc
                    </span>
                    <h3 className="text-lg font-editorial text-white">Ventes par Ville</h3>
                  </div>

                  <div className="space-y-4 pt-2">
                    {cityStats.length === 0 ? (
                      <p className="text-xs font-mono text-zinc-500 py-8 text-center">
                        Aucune vente par ville enregistrée pour le moment.
                      </p>
                    ) : (
                      cityStats.map((c) => {
                        const pct = Math.round((c.revenueMAD / Math.max(1, totalRevenueMAD)) * 100);
                        return (
                          <div key={c.city} className="space-y-1.5 font-mono text-xs">
                            <div className="flex justify-between">
                              <span className="text-white font-sans font-medium">
                                {c.city}{' '}
                                <span className="text-zinc-500 font-mono text-[11px]">({c.ordersCount} cmd)</span>
                              </span>
                              <span className="text-[#D4AF37] tabular-nums">
                                {c.revenueMAD.toLocaleString('fr-FR')} MAD
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-white/5">
                              <div className="h-full bg-[#D4AF37]" style={{ width: `${Math.max(4, pct)}%` }} />
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* SECTION 3: ORDERS MANAGEMENT                               */}
          {/* ========================================================== */}
          {activeSection === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] block mb-1">
                    Suivi & Expéditions
                  </span>
                  <h1 className="text-3xl font-editorial text-white">
                    Gestion des Commandes ({filteredOrders.length})
                  </h1>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="N° suivi, client, ville ou tél..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      className="w-full bg-[#121218] border border-white/15 pl-9 pr-4 py-2 text-xs font-mono text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  {orders.length > 0 && (
                    confirmClearOrders ? (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => {
                            clearAllOrders();
                            setConfirmClearOrders(false);
                            setInspectedOrderId(null);
                          }}
                          className="px-3 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-mono uppercase font-semibold cursor-pointer"
                        >
                          Confirmer Tout Supprimer
                        </button>
                        <button
                          onClick={() => setConfirmClearOrders(false)}
                          className="px-3 py-2 bg-white/10 text-zinc-300 text-xs font-mono cursor-pointer"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmClearOrders(true)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-red-950/30 hover:bg-red-900/50 border border-red-500/30 text-red-200 text-xs font-mono uppercase cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Vider les Commandes</span>
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Status Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {(
                  [
                    { id: 'all', label: `Toutes (${orders.length})` },
                    { id: 'validee', label: 'Validées' },
                    { id: 'atelier', label: 'En Atelier' },
                    { id: 'expediee', label: 'Expédiées' },
                    { id: 'en_livraison', label: 'En Livraison' },
                    { id: 'livree', label: 'Livrées' },
                    { id: 'annulee', label: 'Annulées' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setOrderStatusFilter(tab.id)}
                    className={`px-3.5 py-1.5 text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-colors cursor-pointer border ${
                      orderStatusFilter === tab.id
                        ? 'bg-[#D4AF37] text-black border-[#D4AF37] font-semibold'
                        : 'bg-[#121218] text-zinc-400 hover:text-white border-white/10'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* High-Density Orders Table */}
              <div className="bg-[#121218] border border-white/10 overflow-x-auto">
                {filteredOrders.length === 0 ? (
                  <div className="p-12 text-center space-y-3">
                    <p className="text-sm font-editorial text-white">Aucune commande trouvée</p>
                    <p className="text-xs font-mono text-zinc-500">
                      Modifiez vos critères de recherche ou réinitialisez les filtres.
                    </p>
                    <button
                      onClick={() => {
                        setOrderSearch('');
                        setOrderStatusFilter('all');
                      }}
                      className="px-4 py-2 bg-white/10 text-xs font-mono text-white cursor-pointer"
                    >
                      Réinitialiser les filtres
                    </button>
                  </div>
                ) : (
                  <table className="w-full min-w-[740px] text-left text-xs font-mono">
                    <thead className="border-b border-white/10 text-zinc-400 bg-black/30">
                      <tr>
                        <th className="py-3.5 px-4">Suivi</th>
                        <th className="py-3.5 px-4">Client & Téléphone</th>
                        <th className="py-3.5 px-4">Ville</th>
                        <th className="py-3.5 px-4">Pièces</th>
                        <th className="py-3.5 px-4 text-right">Montant COD</th>
                        <th className="py-3.5 px-4">Progression</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredOrders.map((order) => (
                        <tr key={order.id} className="hover:bg-white/[0.02]">
                          <td className="py-3.5 px-4">
                            <div className="text-[#D4AF37] font-bold">{order.trackingNumber}</div>
                            <div className="text-[10px] text-zinc-500">
                              {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="text-white font-sans font-medium">{order.customer.fullName}</div>
                            <div className="text-[11px] text-zinc-400">{order.customer.phone}</div>
                          </td>
                          <td className="py-3.5 px-4 text-zinc-300">{order.customer.city}</td>
                          <td className="py-3.5 px-4 text-zinc-300 max-w-xs truncate">
                            {order.items.map(i => `${i.product.name} ×${i.quantity}`).join(', ')}
                          </td>
                          <td className="py-3.5 px-4 text-right text-white font-semibold tabular-nums">
                            {order.totalMAD.toLocaleString('fr-FR')} MAD
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={order.status}
                              onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                              className="bg-black/60 border border-white/15 text-xs text-[#D4AF37] px-2.5 py-1.5 focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                            >
                              <option value="validee">Validée</option>
                              <option value="atelier">En Atelier</option>
                              <option value="expediee">Expédiée</option>
                              <option value="en_livraison">En Livraison</option>
                              <option value="livree">Livrée & Réglée</option>
                              <option value="annulee">Annulée</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setInspectedOrderId(order.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white/5 hover:bg-[#D4AF37] hover:text-black border border-white/10 text-[11px] transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Dossier</span>
                              </button>
                              {confirmDeleteOrderId === order.id ? (
                                <button
                                  onClick={() => {
                                    deleteOrder(order.id);
                                    setConfirmDeleteOrderId(null);
                                    if (inspectedOrderId === order.id) setInspectedOrderId(null);
                                  }}
                                  className="px-2 py-1.5 bg-red-600 hover:bg-red-500 text-white text-[11px] font-semibold cursor-pointer"
                                >
                                  Confirmer
                                </button>
                              ) : (
                                <button
                                  onClick={() => setConfirmDeleteOrderId(order.id)}
                                  className="p-1.5 bg-red-950/30 hover:bg-red-900/50 border border-red-500/30 text-red-300 transition-colors cursor-pointer"
                                  title="Supprimer cette commande"
                                  aria-label="Supprimer cette commande"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* SECTION 4: LOGISTICS & MOROCCAN CITIES                     */}
          {/* ========================================================== */}
          {activeSection === 'logistics' && (
            <div className="space-y-6">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] block mb-1">
                  Réseau Coursiers VIP
                </span>
                <h1 className="text-3xl font-editorial text-white">
                  Logistique & Couverture Maroc ({MOROCCAN_CITIES.length} Villes)
                </h1>
                <p className="text-xs font-mono text-zinc-400 mt-1">
                  Livraison offerte automatiquement dès {freeShippingThresholdMAD.toLocaleString('fr-FR')} MAD d'achat.
                </p>
              </div>

              <div className="bg-[#121218] border border-white/10 overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-xs font-mono">
                  <thead className="border-b border-white/10 text-zinc-400 bg-black/30">
                    <tr>
                      <th className="py-3.5 px-4">Ville</th>
                      <th className="py-3.5 px-4">Région Administrative</th>
                      <th className="py-3.5 px-4">Délai Contractuel</th>
                      <th className="py-3.5 px-4 text-right">Tarif Standard</th>
                      <th className="py-3.5 px-4 text-right">Commandes</th>
                      <th className="py-3.5 px-4 text-right">CA Ville</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {MOROCCAN_CITIES.map((city) => {
                      const stat = cityStats.find(s => s.city === city.name);
                      return (
                        <tr key={city.id} className="hover:bg-white/[0.02]">
                          <td className="py-3.5 px-4 text-white font-sans font-medium flex items-center gap-2">
                            <Truck className="w-3.5 h-3.5 text-[#D4AF37]" />
                            <span>{city.name}</span>
                          </td>
                          <td className="py-3.5 px-4 text-zinc-400">{city.region}</td>
                          <td className="py-3.5 px-4 text-zinc-300">{city.estimatedHours}</td>
                          <td className="py-3.5 px-4 text-right text-zinc-200 tabular-nums">
                            {city.deliveryFeeMAD} MAD
                          </td>
                          <td className="py-3.5 px-4 text-right text-white tabular-nums">
                            {stat ? stat.ordersCount : 0}
                          </td>
                          <td className="py-3.5 px-4 text-right text-[#D4AF37] font-semibold tabular-nums">
                            {stat ? `${stat.revenueMAD.toLocaleString('fr-FR')} MAD` : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* SECTION 5: CATALOG & INVENTORY                             */}
          {/* ========================================================== */}
          {activeSection === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] block mb-1">
                    Atelier & Références
                  </span>
                  <h1 className="text-3xl font-editorial text-white">
                    Catalogue & Gestion des Stocks ({filteredProducts.length})
                  </h1>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Nom, référence..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="w-full bg-[#121218] border border-white/15 pl-9 pr-3 py-2 text-xs font-mono text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <select
                    value={productCatFilter}
                    onChange={(e) => setProductCatFilter(e.target.value)}
                    className="w-full sm:w-auto bg-[#121218] border border-white/15 px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                  >
                    <option value="all">Tous les univers</option>
                    <option value="colliers">Colliers &amp; Torques</option>
                    <option value="boucles">Boucles d&apos;Oreille</option>
                    <option value="bracelets">Manchettes &amp; Bracelets</option>
                    <option value="bagues">Bagues Sculptées</option>
                    <option value="parures">Parures d&apos;Apparat</option>
                  </select>
                </div>
              </div>

              {/* Stock Filter Tabs */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  onClick={() => setProductStockFilter('all')}
                  className={`px-3.5 py-1.5 text-xs font-mono uppercase border whitespace-nowrap cursor-pointer ${
                    productStockFilter === 'all'
                      ? 'bg-[#D4AF37] text-black border-[#D4AF37] font-semibold'
                      : 'bg-[#121218] text-zinc-400 border-white/10 hover:text-white'
                  }`}
                >
                  Toutes ({products.length})
                </button>
                <button
                  onClick={() => setProductStockFilter('low')}
                  className={`px-3.5 py-1.5 text-xs font-mono uppercase border whitespace-nowrap cursor-pointer ${
                    productStockFilter === 'low'
                      ? 'bg-amber-500 text-black border-amber-500 font-semibold'
                      : 'bg-[#121218] text-amber-300 border-white/10 hover:border-amber-400/40'
                  }`}
                >
                  Stock Faible ≤ 5 ({lowStockProducts.length})
                </button>
                <button
                  onClick={() => setProductStockFilter('out')}
                  className={`px-3.5 py-1.5 text-xs font-mono uppercase border whitespace-nowrap cursor-pointer ${
                    productStockFilter === 'out'
                      ? 'bg-red-500 text-white border-red-500 font-semibold'
                      : 'bg-[#121218] text-red-300 border-white/10 hover:border-red-400/40'
                  }`}
                >
                  Rupture ({outOfStockCount})
                </button>
              </div>

              {/* Inventory Table */}
              <div className="bg-[#121218] border border-white/10 overflow-x-auto">
                <table className="w-full min-w-[660px] text-left text-xs font-mono">
                  <thead className="border-b border-white/10 text-zinc-400 bg-black/30">
                    <tr>
                      <th className="py-3.5 px-4">Création</th>
                      <th className="py-3.5 px-4">Univers</th>
                      <th className="py-3.5 px-4">Tarif (MAD)</th>
                      <th className="py-3.5 px-4">Stock Atelier</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image}
                              alt={p.name}
                              className="w-10 h-12 object-cover border border-white/10 shrink-0"
                            />
                            <div>
                              <div className="text-white font-serif text-sm font-medium">{p.name}</div>
                              <div className="text-[11px] text-zinc-500">{p.id} · {p.details.origin}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-zinc-300">{p.categoryLabel}</td>
                        <td className="py-3 px-4">
                          {editingPriceId === p.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                value={tempPriceValue}
                                onChange={(e) => setTempPriceValue(Number(e.target.value))}
                                className="w-24 bg-black border border-[#D4AF37] px-2 py-1 text-xs text-white tabular-nums"
                              />
                              <button
                                onClick={() => handleSavePrice(p.id)}
                                className="p-1 bg-[#D4AF37] text-black cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingPriceId(p.id);
                                setTempPriceValue(p.priceMAD);
                              }}
                              className="text-[#D4AF37] font-semibold hover:underline flex items-center gap-1.5 tabular-nums cursor-pointer"
                              title="Modifier le tarif"
                            >
                              <span>{p.priceMAD.toLocaleString('fr-FR')} MAD</span>
                              <Edit3 className="w-3 h-3 text-zinc-500" />
                            </button>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {editingStockId === p.id ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                value={tempStockValue}
                                onChange={(e) => setTempStockValue(Number(e.target.value))}
                                className="w-20 bg-black border border-[#D4AF37] px-2 py-1 text-xs text-white tabular-nums"
                              />
                              <button
                                onClick={() => handleSaveStock(p.id)}
                                className="p-1 bg-[#D4AF37] text-black cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => updateProductStock(p.id, Math.max(0, p.stockCount - 1))}
                                className="w-6 h-6 border border-white/10 hover:border-white/30 text-zinc-300 flex items-center justify-center cursor-pointer"
                              >
                                -
                              </button>
                              <button
                                onClick={() => {
                                  setEditingStockId(p.id);
                                  setTempStockValue(p.stockCount);
                                }}
                                className={`min-w-[68px] text-center tabular-nums cursor-pointer hover:underline ${
                                  p.stockCount === 0
                                    ? 'text-red-400 font-bold'
                                    : p.stockCount <= 5
                                    ? 'text-amber-400 font-bold'
                                    : 'text-zinc-200'
                                }`}
                              >
                                {p.stockCount} u.
                              </button>
                              <button
                                onClick={() => updateProductStock(p.id, p.stockCount + 1)}
                                className="w-6 h-6 border border-white/10 hover:border-white/30 text-zinc-300 flex items-center justify-center cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingProduct(p);
                                setIsProductModalOpen(true);
                              }}
                              className="px-2.5 py-1 bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
                            >
                              Éditer
                            </button>
                            {confirmDeleteProdId === p.id ? (
                              <button
                                onClick={() => {
                                  deleteProduct(p.id);
                                  setConfirmDeleteProdId(null);
                                }}
                                className="px-2.5 py-1 bg-red-600 text-white text-[10px] uppercase cursor-pointer"
                              >
                                Confirmer
                              </button>
                            ) : (
                              <button
                                onClick={() => setConfirmDeleteProdId(p.id)}
                                className="p-1.5 text-zinc-500 hover:text-red-400 cursor-pointer"
                                title="Supprimer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* SECTION 6: PROMO CODES & CAMPAIGNS                         */}
          {/* ========================================================== */}
          {activeSection === 'discounts' && (
            <div className="space-y-8">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] block mb-1">
                  Privilèges & Campagnes
                </span>
                <h1 className="text-3xl font-editorial text-white">
                  Gestion des Codes Privilège ({discountCodes.length})
                </h1>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Create New Promo Code */}
                <form
                  onSubmit={handleCreateDiscount}
                  className="lg:col-span-5 bg-[#121218] border border-white/10 p-6 space-y-4 font-mono text-xs self-start"
                >
                  <h3 className="text-lg font-editorial text-white">Créer un Code Privilège</h3>
                  <div>
                    <label className="text-zinc-400 block mb-1">Code (ex: RAMADAN15) *</label>
                    <input
                      type="text"
                      required
                      placeholder="ATLAS20"
                      value={newCodeStr}
                      onChange={(e) => setNewCodeStr(e.target.value.toUpperCase())}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white uppercase focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-zinc-400 block mb-1">Type de Remise</label>
                      <select
                        value={newCodeType}
                        onChange={(e) => setNewCodeType(e.target.value as any)}
                        className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white cursor-pointer"
                      >
                        <option value="percentage">Pourcentage (%)</option>
                        <option value="fixed">Montant Fixe (MAD)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-zinc-400 block mb-1">
                        Valeur ({newCodeType === 'percentage' ? '%' : 'MAD'}) *
                      </label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={newCodeValue}
                        onChange={(e) => setNewCodeValue(Number(e.target.value))}
                        className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-zinc-400 block mb-1">Montant Minimum (MAD)</label>
                    <input
                      type="number"
                      min={0}
                      value={newCodeMinSpend}
                      onChange={(e) => setNewCodeMinSpend(Number(e.target.value))}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white tabular-nums"
                    />
                  </div>

                  <div>
                    <label className="text-zinc-400 block mb-1">Description (Optionnel)</label>
                    <input
                      type="text"
                      placeholder="Offre spéciale Salon Privé..."
                      value={newCodeDesc}
                      onChange={(e) => setNewCodeDesc(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white font-sans"
                    />
                  </div>

                  {discountFormError && <p className="text-red-400 text-[11px]">{discountFormError}</p>}

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-[#D4AF37] hover:bg-[#AA820A] text-black font-semibold uppercase tracking-wider cursor-pointer"
                  >
                    Activer le Code
                  </button>
                </form>

                {/* Active Discount Codes List */}
                <div className="lg:col-span-7 space-y-4">
                  {discountCodes.map((dc) => {
                    const isActive = dc.active !== false;
                    return (
                      <div
                        key={dc.code}
                        className="p-5 bg-[#121218] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-3">
                            <Tag className="w-4 h-4 text-[#D4AF37]" />
                            <span className="text-base font-bold text-white tracking-wider">{dc.code}</span>
                            <span
                              className={`text-[10px] uppercase px-2 py-0.5 border ${
                                isActive
                                  ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/30'
                                  : 'text-zinc-400 bg-zinc-500/10 border-zinc-500/30'
                              }`}
                            >
                              {isActive ? 'Actif' : 'Suspendu'}
                            </span>
                          </div>
                          <p className="text-zinc-300 font-sans">{dc.description}</p>
                          <div className="text-[11px] text-zinc-500 flex items-center gap-3">
                            <span>
                              Avantage :{' '}
                              <strong className="text-[#D4AF37]">
                                {dc.percentage ? `-${dc.percentage}%` : `-${dc.fixedMAD} MAD`}
                              </strong>
                            </span>
                            <span>·</span>
                            <span>Seuil : {dc.minSpendMAD.toLocaleString('fr-FR')} MAD</span>
                            <span>·</span>
                            <span className="tabular-nums">{dc.usageCount || 0} utilisations</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => toggleDiscountCode(dc.code)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 cursor-pointer"
                          >
                            {isActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                            <span>{isActive ? 'Pause' : 'Activer'}</span>
                          </button>
                          <button
                            onClick={() => deleteDiscountCode(dc.code)}
                            className="p-1.5 text-zinc-500 hover:text-red-400 cursor-pointer"
                            title="Supprimer le code"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* SECTION 7: VIP CUSTOMERS DIRECTORY                         */}
          {/* ========================================================== */}
          {activeSection === 'customers' && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] block mb-1">
                    Cercle Maison Lumière
                  </span>
                  <h1 className="text-3xl font-editorial text-white">
                    Répertoire Clientèle VIP ({customersDirectory.length})
                  </h1>
                </div>
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Rechercher un client, ville..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="w-full bg-[#121218] border border-white/15 pl-9 pr-3 py-2 text-xs font-mono text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="bg-[#121218] border border-white/10 overflow-x-auto">
                {customersDirectory.length === 0 ? (
                  <div className="p-12 text-center space-y-2">
                    <p className="text-sm font-editorial text-white">Aucun client enregistré</p>
                    <p className="text-xs font-mono text-zinc-500">
                      Les fiches clientes apparaîtront automatiquement dès la première commande validée.
                    </p>
                  </div>
                ) : (
                  <table className="w-full min-w-[620px] text-left text-xs font-mono">
                    <thead className="border-b border-white/10 text-zinc-400 bg-black/30">
                      <tr>
                        <th className="py-3.5 px-4">Client</th>
                        <th className="py-3.5 px-4">Ville</th>
                        <th className="py-3.5 px-4">Statut Cercle</th>
                        <th className="py-3.5 px-4 text-right">Commandes</th>
                        <th className="py-3.5 px-4 text-right">Total Dépensé</th>
                        <th className="py-3.5 px-4 text-right">Contact</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {customersDirectory.map((c) => {
                        const tier =
                          c.totalSpentMAD >= 20000
                            ? { label: 'Ambassadeur', tone: 'text-[#D4AF37] border-[#D4AF37]/40 bg-[#D4AF37]/10' }
                            : c.totalSpentMAD >= 8000
                            ? { label: 'Privilège', tone: 'text-amber-200 border-amber-400/30 bg-amber-500/10' }
                            : { label: 'Membre', tone: 'text-zinc-300 border-white/15 bg-white/5' };
                        const cleanPhone = c.phone.replace(/[^0-9]/g, '');

                        return (
                          <tr key={c.phone + c.fullName} className="hover:bg-white/[0.02]">
                            <td className="py-3.5 px-4">
                              <div className="text-white font-sans font-medium text-sm">{c.fullName}</div>
                              <div className="text-[11px] text-zinc-400">{c.phone} · {c.email}</div>
                            </td>
                            <td className="py-3.5 px-4 text-zinc-300">{c.city}</td>
                            <td className="py-3.5 px-4">
                              <span className={`text-[10px] uppercase px-2 py-0.5 border ${tier.tone}`}>
                                {tier.label}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right text-white tabular-nums">{c.ordersCount}</td>
                            <td className="py-3.5 px-4 text-right text-[#D4AF37] font-semibold tabular-nums">
                              {c.totalSpentMAD.toLocaleString('fr-FR')} MAD
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <a
                                href={`https://wa.me/${cleanPhone || '212600000000'}?text=${encodeURIComponent(
                                  `Bonjour ${c.fullName}, la Conciergerie Maison Lumière vous souhaite une excellente journée.`
                                )}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-200 border border-emerald-500/30 text-[11px]"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* SECTION 8: ACTIVITY AUDIT LOG                              */}
          {/* ========================================================== */}
          {activeSection === 'activity' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] block mb-1">
                    Traçabilité Opérationnelle
                  </span>
                  <h1 className="text-3xl font-editorial text-white">Journal d'Activité</h1>
                </div>

                <div className="flex items-center gap-1.5 flex-wrap">
                  {(['all', 'commande', 'catalogue', 'promotion', 'systeme'] as const).map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setLogCategoryFilter(cat)}
                      className={`px-3 py-1.5 text-xs font-mono uppercase border cursor-pointer ${
                        logCategoryFilter === cat
                          ? 'bg-[#D4AF37] text-black border-[#D4AF37] font-semibold'
                          : 'bg-[#121218] text-zinc-400 border-white/10 hover:text-white'
                      }`}
                    >
                      {cat === 'all' ? 'Tout' : cat}
                    </button>
                  ))}
                  {activityLogs.length > 0 && (
                    <button
                      onClick={clearActivityLogs}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono uppercase bg-red-950/30 hover:bg-red-900/50 border border-red-500/30 text-red-200 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Vider</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-[#121218] border border-white/10 divide-y divide-white/5 font-mono text-xs">
                {filteredLogs.length === 0 ? (
                  <div className="p-12 text-center text-zinc-500">
                    Aucune activité enregistrée dans ce journal pour le moment.
                  </div>
                ) : (
                  filteredLogs.map((log) => (
                    <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-start sm:items-center gap-3">
                        <Clock className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5 sm:mt-0" />
                        <div>
                          <span className="text-white font-semibold">{log.action}</span>
                          <span className="text-zinc-500 mx-2">·</span>
                          <span className="text-[#D4AF37]">{log.target}</span>
                          <div className="text-[11px] text-zinc-500 mt-0.5">Par {log.actor}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[10px] uppercase px-2 py-0.5 bg-white/5 border border-white/10 text-zinc-300">
                          {log.category}
                        </span>
                        <span className="text-zinc-400 tabular-nums">{log.timestamp}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ========================================================== */}
          {/* SECTION 9: SYSTEM SETTINGS                                 */}
          {/* ========================================================== */}
          {activeSection === 'settings' && (
            <div className="space-y-6 max-w-3xl">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#D4AF37] block mb-1">
                    Configuration Boutique &amp; Accès
                  </span>
                  <h1 className="text-3xl font-editorial text-white">Paramètres Maison</h1>
                </div>

                <button
                  onClick={logoutAdmin}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-red-950/30 hover:bg-red-900/50 border border-red-500/30 text-red-200 text-xs font-mono uppercase tracking-wider cursor-pointer self-start"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Verrouiller la Session</span>
                </button>
              </div>

              {/* Admin Account Profile */}
              <div className="bg-[#121218] border border-white/10 p-6 space-y-4 font-mono text-xs">
                <div className="flex items-center gap-2 text-white font-sans text-base font-medium">
                  <User className="w-4 h-4 text-[#D4AF37]" />
                  <span>Compte Administrateur</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      Nom Complet
                    </label>
                    <input
                      type="text"
                      value={adminNameInput}
                      onChange={(e) => setAdminNameInput(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white font-sans focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      Adresse E-mail
                    </label>
                    <input
                      type="email"
                      value={adminEmailInput}
                      onChange={(e) => setAdminEmailInput(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      Fonction / Titre
                    </label>
                    <input
                      type="text"
                      value={adminRoleInput}
                      onChange={(e) => setAdminRoleInput(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white font-sans focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    onClick={() =>
                      updateAdminProfile({
                        fullName: adminNameInput,
                        email: adminEmailInput,
                        role: adminRoleInput,
                      })
                    }
                    className="px-4 py-2 bg-[#D4AF37] hover:bg-[#AA820A] text-black font-semibold uppercase cursor-pointer"
                  >
                    Mettre à jour le Profil
                  </button>
                </div>
              </div>

              {/* Admin Password Change */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setPasswordFormError(null);
                  if (newPasswordInput !== confirmNewPasswordInput) {
                    setPasswordFormError('Les nouveaux mots de passe ne correspondent pas.');
                    return;
                  }
                  const res = changeAdminPassword(currentPasswordInput, newPasswordInput);
                  if (!res.success) {
                    setPasswordFormError(res.message);
                    return;
                  }
                  setCurrentPasswordInput('');
                  setNewPasswordInput('');
                  setConfirmNewPasswordInput('');
                }}
                className="bg-[#121218] border border-white/10 p-6 space-y-4 font-mono text-xs"
              >
                <div className="flex items-center gap-2 text-white font-sans text-base font-medium">
                  <Lock className="w-4 h-4 text-[#D4AF37]" />
                  <span>Sécurité &amp; Mot de Passe</span>
                </div>

                {passwordFormError && (
                  <div className="p-3 bg-red-950/40 border border-red-500/40 text-red-200 font-sans">
                    {passwordFormError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      Mot de passe actuel
                    </label>
                    <input
                      type="password"
                      required
                      value={currentPasswordInput}
                      onChange={(e) => setCurrentPasswordInput(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      Nouveau mot de passe
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPasswordInput}
                      onChange={(e) => setNewPasswordInput(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      Confirmer
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={confirmNewPasswordInput}
                      onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-white/10 hover:bg-[#D4AF37] hover:text-black text-white font-semibold uppercase transition-colors cursor-pointer"
                  >
                    Modifier le Mot de Passe
                  </button>
                </div>
              </form>

              {/* Authorized Admin Accounts & Add Admin Account */}
              <div className="bg-[#121218] border border-white/10 p-6 space-y-5 font-mono text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-white font-sans text-base font-medium">
                    <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                    <span>Comptes Administrateurs Autorisés</span>
                  </div>
                  <span className="px-2.5 py-0.5 bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] text-[10px] uppercase tracking-wider">
                    {adminAccounts.length} {adminAccounts.length > 1 ? 'Comptes' : 'Compte'}
                  </span>
                </div>

                {/* Accounts List */}
                <div className="space-y-2.5">
                  {adminAccounts.map((acc) => {
                    const isCurrent = acc.id === adminAccount.id;
                    return (
                      <div
                        key={acc.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 bg-black/40 border border-white/10"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-sans text-sm font-medium text-white truncate">
                              {acc.fullName}
                            </span>
                            {acc.isPrimary && (
                              <span className="px-2 py-0.5 bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-[10px] uppercase tracking-wider">
                                Principal
                              </span>
                            )}
                            {isCurrent && (
                              <span className="px-2 py-0.5 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-[10px] uppercase tracking-wider">
                                Actif
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-zinc-400 truncate">
                            {acc.role} · <span className="text-zinc-300">{acc.email}</span>
                          </div>
                        </div>

                        {!acc.isPrimary && !isCurrent && (
                          <button
                            type="button"
                            onClick={() => removeAdminAccount(acc.id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-950/30 hover:bg-red-900/50 border border-red-500/30 text-red-200 text-[11px] uppercase cursor-pointer self-start sm:self-auto shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Retirer</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add Admin Form */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setAddAdminError(null);
                    if (addAdminPassword !== addAdminConfirmPassword) {
                      setAddAdminError('Les mots de passe ne correspondent pas.');
                      return;
                    }
                    const res = addAdminAccount({
                      fullName: addAdminName,
                      email: addAdminEmail,
                      role: addAdminRole,
                      password: addAdminPassword,
                    });
                    if (!res.success) {
                      setAddAdminError(res.message);
                      return;
                    }
                    setAddAdminName('');
                    setAddAdminRole('Administrateur Maison');
                    setAddAdminEmail('');
                    setAddAdminPassword('');
                    setAddAdminConfirmPassword('');
                  }}
                  className="pt-4 border-t border-white/10 space-y-4"
                >
                  <div className="flex items-center gap-2 text-zinc-200 font-sans text-sm font-medium">
                    <UserPlus className="w-4 h-4 text-[#D4AF37]" />
                    <span>Ajouter un Nouveau Compte Administrateur</span>
                  </div>

                  {addAdminError && (
                    <div className="p-3 bg-red-950/40 border border-red-500/40 text-red-200 font-sans">
                      {addAdminError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                        Nom Complet
                      </label>
                      <input
                        type="text"
                        required
                        value={addAdminName}
                        onChange={(e) => setAddAdminName(e.target.value)}
                        placeholder="Ex: Nadia El Fassi"
                        className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white font-sans focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                        Fonction / Rôle
                      </label>
                      <input
                        type="text"
                        required
                        value={addAdminRole}
                        onChange={(e) => setAddAdminRole(e.target.value)}
                        placeholder="Responsable Atelier"
                        className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white font-sans focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                        Adresse E-mail de Connexion
                      </label>
                      <input
                        type="email"
                        required
                        value={addAdminEmail}
                        onChange={(e) => setAddAdminEmail(e.target.value)}
                        placeholder="atelier@lumiere.ma"
                        className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                        Mot de Passe (min. 6 car.)
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={addAdminPassword}
                        onChange={(e) => setAddAdminPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                        Confirmer le Mot de Passe
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={addAdminConfirmPassword}
                        onChange={(e) => setAddAdminConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#D4AF37] hover:bg-[#AA820A] text-black font-semibold uppercase cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Ajouter le Compte Admin</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Business Contact & WhatsApp Settings */}
              <div className="bg-[#121218] border border-white/10 p-6 space-y-4 font-mono text-xs">
                <div className="flex items-center gap-2 text-white font-sans text-base font-medium">
                  <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
                  <span>Coordonnées Boutique &amp; WhatsApp Business</span>
                </div>
                <p className="text-zinc-400 font-sans leading-relaxed">
                  Configurez votre numéro WhatsApp officiel et vos coordonnées publiques utilisés sur les boutons de commande, suivi et conciergerie.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      Nom de la Boutique
                    </label>
                    <input
                      type="text"
                      value={bizBrandInput}
                      onChange={(e) => setBizBrandInput(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white font-sans focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      N° WhatsApp (sans +, ex: 212661204080)
                    </label>
                    <input
                      type="text"
                      value={bizWhatsappInput}
                      onChange={(e) => setBizWhatsappInput(e.target.value)}
                      placeholder="212661204080"
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      Téléphone Affiché
                    </label>
                    <input
                      type="text"
                      value={bizPhoneInput}
                      onChange={(e) => setBizPhoneInput(e.target.value)}
                      placeholder="+212 6 61 20 40 80"
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      E-mail Conciergerie
                    </label>
                    <input
                      type="email"
                      value={bizEmailInput}
                      onChange={(e) => setBizEmailInput(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-zinc-400 uppercase mb-1.5">
                      Instagram Officiel
                    </label>
                    <input
                      type="text"
                      value={bizInstaInput}
                      onChange={(e) => setBizInstaInput(e.target.value)}
                      placeholder="@lumierestore.ma"
                      className="w-full bg-black/50 border border-white/15 px-3 py-2 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      updateBusinessSettings({
                        brandName: bizBrandInput,
                        whatsappNumber: bizWhatsappInput,
                        displayPhone: bizPhoneInput,
                        contactEmail: bizEmailInput,
                        instagramHandle: bizInstaInput,
                      })
                    }
                    className="px-4 py-2 bg-[#D4AF37] hover:bg-[#AA820A] text-black font-semibold uppercase cursor-pointer"
                  >
                    Enregistrer les Coordonnées
                  </button>
                </div>
              </div>

              {/* Free Shipping Threshold */}
              <div className="bg-[#121218] border border-white/10 p-6 space-y-4 font-mono text-xs">
                <div className="flex items-center gap-2 text-white font-sans text-base font-medium">
                  <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
                  <span>Seuil de Livraison Offerte au Maroc</span>
                </div>
                <p className="text-zinc-400 font-sans leading-relaxed">
                  Définit le montant minimum du panier (en MAD) à partir duquel les frais de coursier sont offerts. Cette modification met à jour immédiatement la jauge du panier client.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={shippingInput}
                    onChange={(e) => setShippingInput(Number(e.target.value))}
                    className="w-32 sm:w-40 bg-black/50 border border-white/15 px-3 py-2 text-white tabular-nums focus:outline-none focus:border-[#D4AF37]"
                  />
                  <span className="text-zinc-400">MAD</span>
                  <button
                    onClick={() => setFreeShippingThresholdMAD(shippingInput)}
                    className="px-4 py-2 bg-[#D4AF37] hover:bg-[#AA820A] text-black font-semibold uppercase cursor-pointer"
                  >
                    Enregistrer
                  </button>
                </div>
              </div>

              {/* Backup & Reset */}
              <div className="bg-[#121218] border border-white/10 p-6 space-y-4 font-mono text-xs">
                <div className="flex items-center gap-2 text-white font-sans text-base font-medium">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  <span>Sauvegarde &amp; Réinitialisation</span>
                </div>
                <p className="text-zinc-400 font-sans leading-relaxed">
                  Toutes les modifications (produits, commandes, codes promo, journaux) sont enregistrées localement dans votre navigateur. Vous pouvez exporter une sauvegarde JSON ou restaurer les paramètres initiaux.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    onClick={handleExportJSONBackup}
                    className="flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/15 text-white uppercase cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Exporter Sauvegarde JSON</span>
                  </button>

                  {confirmReset ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          resetToDefaultData();
                          setShippingInput(1500);
                          setConfirmReset(false);
                        }}
                        className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white uppercase font-semibold cursor-pointer"
                      >
                        Confirmer la Réinitialisation
                      </button>
                      <button
                        onClick={() => setConfirmReset(false)}
                        className="px-3 py-2.5 bg-white/10 text-zinc-300 cursor-pointer"
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmReset(true)}
                      className="flex items-center gap-2 px-4 py-2.5 bg-amber-950/30 hover:bg-amber-900/40 border border-amber-500/30 text-amber-200 uppercase cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Réinitialiser les Données</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Product Create / Edit Modal */}
      <ProductEditorModal
        isOpen={isProductModalOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSaveNew={addNewProduct}
        onSaveEdit={updateProduct}
      />

      {/* Order Detail Inspector Modal */}
      <OrderInspectorModal
        order={inspectedOrder}
        onClose={() => setInspectedOrderId(null)}
        onUpdateStatus={updateOrderStatus}
      />
    </div>
  );
};
