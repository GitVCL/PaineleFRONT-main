import { Footer } from "../components/Layout/Footer";
import { Navbar } from "../components/Layout/Navbar";
import { MobileHeader } from "../components/Layout/MobileHeader";
import { AdminVisaoGeral } from "../components/Admin/AdminVisaoGeral";
import PageShell from "../components/Layout/PageShell";
import HomeButton from "../components/HomeButton";

export const AdminPainel = () => {
  return (
    <>
      <HomeButton />
      <MobileHeader />
      <Navbar />
      <PageShell>
        <AdminVisaoGeral />
        <Footer />
      </PageShell>
    </>
  );
};

export default AdminPainel;
