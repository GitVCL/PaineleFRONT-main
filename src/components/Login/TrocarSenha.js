import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../services/api';
import { getUsuario, setUsuario } from '../../utils/usuario';
import LoadingSpinner from '../ui/LoadingSpinner.js';

// Espelha validatePasswordPolicy do backend (src/lib/password-policy.js):
// mínimo 8 caracteres, com minúscula, maiúscula e número. É só validação
// antecipada de UX — o backend roda a mesma regra e é a fonte da verdade.
const validarPoliticaSenha = (senha) => {
  const valor = String(senha ?? '');
  if (valor.length < 8) return 'A senha deve ter pelo menos 8 caracteres.';
  if (!/[a-z]/.test(valor)) return 'A senha deve conter ao menos uma letra minúscula.';
  if (!/[A-Z]/.test(valor)) return 'A senha deve conter ao menos uma letra maiúscula.';
  if (!/[0-9]/.test(valor)) return 'A senha deve conter ao menos um número.';
  return null;
};

const POLICY_HINT =
  'Mínimo de 8 caracteres, com ao menos uma letra minúscula, uma maiúscula e um número.';

export const TrocarSenha = () => {
  const navigate = useNavigate();
  const usuario = getUsuario();

  const [senhaAtual, setSenhaAtual] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [mostrarSenhas, setMostrarSenhas] = useState(false);
  const [erro, setErro] = useState('');
  const [loading, setLoading] = useState(false);

  // Sem sessão não há o que trocar — volta para o login.
  if (!usuario || !usuario.id) {
    return <Navigate to="/" replace />;
  }

  // Quando a senha é provisória, a tela vira bloqueante (sem "voltar").
  const obrigatoria = usuario.mustChangePassword === true;
  // Primeiro acesso: a conta ainda não tem senha, então não pedimos a "senha atual".
  const primeiroAcesso = usuario.senhaDefinida === false;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');

    if (novaSenha !== confirmarSenha) {
      setErro('A nova senha e a confirmação não coincidem.');
      return;
    }

    const erroPolitica = validarPoliticaSenha(novaSenha);
    if (erroPolitica) {
      setErro(erroPolitica);
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/change-password', {
        senhaAtual: primeiroAcesso ? '' : senhaAtual,
        novaSenha
      });

      // Atualiza o perfil local (mustChangePassword passa a false) antes de
      // seguir: sem isso o gate do PlanProtectedRoute continuaria redirecionando.
      const { data } = await api.get('/api/auth/me');
      if (data?.usuario) setUsuario(data.usuario);

      toast.success('Senha alterada com sucesso!');
      navigate('/home', { replace: true });
    } catch (error) {
      const mensagem =
        error.response?.data?.message || 'Não foi possível trocar a senha agora.';
      setErro(mensagem);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 rounded-lg bg-[#2a255c] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#1e1b4b] to-[#1e1b8b] text-white px-4">
      <h1 className="text-4xl font-bold mb-8">Painelé</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-[#1f1b4d] p-8 rounded-2xl shadow-lg w-full max-w-sm space-y-6"
      >
        <div className="text-center mb-2">
          <h2 className="text-2xl font-bold mb-2">
            {obrigatoria ? 'Defina sua senha' : 'Trocar senha'}
          </h2>
          <p className="text-gray-300 text-sm">
            {primeiroAcesso
              ? 'Bem-vindo! Defina uma senha para a sua conta para continuar.'
              : obrigatoria
              ? 'Sua senha atual é provisória. Escolha uma nova senha para continuar.'
              : 'Escolha uma nova senha para a sua conta.'}
          </p>
        </div>

        {erro && (
          <div className="text-red-400 bg-red-900/20 p-2 rounded text-sm text-center">
            {erro}
          </div>
        )}

        {!primeiroAcesso && (
          <div>
            <input
              type={mostrarSenhas ? 'text' : 'password'}
              placeholder="Senha atual"
              autoComplete="current-password"
              className={inputClass}
              value={senhaAtual}
              onChange={(e) => setSenhaAtual(e.target.value)}
              required
            />
          </div>
        )}

        <div>
          <input
            type={mostrarSenhas ? 'text' : 'password'}
            placeholder="Nova senha"
            autoComplete="new-password"
            className={inputClass}
            value={novaSenha}
            onChange={(e) => setNovaSenha(e.target.value)}
            required
          />
        </div>

        <div>
          <input
            type={mostrarSenhas ? 'text' : 'password'}
            placeholder="Confirmar nova senha"
            autoComplete="new-password"
            className={inputClass}
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            required
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-gray-300 select-none">
          <input
            type="checkbox"
            checked={mostrarSenhas}
            onChange={(e) => setMostrarSenhas(e.target.checked)}
          />
          <span>Mostrar senhas</span>
        </label>

        <p className="text-gray-400 text-xs">{POLICY_HINT}</p>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-purple-400 hover:from-purple-700 hover:to-purple-500 font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading && <LoadingSpinner size={20} color="#ffffff" />}
          <span>{loading ? 'Salvando...' : 'Salvar nova senha'}</span>
        </button>

        {!obrigatoria && (
          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-purple-300 hover:underline text-sm"
            >
              Cancelar
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default TrocarSenha;
