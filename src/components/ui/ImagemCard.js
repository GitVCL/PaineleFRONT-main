import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

// Card de navegação com imagem, seguindo o padrão visual do sistema.
// Se a imagem não existir (ou falhar ao carregar), reserva o MESMO espaço com
// um placeholder — pronto para receber a arte definitiva depois (basta salvar o
// arquivo no caminho indicado em `img`, dentro de /public).
export const ImagemCard = ({ img, titulo, descricao, onClick }) => {
  const [falhou, setFalhou] = useState(!img);

  return (
    <button
      type="button"
      onClick={onClick}
      className="group w-full text-left transition-transform duration-300 hover:scale-[1.03]"
    >
      <div className="relative w-full aspect-[16/10] overflow-hidden rounded-xl border border-white/10 bg-white/5 shadow-lg transition-shadow duration-300 group-hover:shadow-xl">
        {!falhou && img ? (
          <img
            src={img}
            alt={titulo}
            onError={() => setFalhou(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 border border-dashed border-white/15 text-gray-400">
            <ImageIcon size={28} />
            <span className="px-3 text-center text-xs">Imagem em breve</span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
          <p className="text-sm font-semibold text-white">{titulo}</p>
          {descricao && <p className="text-xs text-gray-300">{descricao}</p>}
        </div>
      </div>
    </button>
  );
};

export default ImagemCard;
