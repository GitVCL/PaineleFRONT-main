import { useCallback, useEffect, useState } from 'react';
import { Users, Mail, Phone, RefreshCw, Plus, X, Loader2 } from 'lucide-react';
import colaboradorService from '../../services/colaborador.service';
import { useNotification } from '../../contexts/NotificationContext';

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

// Clientes do colaborador: cadastro de usuários e lista dos clientes indicados.
export const ClientesColaborador = () => {
  const { addNotification } = useNotification();
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [criando, setCriando] = useState(false);
  const [novoCliente, setNovoCliente] = useState({
    nome: '',
    email: '',
    senha: '',
    telefone: '',
    empresa: '',
  });

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      setClientes((await colaboradorService.obterClientes()) || []);
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erro',
        message: 'Não foi possível carregar seus clientes.',
      });
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const campoAtualizado = (campo) => (e) =>
    setNovoCliente((atual) => ({ ...atual, [campo]: e.target.value }));

  const handleCriarCliente = async (e) => {
    e.preventDefault();
    setCriando(true);
    try {
      await colaboradorService.criarCliente(novoCliente);
      addNotification({
        type: 'success',
        title: 'Sucesso',
        message: 'Usuário criado com sucesso.',
      });
      setNovoCliente({ nome: '', email: '', senha: '', telefone: '', empresa: '' });
      setMostrarForm(false);
      await carregar();
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erro',
        message: error.response?.data?.message || 'Não foi possível criar o usuário.',
      });
    } finally {
      setCriando(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500';

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <Users className="text-purple-300" /> Clientes
          </h1>
          <p className="text-sm text-gray-300">
            Crie as contas de usuário e acompanhe os clientes vinculados a você.
          </p>
        </div>
        <div className="mt-2 flex items-center gap-2 sm:mt-0">
          <button
            type="button"
            onClick={carregar}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Atualizar
          </button>
          <button
            type="button"
            onClick={() => setMostrarForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-purple-400 px-4 py-2 text-sm font-semibold text-white hover:from-purple-700 hover:to-purple-500"
          >
            <Plus size={16} /> Novo usuário
          </button>
        </div>
      </header>

      {mostrarForm && (
        <form
          onSubmit={handleCriarCliente}
          className="grid gap-3 rounded-xl border border-white/10 bg-black/20 p-4 sm:grid-cols-2"
        >
          <div className="flex items-center justify-between sm:col-span-2">
            <h2 className="text-lg font-semibold">Criar usuário</h2>
            <button
              type="button"
              onClick={() => setMostrarForm(false)}
              className="text-gray-400 hover:text-white"
              aria-label="Fechar"
            >
              <X size={18} />
            </button>
          </div>
          <p className="text-sm text-gray-400 sm:col-span-2">
            A conta criada entra sem plano. O usuário escolhe o plano e paga via Pix na tela de
            assinatura.
          </p>
          <input
            type="text"
            placeholder="Nome"
            value={novoCliente.nome}
            onChange={campoAtualizado('nome')}
            required
            className={inputClass}
          />
          <input
            type="email"
            placeholder="E-mail"
            value={novoCliente.email}
            onChange={campoAtualizado('email')}
            required
            className={inputClass}
          />
          <input
            type="password"
            placeholder="Senha provisória"
            value={novoCliente.senha}
            onChange={campoAtualizado('senha')}
            required
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Telefone (opcional)"
            value={novoCliente.telefone}
            onChange={campoAtualizado('telefone')}
            className={inputClass}
          />
          <input
            type="text"
            placeholder="Empresa (opcional)"
            value={novoCliente.empresa}
            onChange={campoAtualizado('empresa')}
            className={`${inputClass} sm:col-span-2`}
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={criando}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {criando && <Loader2 className="animate-spin" size={16} />}
              Criar usuário
            </button>
          </div>
        </form>
      )}

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6 space-y-4">
        <h2 className="text-lg font-semibold">Meus clientes</h2>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-gray-300">
            <Loader2 className="animate-spin mr-2" /> Carregando...
          </div>
        ) : clientes.length === 0 ? (
          <p className="text-sm text-gray-400">Nenhum cliente indicado ainda.</p>
        ) : (
          <div className="space-y-3">
            {clientes.map((cliente) => (
              <article
                key={cliente.id}
                className="flex flex-col gap-3 rounded-xl border border-white/10 bg-black/20 p-4 sm:flex-row sm:items-center sm:gap-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-purple-500/30 bg-purple-600/20 font-bold text-purple-300">
                    {(cliente.nome || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate font-medium text-white">
                      {cliente.nome || 'Sem nome'}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400">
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
                    <div className="text-sm capitalize text-white">{cliente.plano || '—'}</div>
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
                    className={`rounded-full border px-3 py-1 text-xs ${badgeStatusCliente(cliente.status)}`}
                  >
                    {rotuloStatusCliente(cliente.status)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ClientesColaborador;
