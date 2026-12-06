import { BrowserRouter, Route, Routes, useLocation, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { LandingPage } from "./pages/LandingPage";
import { Login } from "./pages/Login";
import { Cadastro } from "./pages/Cadastro";
import { Home } from "./pages/Home";
import { Products } from "./pages/Products";
import { NotFound } from "./pages/NotFound";
import { Selling } from "./pages/Selling";
import { Despesas } from "./pages/Despesas";
import { Usuarios } from "./pages/Usuarios";
import { Assinatura } from "./pages/Assinatura";
import { Relatorio } from "./pages/Relatorio";
import { Obrigado } from "./pages/Obrigado";
import { Error } from "./pages/Error";
import AddBarcode from "./pages/AddBarcode";
import { EsqueceuSenha } from "./components/Login/EsqueceuSenha";
import { ResetSenha } from "./components/Login/Resetsenha";
import { TrocarSenha } from "./components/Login/TrocarSenha";
import { ColaboradorCarteira } from "./pages/ColaboradorCarteira";
import { ColaboradorFinanceiro } from "./pages/ColaboradorFinanceiro";

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import PlanProtectedRoute from "./components/Auth/PlanProtectedRoute";
import PermissionProtectedRoute from "./components/Auth/PermissionProtectedRoute";

import { Toaster } from "./components/ui/toaster";
import { LightModeProvider } from "./contexts/LightModeContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import { ModalProvider } from "./contexts/ModalContext";
import { DesktopNotificationBell } from "./components/Layout/DesktopNotificationBell";
import api from "./services/api";
import { getUsuario, setUsuario } from "./utils/usuario";



const BellWrapper = () => {
  const location = useLocation();
  const hidePaths = ["/login", "/", "/cadastro", "/esqueceusenha", "/resetsenha", "/trocarsenha"];
  if (hidePaths.includes(location.pathname)) return null;
  return <DesktopNotificationBell />;
};

// Rehidrata a sessão a partir do cookie HttpOnly no boot da aplicação (padrão
// DVON): consulta /me e atualiza o perfil guardado. Em 401 o interceptor do
// axios já limpa a sessão e redireciona para o login.
const SessionBootstrap = () => {
  useEffect(() => {
    if (!getUsuario()?.id) return;
    api.get('/api/auth/me')
      .then(({ data }) => { if (data?.usuario) setUsuario(data.usuario); })
      .catch(() => {});
  }, []);
  return null;
};

function App() {
  return (
    <LightModeProvider>
      <NotificationProvider>
        <ModalProvider>
           <BrowserRouter>
             {/* Rehidrata a sessão a partir do cookie HttpOnly no boot */}
             <SessionBootstrap />
             {/* Sino de notificação para desktop, oculto na página de login */}
             <BellWrapper />
             {/* Toast notifications */}
             <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
             
  <Routes>
              <Route path="login" element={<Login />} /> {/* login como principal */}
              <Route path="cadastro" element={<Cadastro />} />

              <Route path="esqueceusenha" element={<EsqueceuSenha />} />
            <Route path="resetsenha" element={<ResetSenha />} />

            {/* Troca de senha (padrão DVON). Fica FORA do PlanProtectedRoute
                de propósito: é o destino para onde o gate de senha provisória
                redireciona, então passar por ele criaria um loop. A própria
                tela exige sessão e manda para o login se não houver. */}
            <Route path="trocarsenha" element={<TrocarSenha />} />
              
              {/* Rotas protegidas com controle de planos */}
            <Route path="home" element={
              <PlanProtectedRoute allowedRoles={['PRINCIPAL', 'FUNCIONARIO', 'COLABORADOR', 'ADMIN']}>
                <Home />
              </PlanProtectedRoute>
            } />
            <Route path="colaborador" element={
              <PlanProtectedRoute allowedRoles={['COLABORADOR']}>
                <ColaboradorCarteira />
              </PlanProtectedRoute>
            } />
            <Route path="colaborador/financeiro" element={
              <PlanProtectedRoute allowedRoles={['COLABORADOR']}>
                <ColaboradorFinanceiro />
              </PlanProtectedRoute>
            } />
            <Route path="products" element={
              <PlanProtectedRoute allowedRoles={['PRINCIPAL', 'FUNCIONARIO']}>
                <PermissionProtectedRoute requiredPermissions={['produtos']}>
                  <Products />
                </PermissionProtectedRoute>
              </PlanProtectedRoute>
            } />
            <Route path="addbarcode" element={
              <PlanProtectedRoute allowedRoles={['PRINCIPAL', 'FUNCIONARIO']}>
                <PermissionProtectedRoute requiredPermissions={['produtos']}>
                  <AddBarcode />
                </PermissionProtectedRoute>
              </PlanProtectedRoute>
            } />
            <Route path="despesas" element={
              <PlanProtectedRoute allowedRoles={['PRINCIPAL', 'FUNCIONARIO']}>
                <PermissionProtectedRoute requiredPermissions={['despesas']}>
                  <Despesas />
                </PermissionProtectedRoute>
              </PlanProtectedRoute>
            } />
            <Route path="relatorio" element={
              <PlanProtectedRoute allowedRoles={['PRINCIPAL', 'FUNCIONARIO']}>
                <PermissionProtectedRoute requiredPermissions={['relatorios']}>
                  <Relatorio />
                </PermissionProtectedRoute>
              </PlanProtectedRoute>
            } />
            <Route path="funcionarios" element={
              <PlanProtectedRoute allowedRoles={['PRINCIPAL', 'FUNCIONARIO']} requiresFuncionarios={true}>
                <Usuarios />
              </PlanProtectedRoute>
            } />
            <Route path="assinatura" element={
              <PlanProtectedRoute allowedRoles={['PRINCIPAL', 'FUNCIONARIO', 'COLABORADOR', 'ADMIN']} allowExpiredForAssinatura={true}>
                <Assinatura />
              </PlanProtectedRoute>
            } />

            
            {/* Rota acessível para ambos os tipos */}
            <Route path="selling" element={
              <PlanProtectedRoute allowedRoles={['PRINCIPAL', 'FUNCIONARIO']}>
                <PermissionProtectedRoute requiredPermissions={['vendas']}>
                  <Selling />
                </PermissionProtectedRoute>
              </PlanProtectedRoute>
            } />
            

            
            {/* Rotas públicas */}
            {/* Página inicial agora é a Landing Page */}
            <Route path="/" element={<LandingPage />} />
            <Route path="obrigado" element={<Obrigado />} />
            <Route path="error" element={<Error />} />
            
            <Route path="*" element={<NotFound />} />
  </Routes>
        </BrowserRouter>
        </ModalProvider>
      </NotificationProvider>
    </LightModeProvider>
  );
}

export default App;
