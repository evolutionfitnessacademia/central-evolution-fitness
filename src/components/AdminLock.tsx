import { useState } from 'react';

// Senha do ADM guardada apenas neste dispositivo (hash SHA-256, sem senha
// padrão no código). A sessão vale até fechar a aba/navegador.
export const ADMIN_PW_KEY = 'evolution_fitness_admin_pw_v1';
export const ADMIN_SESSION_KEY = 'evolution_fitness_admin_session_v1';

export function isAdminUnlocked(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

type AdminLockProps = {
  mode: 'gate' | 'change';
  onUnlock: () => void;
  onBack: () => void;
};

export default function AdminLock({ mode, onUnlock, onBack }: AdminLockProps) {
  const [hasPassword] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ADMIN_PW_KEY) !== null;
    } catch {
      return false;
    }
  });
  const [password, setPassword] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isSetup = mode === 'gate' && !hasPassword;

  const title = isSetup
    ? 'Criar senha do ADM'
    : mode === 'change'
      ? 'Alterar senha do ADM'
      : 'Senha do ADM';

  const subtitle = isSetup
    ? 'No primeiro acesso, crie uma senha para proteger a área administrativa. Ela fica salva apenas neste celular.'
    : mode === 'change'
      ? 'Digite a senha atual e escolha uma nova senha.'
      : 'Digite a senha para entrar na área administrativa.';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'change') {
      if (!currentPassword || !newPassword || !confirmPassword) {
        setError('Preencha todos os campos.');
        return;
      }
      if (newPassword.length < 6) {
        setError('A nova senha deve ter no mínimo 6 caracteres.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('A confirmação não confere com a nova senha.');
        return;
      }
      setBusy(true);
      try {
        const currentHash = await sha256Hex(currentPassword);
        if (currentHash !== localStorage.getItem(ADMIN_PW_KEY)) {
          setError('Senha atual incorreta.');
          return;
        }
        localStorage.setItem(ADMIN_PW_KEY, await sha256Hex(newPassword));
        onUnlock();
      } finally {
        setBusy(false);
      }
      return;
    }

    if (isSetup) {
      if (newPassword.length < 6) {
        setError('A senha deve ter no mínimo 6 caracteres.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('A confirmação não confere com a senha.');
        return;
      }
      setBusy(true);
      try {
        localStorage.setItem(ADMIN_PW_KEY, await sha256Hex(newPassword));
        sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
        onUnlock();
      } finally {
        setBusy(false);
      }
      return;
    }

    if (!password) {
      setError('Digite a senha do ADM.');
      return;
    }
    setBusy(true);
    try {
      const hash = await sha256Hex(password);
      if (hash !== localStorage.getItem(ADMIN_PW_KEY)) {
        setError('Senha incorreta.');
        return;
      }
      sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      onUnlock();
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-red-600 transition-all outline-none bg-white text-slate-900 placeholder:text-slate-400 [color-scheme:light]';

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 bg-black text-white p-4 z-10">
        <button
          onClick={onBack}
          className="text-white text-sm uppercase tracking-wider underline cursor-pointer"
        >
          Voltar
        </button>
        <h1 className="font-bold uppercase text-xl mt-4">ADM — Central de Atendimento</h1>
      </header>

      <main className="p-6 space-y-6 max-w-2xl mx-auto">
        <div className="border border-red-600/30 bg-red-50/50 p-4 rounded-lg">
          <p className="text-xs uppercase font-bold tracking-wider text-red-600 mb-1">
            Área Administrativa
          </p>
          <p className="text-slate-700 text-sm leading-relaxed">{subtitle}</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="border border-slate-200 rounded-lg p-4 sm:p-6 bg-white shadow-sm space-y-4"
        >
          <h2 className="text-base font-bold text-black uppercase tracking-tight">{title}</h2>

          {mode === 'change' && (
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Senha atual
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={inputClass}
                autoComplete="current-password"
              />
            </div>
          )}

          {mode === 'gate' && !isSetup && (
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
                autoComplete="current-password"
              />
            </div>
          )}

          {(isSetup || mode === 'change') && (
            <>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {mode === 'change' ? 'Nova senha' : 'Senha'}
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputClass}
                  autoComplete="new-password"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Confirmar senha
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                  autoComplete="new-password"
                />
                <p className="text-xs text-slate-500 mt-1">Mínimo de 6 caracteres.</p>
              </div>
            </>
          )}

          {error && (
            <div className="border border-red-600 bg-red-50 p-3 rounded-lg">
              <p className="text-sm text-red-800 font-medium">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full bg-black text-white py-3 rounded-lg font-bold uppercase tracking-tight hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
          >
            {mode === 'change'
              ? 'Alterar senha'
              : isSetup
                ? 'Criar senha e entrar'
                : 'Entrar no ADM'}
          </button>
        </form>

        <p className="text-xs text-slate-500 leading-relaxed">
          A senha protege o ADM apenas neste celular. Em outro celular, o
          primeiro acesso pede para criar uma senha própria.
        </p>
      </main>
    </div>
  );
}