import { useCallback, useEffect, useState } from 'react';
import { Wallet, Users, Clock, CheckCircle2, RefreshCw, Send } from 'lucide-react';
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
  const normalizado = texto.includes(',') ? texto.replace(/\./g, '').replace(',', '.') : texto;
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

// Carteira do colaborador: saldo de comissões e solicitação de saque.
export const CarteiraColaborador = () => {
  const { addNotification } = useNotification();
  const [pagina, setPagina] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enviando, setEnviando] = useState(false);

  const [valor, setValor] = useState('');
  const [chavePix, setChavePix] = useState('');
  const [observacoes, setObservacoes] = useState('');

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      setPagina((await saqueService.obterPaginaSaque()) || null);
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erro',
        message: 'Erro ao carregar a carteira do colaborador.',
      });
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
      addNotification({ type: 'info', title: 'Atenção', message: 'Informe um valor de saque válido.' });
      return;
    }
    if (valorNumerico > saldoDisponivel) {
      addNotification({
        type: 'info',
        title: 'Atenção',
        message: 'O valor solicitado é maior que o saldo disponível.',
      });
      return;
    }
    if (!chavePix.trim()) {
      addNotification({
        type: 'info',
        title: 'Atenção',
        message: 'Informe a chave Pix para receber o saque.',
      });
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
      addNotification({
        type: 'success',
        title: 'Sucesso',
        message: 'Solicitação de saque enviada com sucesso!',
      });
      carregar();
    } catch (error) {
      const mensagem = error.response?.data?.message || 'Erro ao solicitar o saque.';
      addNotification({ type: 'error', title: 'Erro', message: mensagem });
    } finally {
      setEnviando(false);
    }
  };

  const handleCancelar = async (saqueId) => {
    if (!confirm('Deseja cancelar esta solicitação de saque?')) return;
    try {
      await saqueService.cancelarSaque(saqueId);
      addNotification({
        type: 'success',
        title: 'Sucesso',
        message: 'Saque cancelado com sucesso.',
      });
      carregar();
    } catch (error) {
      const mensagem = error.response?.data?.message || 'Erro ao cancelar o saque.';
      addNotification({ type: 'error', title: 'Erro', message: mensagem });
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
    'w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500';

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Wallet className="text-purple-300" /> Carteira
          </h1>
          <p className="text-sm text-gray-300">
            Acompanhe seu saldo de comissões e envie pedidos de saque.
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.rotulo} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-purple-200">
              {card.icone}
              <span className="text-sm font-medium">{card.rotulo}</span>
            </div>
            <p className="mt-2 text-2xl font-bold">{loading ? '—' : card.valor}</p>
            <p className="text-xs text-gray-400">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Solicitar saque */}
        <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
          <h2 className="text-lg font-semibold">Solicitar saque</h2>
          <p className="mb-4 text-sm text-gray-400">
            O pedido entra automaticamente na fila de análise.
          </p>

          <form onSubmit={handleSolicitar} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-gray-300">Valor do saque</label>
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
              <label className="mb-1 block text-sm text-gray-300">Chave Pix</label>
              <input
                type="text"
                placeholder="CPF, e-mail, telefone ou chave aleatória"
                className={inputClass}
                value={chavePix}
                onChange={(e) => setChavePix(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-300">Observação (opcional)</label>
              <input
                type="text"
                placeholder="Banco, titular ou observação interna"
                className={inputClass}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={!podeSacar}
                onClick={() => setValor(String(saldoDisponivel).replace('.', ','))}
                className="flex-1 rounded-lg border border-white/10 px-4 py-3 text-gray-200 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Usar saldo disponível
              </button>
              <button
                type="submit"
                disabled={enviando || !podeSacar}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-purple-400 px-4 py-3 font-semibold text-white hover:from-purple-700 hover:to-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={16} />
                {enviando ? 'Enviando...' : 'Solicitar saque'}
              </button>
            </div>

            {!podeSacar && !loading && (
              <p className="text-xs text-gray-500">
                Você precisa de saldo disponível para solicitar um saque.
              </p>
            )}
          </form>
        </section>

        {/* Pedidos recentes */}
        <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6">
          <h2 className="text-lg font-semibold">Pedidos recentes</h2>
          <p className="mb-4 text-sm text-gray-400">
            Seu histórico de solicitações e processamento.
          </p>

          {loading ? (
            <p className="text-sm text-gray-400">Carregando pedidos...</p>
          ) : !pagina?.saquesRecentes?.length ? (
            <p className="text-sm text-gray-400">Nenhum pedido de saque enviado ainda.</p>
          ) : (
            <div className="space-y-3">
              {pagina.saquesRecentes.map((saque) => (
                <article
                  key={saque.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-black/20 p-4"
                >
                  <div>
                    <div className="font-semibold text-white">{formatarReal(saque.valor)}</div>
                    <div className="mt-1 text-xs text-gray-400">
                      {formatarData(saque.criadoEm)}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs ${badgeStatus(saque.status)}`}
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
        </section>
      </div>
    </div>
  );
};

export default CarteiraColaborador;
