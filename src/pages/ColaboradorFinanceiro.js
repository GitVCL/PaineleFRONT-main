import { Footer } from "../components/Layout/Footer";
import { Navbar } from "../components/Layout/Navbar";
import { MobileHeader } from "../components/Layout/MobileHeader";
import { FinanceiroColaborador } from "../components/Colaborador/FinanceiroColaborador";
import PageShell from "../components/Layout/PageShell";
import HomeButton from "../components/HomeButton";

export const ColaboradorFinanceiro = () => {
  return (
    <>
      <HomeButton />
      <MobileHeader />
      <Navbar />
      <PageShell>
        <FinanceiroColaborador />
        <Footer />
      </PageShell>
    </>
  );
};

export default ColaboradorFinanceiro;
