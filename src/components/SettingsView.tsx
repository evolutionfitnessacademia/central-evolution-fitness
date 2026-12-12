import { useState } from 'react';
import { Moon, Smartphone, Sun } from 'lucide-react';
import {
  getThemePreference,
  setThemePreference,
  ThemePreference,
} from '../services/theme';

const THEME_OPTIONS: {
  value: ThemePreference;
  label: string;
  description: string;
  Icon: typeof Sun;
}[] = [
  {
    value: 'claro',
    label: 'Claro',
    description: 'Fundo branco, como o app sempre foi',
    Icon: Sun,
  },
  {
    value: 'escuro',
    label: 'Escuro',
    description: 'Fundo preto, mais confortável à noite',
    Icon: Moon,
  },
  {
    value: 'automatico',
    label: 'Automático',
    description: 'Segue o tema do celular',
    Icon: Smartphone,
  },
];

export default function SettingsView({ onBack }: { onBack: () => void }) {
  const [theme, setTheme] = useState<ThemePreference>(() => getThemePreference());

  const handleSelectTheme = (preference: ThemePreference) => {
    setTheme(preference);
    setThemePreference(preference);
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 bg-black text-white p-4 z-10">
        <button onClick={onBack} className="text-white text-sm uppercase tracking-wider underline cursor-pointer">
          Voltar
        </button>
        <h1 className="font-bold uppercase text-xl mt-4">
          Configurações
        </h1>
      </header>
      <main className="p-6 space-y-6">
        <p className="text-slate-700 font-medium">
          Ajustes e preferências da Central de Atendimento.
        </p>

        <div className="border border-slate-200 rounded-lg p-6 bg-slate-50 space-y-4">
          <div className="space-y-1">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Aparência
            </h2>
            <p className="text-slate-600 text-sm leading-relaxed">
              Escolha o tema do aplicativo. A preferência fica salva apenas
              neste celular.
            </p>
          </div>

          <div className="space-y-3" role="radiogroup" aria-label="Tema do aplicativo">
            {THEME_OPTIONS.map(({ value, label, description, Icon }) => {
              const selected = theme === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleSelectTheme(value)}
                  className={`w-full text-left border rounded-lg p-4 flex items-center gap-4 transition-colors cursor-pointer ${
                    selected
                      ? 'border-black bg-black text-white'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-slate-400'
                  }`}
                >
                  <Icon className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span className="flex-1">
                    <span className="block font-bold uppercase tracking-tight">
                      {label}
                    </span>
                    <span
                      className={`block text-sm mt-0.5 ${
                        selected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {description}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      selected ? 'border-white' : 'border-slate-400'
                    }`}
                  >
                    {selected && <span className="w-2.5 h-2.5 rounded-full bg-red-600" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4">
          <button
            onClick={onBack}
            className="w-full bg-black text-white py-3 rounded-lg font-bold uppercase tracking-tight hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Voltar
          </button>
        </div>
      </main>
    </div>
  );
}
