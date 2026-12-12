import { useRef, useState } from 'react';
import { Cloud, Download, LogOut, RotateCcw, Upload, X } from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import type { PlannerBackup, ThemeMode } from '../types/planner';

interface AuthModalProps {
  open: boolean;
  theme: ThemeMode;
  isSupabaseConfigured: boolean;
  user: User | null;
  syncError: string | null;
  backupData: PlannerBackup;
  onClose: () => void;
  onSignIn: (email: string, password: string) => Promise<{ error: string | null }>;
  onSignUp: (email: string, password: string) => Promise<{ error: string | null }>;
  onSignOut: () => Promise<void>;
  onImportBackup: (backup: PlannerBackup) => Promise<void>;
  onResetDefaults: () => Promise<void>;
}

export function AuthModal({
  open,
  theme,
  isSupabaseConfigured,
  user,
  syncError,
  backupData,
  onClose,
  onSignIn,
  onSignUp,
  onSignOut,
  onImportBackup,
  onResetDefaults
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const isLight = theme === 'light';
  const modalBg = isLight
    ? 'bg-white text-slate-900 border-slate-200'
    : 'bg-slate-900 text-slate-100 border-slate-800';
  const fieldBg = isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950 border-slate-800';
  const mutedText = isLight ? 'text-slate-500' : 'text-slate-400';

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);
    const res =
      mode === 'login'
        ? await onSignIn(email.trim(), password)
        : await onSignUp(email.trim(), password);
    setBusy(false);

    if (res.error) {
      setFeedback(res.error);
    } else if (mode === 'signup') {
      setFeedback('Conta criada! Se o Supabase exigir confirmação de e-mail, confira sua caixa de entrada.');
    } else {
      onClose();
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'devflow-planner-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4">
      <div className={`w-full max-w-md rounded-t-3xl border p-5 shadow-2xl sm:rounded-2xl ${modalBg}`}>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-bold sm:text-lg">Nuvem (Supabase) &amp; Backup</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 hover:bg-slate-500/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className={`mb-4 rounded-xl border p-3.5 text-xs leading-relaxed ${fieldBg}`}>
            <p className="font-bold text-amber-400">Modo Local ativo no momento</p>
            <p className={`mt-1 ${mutedText}`}>
              Para sincronizar automaticamente entre PC e celular, crie um projeto grátis no Supabase,
              execute o arquivo <code>supabase/schema.sql</code> e adicione{' '}
              <code>VITE_SUPABASE_URL</code> e <code>VITE_SUPABASE_ANON_KEY</code> no seu{' '}
              <code>.env</code> (ou nos Secrets do GitHub Pages).
            </p>
          </div>
        ) : user ? (
          <div className={`mb-4 space-y-3 rounded-xl border p-3.5 ${fieldBg}`}>
            <div className="text-xs">
              <div className={mutedText}>Conectado como:</div>
              <div className="font-bold text-emerald-400">{user.email}</div>
            </div>
            <p className={`text-xs ${mutedText}`}>
              Suas tarefas, agenda semanal e métricas sincronizam em tempo real entre computador e celular.
            </p>
            <button
              type="button"
              onClick={() => void onSignOut()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair da nuvem (voltar para Modo Local)
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleAuth(e)} className="mb-4 space-y-3">
            <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-700/40 p-1">
              <button
                type="button"
                onClick={() => setMode('login')}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  mode === 'login' ? 'bg-indigo-600 text-white' : mutedText
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`rounded-lg py-1.5 text-xs font-bold ${
                  mode === 'signup' ? 'bg-indigo-600 text-white' : mutedText
                }`}
              >
                Criar Conta
              </button>
            </div>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu-email@exemplo.com"
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-indigo-500 ${fieldBg}`}
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha (mínimo 6 caracteres)"
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-indigo-500 ${fieldBg}`}
            />

            {(feedback || syncError) && (
              <p className="rounded-xl bg-amber-500/15 px-3 py-2 text-xs text-amber-300">
                {feedback || syncError}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
            >
              {busy ? 'Aguarde...' : mode === 'login' ? 'Conectar e Sincronizar' : 'Criar Conta na Nuvem'}
            </button>
          </form>
        )}

        <div className="space-y-2 border-t border-slate-700/30 pt-3">
          <div className={`text-xs font-bold uppercase ${mutedText}`}>Backup e Restauração</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${fieldBg}`}
            >
              <Download className="h-3.5 w-3.5" />
              Exportar JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${fieldBg}`}
            >
              <Upload className="h-3.5 w-3.5" />
              Importar JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  try {
                    const parsed = JSON.parse(String(reader.result)) as PlannerBackup;
                    if (Array.isArray(parsed.tasks) && Array.isArray(parsed.blocks)) {
                      void onImportBackup(parsed);
                      setFeedback('Backup importado com sucesso!');
                    }
                  } catch {
                    setFeedback('Arquivo JSON inválido.');
                  }
                };
                reader.readAsText(file);
                e.target.value = '';
              }}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Restaurar roteiro e semana padrão?')) {
                void onResetDefaults();
                onClose();
              }
            }}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurar Padrão dos 6 Projetos
          </button>
        </div>
      </div>
    </div>
  );
}
