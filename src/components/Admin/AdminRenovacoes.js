import { useCallback, useEffect, useState } from 'react';
import { Wallet, RefreshCw, Check, X, Loader2 } from 'lucide-react';
import adminService from '../../services/admin.service';
import { useNotification } from '../../contexts/NotificationContext';
import { formatarReal, formatarData } from './adminFormatadores';

const badgeStatusRenovacao = (status) => {
  switch (status) {
    case 'APROVADA':
      return 'bg-green-500/15 text-green-300 border-green-500/30';
    case 'REJEITADA':
      return 'bg-red-500/15 text-red-300 border-red-500/30';
    case 'CANCELADA':
      return 'bg-slate-500/15 text-slate-300 border-slate-500/30';
    default:
      return 'bg-amber-500/15 text-amber-200 border-amber-500/30';
  }
};

// Página do administrador: solicitações de renovação de assinatura via Pix.
export const AdminRenovacoes = () => {
  const { addNotification } = useNotification();
  const [renovacoes, setRenovacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processandoId, setProcessandoId] = useState(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      setRenovacoes(await adminService.listarRenovacoes());
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erro',
        message: error.response?.data?.message || 'Não foi possível carregar as renovações.',
      });
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const handleAprovar = async (id) => {
    setProcessandoId(id);
    try {
      await adminService.aprovarRenovacao(id);
      addNotification({
        type: 'success',
        title: 'Renovação aprovada',
        message: 'O plano foi ativado por 30 dias.',
      });
      await carregar();
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erro',
        message: error.response?.data?.message || 'Não foi possível aprovar a renovação.',
      });
    } finally {
      setProcessandoId(null);
    }
  };

  const handleRejeitar = async (id) => {
    const motivo = window.prompt('Motivo da rejeição (opcional):') ?? '';
    setProcessandoId(id);
    try {
      await adminService.rejeitarRenovacao(id, motivo);
      addNotification({
        type: 'info',
        title: 'Solicitação rejeitada',
        message: 'O usuário poderá enviar uma nova solicitação.',
      });
      await carregar();
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erro',
        message: error.response?.data?.message || 'Não foi possível rejeitar a renovação.',
      });
    } finally {
      setProcessandoId(null);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Wallet className="text-purple-300" /> Renovações de assinatura
          </h1>
          <p className="text-sm text-gray-300">
            Confira o Pix recebido e libere o plano do usuário por 30 dias.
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

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-gray-300">
            <Loader2 className="animate-spin mr-2" /> Carregando...
          </div>
        ) : renovacoes.length === 0 ? (
          <p className="text-sm text-gray-400">Nenhuma solicitação recebida.</p>
        ) : (
          <ul className="space-y-3">
            {renovacoes.map((r) => (
              <li key={r.id} className="rounded-xl border border-white/10 bg-black/20 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      {r.usuario?.nome || 'Usuário'} — {r.plano}
                    </p>
                    <p className="text-xs text-gray-400">
                      {r.usuario?.email} • {formatarData(r.criadoEm)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${badgeStatusRenovacao(
                      r.status
                    )}`}
                  >
                    {r.status}
                  </span>
                </div>
                <p className="text-sm text-gray-200">
                  Valor:{' '}
                  <span className="font-semibold text-purple-200">{formatarReal(r.valor)}</span>
                </p>
                {r.chavePix && (
                  <p className="text-xs text-gray-400 break-all">Chave Pix: {r.chavePix}</p>
                )}
                {r.motivoRejeicao && (
                  <p className="text-xs text-red-300">Motivo: {r.motivoRejeicao}</p>
                )}
                {r.status === 'PENDENTE' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleAprovar(r.id)}
                      disabled={processandoId === r.id}
                      className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-500 disabled:opacity-50"
                    >
                      {processandoId === r.id ? (
                        <Loader2 className="animate-spin" size={16} />
                      ) : (
                        <Check size={16} />
                      )}
                      Aprovar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRejeitar(r.id)}
                      disabled={processandoId === r.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-400/40 px-4 py-2 text-sm text-red-200 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      <X size={16} /> Rejeitar
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default AdminRenovacoes;
