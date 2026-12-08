import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { CinematicHeroExperience } from '../components/video/CinematicHeroExperience';
import { ProductCard } from '../components/shop/ProductCard';
import { ArrowRight, Sparkles, ShieldCheck, Truck, Award } from 'lucide-react';
import { ProductCategory } from '../types';
import { JEWELRY_IMAGES } from '../data/products';

export const HomePage: React.FC = () => {
  const { products, navigateTo } = useStore();
  const [selectedFilter, setSelectedFilter] = useState<'all' | ProductCategory>('all');

  const featuredProducts = products
    .filter((p) => {
      if (selectedFilter === 'all') return p.isFeatured;
      return p.category === selectedFilter;
    })
    .slice(0, 8);

  const editorialCollections = [
    {
      id: 'colliers' as ProductCategory,
      title: 'Colliers & Torques',
      subtitle: 'Médaillons martelés & Cauris naturels',
      image: JEWELRY_IMAGES.torqueSovereign,
      count: '5 Pièces',
    },
    {
      id: 'boucles' as ProductCategory,
      title: 'Boucles Sculpturales',
      subtitle: 'Ondes d’or, œil de tigre & émail',
      image: JEWELRY_IMAGES.earringTigereye,
      count: '6 Pièces',
    },
    {
      id: 'bracelets' as ProductCategory,
      title: 'Manchettes Solaires',
      subtitle: 'Double spirale & joncs rigides 24K',
      image: JEWELRY_IMAGES.cuffOcean,
      count: '4 Pièces',
    },
    {
      id: 'parures' as ProductCategory,
      title: 'Parures d’Apparat',
      subtitle: 'Coffrets cérémoniels en velours',
      image: JEWELRY_IMAGES.torqueInfinity,
      count: '4 Pièces',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* 1. CINEMATIC VIDEO-FIRST & 3D HERO */}
      <CinematicHeroExperience />

      {/* 2. BANDEAU DE CONFIANCE MAISON */}
      <section className="border-b border-white/10 bg-[#121217] py-4 sm:py-6 px-4 sm:px-6 lg:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-xs text-zinc-400">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Award className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37] shrink-0" />
            <div>
              <div className="text-white font-medium">Or Fin 24 Carats</div>
              <div className="text-[11px] sm:text-xs">Orfèvrerie d’art certifiée</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37] shrink-0" />
            <div>
              <div className="text-white font-medium">Livraison Express</div>
              <div className="text-[11px] sm:text-xs">Gratuite dès 1 500 MAD au Maroc</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37] shrink-0" />
            <div>
              <div className="text-white font-medium">Paiement à la Livraison</div>
              <div className="text-[11px] sm:text-xs">Inspection de l’écrin à réception</div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37] shrink-0" />
            <div>
              <div className="text-white font-medium">Écrins Velours</div>
              <div className="text-[11px] sm:text-xs">Coffret &amp; chamoisine offerts</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. UNIVERS JOAILLIERS (ÉDITORIAL) */}
      <section className="py-14 sm:py-24 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.3em] text-[#D4AF37]">
              Curations Maison
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-editorial text-white mt-2">
              Nos Univers Joailliers
            </h2>
          </div>
          <button
            onClick={() => navigateTo('collections')}
            className="text-sm text-zinc-300 hover:text-[#D4AF37] flex items-center gap-2 transition-colors self-start md:self-auto cursor-pointer"
          >
            Explorer toutes les collections
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {editorialCollections.map((col) => (
            <div
              key={col.id}
              onClick={() => navigateTo('boutique', undefined, col.id)}
              className="group relative h-[240px] sm:h-[340px] lg:h-[420px] overflow-hidden bg-[#14141A] border border-white/10 hover:border-[#D4AF37]/50 cursor-pointer transition-all duration-500"
            >
              <img
                src={col.image}
                alt={col.title}
                className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 opacity-80 group-hover:opacity-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-6">
                <span className="text-[9px] sm:text-[10px] font-mono uppercase tracking-widest text-[#D4AF37] block mb-1">
                  {col.count}
                </span>
                <h3 className="text-lg sm:text-2xl font-editorial text-white mb-0.5 sm:mb-1 group-hover:text-[#F3E5AB] transition-colors">
                  {col.title}
                </h3>
                <p className="hidden sm:block text-xs text-zinc-300 font-light line-clamp-2">
                  {col.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. SÉLECTION DES PIÈCES ICONIQUES */}
      <section className="py-12 sm:py-20 px-4 sm:px-6 lg:px-12 bg-[#101015] border-y border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-5">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-[0.3em] text-[#D4AF37]">
                Éditions Limitées
              </span>
              <h2 className="text-3xl sm:text-4xl font-editorial text-white mt-2">
                Pièces d’Exception
              </h2>
            </div>

            {/* Filtres rapides par catégorie */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedFilter('all')}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  selectedFilter === 'all'
                    ? 'bg-[#D4AF37] text-black font-semibold'
                    : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                }`}
              >
                Sélection
              </button>
              {(
                [
                  { id: 'colliers', label: 'Colliers' },
                  { id: 'boucles', label: 'Boucles' },
                  { id: 'bracelets', label: 'Manchettes' },
                  { id: 'bagues', label: 'Bagues' },
                  { id: 'parures', label: 'Parures' },
                ] as { id: ProductCategory; label: string }[]
              ).map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedFilter(cat.id)}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                    selectedFilter === cat.id
                      ? 'bg-[#D4AF37] text-black font-semibold'
                      : 'bg-white/5 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="mt-10 sm:mt-12 text-center">
            <button
              onClick={() => navigateTo('boutique')}
              className="w-full sm:w-auto px-8 py-4 border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black font-medium text-xs tracking-widest uppercase transition-all duration-300 cursor-pointer"
            >
              Découvrir l’Intégralité des {products.length} Bijoux
            </button>
          </div>
        </div>
      </section>

      {/* 5. HISTOIRE & SAVOIR-FAIRE ORFEVRE */}
      <section className="py-16 sm:py-28 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 relative">
            <div className="aspect-[4/5] bg-[#14141A] border border-white/10 overflow-hidden">
              <img
                src={JEWELRY_IMAGES.cuffOcean}
                alt="Manchette Spirale Terre Mère — Savoir-Faire Orfèvre"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="hidden sm:block absolute -bottom-6 -right-6 bg-[#181820] border border-[#D4AF37]/40 p-6 max-w-xs shadow-2xl">
              <div className="text-xs font-mono text-[#D4AF37] uppercase tracking-widest mb-1">
                L’Atelier Casablanca
              </div>
              <p className="text-sm text-zinc-200 font-light">
                « Chaque cauri, chaque contour martelé au marteau célèbre l’élégance intemporelle et l’âme du continent. »
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 lg:pl-8 space-y-5 sm:space-y-6">
            <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#D4AF37]">
              Philosophie Lumière
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-editorial text-white leading-tight">
              L’Or Sculpté <br />
              <span className="italic text-[#D4AF37]">entre Rive &amp; Horizon</span>
            </h2>
            <p className="text-zinc-300 leading-relaxed font-light text-sm sm:text-base">
              Née d’un dialogue artistique entre l’orfèvrerie traditionnelle marocaine et les motifs identitaires d’Afrique de l’Ouest, la Maison Lumière façonne des bijoux de peau qui transcendent les modes.
            </p>
            <p className="text-zinc-400 leading-relaxed font-light text-sm">
              Du laiton poli miroir doré à l’or fin 24 carats jusqu’aux cauris sélectionnés un à un et aux pierres d’Œil de Tigre, chaque création exige plusieurs jours de ciselage manuel.
            </p>

            <div className="grid grid-cols-3 gap-4 sm:gap-6 pt-4 border-t border-white/10">
              <div>
                <div className="text-xl sm:text-2xl font-editorial text-[#D4AF37]">24K</div>
                <div className="text-[11px] sm:text-xs text-zinc-400 mt-1">Dorure or fin haute tenue</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-editorial text-[#D4AF37]">24</div>
                <div className="text-[11px] sm:text-xs text-zinc-400 mt-1">Créations joaillières</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-editorial text-[#D4AF37]">48h</div>
                <div className="text-[11px] sm:text-xs text-zinc-400 mt-1">Coursier sécurisé Maroc</div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => navigateTo('apropos')}
                className="inline-flex items-center gap-3 text-sm text-white hover:text-[#D4AF37] uppercase tracking-wider font-medium transition-colors cursor-pointer"
              >
                Découvrir notre savoir-faire
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. INVITATION CONCIERGERIE PRIVÉE */}
      <section className="py-14 sm:py-20 px-4 sm:px-6 lg:px-12 bg-gradient-to-b from-[#101015] to-[#0D0D11] border-t border-white/10 text-center">
        <div className="max-w-2xl mx-auto">
          <Sparkles className="w-6 h-6 text-[#D4AF37] mx-auto mb-4" />
          <h2 className="text-3xl sm:text-4xl font-editorial text-white mb-4">
            Conciergerie Joaillière Privée
          </h2>
          <p className="text-zinc-400 text-sm mb-8 font-light">
            Pour un essayage privé à Casablanca ou Marrakech, une commande sur-mesure ou un coffret cadeau avec message calligraphié, notre équipe dédiée vous accompagne sur WhatsApp.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
            <button
              onClick={() => navigateTo('contact')}
              className="px-6 py-3.5 bg-[#D4AF37] text-black font-medium text-xs tracking-widest uppercase hover:bg-[#AA820A] transition-colors cursor-pointer"
            >
              Prendre Rendez-vous
            </button>
            <button
              onClick={() => navigateTo('suivi')}
              className="px-6 py-3.5 border border-white/20 text-white hover:border-[#D4AF37] font-medium text-xs tracking-widest uppercase transition-colors cursor-pointer"
            >
              Suivre une Commande
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
