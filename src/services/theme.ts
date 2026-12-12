// Tema claro/escuro da Central de Atendimento.
// A preferência fica salva apenas neste dispositivo (localStorage).
// Padrão: "automatico" — segue o tema do celular e acompanha mudanças
// em tempo real enquanto o app está aberto.

export type ThemePreference = 'claro' | 'escuro' | 'automatico';

export const THEME_STORAGE_KEY = 'evolution_fitness_theme_v1';

const DARK_QUERY = '(prefers-color-scheme: dark)';

export function getThemePreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'claro' || saved === 'escuro' || saved === 'automatico') {
      return saved;
    }
  } catch {
    // localStorage indisponível: segue o padrão automático
  }
  return 'automatico';
}

function resolveDark(preference: ThemePreference): boolean {
  if (preference === 'escuro') return true;
  if (preference === 'claro') return false;
  return window.matchMedia(DARK_QUERY).matches;
}

export function applyTheme(preference: ThemePreference = getThemePreference()): void {
  const dark = resolveDark(preference);
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}

export function setThemePreference(preference: ThemePreference): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Sem persistência neste dispositivo: aplica mesmo assim nesta sessão
  }
  applyTheme(preference);
}

let initialized = false;

export function initTheme(): void {
  applyTheme();
  if (initialized) return;
  initialized = true;

  // No modo automático, acompanha a troca de tema do celular ao vivo
  window.matchMedia(DARK_QUERY).addEventListener('change', () => {
    if (getThemePreference() === 'automatico') {
      applyTheme('automatico');
    }
  });

  // Sincroniza se a preferência mudar em outra aba do mesmo aparelho
  window.addEventListener('storage', (event) => {
    if (event.key === THEME_STORAGE_KEY) {
      applyTheme();
    }
  });
}
