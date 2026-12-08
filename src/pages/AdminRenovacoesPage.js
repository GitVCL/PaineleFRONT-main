import { Footer } from "../components/Layout/Footer";
import { Navbar } from "../components/Layout/Navbar";
import { MobileHeader } from "../components/Layout/MobileHeader";
import { AdminRenovacoes } from "../components/Admin/AdminRenovacoes";
import PageShell from "../components/Layout/PageShell";
import HomeButton from "../components/HomeButton";

export const AdminRenovacoesPage = () => {
  return (
    <>
      <HomeButton />
      <MobileHeader />
      <Navbar />
      <PageShell>
        <AdminRenovacoes />
        <Footer />
      </PageShell>
    </>
  );
};

export default AdminRenovacoesPage;
