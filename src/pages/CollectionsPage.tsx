import React from 'react';
import { useStore } from '../context/StoreContext';
import { ArrowRight } from 'lucide-react';
import { ProductCategory } from '../types';
import { JEWELRY_IMAGES } from '../data/products';

export const CollectionsPage: React.FC = () => {
  const { navigateTo } = useStore();

  const collections: {
    id: ProductCategory;
    title: string;
    subtitle: string;
    description: string;
    image: string;
    season: string;
  }[] = [
    {
      id: 'colliers',
      title: 'Colliers & Torques',
      subtitle: 'Or 24 Carats, Martelage Artisanal & Cauris',
      description:
        "Pièces maîtresses portées à même la peau, nos torques rigides et sautoirs célèbrent la noblesse du buste. Du célèbre Torque Souveraine au Nœud Infini, chaque arc est forgé et poli pour un tombé impérial.",
      image: JEWELRY_IMAGES.torqueSovereign,
      season: 'Collection Icône',
    },
    {
      id: 'boucles',
      title: "Boucles & Bijoux d'Oreille",
      subtitle: 'Ondes d’Or, Rayons Solaires & Émail Grand Feu',
      description:
        "Pensées comme des sculptures aériennes qui illuminent le visage. Des ear-cuffs solaires aux créoles géométriques et pendentifs en Œil de Tigre ou émail corail, chaque paire allie audace visuelle et légèreté absolue.",
      image: JEWELRY_IMAGES.earringTigereye,
      season: 'Haute Joaillerie',
    },
    {
      id: 'bracelets',
      title: 'Manchettes & Bracelets',
      subtitle: 'Spirales Enveloppantes & Joncs Sculptés',
      description:
        "À l'image de la Manchette Spirale Terre Mère, nos bracelets habillent le poignet et l'avant-bras d'un éclat solaire résistant. Ajustables avec souplesse, ils se portent en solo sculptural ou en accumulation.",
      image: JEWELRY_IMAGES.cuffOcean,
      season: 'Édition Solaire',
    },
    {
      id: 'parures',
      title: "Parures d'Apparat",
      subtitle: 'Coffrets Cérémoniels & Ensembles Velours',
      description:
        "Nos duos et trios de pièces assorties réunis dans des écrins gainés de velours cramoisi ou ébène. L'expression aboutie du cadeau d'exception pour vos soirées de gala et célébrations.",
      image: JEWELRY_IMAGES.torqueInfinity,
      season: 'Édition Prestige',
    },
  ];

  return (
    <div className="min-h-screen py-10 sm:py-16 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
        <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#D4AF37]">
          Architecture Joaillière
        </span>
        <h1 className="text-4xl sm:text-5xl font-editorial text-white mt-2 mb-4">
          Les Collections Maison
        </h1>
        <p className="text-zinc-400 text-sm font-light leading-relaxed">
          Quatre univers sculptés dans le laiton doré à l’or fin 24 carats, inspirés par la lumière dorée de l’Atlantique et les savoir-faire d’orfèvrerie.
        </p>
      </div>

      <div className="space-y-12 sm:space-y-16">
        {collections.map((col, idx) => (
          <div
            key={col.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center border border-white/10 bg-[#121218] p-4 sm:p-6 lg:p-10"
          >
            <div className={`lg:col-span-6 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
              <div className="aspect-[4/3] overflow-hidden bg-black border border-white/5">
                <img
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>

            <div className={`lg:col-span-6 space-y-4 sm:space-y-5 ${idx % 2 === 1 ? 'lg:order-1 lg:pr-6' : 'lg:pl-6'}`}>
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#D4AF37]">
                {col.season}
              </span>
              <h2 className="text-3xl sm:text-4xl font-editorial text-white">{col.title}</h2>
              <p className="text-sm font-medium text-zinc-300">{col.subtitle}</p>
              <p className="text-sm text-zinc-400 font-light leading-relaxed">{col.description}</p>

              <div className="pt-2">
                <button
                  onClick={() => navigateTo('boutique', undefined, col.id)}
                  className="w-full sm:w-auto px-6 py-3.5 bg-[#D4AF37] text-black font-semibold text-xs uppercase tracking-widest hover:bg-[#AA820A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  Explorer la collection
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
