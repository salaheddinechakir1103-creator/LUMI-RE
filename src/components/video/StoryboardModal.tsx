import React from 'react';
import { X, Film, Copy, Check, Sparkles, Video, Aperture, Layers } from 'lucide-react';

interface StoryboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StoryboardModal: React.FC<StoryboardModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const masterPrompt = `Commercial ultra-luxe 8K photoréaliste pour la collection « SCULPTURES D'OR & CAURIS » de la Maison Lumière.
Format : 16:9 4K UHD, 60fps, Seamless Loop.
Rendu : Cinema 4D Octane / Unreal Engine 5.4 Lumen / Runway Gen-3 Alpha.

Plan d'ouverture en macro extrême sur le COLLIER TORQUE SOUVERAINE D'OR posé sur un buste de velours rouge rubis profond, éclairé par une lumière dorée rasante de fin d'après-midi.
La caméra glisse le long de l'arc rigide en laiton plaqué or 24 carats jusqu'au médaillon Afrique martelé au marteau d'orfèvre, révélant la texture organique du métal et l'éclat nacré du véritable coquillage cauri serti en son cœur.

Mouvement de caméra : Travelling circulaire fluide à 50mm anamorphique.
Plan suivant sur la Manchette Spirale Terre Mère portée au soleil face aux vagues turquoise, puis sur le bijou d'oreille Rayons Solaires captant des éclats de lumière ambrée au ralenti (120fps).
Étalonnage : Or solaire impérial, velours profond, peau lumineuse, contraste cinématographique, grain pellicule 35mm délicat.`;

  const copyPrompt = () => {
    navigator.clipboard.writeText(masterPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const storyboardShots = [
    {
      shot: 'Plan 01',
      title: 'Torque Souveraine & Velours Rubis (00:00 - 00:04)',
      lens: 'Arri Master Macro 100mm f/2.0',
      description: 'Lumière rasante caressant les courbes du torque rigide en or 24 carats et les reliefs martelés du médaillon Afrique central.',
      lighting: 'Soleil couchant direct + réflecteur doré à 45°',
    },
    {
      shot: 'Plan 02',
      title: 'Manchette Spirale Terre Mère (00:04 - 00:08)',
      lens: 'Cooke Anamorphic 50mm T1.9',
      description: 'En extérieur bord de mer : la double spirale dorée et ses deux cauris sculptés scintillent devant l’écume turquoise de l’océan.',
      lighting: 'Lumière naturelle zénithale adoucie par diffuseur soyeux',
    },
    {
      shot: 'Plan 03',
      title: 'Horizons & Œil de Tigre (00:08 - 00:12)',
      lens: 'Leica Summilux-C 35mm',
      description: 'Gros plan sur les boucles suspendues : la pierre d’Œil de Tigre s’illumine au cœur de l’anneau doré à chaque mouvement de nuque.',
      lighting: 'Rim light chaude 3200K créant un halo doré sur le profil',
    },
    {
      shot: 'Plan 04',
      title: 'Rayons Solaires & Ondes d’Or (00:12 - 00:16)',
      lens: 'Arri Signature Prime 40mm',
      description: 'Les tiges radiales du bijou d’oreille solaire projettent de subtiles étincelles ambrées avant un fondu fluide vers le premier plan.',
      lighting: 'Key light sculpturale + poussières d’or en suspension',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#121218] border border-white/15 p-6 md:p-8 shadow-2xl my-8">
        <div className="flex items-start justify-between border-b border-white/10 pb-5 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37]">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono tracking-widest text-[#D4AF37]">
                Dossier de Production Joaillière
              </span>
              <h3 className="text-2xl font-editorial text-white">
                Fiche Technique du Film Cinématique 4K
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mb-6 p-4 bg-black/50 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Video className="w-5 h-5 text-[#D4AF37] shrink-0" />
            <div>
              <div className="text-xs font-mono text-zinc-200">
                Emplacement Fichier : <code className="text-[#D4AF37]">/public/videos/hero.mp4</code>
              </div>
              <div className="text-[11px] text-zinc-400 mt-0.5">
                Prêt pour intégration immédiate de rendu MP4 / WebM Ultra HD 60fps
              </div>
            </div>
          </div>
          <span className="text-[11px] font-mono uppercase px-2.5 py-1 bg-amber-500/10 text-amber-300 border border-amber-500/30 whitespace-nowrap">
            Slot Actif & Prêt
          </span>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase font-mono tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              Prompt IA & Pipeline de Rendu 3D (Sora / Runway / Unreal Engine 5.4)
            </span>
            <button
              onClick={copyPrompt}
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-mono text-[#D4AF37] hover:text-white bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copié dans le presse-papier !</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copier le Prompt</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-4 bg-black/60 border border-white/10 text-xs text-zinc-300 font-mono whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
            {masterPrompt}
          </pre>
        </div>

        <div>
          <h4 className="text-sm uppercase font-mono tracking-wider text-zinc-300 mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#D4AF37]" />
            Storyboard & Découpage Technique Plan par Plan
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {storyboardShots.map((item, idx) => (
              <div key={idx} className="p-4 bg-white/[0.02] border border-white/10 hover:border-[#D4AF37]/30 transition-colors">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-mono text-[#D4AF37] font-semibold">{item.shot}</span>
                  <span className="text-[10px] font-mono text-zinc-400">{item.lens}</span>
                </div>
                <h5 className="text-sm font-medium text-white mb-1.5">{item.title}</h5>
                <p className="text-xs text-zinc-400 leading-relaxed mb-2.5">{item.description}</p>
                <div className="text-[10px] text-zinc-400 pt-2 border-t border-white/5 flex items-center gap-1">
                  <Aperture className="w-3 h-3 text-[#D4AF37]" />
                  <span>Éclairage : {item.lighting}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-white/10 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-[#D4AF37] text-black font-medium text-xs tracking-wider uppercase hover:bg-[#AA820A] transition-colors cursor-pointer"
          >
            Fermer le Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
