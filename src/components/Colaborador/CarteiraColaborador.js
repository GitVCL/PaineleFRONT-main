import { useCallback, useEffect, useState } from 'react';
import { Users, UserCheck, Wallet, Mail, Phone, RefreshCw } from 'lucide-react';
import colaboradorService from '../../services/colaborador.service';
import { useNotification } from '../../contexts/NotificationContext';

// Formata um número em Real brasileiro.
const formatarReal = (valor) => {
  const numero = Number(valor || 0);
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const formatarData = (valor) => {
  if (!valor) return '—';
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? '—' : data.toLocaleDateString('pt-BR');
};

const badgeStatusCliente = (status) => {
  switch (status) {
    case 'ativo':
      return 'bg-green-500/15 text-green-300 border-green-500/30';
    case 'inativo':
      return 'bg-red-500/15 text-red-300 border-red-500/30';
    default:
      return 'bg-slate-500/15 text-slate-300 border-slate-500/30';
  }
};

const rotuloStatusCliente = (status) => {
  switch (status) {
    case 'ativo':
      return 'Ativo';
    case 'inativo':
      return 'Inativo';
    case 'gratuito':
      return 'Gratuito';
    default:
      return status || '—';
  }
};

// Carteira do colaborador: visão geral da revenda (clientes indicados e
// comissões). Espelha a "Carteira" do DVON, adaptada ao modelo do Painelé.
export const CarteiraColaborador = () => {
  const { addNotification } = useNotification();
  const [metricas, setMetricas] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const [dadosMetricas, dadosClientes] = await Promise.all([
        colaboradorService.obterMetricas(),
        colaboradorService.obterClientes(),
      ]);
      setMetricas(dadosMetricas || null);
      setClientes(dadosClientes || []);
    } catch (error) {
      setErro('Não foi possível carregar os dados da sua carteira.');
      addNotification('Erro ao carregar a carteira do colaborador.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const cards = [
    {
      rotulo: 'Clientes indicados',
      valor: metricas?.totalClientes ?? 0,
      sub: 'Contas criadas por você',
      icone: <Users size={20} />,
    },
    {
      rotulo: 'Clientes ativos',
      valor: metricas?.clientesAtivos ?? 0,
      sub: 'Com assinatura em dia',
      icone: <UserCheck size={20} />,
    },
    {
      rotulo: 'Comissão acumulada',
      valor: formatarReal(metricas?.valorTotalFaturado ?? 0),
      sub: `Mensal atual: ${formatarReal(metricas?.valorMensalAtual ?? 0)}`,
      icone: <Wallet size={20} />,
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Painel do colaborador</h1>
          <p className="text-gray-400 text-sm mt-1">
            Acompanhe sua carteira de clientes e suas comissões de revenda.
          </p>
        </div>
        <button
          type="button"
          onClick={carregar}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600/20 border border-purple-500/30 text-purple-200 hover:bg-purple-600/30 transition disabled:opacity-50 self-start"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          Atualizar
        </button>
      </div>

      {erro && (
        <div className="mb-6 text-red-300 bg-red-900/20 border border-red-500/30 rounded-lg p-3 text-sm">
          {erro}
        </div>
      )}

      {/* Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {cards.map((card) => (
          <div
            key={card.rotulo}
            className="bg-slate-900/60 border border-purple-800/30 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 text-purple-300 mb-3">
              {card.icone}
              <span className="text-xs font-medium uppercase tracking-wide text-gray-400">
                {card.rotulo}
              </span>
            </div>
            <div className="text-2xl font-bold text-white">
              {loading ? '—' : card.valor}
            </div>
            <div className="text-xs text-gray-400 mt-1">{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Carteira */}
      <div className="bg-slate-900/60 border border-purple-800/30 rounded-2xl p-6">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-white">Minha carteira</h2>
          <p className="text-gray-400 text-sm">
            Clientes vinculados ao seu usuário de revenda.
          </p>
        </div>

        {loading ? (
          <p className="text-gray-400 text-sm">Carregando clientes...</p>
        ) : clientes.length === 0 ? (
          <p className="text-gray-400 text-sm">Nenhum cliente indicado ainda.</p>
        ) : (
          <div className="space-y-3">
            {clientes.map((cliente) => (
              <article
                key={cliente.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 bg-slate-800/40 border border-slate-700/40 rounded-xl p-4"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/30 flex items-center justify-center font-bold shrink-0">
                    {(cliente.nome || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-white font-medium truncate">
                      {cliente.nome || 'Sem nome'}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400 mt-1">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Mail size={12} /> {cliente.email || 'Sem e-mail'}
                      </span>
                      {cliente.telefone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone size={12} /> {cliente.telefone}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-6 sm:gap-8">
                  <div>
                    <div className="text-[11px] uppercase tracking-wide text-gray-500">Plano</div>
                    <div className="text-sm text-white capitalize">
                      {cliente.plano || '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] uppercase tracking-wide text-gray-500">
                      Vencimento
                    </div>
                    <div className="text-sm text-white">
                      {formatarData(cliente.proximoVencimento)}
                    </div>
                  </div>
                  <span
                    className={`text-xs px-3 py-1 rounded-full border ${badgeStatusCliente(cliente.status)}`}
                  >
                    {rotuloStatusCliente(cliente.status)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CarteiraColaborador;
