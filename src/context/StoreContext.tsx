import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { Product, CartItem, Order, ProductVariant, DiscountCode, ActivityLog, AdminAccount, BusinessSettings } from '../types';
import { INITIAL_PRODUCTS, DISCOUNT_CODES } from '../data/products';
import { MOROCCAN_CITIES, FREE_SHIPPING_THRESHOLD_MAD } from '../data/moroccanCities';

interface Toast {
  id: string;
  type: 'success' | 'info' | 'error';
  message: string;
}

interface StoreContextType {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  orders: Order[];
  discountCodes: DiscountCode[];
  activityLogs: ActivityLog[];
  freeShippingThresholdMAD: number;
  activePage: string;
  selectedProductId: string | null;
  activeCollectionCategory: string | null;
  appliedDiscount: { code: string; amountMAD: number; description: string } | null;
  selectedCityId: string;
  isCartOpen: boolean;
  toasts: Toast[];
  adminAccount: AdminAccount;
  adminAccounts: AdminAccount[];
  isAdminAuthenticated: boolean;
  businessSettings: BusinessSettings;
  shopSearchQuery: string;
  shopOnlyWishlist: boolean;
  selectedTrackingNumber: string | null;

  // Actions
  navigateTo: (page: string, productId?: string, collectionCat?: string) => void;
  setShopSearchQuery: (q: string) => void;
  setShopOnlyWishlist: (val: boolean) => void;
  setSelectedTrackingNumber: (num: string | null) => void;
  addToCart: (product: Product, variant?: ProductVariant, quantity?: number) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, newQty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  applyDiscountCode: (code: string) => { success: boolean; message: string };
  removeDiscountCode: () => void;
  setSelectedCityId: (cityId: string) => void;
  setIsCartOpen: (open: boolean) => void;
  placeOrder: (customerData: {
    fullName: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    notes?: string;
  }) => Order;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  updateProductStock: (productId: string, newStock: number) => void;
  updateProductPrice: (productId: string, newPriceMAD: number) => void;
  updateProduct: (product: Product) => void;
  addNewProduct: (newProduct: Product) => void;
  deleteProduct: (productId: string) => void;
  addDiscountCode: (code: DiscountCode) => { success: boolean; message: string };
  toggleDiscountCode: (codeStr: string) => void;
  deleteDiscountCode: (codeStr: string) => void;
  setFreeShippingThresholdMAD: (amount: number) => void;
  resetToDefaultData: () => void;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  removeToast: (id: string) => void;
  loginAdmin: (email: string, password: string) => { success: boolean; message: string };
  logoutAdmin: () => void;
  addAdminAccount: (payload: {
    fullName: string;
    email: string;
    role: string;
    password: string;
  }) => { success: boolean; message: string };
  removeAdminAccount: (id: string) => { success: boolean; message: string };
  updateAdminProfile: (payload: {
    fullName: string;
    email: string;
    role: string;
  }) => { success: boolean; message: string };
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string
  ) => { success: boolean; message: string };
  updateBusinessSettings: (settings: BusinessSettings) => { success: boolean; message: string };

  // Computations
  cartSubtotalMAD: number;
  cartShippingFeeMAD: number;
  cartDiscountMAD: number;
  cartTotalMAD: number;
  cartCount: number;
}

const DEFAULT_ADMIN_ACCOUNT: AdminAccount = {
  id: 'adm-direction-01',
  fullName: 'Salma El Mansouri',
  email: 'admin@lumiere.ma',
  role: 'Directrice Maison & Orfèvrerie',
  password: 'Lumiere2026!',
  createdAt: '2026-01-15T09:00:00.000Z',
  isPrimary: true,
};

const DEFAULT_BUSINESS_SETTINGS: BusinessSettings = {
  brandName: 'LUMIÈRE STORE',
  whatsappNumber: '212661204080',
  displayPhone: '+212 6 61 20 40 80',
  contactEmail: 'conciergerie@lumiere.ma',
  instagramHandle: '@lumierestore.ma',
};

const parseInitialRoute = (): {
  page: string;
  productId: string | null;
  category: string | null;
  trackingNumber: string | null;
} => {
  try {
    const rawHash = window.location.hash.replace(/^#\/?/, '');
    if (!rawHash) return { page: 'accueil', productId: 'lum-bij-01', category: null, trackingNumber: null };
    const [seg0, seg1] = rawHash.split('/').filter(Boolean);
    if (seg0 === 'boutique') return { page: 'boutique', productId: null, category: seg1 || null, trackingNumber: null };
    if (seg0 === 'collections') return { page: 'collections', productId: null, category: null, trackingNumber: null };
    if (seg0 === 'bijou' && seg1) return { page: 'fiche_produit', productId: seg1, category: null, trackingNumber: null };
    if (seg0 === 'checkout' || seg0 === 'panier') return { page: 'checkout', productId: null, category: null, trackingNumber: null };
    if (seg0 === 'suivi') return { page: 'suivi', productId: null, category: null, trackingNumber: seg1 || null };
    if (seg0 === 'maison') return { page: 'a_propos', productId: null, category: null, trackingNumber: null };
    if (seg0 === 'conciergerie' || seg0 === 'contact') return { page: 'contact', productId: null, category: null, trackingNumber: null };
    if (seg0 === 'admin') return { page: 'admin', productId: null, category: null, trackingNumber: null };
    return { page: 'accueil', productId: 'lum-bij-01', category: null, trackingNumber: null };
  } catch {
    return { page: 'accueil', productId: 'lum-bij-01', category: null, trackingNumber: null };
  }
};

const buildHashForRoute = (page: string, productId?: string | null, category?: string | null): string => {
  switch (page) {
    case 'boutique':
      return category && category !== 'all' ? `#/boutique/${encodeURIComponent(category)}` : '#/boutique';
    case 'collections':
      return '#/collections';
    case 'fiche_produit':
      return `#/bijou/${encodeURIComponent(productId || 'lum-bij-01')}`;
    case 'checkout':
      return '#/checkout';
    case 'suivi':
      return '#/suivi';
    case 'a_propos':
      return '#/maison';
    case 'contact':
      return '#/conciergerie';
    case 'admin':
      return '#/admin';
    default:
      return '#/';
  }
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const INITIAL_DISCOUNT_CODES: DiscountCode[] = DISCOUNT_CODES.map((c, idx) => ({
  ...c,
  active: true,
  usageCount: idx === 0 ? 24 : idx === 1 ? 14 : 9,
}));

const DEMO_ORDERS: Order[] = [
  {
    id: 'ord-01',
    trackingNumber: 'LUM-84912',
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    customer: {
      fullName: 'Kenza Benjelloun',
      phone: '+212 6 61 24 88 90',
      email: 'kenza.b@luxuryliving.ma',
      city: 'Casablanca',
      address: 'Résidence Les Palmiers, Bd d’Anfa, Gauthier',
      notes: 'Déposer à la conciergerie privée'
    },
    items: [
      {
        id: 'lum-bij-01-v-or24k',
        product: INITIAL_PRODUCTS[0],
        selectedVariant: INITIAL_PRODUCTS[0].variants[0],
        quantity: 1
      },
      {
        id: 'lum-bij-03-v-oeil-tigre',
        product: INITIAL_PRODUCTS[2],
        selectedVariant: INITIAL_PRODUCTS[2].variants[0],
        quantity: 1
      }
    ],
    subtotalMAD: 2830,
    shippingFeeMAD: 0,
    discountMAD: 283,
    discountCode: 'LUMIERE10',
    totalMAD: 2547,
    paymentMethod: 'cash_on_delivery',
    status: 'en_livraison',
    timeline: [
      { status: 'validee', title: 'Commande confirmée', description: 'Commande acceptée par la conciergerie Lumière', timestamp: 'Hier, 10:15', completed: true },
      { status: 'atelier', title: 'Préparation en atelier', description: 'Polissage miroir et écrin velours cacheté à la cire', timestamp: 'Hier, 15:30', completed: true },
      { status: 'expediee', title: 'Remise au coursier VIP', description: 'Coffret scellé et pris en charge', timestamp: 'Ce matin, 08:45', completed: true },
      { status: 'en_livraison', title: 'En cours de livraison', description: 'Le coursier est en route vers Bd d’Anfa', timestamp: 'Ce matin, 11:20', completed: true },
      { status: 'livree', title: 'Livraison finale', description: 'Signature et remise en main propre', timestamp: 'Estimé vers 14:00', completed: false }
    ]
  },
  {
    id: 'ord-02',
    trackingNumber: 'LUM-92305',
    createdAt: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    customer: {
      fullName: 'Mehdi El Alami',
      phone: '+212 6 62 10 33 44',
      email: 'm.elalami@prestige.ma',
      city: 'Rabat - Salé',
      address: 'Avenue Mohammed VI, Souissi, Rabat',
      notes: 'Coffret cadeau avec mot personnalisé'
    },
    items: [
      {
        id: 'lum-bij-09-v-parure-or',
        product: INITIAL_PRODUCTS[8],
        selectedVariant: INITIAL_PRODUCTS[8].variants[0],
        quantity: 1
      }
    ],
    subtotalMAD: 2590,
    shippingFeeMAD: 0,
    discountMAD: 389,
    discountCode: 'VIP2026',
    totalMAD: 2201,
    paymentMethod: 'cash_on_delivery',
    status: 'atelier',
    timeline: [
      { status: 'validee', title: 'Commande confirmée', description: 'Vérification du maître orfèvre', timestamp: 'Hier, 22:30', completed: true },
      { status: 'atelier', title: 'Préparation en atelier', description: 'Contrôle du sertissage cauri et finitions or 24k', timestamp: 'Ce matin, 09:00', completed: true },
      { status: 'expediee', title: 'Expédition Express Rabat', description: 'En attente de prise en charge', timestamp: 'Aujourd’hui', completed: false },
      { status: 'en_livraison', title: 'En cours de livraison', description: 'Livraison sécurisée', timestamp: 'Demain', completed: false },
      { status: 'livree', title: 'Remise au destinataire', description: 'Paiement à la livraison', timestamp: 'Demain', completed: false }
    ]
  },
  {
    id: 'ord-03',
    trackingNumber: 'LUM-77410',
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    customer: {
      fullName: 'Salma Tazi',
      phone: '+212 6 60 98 11 22',
      email: 'salma.tazi@atelier-marrakech.ma',
      city: 'Marrakech',
      address: 'Villa Noor, Circuit de la Palmeraie, Marrakech',
      notes: 'Écrin cadeau doré souhaité'
    },
    items: [
      {
        id: 'lum-bij-02-v-m-ajust',
        product: INITIAL_PRODUCTS[1],
        selectedVariant: INITIAL_PRODUCTS[1].variants[0],
        quantity: 2
      },
      {
        id: 'lum-bij-04-v-ondes-or',
        product: INITIAL_PRODUCTS[3],
        selectedVariant: INITIAL_PRODUCTS[3].variants[0],
        quantity: 1
      }
    ],
    subtotalMAD: 4050,
    shippingFeeMAD: 0,
    discountMAD: 608,
    discountCode: 'VIP2026',
    totalMAD: 3442,
    paymentMethod: 'cash_on_delivery',
    status: 'expediee',
    timeline: [
      { status: 'validee', title: 'Commande confirmée', description: 'Validée par la conciergerie', timestamp: 'Il y a 2 jours', completed: true },
      { status: 'atelier', title: 'Préparation en atelier', description: 'Pochon velours et coffret scellé', timestamp: 'Hier, 14:00', completed: true },
      { status: 'expediee', title: 'Expédition Express Marrakech', description: 'Colis en transit sécurisé', timestamp: 'Ce matin, 07:30', completed: true },
      { status: 'en_livraison', title: 'En cours de livraison', description: 'Arrivée prévue dans la journée', timestamp: 'Aujourd’hui', completed: false },
      { status: 'livree', title: 'Livraison finale', description: 'Paiement à la livraison', timestamp: 'À venir', completed: false }
    ]
  },
  {
    id: 'ord-04',
    trackingNumber: 'LUM-65109',
    createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
    customer: {
      fullName: 'Inès Chraïbi',
      phone: '+212 6 61 45 77 09',
      email: 'i.chraibi@finance-casa.ma',
      city: 'Casablanca',
      address: 'Villa 14, Rue des Iris, Californie, Casablanca',
      notes: 'Remise en main propre uniquement'
    },
    items: [
      {
        id: 'lum-bij-10-v-par-oc-std',
        product: INITIAL_PRODUCTS[9],
        selectedVariant: INITIAL_PRODUCTS[9].variants[0],
        quantity: 2
      },
      {
        id: 'lum-bij-05-v-inf-or',
        product: INITIAL_PRODUCTS[4],
        selectedVariant: INITIAL_PRODUCTS[4].variants[0],
        quantity: 1
      }
    ],
    subtotalMAD: 5750,
    shippingFeeMAD: 0,
    discountMAD: 0,
    totalMAD: 5750,
    paymentMethod: 'cash_on_delivery',
    status: 'livree',
    timeline: [
      { status: 'validee', title: 'Commande confirmée', description: 'Validation direction joaillerie', timestamp: 'Il y a 4 jours', completed: true },
      { status: 'atelier', title: 'Préparation en atelier', description: 'Certificat d’authenticité & écrin velours', timestamp: 'Il y a 3 jours', completed: true },
      { status: 'expediee', title: 'Coursier privé', description: 'Prise en charge sécurisée', timestamp: 'Il y a 3 jours', completed: true },
      { status: 'en_livraison', title: 'En cours de livraison', description: 'Arrivée Californie', timestamp: 'Il y a 2 jours', completed: true },
      { status: 'livree', title: 'Livraison finale', description: 'Remise et règlement validés', timestamp: 'Il y a 2 jours', completed: true }
    ]
  },
  {
    id: 'ord-05',
    trackingNumber: 'LUM-58920',
    createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    customer: {
      fullName: 'Nadia Berrada',
      phone: '+212 6 63 82 19 50',
      email: 'n.berrada@tanger-arch.ma',
      city: 'Tanger',
      address: 'Boulevard Pasteur, Plateau Marshan, Tanger'
    },
    items: [
      {
        id: 'lum-bij-24-v-trio-velours',
        product: INITIAL_PRODUCTS[23],
        selectedVariant: INITIAL_PRODUCTS[23].variants[0],
        quantity: 1
      },
      {
        id: 'lum-bij-08-v-email-rouge',
        product: INITIAL_PRODUCTS[7],
        selectedVariant: INITIAL_PRODUCTS[7].variants[0],
        quantity: 1
      }
    ],
    subtotalMAD: 3240,
    shippingFeeMAD: 0,
    discountMAD: 324,
    discountCode: 'LUMIERE10',
    totalMAD: 2916,
    paymentMethod: 'cash_on_delivery',
    status: 'livree',
    timeline: [
      { status: 'validee', title: 'Commande confirmée', description: 'Enregistrée avec succès', timestamp: 'Il y a 5 jours', completed: true },
      { status: 'atelier', title: 'Préparation en atelier', description: 'Contrôle émail & dorure', timestamp: 'Il y a 4 jours', completed: true },
      { status: 'expediee', title: 'Expédition Express Tanger', description: 'Prise en charge', timestamp: 'Il y a 4 jours', completed: true },
      { status: 'en_livraison', title: 'En cours de livraison', description: 'Coursier Tanger', timestamp: 'Il y a 3 jours', completed: true },
      { status: 'livree', title: 'Livraison finale', description: 'Livrée et réglée', timestamp: 'Il y a 3 jours', completed: true }
    ]
  },
  {
    id: 'ord-06',
    trackingNumber: 'LUM-49831',
    createdAt: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(),
    customer: {
      fullName: 'Yasmine Kettani',
      phone: '+212 6 64 19 04 33',
      email: 'y.kettani@riad-fes.ma',
      city: 'Fès',
      address: 'Route d’Immouzzer, Montfleuri, Fès'
    },
    items: [
      {
        id: 'lum-bij-06-v-ear-paire',
        product: INITIAL_PRODUCTS[5],
        selectedVariant: INITIAL_PRODUCTS[5]?.variants[2] || INITIAL_PRODUCTS[5]?.variants[0],
        quantity: 1
      },
      {
        id: 'lum-bij-07-v-tri-moyen',
        product: INITIAL_PRODUCTS[6],
        selectedVariant: INITIAL_PRODUCTS[6].variants[0],
        quantity: 1
      }
    ],
    subtotalMAD: 2300,
    shippingFeeMAD: 0,
    discountMAD: 200,
    discountCode: 'BIENVENUE',
    totalMAD: 2100,
    paymentMethod: 'cash_on_delivery',
    status: 'validee',
    timeline: [
      { status: 'validee', title: 'Commande confirmée', description: 'Commande validée en attente de préparation', timestamp: 'Il y a 1 heure', completed: true },
      { status: 'atelier', title: 'Préparation en atelier', description: 'En file d’attente atelier', timestamp: 'En cours', completed: false },
      { status: 'expediee', title: 'Expédition Express Fès', description: 'À venir', timestamp: 'À venir', completed: false },
      { status: 'en_livraison', title: 'En cours de livraison', description: 'À venir', timestamp: 'À venir', completed: false },
      { status: 'livree', title: 'Livraison finale', description: 'Paiement à la livraison', timestamp: 'À venir', completed: false }
    ]
  }
];

const INITIAL_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    timestamp: 'Aujourd’hui · 11:20',
    actor: 'Coursier VIP #04',
    action: 'Expédition en cours de livraison',
    target: 'LUM-84912 (Casablanca)',
    category: 'commande'
  },
  {
    id: 'log-2',
    timestamp: 'Aujourd’hui · 09:00',
    actor: 'Atelier Orfèvrerie',
    action: 'Contrôle dorure Or 24k & Cauri',
    target: 'LUM-92305 (Parure Souveraine)',
    category: 'commande'
  },
  {
    id: 'log-3',
    timestamp: 'Hier · 17:45',
    actor: 'Direction Maison',
    action: 'Alerte stock critique détectée',
    target: 'Manchette Royale Brossée (3 restants)',
    category: 'catalogue'
  },
  {
    id: 'log-4',
    timestamp: 'Hier · 14:10',
    actor: 'Conciergerie VIP',
    action: 'Activation privilège joaillerie',
    target: 'Code VIP2026 (-15%)',
    category: 'promotion'
  }
];

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const safeParseArray = <T,>(key: string, fallback: T[], validator?: (item: T) => boolean): T[] => {
    try {
      const saved = localStorage.getItem(key);
      if (!saved) return fallback;
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return fallback;
      if (validator) {
        const filtered = parsed.filter(validator);
        return filtered.length > 0 || parsed.length === 0 ? filtered : fallback;
      }
      return parsed;
    } catch {
      return fallback;
    }
  };

  const [products, setProducts] = useState<Product[]>(() => {
    const loaded = safeParseArray<Product>(
      'lumiere_jewelry_products_v1',
      INITIAL_PRODUCTS,
      (p) => Boolean(p && p.id && p.name && typeof p.priceMAD === 'number' && Array.isArray(p.variants) && p.variants.length > 0 && Array.isArray(p.galleryImages))
    );
    return loaded.length > 0 ? loaded : INITIAL_PRODUCTS;
  });

  const [cart, setCart] = useState<CartItem[]>(() =>
    safeParseArray<CartItem>(
      'lumiere_jewelry_cart_v1',
      [],
      (c) => Boolean(c && c.id && c.product && c.selectedVariant && typeof c.quantity === 'number')
    )
  );

  const [wishlist, setWishlist] = useState<string[]>(() =>
    safeParseArray<string>('lumiere_jewelry_wishlist_v1', ['lum-bij-01', 'lum-bij-02'], (w) => typeof w === 'string')
  );

  const [orders, setOrders] = useState<Order[]>(() =>
    safeParseArray<Order>(
      'lumiere_jewelry_orders_v1',
      DEMO_ORDERS,
      (o) => Boolean(o && o.id && o.trackingNumber && o.customer && Array.isArray(o.items) && o.items.every(it => it && it.product && it.selectedVariant))
    )
  );

  const [discountCodes, setDiscountCodes] = useState<DiscountCode[]>(() =>
    safeParseArray<DiscountCode>('lumiere_jewelry_discounts_v1', INITIAL_DISCOUNT_CODES, (d) => Boolean(d && d.code))
  );

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() =>
    safeParseArray<ActivityLog>('lumiere_jewelry_logs_v1', INITIAL_LOGS, (l) => Boolean(l && l.id))
  );

  const [freeShippingThresholdMAD, setFreeShippingThresholdMADState] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('lumiere_shipping_threshold_v1');
      const num = saved ? Number(saved) : FREE_SHIPPING_THRESHOLD_MAD;
      return Number.isFinite(num) && num >= 0 ? num : FREE_SHIPPING_THRESHOLD_MAD;
    } catch {
      return FREE_SHIPPING_THRESHOLD_MAD;
    }
  });

  const [adminAccounts, setAdminAccounts] = useState<AdminAccount[]>(() => {
    try {
      const savedList = localStorage.getItem('lumiere_admin_accounts_v1');
      if (savedList) {
        const parsed = JSON.parse(savedList);
        if (
          Array.isArray(parsed) &&
          parsed.length > 0 &&
          parsed.every(
            (a) =>
              a &&
              typeof a.id === 'string' &&
              typeof a.email === 'string' &&
              typeof a.password === 'string' &&
              typeof a.fullName === 'string'
          )
        ) {
          const hasPrimary = parsed.some((a) => a.isPrimary);
          return hasPrimary
            ? parsed
            : parsed.map((a, idx) => (idx === 0 ? { ...a, isPrimary: true } : a));
        }
      }
      // Migration fallback from legacy single-account storage
      const legacySaved = localStorage.getItem('lumiere_admin_account_v1');
      if (legacySaved) {
        const parsedLegacy = JSON.parse(legacySaved);
        if (
          parsedLegacy &&
          typeof parsedLegacy.email === 'string' &&
          typeof parsedLegacy.password === 'string' &&
          typeof parsedLegacy.fullName === 'string'
        ) {
          return [{ ...parsedLegacy, isPrimary: true }];
        }
      }
      return [DEFAULT_ADMIN_ACCOUNT];
    } catch {
      return [DEFAULT_ADMIN_ACCOUNT];
    }
  });

  const [currentAdminId, setCurrentAdminId] = useState<string>(() => {
    try {
      return localStorage.getItem('lumiere_admin_session_id_v1') || DEFAULT_ADMIN_ACCOUNT.id;
    } catch {
      return DEFAULT_ADMIN_ACCOUNT.id;
    }
  });

  const adminAccount = useMemo(
    () => adminAccounts.find((a) => a.id === currentAdminId) || adminAccounts[0] || DEFAULT_ADMIN_ACCOUNT,
    [adminAccounts, currentAdminId]
  );

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return localStorage.getItem('lumiere_admin_session_v1') === 'active';
    } catch {
      return false;
    }
  });

  const [businessSettings, setBusinessSettings] = useState<BusinessSettings>(() => {
    try {
      const saved = localStorage.getItem('lumiere_business_settings_v1');
      if (!saved) return DEFAULT_BUSINESS_SETTINGS;
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed.whatsappNumber === 'string' && typeof parsed.brandName === 'string') {
        return { ...DEFAULT_BUSINESS_SETTINGS, ...parsed };
      }
      return DEFAULT_BUSINESS_SETTINGS;
    } catch {
      return DEFAULT_BUSINESS_SETTINGS;
    }
  });

  const initialRoute = parseInitialRoute();
  const [activePage, setActivePage] = useState<string>(initialRoute.page);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(initialRoute.productId || 'lum-bij-01');
  const [activeCollectionCategory, setActiveCollectionCategory] = useState<string | null>(initialRoute.category);
  const [shopSearchQuery, setShopSearchQuery] = useState<string>('');
  const [shopOnlyWishlist, setShopOnlyWishlist] = useState<boolean>(false);
  const [selectedTrackingNumber, setSelectedTrackingNumber] = useState<string | null>(initialRoute.trackingNumber);
  const [appliedDiscount, setAppliedDiscount] = useState<{ code: string; amountMAD: number; description: string } | null>(null);
  const [selectedCityId, setSelectedCityId] = useState<string>('casa');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Sync to localStorage safely (never throw QuotaExceededError to crash React)
  useEffect(() => {
    try { localStorage.setItem('lumiere_jewelry_products_v1', JSON.stringify(products)); } catch { /* ignore quota errors */ }
  }, [products]);

  useEffect(() => {
    try { localStorage.setItem('lumiere_jewelry_cart_v1', JSON.stringify(cart)); } catch { /* ignore quota errors */ }
  }, [cart]);

  useEffect(() => {
    try { localStorage.setItem('lumiere_jewelry_wishlist_v1', JSON.stringify(wishlist)); } catch { /* ignore quota errors */ }
  }, [wishlist]);

  useEffect(() => {
    try { localStorage.setItem('lumiere_jewelry_orders_v1', JSON.stringify(orders)); } catch { /* ignore quota errors */ }
  }, [orders]);

  useEffect(() => {
    try { localStorage.setItem('lumiere_jewelry_discounts_v1', JSON.stringify(discountCodes)); } catch { /* ignore quota errors */ }
  }, [discountCodes]);

  useEffect(() => {
    try { localStorage.setItem('lumiere_jewelry_logs_v1', JSON.stringify(activityLogs)); } catch { /* ignore quota errors */ }
  }, [activityLogs]);

  useEffect(() => {
    try { localStorage.setItem('lumiere_shipping_threshold_v1', String(freeShippingThresholdMAD)); } catch { /* ignore quota errors */ }
  }, [freeShippingThresholdMAD]);

  useEffect(() => {
    try { localStorage.setItem('lumiere_admin_accounts_v1', JSON.stringify(adminAccounts)); } catch { /* ignore quota errors */ }
  }, [adminAccounts]);

  useEffect(() => {
    try { localStorage.setItem('lumiere_admin_session_id_v1', currentAdminId); } catch { /* ignore quota errors */ }
  }, [currentAdminId]);

  useEffect(() => {
    try { localStorage.setItem('lumiere_business_settings_v1', JSON.stringify(businessSettings)); } catch { /* ignore quota errors */ }
  }, [businessSettings]);

  useEffect(() => {
    try {
      if (isAdminAuthenticated) {
        localStorage.setItem('lumiere_admin_session_v1', 'active');
      } else {
        localStorage.removeItem('lumiere_admin_session_v1');
      }
    } catch { /* ignore storage errors */ }
  }, [isAdminAuthenticated]);

  // Listen to browser Back/Forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseInitialRoute();
      setActivePage(parsed.page);
      if (parsed.productId) setSelectedProductId(parsed.productId);
      setActiveCollectionCategory(parsed.category);
      if (parsed.trackingNumber) setSelectedTrackingNumber(parsed.trackingNumber);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const appendLog = (actor: string, action: string, target: string, category: ActivityLog['category']) => {
    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    setActivityLogs(prev => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: `Aujourd’hui · ${hh}:${mm}`,
        actor,
        action,
        target,
        category
      },
      ...prev.slice(0, 49)
    ]);
  };

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 3800);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const navigateTo = (page: string, productId?: string, collectionCat?: string) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setActivePage(page);
    if (productId) setSelectedProductId(productId);
    if (collectionCat !== undefined) {
      setActiveCollectionCategory(collectionCat);
    } else if (page !== 'boutique') {
      setActiveCollectionCategory(null);
    }
    if (page !== 'boutique') {
      setShopOnlyWishlist(false);
    }
    try {
      const nextHash = buildHashForRoute(
        page,
        productId || selectedProductId,
        collectionCat !== undefined ? collectionCat : page === 'boutique' ? activeCollectionCategory : null
      );
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    } catch { /* ignore history errors */ }
  };

  const addToCart = (product: Product, variant?: ProductVariant, quantity: number = 1) => {
    const chosenVariant = variant || product.variants[0] || {
      id: 'default',
      name: 'Standard',
      type: 'finish',
      value: 'Standard'
    };

    const itemId = `${product.id}-${chosenVariant.id}`;

    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.id === itemId);
      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity
        };
        return next;
      } else {
        return [...prev, {
          id: itemId,
          product,
          selectedVariant: chosenVariant,
          quantity
        }];
      }
    });

    showToast(`« ${product.name} » ajouté à votre écrin`);
    setIsCartOpen(true);
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(item => item.id !== itemId));
    showToast('Bijou retiré du panier', 'info');
  };

  const updateQuantity = (itemId: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(prev => prev.map(item => item.id === itemId ? { ...item, quantity: newQty } : item));
  };

  const clearCart = () => {
    setCart([]);
  };

  const toggleWishlist = (productId: string) => {
    const exists = wishlist.includes(productId);
    const prod = products.find(p => p.id === productId);
    if (exists) {
      setWishlist(prev => prev.filter(id => id !== productId));
      showToast(prod ? `« ${prod.name} » retiré de vos favoris` : 'Retiré des favoris', 'info');
    } else {
      setWishlist(prev => [...prev, productId]);
      showToast(prod ? `« ${prod.name} » ajouté à vos favoris` : 'Ajouté aux favoris');
    }
  };

  const isInWishlist = (productId: string) => wishlist.includes(productId);

  const cartSubtotalMAD = cart.reduce((total, item) => {
    const modifier = item.selectedVariant.priceModifierMAD || 0;
    const unitPrice = item.product.priceMAD + modifier;
    return total + (unitPrice * item.quantity);
  }, 0);

  const currentCity = MOROCCAN_CITIES.find(c => c.id === selectedCityId) || MOROCCAN_CITIES[0];
  const isFreeShipping = cartSubtotalMAD >= freeShippingThresholdMAD || cartSubtotalMAD === 0;
  const cartShippingFeeMAD = isFreeShipping ? 0 : currentCity.deliveryFeeMAD;

  const cartDiscountMAD = appliedDiscount ? appliedDiscount.amountMAD : 0;
  const cartTotalMAD = Math.max(0, cartSubtotalMAD - cartDiscountMAD + cartShippingFeeMAD);
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  const applyDiscountCode = (codeStr: string) => {
    const trimmed = codeStr.trim().toUpperCase();
    const found = discountCodes.find(c => c.code === trimmed && c.active !== false);

    if (!found) {
      return { success: false, message: 'Code privilège invalide, désactivé ou expiré.' };
    }

    if (cartSubtotalMAD < found.minSpendMAD) {
      return {
        success: false,
        message: `Montant minimum requis de ${found.minSpendMAD.toLocaleString('fr-FR')} MAD pour ce code.`
      };
    }

    let calculatedDiscount = 0;
    if (found.percentage) {
      calculatedDiscount = Math.round((cartSubtotalMAD * found.percentage) / 100);
    } else if (found.fixedMAD) {
      calculatedDiscount = found.fixedMAD;
    }

    setAppliedDiscount({
      code: found.code,
      amountMAD: calculatedDiscount,
      description: found.description
    });

    showToast(`Code « ${found.code} » appliqué : -${calculatedDiscount} MAD`);
    return { success: true, message: `Code ${found.code} appliqué avec succès !` };
  };

  const removeDiscountCode = () => {
    setAppliedDiscount(null);
    showToast('Code de réduction retiré', 'info');
  };

  const placeOrder = (customerData: {
    fullName: string;
    phone: string;
    email: string;
    city: string;
    address: string;
    notes?: string;
  }): Order => {
    const randomCode = Math.floor(10000 + Math.random() * 90000);
    const trackingNumber = `LUM-${randomCode}`;
    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      trackingNumber,
      createdAt: now.toISOString(),
      customer: customerData,
      items: [...cart],
      subtotalMAD: cartSubtotalMAD,
      shippingFeeMAD: cartShippingFeeMAD,
      discountMAD: cartDiscountMAD,
      discountCode: appliedDiscount?.code,
      totalMAD: cartTotalMAD,
      paymentMethod: 'cash_on_delivery',
      status: 'validee',
      timeline: [
        {
          status: 'validee',
          title: 'Commande confirmée',
          description: 'Votre commande a été enregistrée avec succès. Notre atelier prépare votre écrin.',
          timestamp: `Aujourd’hui à ${timeString}`,
          completed: true
        },
        {
          status: 'atelier',
          title: 'Préparation en atelier',
          description: 'Contrôle de la dorure, pochon en velours et coffret cacheté à la cire.',
          timestamp: 'En cours',
          completed: false
        },
        {
          status: 'expediee',
          title: 'Expédition Express',
          description: `Prise en charge par notre coursier vers ${customerData.city}.`,
          timestamp: 'À venir',
          completed: false
        },
        {
          status: 'en_livraison',
          title: 'En cours de livraison',
          description: 'Le livreur vous contactera par téléphone avant son passage.',
          timestamp: 'À venir',
          completed: false
        },
        {
          status: 'livree',
          title: 'Livraison & Paiement',
          description: `Remise du coffret et règlement de ${cartTotalMAD.toLocaleString('fr-FR')} MAD en espèces.`,
          timestamp: 'À venir',
          completed: false
        }
      ]
    };

    setProducts(prevProds => {
      return prevProds.map(prod => {
        const cartItemForProd = cart.find(ci => ci.product.id === prod.id);
        if (cartItemForProd) {
          const nextStock = Math.max(0, prod.stockCount - cartItemForProd.quantity);
          return {
            ...prod,
            stockCount: nextStock,
            inStock: nextStock > 0
          };
        }
        return prod;
      });
    });

    if (appliedDiscount) {
      setDiscountCodes(prev => prev.map(d =>
        d.code === appliedDiscount.code
          ? { ...d, usageCount: (d.usageCount || 0) + 1 }
          : d
      ));
    }

    setOrders(prev => [newOrder, ...prev]);
    setSelectedTrackingNumber(trackingNumber);
    appendLog(customerData.fullName, 'Nouvelle commande validée', `${trackingNumber} · ${cartTotalMAD.toLocaleString('fr-FR')} MAD`, 'commande');
    clearCart();
    setAppliedDiscount(null);
    showToast(`Commande ${trackingNumber} validée avec succès !`);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, nextStatus: Order['status']) => {
    const statusOrder: Order['status'][] = ['validee', 'atelier', 'expediee', 'en_livraison', 'livree'];
    const targetIdx = statusOrder.indexOf(nextStatus);

    setOrders(prev => {
      return prev.map(order => {
        if (order.id !== orderId) return order;

        const updatedTimeline = order.timeline.map(event => {
          const evIdx = statusOrder.indexOf(event.status);
          if (targetIdx >= 0 && evIdx >= 0 && evIdx <= targetIdx) {
            return {
              ...event,
              completed: true,
              timestamp: event.status === nextStatus ? 'À l’instant' : event.timestamp
            };
          }
          return { ...event, completed: false };
        });

        appendLog('Administrateur', `Statut mis à jour → ${nextStatus}`, order.trackingNumber, 'commande');
        return {
          ...order,
          status: nextStatus,
          timeline: updatedTimeline
        };
      });
    });
    showToast(`Statut de la commande mis à jour : ${nextStatus}`);
  };

  const updateProductStock = (productId: string, newStock: number) => {
    const safeStock = Math.max(0, newStock);
    const prod = products.find(p => p.id === productId);
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return {
          ...p,
          stockCount: safeStock,
          inStock: safeStock > 0
        };
      }
      return p;
    }));
    if (prod) {
      appendLog('Administrateur', `Stock ajusté (${safeStock} u.)`, prod.name, 'catalogue');
    }
    showToast('Stock mis à jour avec succès');
  };

  const updateProductPrice = (productId: string, newPriceMAD: number) => {
    const safePrice = Math.max(0, newPriceMAD);
    const prod = products.find(p => p.id === productId);
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return {
          ...p,
          priceMAD: safePrice
        };
      }
      return p;
    }));
    if (prod) {
      appendLog('Administrateur', `Tarif modifié (${safePrice.toLocaleString('fr-FR')} MAD)`, prod.name, 'catalogue');
    }
    showToast('Prix mis à jour');
  };

  const updateProduct = (updated: Product) => {
    setProducts(prev => prev.map(p => (p.id === updated.id ? updated : p)));
    appendLog('Administrateur', 'Fiche bijou modifiée', updated.name, 'catalogue');
    showToast(`« ${updated.name} » mis à jour`);
  };

  const addNewProduct = (newProd: Product) => {
    setProducts(prev => [newProd, ...prev]);
    appendLog('Administrateur', 'Nouvelle création ajoutée', newProd.name, 'catalogue');
    showToast(`Nouveau bijou « ${newProd.name} » ajouté au catalogue !`);
  };

  const deleteProduct = (productId: string) => {
    const prod = products.find(p => p.id === productId);
    setProducts(prev => prev.filter(p => p.id !== productId));
    if (prod) {
      appendLog('Administrateur', 'Référence archivée', prod.name, 'catalogue');
    }
    showToast('Création retirée du catalogue', 'info');
  };

  const addDiscountCode = (codeObj: DiscountCode) => {
    const normalized = codeObj.code.trim().toUpperCase();
    if (!normalized) {
      return { success: false, message: 'Le code privilège est requis.' };
    }
    if (discountCodes.some(d => d.code === normalized)) {
      return { success: false, message: 'Ce code privilège existe déjà.' };
    }
    const created: DiscountCode = {
      ...codeObj,
      code: normalized,
      active: true,
      usageCount: 0,
    };
    setDiscountCodes(prev => [created, ...prev]);
    appendLog('Administrateur', 'Code privilège créé', normalized, 'promotion');
    showToast(`Code « ${normalized} » activé`);
    return { success: true, message: 'Code créé avec succès.' };
  };

  const toggleDiscountCode = (codeStr: string) => {
    setDiscountCodes(prev => prev.map(d => {
      if (d.code !== codeStr) return d;
      const nextState = d.active === false;
      appendLog('Administrateur', nextState ? 'Code réactivé' : 'Code suspendu', codeStr, 'promotion');
      return { ...d, active: nextState };
    }));
    showToast(`Statut du code ${codeStr} mis à jour`, 'info');
  };

  const deleteDiscountCode = (codeStr: string) => {
    setDiscountCodes(prev => prev.filter(d => d.code !== codeStr));
    appendLog('Administrateur', 'Code privilège supprimé', codeStr, 'promotion');
    showToast(`Code ${codeStr} supprimé`, 'info');
  };

  const setFreeShippingThresholdMAD = (amount: number) => {
    const safe = Math.max(0, amount);
    setFreeShippingThresholdMADState(safe);
    appendLog('Administrateur', `Seuil franco modifié (${safe.toLocaleString('fr-FR')} MAD)`, 'Livraison Maroc', 'systeme');
    showToast('Seuil de livraison offerte mis à jour');
  };

  const resetToDefaultData = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(DEMO_ORDERS);
    setDiscountCodes(INITIAL_DISCOUNT_CODES);
    setActivityLogs(INITIAL_LOGS);
    setFreeShippingThresholdMADState(FREE_SHIPPING_THRESHOLD_MAD);
    localStorage.removeItem('lumiere_jewelry_products_v1');
    localStorage.removeItem('lumiere_jewelry_orders_v1');
    localStorage.removeItem('lumiere_jewelry_discounts_v1');
    localStorage.removeItem('lumiere_jewelry_logs_v1');
    localStorage.removeItem('lumiere_shipping_threshold_v1');
    showToast('Données de démonstration réinitialisées');
  };

  const loginAdmin = (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password) {
      return { success: false, message: 'Veuillez saisir votre e-mail et votre mot de passe.' };
    }
    const matched = adminAccounts.find(
      (acc) => acc.email.trim().toLowerCase() === normalized && acc.password === password
    );
    if (!matched) {
      return { success: false, message: 'Identifiants administrateur incorrects.' };
    }
    const nowIso = new Date().toISOString();
    setAdminAccounts((prev) =>
      prev.map((acc) => (acc.id === matched.id ? { ...acc, lastLoginAt: nowIso } : acc))
    );
    setCurrentAdminId(matched.id);
    setIsAdminAuthenticated(true);
    appendLog(matched.fullName, 'Connexion à la Console Direction', matched.email, 'systeme');
    showToast(`Bienvenue, ${matched.fullName}`);
    return { success: true, message: 'Connexion réussie.' };
  };

  const logoutAdmin = () => {
    appendLog(adminAccount.fullName, 'Déconnexion administrateur', adminAccount.email, 'systeme');
    setIsAdminAuthenticated(false);
    showToast('Session administrateur verrouillée', 'info');
  };

  const addAdminAccount = (payload: {
    fullName: string;
    email: string;
    role: string;
    password: string;
  }) => {
    const cleanName = payload.fullName.trim();
    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanRole = payload.role.trim() || 'Administrateur Maison';
    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: 'Veuillez renseigner un nom complet et une adresse e-mail valide.' };
    }
    if (adminAccounts.some((acc) => acc.email.trim().toLowerCase() === cleanEmail)) {
      return { success: false, message: 'Un compte administrateur utilise déjà cette adresse e-mail.' };
    }
    if (payload.password.length < 6) {
      return { success: false, message: 'Le mot de passe doit contenir au moins 6 caractères.' };
    }
    const nowIso = new Date().toISOString();
    const nextAdmin: AdminAccount = {
      id: `adm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: cleanName,
      email: cleanEmail,
      role: cleanRole,
      password: payload.password,
      createdAt: nowIso,
      isPrimary: false,
    };
    setAdminAccounts((prev) => [...prev, nextAdmin]);
    appendLog(adminAccount.fullName, 'Nouveau compte administrateur ajouté', cleanEmail, 'systeme');
    showToast(`Compte administrateur ajouté pour ${cleanName}`);
    return { success: true, message: 'Compte administrateur ajouté avec succès.' };
  };

  const removeAdminAccount = (id: string) => {
    if (adminAccounts.length <= 1) {
      return { success: false, message: 'Impossible de supprimer le dernier compte administrateur.' };
    }
    const target = adminAccounts.find((a) => a.id === id);
    if (!target) {
      return { success: false, message: 'Compte administrateur introuvable.' };
    }
    if (target.isPrimary) {
      return { success: false, message: 'Le compte administrateur principal ne peut pas être supprimé.' };
    }
    if (target.id === adminAccount.id) {
      return { success: false, message: 'Vous ne pouvez pas supprimer le compte actuellement connecté.' };
    }
    setAdminAccounts((prev) => prev.filter((a) => a.id !== id));
    appendLog(adminAccount.fullName, 'Compte administrateur retiré', target.email, 'systeme');
    showToast(`Compte ${target.fullName} supprimé`, 'info');
    return { success: true, message: 'Compte supprimé.' };
  };

  const updateAdminProfile = (payload: {
    fullName: string;
    email: string;
    role: string;
  }) => {
    const cleanName = payload.fullName.trim();
    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanRole = payload.role.trim() || 'Administrateur Maison';
    if (!cleanName || !cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: 'Nom complet et e-mail valide requis.' };
    }
    if (
      adminAccounts.some(
        (acc) => acc.id !== adminAccount.id && acc.email.trim().toLowerCase() === cleanEmail
      )
    ) {
      return { success: false, message: 'Cette adresse e-mail est déjà utilisée par un autre compte admin.' };
    }
    setAdminAccounts((prev) =>
      prev.map((acc) =>
        acc.id === adminAccount.id
          ? {
              ...acc,
              fullName: cleanName,
              email: cleanEmail,
              role: cleanRole,
            }
          : acc
      )
    );
    appendLog(cleanName, 'Profil administrateur mis à jour', cleanEmail, 'systeme');
    showToast('Profil administrateur enregistré');
    return { success: true, message: 'Profil mis à jour.' };
  };

  const changeAdminPassword = (currentPassword: string, newPassword: string) => {
    if (currentPassword !== adminAccount.password) {
      return { success: false, message: 'Le mot de passe actuel est incorrect.' };
    }
    if (newPassword.length < 6) {
      return { success: false, message: 'Le nouveau mot de passe doit comporter au moins 6 caractères.' };
    }
    setAdminAccounts((prev) =>
      prev.map((acc) =>
        acc.id === adminAccount.id
          ? {
              ...acc,
              password: newPassword,
            }
          : acc
      )
    );
    appendLog(adminAccount.fullName, 'Mot de passe administrateur modifié', adminAccount.email, 'systeme');
    showToast('Mot de passe administrateur mis à jour');
    return { success: true, message: 'Mot de passe modifié avec succès.' };
  };

  const updateBusinessSettings = (settings: BusinessSettings) => {
    const digitsOnly = settings.whatsappNumber.replace(/[^0-9]/g, '');
    if (!digitsOnly || digitsOnly.length < 8) {
      return { success: false, message: 'Veuillez entrer un numéro WhatsApp valide avec indicatif (ex: 212661204080).' };
    }
    const clean: BusinessSettings = {
      brandName: settings.brandName.trim() || DEFAULT_BUSINESS_SETTINGS.brandName,
      whatsappNumber: digitsOnly,
      displayPhone: settings.displayPhone.trim() || `+${digitsOnly}`,
      contactEmail: settings.contactEmail.trim() || DEFAULT_BUSINESS_SETTINGS.contactEmail,
      instagramHandle: settings.instagramHandle.trim() || DEFAULT_BUSINESS_SETTINGS.instagramHandle,
    };
    setBusinessSettings(clean);
    appendLog(adminAccount.fullName, 'Coordonnées boutique & WhatsApp mises à jour', clean.displayPhone, 'systeme');
    showToast('Paramètres boutique enregistrés');
    return { success: true, message: 'Coordonnées mises à jour.' };
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        wishlist,
        orders,
        discountCodes,
        activityLogs,
        freeShippingThresholdMAD,
        activePage,
        selectedProductId,
        activeCollectionCategory,
        appliedDiscount,
        selectedCityId,
        isCartOpen,
        toasts,
        adminAccount,
        adminAccounts,
        isAdminAuthenticated,
        businessSettings,
        shopSearchQuery,
        shopOnlyWishlist,
        selectedTrackingNumber,
        navigateTo,
        setShopSearchQuery,
        setShopOnlyWishlist,
        setSelectedTrackingNumber,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        applyDiscountCode,
        removeDiscountCode,
        setSelectedCityId,
        setIsCartOpen,
        placeOrder,
        updateOrderStatus,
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
        showToast,
        removeToast,
        loginAdmin,
        logoutAdmin,
        addAdminAccount,
        removeAdminAccount,
        updateAdminProfile,
        changeAdminPassword,
        updateBusinessSettings,
        cartSubtotalMAD,
        cartShippingFeeMAD,
        cartDiscountMAD,
        cartTotalMAD,
        cartCount
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
