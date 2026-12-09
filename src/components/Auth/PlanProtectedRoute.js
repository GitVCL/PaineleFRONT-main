import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import { getUsuario, setUsuario } from '../../utils/usuario';

// Situações de assinatura que representam bloqueio total (tela de renovação).
const SITUACOES_BLOQUEIO = ['inativa', 'bloqueado', 'expirada', 'bloqueada'];

// Somente o plano PRO restringe múltiplos funcionários. Contas legadas/cortesia
// ('eterna', 'premium', etc.) mantêm o acesso, igual à regra do backend.
const planoLiberaFuncionarios = (assinatura) => {
  const plano = String(assinatura || '').trim().toLowerCase();
  return plano !== 'pro' && plano !== 'basico';
};

// Bloqueia quando assinatura cancelada/inativa/expirada ou com data de validade vencida.
const assinaturaBloqueada = (usuario) => {
  const situacao = String(usuario?.assinatura || '').trim().toLowerCase();
  if (SITUACOES_BLOQUEIO.includes(situacao)) return true;

  if (usuario?.planoExpiraEm) {
    const expira = new Date(usuario.planoExpiraEm).getTime();
    if (!Number.isNaN(expira) && expira <= Date.now()) return true;
  }
  return false;
};

// Início padrão de cada perfil, usado quando ele tenta acessar uma rota de
// outro papel (ex.: colaborador tentando ver a home de usuário).
const homeDoPerfil = (tipo) => {
  if (tipo === 'ADMIN') return '/admin';
  if (tipo === 'COLABORADOR') return '/colaborador/carteira';
  return '/home';
};

/**
 * Protege rotas autenticadas considerando o plano/assinatura do usuário.
 * - Papel não permitido -> redireciona para o início do próprio perfil.
 * - Assinatura expirada/cancelada -> redireciona para a tela de renovação.
 * - `requiresFuncionarios` (ex.: página de funcionários) exige plano que libere
 *   múltiplos funcionários (PRO não libera).
 */
const PlanProtectedRoute = ({
  children,
  allowedRoles = ['USUARIO', 'FUNCIONARIO'],
  requiresFuncionarios = false,
  allowExpiredForAssinatura = false
}) => {
  const location = useLocation();
  const [usuario, setUsuarioState] = useState(getUsuario);
  const [revalidando, setRevalidando] = useState(false);

  const precisaRevalidar = !allowExpiredForAssinatura && assinaturaBloqueada(usuario);

  // O localStorage pode estar desatualizado: ele é gravado no login e pode não
  // refletir um plano/trial concedido depois (ex.: conta criada pelo colaborador
  // com os 30 dias grátis, ou uma renovação aprovada pelo admin). Antes de
  // prender o usuário na tela de assinatura, confirma o estado real com o
  // servidor (`/me`). Só redireciona se o servidor também indicar bloqueio.
  useEffect(() => {
    if (!precisaRevalidar) return undefined;

    let ativo = true;
    setRevalidando(true);
    api.get('/api/auth/me')
      .then(({ data }) => {
        if (!ativo || !data?.usuario) return;
        setUsuario(data.usuario);
        setUsuarioState(data.usuario);
      })
      .catch(() => {})
      .finally(() => { if (ativo) setRevalidando(false); });

    return () => { ativo = false; };
  }, [precisaRevalidar]);

  // Se não há usuário logado, redireciona para página inicial
  if (!usuario || !usuario.id) {
    return <Navigate to='/' replace />;
  }

  // Senha provisória (padrão DVON): prende a navegação na tela de troca de
  // senha. O backend aplica o mesmo gate (403 password_change_required) em toda
  // rota de negócio, então redirecionar aqui evita telas que só dariam erro.
  // Admin e colaborador ficam de fora: trocam a senha quando quiserem, sem
  // risco de ficarem presos neste fluxo (loop).
  const exigeTrocaSenha =
    usuario.mustChangePassword &&
    usuario.tipo !== 'ADMIN' &&
    usuario.tipo !== 'COLABORADOR';
  if (exigeTrocaSenha && location.pathname !== '/trocarsenha') {
    return <Navigate to='/trocarsenha' replace />;
  }

  // Papel não autorizado: cada tipo de conta só acessa a própria área.
  const tipo = usuario.tipo || 'USUARIO';
  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(tipo)) {
    return <Navigate to={homeDoPerfil(tipo)} replace />;
  }

  // Bloqueio total por assinatura expirada/cancelada -> tela de renovação.
  // A própria tela /assinatura é liberada via `allowExpiredForAssinatura`.
  if (precisaRevalidar) {
    // Enquanto confirma com o servidor, não renderiza nada (evita o falso
    // redirecionamento antes da resposta de /me chegar).
    if (revalidando) return null;
    return <Navigate to='/assinatura' replace state={{ from: location.pathname }} />;
  }

  // Gate de múltiplos funcionários: PRO não libera esta funcionalidade.
  if (requiresFuncionarios && !planoLiberaFuncionarios(usuario.assinatura)) {
    return <Navigate to='/assinatura' replace state={{ motivo: 'funcionarios', from: location.pathname }} />;
  }

  return children;
};

export default PlanProtectedRoute;
