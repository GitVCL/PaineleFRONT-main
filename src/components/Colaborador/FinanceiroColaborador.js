import { useCallback, useEffect, useState } from 'react';
import {
  Wallet,
  Users,
  Clock,
  CheckCircle2,
  RefreshCw,
  Send,
} from 'lucide-react';
import saqueService from '../../services/saque.service';
import { useNotification } from '../../contexts/NotificationContext';

const formatarReal = (valor) => {
  const numero = Number(valor || 0);
  return numero.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const formatarData = (valor) => {
  if (!valor) return '—';
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? '—' : data.toLocaleDateString('pt-BR');
};

// Converte "349,95" / "349.95" em número. Retorna null se inválido.
const parseValor = (valor) => {
  const texto = String(valor ?? '').trim();
  if (!texto) return null;
  const normalizado = texto.includes(',')
    ? texto.replace(/\./g, '').replace(',', '.')
    : texto;
  const numero = Number(normalizado);
  if (!Number.isFinite(numero) || numero <= 0) return null;
  return numero;
};

const rotularStatus = (status) => {
  switch (status) {
    case 'APROVADO':
      return 'Aprovado';
    case 'REJEITADO':
      return 'Recusado';
    case 'PROCESSANDO':
      return 'Processando';
    default:
      return 'Pendente';
  }
};

const badgeStatus = (status) => {
  switch (status) {
    case 'APROVADO':
      return 'bg-green-500/15 text-green-300 border-green-500/30';
    case 'REJEITADO':
      return 'bg-red-500/15 text-red-300 border-red-500/30';
    case 'PROCESSANDO':
      return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
    default:
      return 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30';
  }
};

// Financeiro do colaborador: saldo, pedidos de saque e histórico.
// Espelha o "Financeiro" do DVON, adaptado ao modelo do Painelé.
export const FinanceiroColaborador = () => {
  const { addNotification } = useNotification();
  const [pagina, setPagina] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const [valor, setValor] = useState('');
  const [chavePix, setChavePix] = useState('');
  const [observacoes, setObservacoes] = useState('');

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      const dados = await saqueService.obterPaginaSaque();
      setPagina(dados || null);
    } catch (error) {
      setErro('Não foi possível carregar os dados do financeiro.');
      addNotification('Erro ao carregar o financeiro do colaborador.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const saldoDisponivel = pagina?.saldo?.disponivel ?? 0;
  const valorMinimo = pagina?.saldo?.valorMinimo ?? 0;
  const podeSacar = saldoDisponivel > 0;

  const handleSolicitar = async (e) => {
    e.preventDefault();

    const valorNumerico = parseValor(valor);
    if (!valorNumerico) {
      addNotification('Informe um valor de saque válido.', 'warning');
      return;
    }
    if (valorNumerico > saldoDisponivel) {
      addNotification('O valor solicitado é maior que o saldo disponível.', 'warning');
      return;
    }
    if (!chavePix.trim()) {
      addNotification('Informe a chave Pix para receber o saque.', 'warning');
      return;
    }

    setEnviando(true);
    try {
      await saqueService.solicitarSaque({
        valor: valorNumerico,
        chavePix: chavePix.trim(),
        observacoes: observacoes.trim() || undefined,
      });
      setValor('');
      setChavePix('');
      setObservacoes('');
      addNotification('Solicitação de saque enviada com sucesso!', 'success');
      carregar();
    } catch (error) {
      const mensagem =
        error.response?.data?.message || 'Erro ao solicitar o saque.';
      addNotification(mensagem, 'error');
    } finally {
      setEnviando(false);
    }
  };

  const handleCancelar = async (saqueId) => {
    if (!confirm('Deseja cancelar esta solicitação de saque?')) return;
    try {
      await saqueService.cancelarSaque(saqueId);
      addNotification('Saque cancelado com sucesso.', 'success');
      carregar();
    } catch (error) {
      const mensagem =
        error.response?.data?.message || 'Erro ao cancelar o saque.';
      addNotification(mensagem, 'error');
    }
  };

  const cards = [
    {
      rotulo: 'Saldo disponível',
      valor: formatarReal(saldoDisponivel),
      sub: `Mínimo para saque: ${formatarReal(valorMinimo)}`,
      icone: <Wallet size={20} />,
    },
    {
      rotulo: 'Clientes pagantes',
      valor: pagina?.estatisticasClientes?.pagos ?? 0,
      sub: 'Com assinatura ativa',
      icone: <Users size={20} />,
    },
    {
      rotulo: 'Saques pendentes',
      valor: formatarReal(pagina?.resumoSaques?.totalPendente ?? 0),
      sub: 'Aguardando análise',
      icone: <Clock size={20} />,
    },
    {
      rotulo: 'Já recebido',
      valor: formatarReal(pagina?.resumoSaques?.totalSacado ?? 0),
      sub: 'Solicitações aprovadas',
      icone: <CheckCircle2 size={20} />,
    },
  ];

  const inputClass =
    'w-full px-4 py-3 rounded-lg bg-slate-800/60 border border-slate-700/50 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500';

  return (
    <div className="w-full max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Financeiro</h1>
          <p className="text-gray-400 text-sm mt-1">
            Acompanhe seu saldo de comissões e envie pedidos de saque.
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Solicitar saque */}
        <div className="bg-slate-900/60 border border-purple-800/30 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white">Solicitar saque</h2>
          <p className="text-gray-400 text-sm mb-4">
            O pedido entra automaticamente na fila de análise.
          </p>

          <form onSubmit={handleSolicitar} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Valor do saque
              </label>
              <input
                type="text"
                inputMode="decimal"
                placeholder="Ex: 349,95"
                className={inputClass}
                value={valor}
                onChange={(e) => setValor(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Chave Pix
              </label>
              <input
                type="text"
                placeholder="CPF, e-mail, telefone ou chave aleatória"
                className={inputClass}
                value={chavePix}
                onChange={(e) => setChavePix(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Observação (opcional)
              </label>
              <input
                type="text"
                placeholder="Banco, titular ou observação interna"
                className={inputClass}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={!podeSacar}
                onClick={() =>
                  setValor(String(saldoDisponivel).replace('.', ','))
                }
                className="flex-1 px-4 py-3 rounded-lg bg-slate-800/60 border border-slate-700/50 text-gray-200 hover:bg-slate-700/60 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Usar saldo disponível
              </button>
              <button
                type="submit"
                disabled={enviando || !podeSacar}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-purple-400 hover:from-purple-700 hover:to-purple-500 font-semibold text-white transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={16} />
                {enviando ? 'Enviando...' : 'Solicitar saque'}
              </button>
            </div>

            {!podeSacar && !loading && (
              <p className="text-gray-500 text-xs">
                Você precisa de saldo disponível para solicitar um saque.
              </p>
            )}
          </form>
        </div>

        {/* Pedidos recentes */}
        <div className="bg-slate-900/60 border border-purple-800/30 rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-white">Pedidos recentes</h2>
          <p className="text-gray-400 text-sm mb-4">
            Seu histórico de solicitações e processamento.
          </p>

          {loading ? (
            <p className="text-gray-400 text-sm">Carregando pedidos...</p>
          ) : !pagina?.saquesRecentes?.length ? (
            <p className="text-gray-400 text-sm">
              Nenhum pedido de saque enviado ainda.
            </p>
          ) : (
            <div className="space-y-3">
              {pagina.saquesRecentes.map((saque) => (
                <article
                  key={saque.id}
                  className="flex items-center justify-between gap-4 bg-slate-800/40 border border-slate-700/40 rounded-xl p-4"
                >
                  <div>
                    <div className="text-white font-semibold">
                      {formatarReal(saque.valor)}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {formatarData(saque.criadoEm)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-3 py-1 rounded-full border ${badgeStatus(saque.status)}`}
                    >
                      {rotularStatus(saque.status)}
                    </span>
                    {saque.status === 'PENDENTE' && (
                      <button
                        type="button"
                        onClick={() => handleCancelar(saque.id)}
                        className="text-xs text-red-300 hover:text-red-200 hover:underline"
                      >
                        Cancelar
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FinanceiroColaborador;
