import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWA } from '../../hooks/usePWA';

// Detecta iOS para adaptar as instruções (o Safari não dispara beforeinstallprompt).
const isIOS = () => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return /iPad|iPhone|iPod/.test(ua) || iPadOS;
};

// Botão "Baixar App": aciona o prompt nativo de instalação do PWA (Chrome/Edge/Android).
// Quando o navegador não oferece o prompt, exibe instruções de instalação manual.
export const BotaoBaixarApp = ({ className = '' }) => {
  const { isInstallable, isInstalled, installPWA } = usePWA();
  const [mostrarDica, setMostrarDica] = useState(false);

  // Já instalado: não há o que baixar.
  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const aceito = await installPWA();
      if (!aceito) setMostrarDica(true);
      return;
    }
    setMostrarDica((atual) => !atual);
  };

  return (
    <div className={`relative flex w-full sm:w-auto ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-6 py-3 text-base font-bold text-white bg-white/10 border border-white/10 rounded-xl hover:bg-white/20 transition-all backdrop-blur-sm sm:px-8 sm:py-4 sm:text-lg"
      >
        <Download className="w-5 h-5" />
        Baixar App
      </button>

      {mostrarDica && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 z-20 w-[min(18rem,calc(100vw-2rem))] text-left text-sm text-gray-200 bg-slate-900/95 border border-white/10 rounded-xl p-4 shadow-2xl backdrop-blur-md">
          <button
            type="button"
            onClick={() => setMostrarDica(false)}
            className="absolute top-2 right-2 p-1 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
          <p className="font-semibold text-white mb-1">Como instalar o app</p>
          {isIOS() ? (
            <p>
              No Safari, toque em <span className="text-white font-medium">Compartilhar</span> e depois em{' '}
              <span className="text-white font-medium">Adicionar à Tela de Início</span>.
            </p>
          ) : (
            <p>
              Abra o menu do navegador e escolha{' '}
              <span className="text-white font-medium">Instalar aplicativo</span> ou{' '}
              <span className="text-white font-medium">Adicionar à tela inicial</span>.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
