import React, { useState } from 'react';
import { Order, Product } from '../../types';

interface RevenueChartProps {
  orders: Order[];
}

export const RevenueTimelineChart: React.FC<RevenueChartProps> = ({ orders }) => {
  const [period, setPeriod] = useState<'7d' | '6m'>('7d');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Build realistic series anchored on live orders + historical baseline
  const liveTotal = orders.reduce((s, o) => s + o.totalMAD, 0);

  const series7d = [
    { label: 'Lun', revenue: 12400, orders: 2 },
    { label: 'Mar', revenue: 18900, orders: 3 },
    { label: 'Mer', revenue: 15120, orders: 1 },
    { label: 'Jeu', revenue: 48500, orders: 2 },
    { label: 'Ven', revenue: 22350, orders: 3 },
    { label: 'Sam', revenue: 31800, orders: 4 },
    {
      label: "Auj.",
      revenue: Math.max(12420, Math.round(liveTotal * 0.28)),
      orders: Math.max(2, orders.filter(o => o.status !== 'livree').length),
    },
  ];

  const series6m = [
    { label: 'Juil', revenue: 142000, orders: 18 },
    { label: 'Août', revenue: 168500, orders: 22 },
    { label: 'Sept', revenue: 194000, orders: 26 },
    { label: 'Oct', revenue: 228400, orders: 31 },
    { label: 'Nov', revenue: 276000, orders: 38 },
    { label: 'Déc', revenue: Math.max(245000, liveTotal + 210000), orders: orders.length + 29 },
  ];

  const data = period === '7d' ? series7d : series6m;
  const maxRevenue = Math.max(...data.map(d => d.revenue), 1);

  const svgWidth = 680;
  const svgHeight = 220;
  const padLeft = 16;
  const padRight = 16;
  const padTop = 24;
  const padBottom = 28;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;

  const points = data.map((d, idx) => {
    const x = padLeft + (idx / Math.max(1, data.length - 1)) * plotW;
    const y = padTop + plotH - (d.revenue / maxRevenue) * plotH;
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const totalPeriodRevenue = data.reduce((acc, d) => acc + d.revenue, 0);
  const totalPeriodOrders = data.reduce((acc, d) => acc + d.orders, 0);

  return (
    <div className="bg-[#121218] border border-white/10 p-6 flex flex-col justify-between">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37] block">
            Performance Commerciale
          </span>
          <h3 className="text-xl font-editorial text-white mt-0.5">
            Évolution du Chiffre d’Affaires
          </h3>
          <div className="flex items-center gap-4 mt-1.5 text-xs font-mono text-zinc-400 tabular-nums">
            <span>
              Total période : <strong className="text-white">{totalPeriodRevenue.toLocaleString('fr-FR')} MAD</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Volume : <strong className="text-[#D4AF37]">{totalPeriodOrders} commandes</strong>
            </span>
          </div>
        </div>

        {/* Segmented Period Switcher */}
        <div className="flex items-center gap-1 p-1 bg-black/50 border border-white/10 self-start">
          <button
            onClick={() => { setPeriod('7d'); setHoveredIdx(null); }}
            className={`px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer whitespace-nowrap ${
              period === '7d' ? 'bg-[#D4AF37] text-black font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            7 Jours
          </button>
          <button
            onClick={() => { setPeriod('6m'); setHoveredIdx(null); }}
            className={`px-3 py-1.5 text-[11px] font-mono uppercase transition-colors cursor-pointer whitespace-nowrap ${
              period === '6m' ? 'bg-[#D4AF37] text-black font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            6 Mois
          </button>
        </div>
      </div>

      {/* Interactive SVG Area Chart */}
      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-56 overflow-visible"
          role="img"
          aria-label="Graphique de l'évolution des ventes"
        >
          <defs>
            <linearGradient id="goldAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid Lines */}
          {[0.25, 0.5, 0.75, 1].map((ratio, idx) => {
            const y = padTop + plotH * (1 - ratio);
            return (
              <line
                key={idx}
                x1={padLeft}
                y1={y}
                x2={svgWidth - padRight}
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Area & Line */}
          <path d={areaPath} fill="url(#goldAreaGradient)" />
          <path
            d={linePath}
            fill="none"
            stroke="#D4AF37"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Interactive Data Points */}
          {points.map((pt, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <g key={pt.label}>
                {isHovered && (
                  <line
                    x1={pt.x}
                    y1={padTop}
                    x2={pt.x}
                    y2={padTop + plotH}
                    stroke="rgba(212,175,55,0.4)"
                    strokeWidth="1"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 5.5 : 3.5}
                  fill={isHovered ? '#FFF8E7' : '#D4AF37'}
                  stroke="#0D0D11"
                  strokeWidth="2"
                />
                {/* X-axis label */}
                <text
                  x={pt.x}
                  y={svgHeight - 6}
                  textAnchor="middle"
                  className="fill-zinc-400 text-[11px] font-mono"
                >
                  {pt.label}
                </text>
                {/* Invisible wider hit zone */}
                <rect
                  x={pt.x - 24}
                  y={padTop - 10}
                  width={48}
                  height={plotH + 30}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                />
              </g>
            );
          })}
        </svg>

        {/* Floating Tooltip */}
        {hoveredIdx !== null && points[hoveredIdx] && (
          <div
            className="absolute top-0 pointer-events-none bg-[#0A0A0E] border border-[#D4AF37]/50 px-3 py-2 text-xs font-mono shadow-xl z-10"
            style={{
              left: `${Math.min(82, Math.max(4, (hoveredIdx / Math.max(1, points.length - 1)) * 84))}%`,
            }}
          >
            <div className="text-[10px] uppercase text-zinc-400">{points[hoveredIdx].label}</div>
            <div className="text-[#D4AF37] font-bold tabular-nums">
              {points[hoveredIdx].revenue.toLocaleString('fr-FR')} MAD
            </div>
            <div className="text-zinc-300 text-[11px] tabular-nums">
              {points[hoveredIdx].orders} commande{points[hoveredIdx].orders > 1 ? 's' : ''}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

interface CategoryBreakdownProps {
  orders: Order[];
  products: Product[];
}

export const CategoryBreakdownChart: React.FC<CategoryBreakdownProps> = ({ orders, products }) => {
  const categoryLabels: Record<string, string> = {
    colliers: 'Colliers & Torques',
    boucles: "Boucles & Bijoux d'Oreille",
    bracelets: 'Manchettes & Bracelets',
    bagues: 'Bagues Sculptées',
    parures: "Parures d'Apparat",
  };

  const revenueByCat: Record<string, number> = {
    colliers: 0,
    boucles: 0,
    bracelets: 0,
    bagues: 0,
    parures: 0,
  };

  orders.forEach((order) => {
    order.items.forEach((item) => {
      const cat = item.product.category;
      const unit = item.product.priceMAD + (item.selectedVariant.priceModifierMAD || 0);
      revenueByCat[cat] = (revenueByCat[cat] || 0) + unit * item.quantity;
    });
  });

  const totalCatRevenue = Math.max(
    1,
    Object.values(revenueByCat).reduce((a, b) => a + b, 0)
  );

  const sortedCategories = Object.entries(revenueByCat)
    .map(([key, amount]) => ({
      id: key,
      label: categoryLabels[key] || key,
      amount,
      percent: Math.round((amount / totalCatRevenue) * 100),
      skuCount: products.filter(p => p.category === key).length,
    }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="bg-[#121218] border border-white/10 p-6 flex flex-col justify-between">
      <div className="mb-5">
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#D4AF37] block">
          Répartition par Univers
        </span>
        <h3 className="text-xl font-editorial text-white mt-0.5">
          Contribution des Métiers
        </h3>
      </div>

      <div className="space-y-4">
        {sortedCategories.map((cat, idx) => (
          <div key={cat.id} className="space-y-1.5">
            <div className="flex items-baseline justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-white font-medium truncate">{cat.label}</span>
                <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                  {cat.skuCount} réf.
                </span>
              </div>
              <div className="font-mono text-xs tabular-nums shrink-0">
                <span className="text-white font-semibold">
                  {cat.amount.toLocaleString('fr-FR')} MAD
                </span>
                <span className="text-zinc-500 ml-2">({cat.percent}%)</span>
              </div>
            </div>

            <div className="w-full h-1.5 bg-white/5 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  idx === 0
                    ? 'bg-[#D4AF37]'
                    : idx === 1
                    ? 'bg-amber-500/80'
                    : 'bg-zinc-500'
                }`}
                style={{ width: `${Math.max(4, cat.percent)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-zinc-400">
        <span>Catalogue actif</span>
        <span className="text-white tabular-nums">{products.length} créations référencées</span>
      </div>
    </div>
  );
};
