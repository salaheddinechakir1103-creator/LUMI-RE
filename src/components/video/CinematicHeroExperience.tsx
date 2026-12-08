import React, { useState, useRef, useEffect } from 'react';
import { Hero3DPerfume } from '../3d/Hero3DPerfume';
import { StoryboardModal } from './StoryboardModal';
import { JEWELRY_IMAGES } from '../../data/products';
import {
  Play,
  Pause,
  Rotate3d,
  Film,
  Sparkles,
  ArrowRight,
  ShoppingBag,
  Eye,
  Volume2,
  VolumeX,
  Maximize,
  Aperture,
  Compass,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const CinematicHeroExperience: React.FC = () => {
  const { navigateTo, addToCart, products } = useStore();

  // Film 4K actif par défaut
  const [viewMode, setViewMode] = useState<'video' | '3d'>('video');
  const [isStoryboardOpen, setIsStoryboardOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [progress, setProgress] = useState(35);
  const [videoHasError, setVideoHasError] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/videos/hero.mp4', { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        if (active && res.ok && ct.startsWith('video/')) {
          setVideoHasError(false);
        }
      })
      .catch(() => {
        // Keep editorial 4K Ken Burns scenes active when hero.mp4 is not uploaded
      });
    return () => {
      active = false;
    };
  }, []);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const flagshipProduct =
    products.find((p) => p.id === 'lum-bij-01') ||
    products.find((p) => p.has3DModel) ||
    products[0];

  const handleQuickAdd = () => {
    if (flagshipProduct) {
      addToCart(flagshipProduct, flagshipProduct.variants[0], 1);
    }
  };

  // Scènes cinématiques 4K mettant en valeur nos bijoux d'art
  const cinematicScenes = [
    {
      title: 'I. La Souveraine d’Or',
      subtitle: 'Torque Martelé 24K & Cauris Naturels',
      image: JEWELRY_IMAGES.torqueSovereign,
      timecode: '00:00 - 00:04',
      lens: 'Arri Master Macro 100mm',
    },
    {
      title: 'II. Spirale Terre Mère',
      subtitle: 'Manchette Dorée face à l’Atlantique',
      image: JEWELRY_IMAGES.cuffOcean,
      timecode: '00:04 - 00:08',
      lens: 'Cooke Anamorphic 50mm',
    },
    {
      title: 'III. Horizons & Œil de Tigre',
      subtitle: 'Texture Ciselée & Pierre Ambrée',
      image: JEWELRY_IMAGES.earringTigereye,
      timecode: '00:08 - 00:12',
      lens: 'Leica Summilux-C 35mm',
    },
    {
      title: 'IV. Rayons Solaires & Ondes',
      subtitle: 'Sculpture d’Oreille en Fil d’Or',
      image: JEWELRY_IMAGES.earcuffSun,
      timecode: '00:12 - 00:16',
      lens: 'Arri Signature Prime 40mm',
    },
  ];

  // Auto-advance scenes and timeline progress when playing
  useEffect(() => {
    if (!isPlaying || viewMode !== 'video') return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + 0.5;
        if (next >= 100) {
          setCurrentSceneIndex((s) => (s + 1) % cinematicScenes.length);
          return 0;
        }
        return next;
      });
    }, 80);

    return () => clearInterval(interval);
  }, [isPlaying, viewMode, cinematicScenes.length]);

  // Subtle floating light caustics canvas overlay
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || viewMode !== 'video') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let t = 0;

    const render = () => {
      t += 0.015;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const grad = ctx.createRadialGradient(
        canvas.width * (0.5 + Math.sin(t * 0.4) * 0.2),
        canvas.height * (0.4 + Math.cos(t * 0.3) * 0.15),
        20,
        canvas.width * 0.5,
        canvas.height * 0.5,
        canvas.width * 0.65
      );
      grad.addColorStop(0, 'rgba(212, 175, 55, 0.16)');
      grad.addColorStop(0.5, 'rgba(212, 175, 55, 0.04)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = 'rgba(255, 235, 175, 0.08)';
      const flareY = canvas.height * (0.45 + Math.sin(t * 0.2) * 0.05);
      ctx.fillRect(0, flareY - 1, canvas.width, 2);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [viewMode]);

  const activeScene = cinematicScenes[currentSceneIndex];

  return (
    <section className="relative w-full md:min-h-[85vh] lg:min-h-[92vh] flex flex-col justify-between bg-[#0D0D11] border-b border-white/10 overflow-hidden select-none">
      {/* Barre Switcher Mobile dédiée au-dessus du cadre (zéro superposition sur téléphone) */}
      <div className="md:hidden px-4 py-2.5 bg-[#0A0A0D] border-b border-white/10 flex items-center justify-between gap-2">
        <div className="inline-flex items-center p-0.5 bg-black border border-white/15">
          <button
            onClick={() => setViewMode('video')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
              viewMode === 'video'
                ? 'bg-[#D4AF37] text-black font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Film className="w-3 h-3" />
            Film 4K
          </button>
          <button
            onClick={() => setViewMode('3d')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
              viewMode === '3d'
                ? 'bg-[#D4AF37] text-black font-bold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Rotate3d className="w-3 h-3" />
            Studio 3D
          </button>
        </div>

        <button
          onClick={() => setIsStoryboardOpen(true)}
          className="flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-mono uppercase text-[#D4AF37] border border-[#D4AF37]/30 bg-[#D4AF37]/10 cursor-pointer"
        >
          <Compass className="w-3 h-3" />
          Fiche 4K
        </button>
      </div>

      {/* Scène Visuelle Principale (Démarre en mode Film 4K) */}
      <div className="relative w-full flex-1 min-h-[430px] sm:min-h-[540px] lg:min-h-[720px]">
        {viewMode === 'video' ? (
          <div className="relative w-full h-[460px] sm:h-[600px] md:h-[740px] lg:h-[820px] bg-black overflow-hidden flex items-center justify-center">
            {!videoHasError ? (
              <video
                ref={videoRef}
                src="/videos/hero.mp4"
                autoPlay
                loop
                muted={isMuted}
                playsInline
                poster={JEWELRY_IMAGES.torqueSovereign}
                onError={() => setVideoHasError(true)}
                className="w-full h-full object-cover opacity-85"
              />
            ) : (
              <div className="absolute inset-0">
                {cinematicScenes.map((scene, idx) => (
                  <div
                    key={idx}
                    className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                      idx === currentSceneIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  >
                    <img
                      src={scene.image}
                      alt={scene.title}
                      className={`w-full h-full object-cover object-center transition-transform duration-[8000ms] ease-out ${
                        idx === currentSceneIndex && isPlaying ? 'scale-110' : 'scale-100'
                      }`}
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Simulation d'éclats dorés */}
            <canvas
              ref={canvasRef}
              width={800}
              height={450}
              className="absolute inset-0 w-full h-full pointer-events-none mix-blend-screen opacity-75"
            />

            {/* Vignetage & Contraste Éditorial */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D11] via-[#0D0D11]/25 to-black/55 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0D0D11]/85 via-transparent to-[#0D0D11]/55 pointer-events-none" />

            {/* Répères de cadrage discrets sur desktop */}
            <div className="hidden md:block absolute top-6 left-6 w-8 h-8 border-t border-l border-white/25 pointer-events-none" />
            <div className="hidden md:block absolute top-6 right-6 w-8 h-8 border-t border-r border-white/25 pointer-events-none" />

            {/* Panneau Gauche : Titre & Collection */}
            <div className="absolute top-5 left-4 sm:top-8 sm:left-8 md:left-12 z-20 max-w-[90%] sm:max-w-lg pointer-events-none">
              <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1 bg-black/65 backdrop-blur-md border border-[#D4AF37]/40 text-[9px] sm:text-[10px] font-mono tracking-widest uppercase text-[#D4AF37] mb-3 sm:mb-4">
                <Sparkles className="w-3 h-3" />
                Haute Joaillerie Sculpturale • 4K
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-8xl font-editorial font-normal tracking-tight text-white leading-[0.95] drop-shadow-2xl">
                SCULPTURES
                <span className="block italic text-[#D4AF37] font-light text-2xl sm:text-4xl lg:text-5xl mt-1">
                  d’Or &amp; de Cauris
                </span>
              </h1>
            </div>

            {/* Barre de lecture & Chapitres Vidéo */}
            <div className="absolute bottom-4 sm:bottom-16 md:bottom-20 left-4 right-4 sm:left-8 sm:right-8 md:left-12 md:right-12 z-30 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              {/* Contrôles Transport & Chapitre */}
              <div className="bg-black/75 backdrop-blur-xl border border-white/15 p-3 sm:p-4 max-w-md w-full">
                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 mb-1.5">
                  <span className="flex items-center gap-1.5 text-[#D4AF37]">
                    <Aperture className="w-3 h-3 animate-spin" style={{ animationDuration: '8s' }} />
                    {activeScene.lens}
                  </span>
                  <span>{activeScene.timecode}</span>
                </div>

                <div className="flex items-center justify-between gap-3 mb-2.5">
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-medium text-white truncate">
                      {activeScene.title}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      {activeScene.subtitle}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="p-2 bg-white/10 hover:bg-[#D4AF37] hover:text-black text-white transition-colors cursor-pointer"
                      title={isPlaying ? 'Pause' : 'Lecture'}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="p-2 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                      title="Audio"
                    >
                      {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Barre de progression des 4 scènes */}
                <div className="grid grid-cols-4 gap-1.5">
                  {cinematicScenes.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setCurrentSceneIndex(i);
                        setProgress(0);
                      }}
                      className="h-1 bg-white/15 overflow-hidden relative cursor-pointer"
                      title={`Plan ${i + 1}`}
                    >
                      <div
                        className="h-full bg-[#D4AF37] transition-all duration-100"
                        style={{
                          width:
                            i < currentSceneIndex
                              ? '100%'
                              : i === currentSceneIndex
                              ? `${progress}%`
                              : '0%',
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Bouton Fiche Production Desktop */}
              <button
                onClick={() => setIsStoryboardOpen(true)}
                className="hidden sm:inline-flex self-start sm:self-auto items-center gap-2 px-4 py-2.5 bg-black/75 hover:bg-black border border-white/20 hover:border-[#D4AF37] text-xs font-mono tracking-wider text-zinc-200 transition-all cursor-pointer backdrop-blur-md"
              >
                <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Dossier Production &amp; Film 4K</span>
                <Maximize className="w-3 h-3 opacity-60 ml-1" />
              </button>
            </div>
          </div>
        ) : (
          <div className="relative w-full h-[460px] sm:h-[600px] md:h-[740px] lg:h-[820px]">
            <Hero3DPerfume />
          </div>
        )}

        {/* Switcher Flottant Desktop (Film 4K <-> Studio 3D) */}
        <div className="hidden md:flex absolute top-6 right-6 z-40 items-center p-1 bg-black/80 backdrop-blur-xl border border-white/20 shadow-2xl">
          <button
            onClick={() => setViewMode('video')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-mono tracking-wider uppercase transition-all cursor-pointer ${
              viewMode === 'video'
                ? 'bg-[#D4AF37] text-black font-semibold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            Film 4K
          </button>

          <button
            onClick={() => setViewMode('3d')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-mono tracking-wider uppercase transition-all cursor-pointer ${
              viewMode === '3d'
                ? 'bg-[#D4AF37] text-black font-semibold'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Rotate3d className="w-3.5 h-3.5" />
            Studio 3D
          </button>
        </div>
      </div>

      {/* Manifeste Éditorial & Boutons d'Action */}
      <div className="relative z-10 px-4 sm:px-6 lg:px-12 py-6 md:py-10 bg-[#0D0D11] border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-5 lg:gap-8">
          <div className="max-w-xl">
            <p className="text-sm md:text-base text-zinc-300 font-light leading-relaxed">
              « Chaque bijou est une sculpture solaire, forgée à la main entre la tradition
              d’orfèvrerie marocaine et l’héritage artistique africain. »
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <button
              onClick={() => flagshipProduct && navigateTo('fiche_produit', flagshipProduct.id)}
              className="group px-5 sm:px-6 py-3.5 bg-white text-black font-medium text-xs sm:text-sm tracking-wide uppercase flex items-center justify-center gap-2.5 hover:bg-[#F3E5AB] transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4 shrink-0" />
              <span>Découvrir la Pièce</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 shrink-0" />
            </button>

            <button
              onClick={handleQuickAdd}
              className="px-5 sm:px-6 py-3.5 bg-[#D4AF37] text-black font-medium text-xs sm:text-sm tracking-wide uppercase flex items-center justify-center gap-2 hover:bg-[#AA820A] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span>
                Acquérir le Torque · {flagshipProduct?.priceMAD.toLocaleString('fr-MA')} MAD
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Modale Fiche Production */}
      <StoryboardModal
        isOpen={isStoryboardOpen}
        onClose={() => setIsStoryboardOpen(false)}
      />
    </section>
  );
};
