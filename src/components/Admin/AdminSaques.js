import { useCallback, useEffect, useState } from 'react';
import { Banknote, RefreshCw, Loader2 } from 'lucide-react';
import adminService from '../../services/admin.service';
import { useNotification } from '../../contexts/NotificationContext';
import { formatarReal, formatarData } from './adminFormatadores';

const badgeStatusSaque = (status) => {
  switch (status) {
    case 'APROVADO':
    case 'CONCLUIDO':
      return 'bg-green-500/15 text-green-300 border-green-500/30';
    case 'REJEITADO':
      return 'bg-red-500/15 text-red-300 border-red-500/30';
    case 'PROCESSANDO':
      return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
    default:
      return 'bg-amber-500/15 text-amber-200 border-amber-500/30';
  }
};

// Página do administrador: solicitações de saque de comissão dos colaboradores.
export const AdminSaques = () => {
  const { addNotification } = useNotification();
  const [saques, setSaques] = useState([]);
  const [loading, setLoading] = useState(true);

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      setSaques(await adminService.listarSaques());
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erro',
        message: error.response?.data?.message || 'Não foi possível carregar os saques.',
      });
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Banknote className="text-purple-300" /> Solicitações de saque
          </h1>
          <p className="text-sm text-gray-300">
            Pedidos de saque de comissão enviados pelos colaboradores.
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
        ) : saques.length === 0 ? (
          <p className="text-sm text-gray-400">Nenhuma solicitação de saque recebida.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-gray-400">
                  <th className="py-2">Colaborador</th>
                  <th className="py-2">Valor</th>
                  <th className="py-2">Chave Pix</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Solicitado em</th>
                </tr>
              </thead>
              <tbody>
                {saques.map((s) => (
                  <tr key={s.id} className="border-t border-white/10">
                    <td className="py-2">
                      <p className="font-medium">{s.colaborador?.nome || 'Colaborador'}</p>
                      <p className="text-xs text-gray-400">{s.colaborador?.email}</p>
                    </td>
                    <td className="py-2 font-semibold text-purple-200">{formatarReal(s.valor)}</td>
                    <td className="py-2 text-xs text-gray-300 break-all">{s.chavePix || '—'}</td>
                    <td className="py-2">
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${badgeStatusSaque(
                          s.status
                        )}`}
                      >
                        {s.status}
                      </span>
                    </td>
                    <td className="py-2">{formatarData(s.criadoEm)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminSaques;
