import { useCallback, useEffect, useState } from 'react';
import { UserPlus, RefreshCw, Loader2 } from 'lucide-react';
import adminService from '../../services/admin.service';
import { useNotification } from '../../contexts/NotificationContext';
import { formatarData } from './adminFormatadores';

// Página do administrador: colaboradores e quantos usuários cada um criou.
export const AdminColaboradores = () => {
  const { addNotification } = useNotification();
  const [colaboradores, setColaboradores] = useState([]);
  const [loading, setLoading] = useState(true);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [criando, setCriando] = useState(false);
  const [novoColaborador, setNovoColaborador] = useState({
    nome: '',
    email: '',
    senha: '',
    telefone: '',
    empresa: '',
  });

  const carregar = useCallback(async () => {
    setLoading(true);
    try {
      setColaboradores(await adminService.listarColaboradores());
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erro',
        message: error.response?.data?.message || 'Não foi possível carregar os colaboradores.',
      });
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const campoAtualizado = (campo) => (e) =>
    setNovoColaborador((atual) => ({ ...atual, [campo]: e.target.value }));

  const handleCriarColaborador = async (e) => {
    e.preventDefault();
    setCriando(true);
    try {
      await adminService.criarColaborador(novoColaborador);
      addNotification({
        type: 'success',
        title: 'Sucesso',
        message: 'Colaborador criado com sucesso.',
      });
      setNovoColaborador({ nome: '', email: '', senha: '', telefone: '', empresa: '' });
      setMostrarForm(false);
      await carregar();
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Erro',
        message: error.response?.data?.message || 'Não foi possível criar o colaborador.',
      });
    } finally {
      setCriando(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <UserPlus className="text-purple-300" /> Colaboradores
        </h1>
        <p className="text-sm text-gray-300">
          Cada colaborador cria e gerencia as contas de usuário. Veja abaixo quantos usuários cada
          um já criou.
        </p>
      </header>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Contas de revenda</h2>
          <div className="flex items-center gap-2">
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
              <UserPlus size={16} /> Novo colaborador
            </button>
          </div>
        </div>

        {mostrarForm && (
          <form
            onSubmit={handleCriarColaborador}
            className="grid gap-3 rounded-xl border border-white/10 bg-black/20 p-4 sm:grid-cols-2"
          >
            <input
              type="text"
              placeholder="Nome"
              value={novoColaborador.nome}
              onChange={campoAtualizado('nome')}
              required
              className="rounded-lg border border-white/10 bg-[#1f1b4d] px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <input
              type="email"
              placeholder="E-mail"
              value={novoColaborador.email}
              onChange={campoAtualizado('email')}
              required
              className="rounded-lg border border-white/10 bg-[#1f1b4d] px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <input
              type="password"
              placeholder="Senha provisória"
              value={novoColaborador.senha}
              onChange={campoAtualizado('senha')}
              required
              className="rounded-lg border border-white/10 bg-[#1f1b4d] px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <input
              type="text"
              placeholder="Telefone (opcional)"
              value={novoColaborador.telefone}
              onChange={campoAtualizado('telefone')}
              className="rounded-lg border border-white/10 bg-[#1f1b4d] px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <input
              type="text"
              placeholder="Empresa (opcional)"
              value={novoColaborador.empresa}
              onChange={campoAtualizado('empresa')}
              className="rounded-lg border border-white/10 bg-[#1f1b4d] px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 sm:col-span-2"
            />
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={criando}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                {criando && <Loader2 className="animate-spin" size={16} />}
                Criar colaborador
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12 text-gray-300">
            <Loader2 className="animate-spin mr-2" /> Carregando...
          </div>
        ) : colaboradores.length === 0 ? (
          <p className="text-sm text-gray-400">Nenhum colaborador cadastrado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-left text-gray-400">
                  <th className="py-2">Nome</th>
                  <th className="py-2">E-mail</th>
                  <th className="py-2">Telefone</th>
                  <th className="py-2">Usuários criados</th>
                  <th className="py-2">Criado em</th>
                </tr>
              </thead>
              <tbody>
                {colaboradores.map((c) => (
                  <tr key={c.id} className="border-t border-white/10">
                    <td className="py-2">{c.nome}</td>
                    <td className="py-2">{c.email}</td>
                    <td className="py-2">{c.telefone || '—'}</td>
                    <td className="py-2 font-semibold text-purple-200">
                      {c._count?.clientesIndicados ?? 0}
                    </td>
                    <td className="py-2">{formatarData(c.criadoEm)}</td>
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

export default AdminColaboradores;
