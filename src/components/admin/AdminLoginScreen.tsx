import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  Shield,
  Lock,
  Mail,
  User,
  Briefcase,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  KeyRound,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

export const AdminLoginScreen: React.FC = () => {
  const { adminAccount, loginAdmin, createAdminAccount, navigateTo } = useStore();

  const [mode, setMode] = useState<'login' | 'create'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Create account form
  const [newFullName, setNewFullName] = useState('');
  const [newRole, setNewRole] = useState('Administrateur Maison');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = loginAdmin(email, password);
    if (!res.success) {
      setErrorMsg(res.message);
    }
  };

  const handleFillDemoCredentials = () => {
    setErrorMsg(null);
    setEmail(adminAccount.email);
    setPassword(adminAccount.password);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (newPassword !== confirmPassword) {
      setErrorMsg('Les mots de passe ne correspondent pas.');
      return;
    }
    const res = createAdminAccount({
      fullName: newFullName,
      email: newEmail,
      role: newRole,
      password: newPassword,
    });
    if (!res.success) {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D11] text-zinc-100 flex flex-col justify-between px-4 sm:px-6 py-8">
      {/* Top Bar */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <button
          onClick={() => navigateTo('accueil')}
          className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-zinc-400 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour à la Boutique</span>
        </button>

        <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#D4AF37]">
          Accès Direction
        </span>
      </div>

      {/* Main Card */}
      <div className="max-w-md w-full mx-auto my-8 bg-[#121218] border border-white/10 shadow-2xl">
        {/* Luxury Header */}
        <div className="p-6 sm:p-8 border-b border-white/10 text-center bg-gradient-to-b from-[#16161F] to-[#121218]">
          <div className="w-12 h-12 mx-auto mb-4 bg-[#D4AF37]/10 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
            <Shield className="w-5 h-5" />
          </div>
          <div className="text-2xl font-editorial tracking-[0.25em] text-white font-light">
            LUMIÈRE
          </div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#D4AF37] mt-1">
            Compte Administrateur
          </p>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-white/10 text-xs font-mono uppercase tracking-wider">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`py-3.5 text-center transition-colors cursor-pointer border-b-2 ${
              mode === 'login'
                ? 'border-[#D4AF37] text-[#D4AF37] bg-white/[0.02] font-semibold'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('create');
              setErrorMsg(null);
            }}
            className={`py-3.5 text-center transition-colors cursor-pointer border-b-2 ${
              mode === 'create'
                ? 'border-[#D4AF37] text-[#D4AF37] bg-white/[0.02] font-semibold'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            Créer un Compte
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8 space-y-5">
          {errorMsg && (
            <div className="flex items-start gap-2.5 p-3 bg-red-950/50 border border-red-500/40 text-red-200 text-xs">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {mode === 'login' ? (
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

              {/* Active Demo Account Quick-Fill */}
              <div className="pt-4 border-t border-white/10">
                <div className="p-3.5 bg-white/[0.02] border border-white/10 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37] flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5" />
                      Identifiant Enregistré
                    </span>
                    <button
                      type="button"
                      onClick={handleFillDemoCredentials}
                      className="text-[11px] font-mono text-[#D4AF37] hover:text-[#F3E5AB] underline underline-offset-4 cursor-pointer"
                    >
                      Remplir auto
                    </button>
                  </div>
                  <div className="font-mono text-[11px] text-zinc-400 space-y-0.5">
                    <div>
                      E-mail : <span className="text-zinc-200">{adminAccount.email}</span>
                    </div>
                    <div>
                      Mot de passe : <span className="text-zinc-200">{adminAccount.password}</span>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="p-3 bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[11px] text-amber-100 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  Configurez votre propre compte administrateur pour sécuriser la Console Direction Maison Lumière.
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                  Nom Complet
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    placeholder="Ex: Nadia El Fassi"
                    className="w-full bg-black/50 border border-white/15 pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                  Fonction / Rôle
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="Directrice Générale"
                    className="w-full bg-black/50 border border-white/15 pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                  Adresse E-mail
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="direction@lumiere.ma"
                    className="w-full bg-black/50 border border-white/15 pl-10 pr-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                    Mot de Passe
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 6 caractères"
                    className="w-full bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1.5">
                    Confirmer
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Répéter"
                    className="w-full bg-black/50 border border-white/15 px-3 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#D4AF37] hover:bg-[#AA820A] text-black text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Créer &amp; Se Connecter</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Footer Note */}
      <div className="max-w-md w-full mx-auto text-center text-[11px] font-mono text-zinc-500">
        Maison Lumière · Session locale sécurisée dans le navigateur
      </div>
    </div>
  );
};
