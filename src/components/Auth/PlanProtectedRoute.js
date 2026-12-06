import { Navigate, useLocation } from 'react-router-dom';
import { getUsuario } from '../../utils/usuario';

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

/**
 * Protege rotas autenticadas considerando o plano/assinatura do usuário.
 * - Assinatura expirada/cancelada -> redireciona para a tela de renovação.
 * - `requiresFuncionarios` (ex.: página de funcionários) exige plano que libere
 *   múltiplos funcionários (PRO não libera).
 */
const PlanProtectedRoute = ({
  children,
  allowedRoles = ['PRINCIPAL', 'FUNCIONARIO'],
  requiresFuncionarios = false,
  allowExpiredForAssinatura = false
}) => {
  const usuario = getUsuario();
  const location = useLocation();

  // Se não há usuário logado, redireciona para página inicial
  if (!usuario || !usuario.id) {
    return <Navigate to='/' replace />;
  }

  // Senha provisória (padrão DVON): prende a navegação na tela de troca de
  // senha. O backend aplica o mesmo gate (403 password_change_required) em toda
  // rota de negócio, então redirecionar aqui evita telas que só dariam erro.
  if (usuario.mustChangePassword && location.pathname !== '/trocarsenha') {
    return <Navigate to='/trocarsenha' replace />;
  }

  // Bloqueio total por assinatura expirada/cancelada -> tela de renovação.
  // A própria tela /assinatura é liberada via `allowExpiredForAssinatura`.
  if (!allowExpiredForAssinatura && assinaturaBloqueada(usuario)) {
    return <Navigate to='/assinatura' replace state={{ from: location.pathname }} />;
  }

  // Gate de múltiplos funcionários: PRO não libera esta funcionalidade.
  if (requiresFuncionarios && !planoLiberaFuncionarios(usuario.assinatura)) {
    return <Navigate to='/assinatura' replace state={{ motivo: 'funcionarios', from: location.pathname }} />;
  }

  return children;
};

export default PlanProtectedRoute;
