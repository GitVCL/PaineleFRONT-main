import { Footer } from "../components/Layout/Footer";
import { Navbar } from "../components/Layout/Navbar";
import { MobileHeader } from "../components/Layout/MobileHeader";
import { ClientesColaborador } from "../components/Colaborador/ClientesColaborador";
import PageShell from "../components/Layout/PageShell";
import HomeButton from "../components/HomeButton";

export const ColaboradorClientes = () => {
  return (
    <>
      <HomeButton />
      <MobileHeader />
      <Navbar />
      <PageShell>
        <ClientesColaborador />
        <Footer />
      </PageShell>
    </>
  );
};

export default ColaboradorClientes;
