import React from 'react';
import { useStore } from '../context/StoreContext';
import { Award, ShieldCheck, Globe2, ArrowRight } from 'lucide-react';
import { JEWELRY_IMAGES } from '../data/products';

export const AboutPage: React.FC = () => {
  const { navigateTo } = useStore();

  return (
    <div className="min-h-screen py-10 sm:py-16 px-4 sm:px-6 lg:px-12 max-w-6xl mx-auto">
      <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16">
        <span className="text-xs font-mono uppercase tracking-[0.3em] text-[#D4AF37]">
          Heritage &amp; Atelier
        </span>
        <h1 className="text-4xl sm:text-5xl font-editorial text-white mt-2 mb-4">
          À Propos de Lumière
        </h1>
        <p className="text-zinc-400 text-sm font-light leading-relaxed">
          Fondée entre Casablanca, Dakar et Paris, la Maison Lumière réinvente l’orfèvrerie contemporaine en célébrant les silhouettes sculpturales et les symboles solaires.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center mb-14 sm:mb-20">
        <div className="aspect-[4/5] sm:aspect-square bg-[#14141A] border border-white/10 overflow-hidden relative">
          <img
            src={JEWELRY_IMAGES.cuffOcean}
            alt="Atelier Orfèvrerie Maison Lumière"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6">
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#D4AF37]">
              L’Exigence du Geste
            </span>
            <p className="text-white text-sm font-light mt-1">
              « Chaque pièce est forgée au marteau puis dorée à l’or fin 24 carats dans le respect des traditions joaillières. »
            </p>
          </div>
        </div>

        <div className="space-y-5 sm:space-y-6">
          <h2 className="text-2xl sm:text-3xl font-editorial text-white">
            Un Dialogue entre l’Or, le Cauri &amp; les Pierres Naturelles
          </h2>
          <p className="text-zinc-300 font-light text-sm leading-relaxed">
            Chez Lumière Store, un bijou n’est jamais un simple accessoire : c’est une architecture intime qui épouse le mouvement. Nous sélectionnons des matériaux nobles pour leur authenticité et leur patine :
          </p>
          <ul className="space-y-4 text-sm text-zinc-400 font-light">
            <li className="flex items-start gap-3">
              <Award className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block">Laiton Noble &amp; Dorure 24 Carats</strong>
                Nos torques, manchettes et boucles reçoivent un bain d’or fin haute tenue garantissant un éclat durable.
              </div>
            </li>
            <li className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block">Cauris, Émail &amp; Œil de Tigre</strong>
                Chaque coquillage naturel et chaque cabochon de pierre est choisi à la main pour son motif et sa luminosité uniques.
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Globe2 className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block">Service Conciergerie Maroc</strong>
                Expédition sécurisée vers 14 grandes villes du Royaume avec inspection de l’écrin et règlement à réception.
              </div>
            </li>
          </ul>
        </div>
      </div>

      <div className="bg-[#121218] border border-white/10 p-6 sm:p-10 text-center space-y-5 sm:space-y-6">
        <h3 className="text-2xl sm:text-3xl font-editorial text-white">
          Prêt à découvrir nos Sculptures d’Or ?
        </h3>
        <button
          onClick={() => navigateTo('boutique')}
          className="w-full sm:w-auto px-8 py-4 bg-[#D4AF37] text-black font-semibold text-xs uppercase tracking-widest hover:bg-[#AA820A] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          Parcourir le Catalogue
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
