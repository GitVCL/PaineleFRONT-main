import { Footer } from "../components/Layout/Footer";
import { Navbar } from "../components/Layout/Navbar";
import { MobileHeader } from "../components/Layout/MobileHeader";
import { CarteiraColaborador } from "../components/Colaborador/CarteiraColaborador";
import PageShell from "../components/Layout/PageShell";
import HomeButton from "../components/HomeButton";

export const ColaboradorCarteira = () => {
  return (
    <>
      <HomeButton />
      <MobileHeader />
      <Navbar />
      <PageShell>
        <CarteiraColaborador />
        <Footer />
      </PageShell>
    </>
  );
};

export default ColaboradorCarteira;
