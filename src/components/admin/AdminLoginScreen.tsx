import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  Shield,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';

export const AdminLoginScreen: React.FC = () => {
  const { loginAdmin, navigateTo } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = loginAdmin(email, password);
    if (!res.success) {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D11] text-zinc-100 flex flex-col justify-between px-4 sm:px-6 pt-6 pb-8">
      {/* Top Bar */}
      <header className="max-w-md w-full mx-auto flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => navigateTo('accueil')}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400 hover:text-white transition-colors cursor-pointer py-1"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" />
          <span>Retour à la Boutique</span>
        </button>

        <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#D4AF37]">
          Accès Direction
        </span>
      </header>

      {/* Main Card */}
      <main className="max-w-md w-full mx-auto my-8 bg-[#121218] border border-white/10 shadow-2xl">
        {/* Luxury Header */}
        <div className="p-6 sm:p-8 border-b border-white/10 text-center bg-gradient-to-b from-[#16161F] to-[#121218]">
          <div className="w-12 h-12 mx-auto mb-4 bg-[#D4AF37]/10 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
            <Shield className="w-5 h-5" />
          </div>
          <div className="text-2xl font-editorial tracking-[0.25em] text-white font-light">
            LUMIÈRE
          </div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#D4AF37] mt-1.5">
            Console Administrateur
          </p>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-5">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3 bg-red-950/50 border border-red-500/40 text-red-200 text-xs">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Adresse E-mail Administrateur
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@lumiere.ma"
                  className="w-full bg-black/50 border border-white/15 pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                Mot de Passe
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-black/50 border border-white/15 pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 p-0.5 text-zinc-400 hover:text-white cursor-pointer"
                  aria-label={showPassword ? 'Masquer' : 'Afficher'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#D4AF37] hover:bg-[#AA820A] text-black text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Accéder à la Console</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="pt-3 border-t border-white/10 text-[11px] font-mono text-zinc-500 text-center leading-relaxed">
            Accès réservé à la direction. L’ajout de nouveaux comptes administrateurs s’effectue depuis les Paramètres Maison.
          </p>
        </div>
      </main>

      {/* Footer Note */}
      <footer className="max-w-md w-full mx-auto text-center text-[11px] font-mono text-zinc-500">
        Maison Lumière · Session d’administration sécurisée
      </footer>
    </div>
  );
};
