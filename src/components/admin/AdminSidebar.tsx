import React from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  ShoppingBag,
  MapPin,
  Package,
  Tag,
  Users,
  History,
  Settings,
  ArrowLeft,
  X,
  Database,
  LogOut
} from 'lucide-react';
import { AdminAccount } from '../../types';

export type AdminSection =
  | 'overview'
  | 'analytics'
  | 'orders'
  | 'logistics'
  | 'products'
  | 'discounts'
  | 'customers'
  | 'activity'
  | 'settings';

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSelectSection: (section: AdminSection) => void;
  onBackToStore: () => void;
  onLogout: () => void;
  adminAccount: AdminAccount;
  ordersCount: number;
  pendingOrdersCount: number;
  lowStockCount: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeSection,
  onSelectSection,
  onBackToStore,
  onLogout,
  adminAccount,
  ordersCount,
  pendingOrdersCount,
  lowStockCount,
  isMobileOpen,
  onCloseMobile,
}) => {
  const navGroups: {
    label: string;
    items: {
      id: AdminSection;
      title: string;
      icon: React.ReactNode;
      badge?: number | string;
      badgeTone?: 'gold' | 'amber' | 'neutral';
    }[];
  }[] = [
    {
      label: 'Pilotage',
      items: [
        {
          id: 'overview',
          title: "Vue d'Ensemble",
          icon: <LayoutDashboard className="w-4 h-4" />,
        },
        {
          id: 'analytics',
          title: 'Analytique & Rapports',
          icon: <TrendingUp className="w-4 h-4" />,
        },
      ],
    },
    {
      label: 'Opérations',
      items: [
        {
          id: 'orders',
          title: 'Commandes',
          icon: <ShoppingBag className="w-4 h-4" />,
          badge: pendingOrdersCount > 0 ? pendingOrdersCount : ordersCount,
          badgeTone: pendingOrdersCount > 0 ? 'gold' : 'neutral',
        },
        {
          id: 'logistics',
          title: 'Livraisons Maroc',
          icon: <MapPin className="w-4 h-4" />,
        },
      ],
    },
    {
      label: 'Catalogue & Offres',
      items: [
        {
          id: 'products',
          title: 'Catalogue & Stocks',
          icon: <Package className="w-4 h-4" />,
          badge: lowStockCount > 0 ? `${lowStockCount} alerte${lowStockCount > 1 ? 's' : ''}` : undefined,
          badgeTone: 'amber',
        },
        {
          id: 'discounts',
          title: 'Codes Privilège',
          icon: <Tag className="w-4 h-4" />,
        },
      ],
    },
    {
      label: 'Clientèle & Système',
      items: [
        {
          id: 'customers',
          title: 'Clientèle VIP',
          icon: <Users className="w-4 h-4" />,
        },
        {
          id: 'activity',
          title: "Journal d'Activité",
          icon: <History className="w-4 h-4" />,
        },
        {
          id: 'settings',
          title: 'Paramètres Maison',
          icon: <Settings className="w-4 h-4" />,
        },
      ],
    },
  ];

  const handleSelect = (id: AdminSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0A0A0E] border-r border-white/10 w-[264px] select-none">
      {/* Brand Header */}
      <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <div className="text-xl font-editorial tracking-[0.25em] text-white font-light">
            LUMIÈRE
          </div>
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37] mt-0.5">
            Console Direction
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-zinc-400 hover:text-white cursor-pointer"
          aria-label="Fermer le menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="px-3 mb-2 text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-500">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs transition-colors cursor-pointer text-left border ${
                      isActive
                        ? 'bg-[#D4AF37]/12 text-[#FFF8E7] border-[#D4AF37]/40 font-medium'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] border-transparent'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className={isActive ? 'text-[#D4AF37]' : 'text-zinc-500'}>
                        {item.icon}
                      </span>
                      <span className="truncate whitespace-nowrap">{item.title}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`text-[10px] font-mono tabular-nums shrink-0 ${
                          item.badgeTone === 'amber'
                            ? 'text-amber-400'
                            : item.badgeTone === 'gold'
                            ? 'text-[#D4AF37] font-semibold'
                            : 'text-zinc-500'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Admin Account Profile, Demo Persistence & Store Return */}
      <div className="p-4 border-t border-white/10 space-y-2.5 bg-[#08080B]">
        <div className="flex items-center gap-2.5 px-2.5 py-2 bg-[#12121A] border border-[#D4AF37]/25">
          <div className="w-8 h-8 bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] font-editorial text-sm font-semibold flex items-center justify-center shrink-0">
            {adminAccount.fullName
              .split(' ')
              .map((part) => part[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-white truncate">{adminAccount.fullName}</div>
            <div className="text-[10px] font-mono text-zinc-400 truncate">{adminAccount.email}</div>
          </div>
        </div>

        <div className="flex items-start gap-2 px-2.5 py-1.5 bg-white/[0.02] border border-white/10 text-[10px] text-zinc-400">
          <Database className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
          <span className="leading-snug">Mode Démonstration · Sauvegarde locale active</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onBackToStore}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 bg-white/5 hover:bg-[#D4AF37] hover:text-black text-zinc-200 border border-white/15 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Boutique</span>
          </button>

          <button
            onClick={onLogout}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 bg-red-950/30 hover:bg-red-900/50 text-red-200 border border-red-500/30 text-[11px] font-mono uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap"
            title="Déconnexion administrateur"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span>Quitter</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
