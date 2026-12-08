import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, ShieldCheck, Wallet, Banknote, RefreshCw, Loader2 } from 'lucide-react';
import adminService from '../../services/admin.service';
import { useNotification } from '../../contexts/NotificationContext';
import ImagemCard from '../ui/ImagemCard';

// Visão geral do administrador: contadores e atalhos para as demais páginas.
export const AdminVisaoGeral = () => {
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  const [resumo, setResumo] = useState(null);
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      setResumo(await adminService.obterResumo());
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erro',
        message: error.response?.data?.message || 'Não foi possível carregar o resumo.',
      });
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const cards = [
    {
      rotulo: 'Colaboradores',
      valor: resumo?.colaboradores ?? 0,
      sub: 'Contas de revenda',
      icone: <ShieldCheck size={20} />,
    },
    {
      rotulo: 'Usuários',
      valor: resumo?.usuarios ?? 0,
      sub: 'Criados pelos colaboradores',
      icone: <Users size={20} />,
    },
    {
      rotulo: 'Renovações pendentes',
      valor: resumo?.renovacoesPendentes ?? 0,
      sub: 'Aguardando aprovação do Pix',
      icone: <Wallet size={20} />,
    },
    {
      rotulo: 'Saques pendentes',
      valor: resumo?.saquesPendentes ?? 0,
      sub: 'Pedidos de comissão',
      icone: <Banknote size={20} />,
    },
  ];

  const atalhos = [
    {
      img: '/colaboradores.webp',
      titulo: 'Colaboradores',
      descricao: 'Contas e clientes indicados',
      to: '/admin/colaboradores',
    },
    {
      img: '/saque.webp',
      titulo: 'Solicitações de saque',
      descricao: 'Comissões dos colaboradores',
      to: '/admin/saques',
    },
    {
      img: '/assinatura.webp',
      titulo: 'Renovações de assinatura',
      descricao: 'Pix aguardando liberação',
      to: '/admin/renovacoes',
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <ShieldCheck className="text-purple-300" /> Painel do Administrador
          </h1>
          <p className="text-sm text-gray-300">
            Acompanhe colaboradores, usuários, saques e renovações de assinatura.
          </p>
        </div>
        <button
          type="button"
          onClick={carregar}
          disabled={loading}
          className="mt-2 inline-flex items-center gap-2 self-start rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/10 disabled:opacity-50 sm:mt-0"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Atualizar
        </button>
      </header>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-gray-300">
          <Loader2 className="animate-spin mr-2" /> Carregando...
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => (
              <div key={card.rotulo} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="flex items-center gap-2 text-purple-200">
                  {card.icone}
                  <span className="text-sm font-medium">{card.rotulo}</span>
                </div>
                <p className="mt-2 text-2xl font-bold">{card.valor}</p>
                <p className="text-xs text-gray-400">{card.sub}</p>
              </div>
            ))}
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-semibold">Acesso rápido</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {atalhos.map((atalho) => (
                <ImagemCard
                  key={atalho.to}
                  img={atalho.img}
                  titulo={atalho.titulo}
                  descricao={atalho.descricao}
                  onClick={() => navigate(atalho.to)}
                />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default AdminVisaoGeral;
