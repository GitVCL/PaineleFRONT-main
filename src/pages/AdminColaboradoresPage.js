import { Footer } from "../components/Layout/Footer";
import { Navbar } from "../components/Layout/Navbar";
import { MobileHeader } from "../components/Layout/MobileHeader";
import { AdminColaboradores } from "../components/Admin/AdminColaboradores";
import PageShell from "../components/Layout/PageShell";
import HomeButton from "../components/HomeButton";

export const AdminColaboradoresPage = () => {
  return (
    <>
      <HomeButton />
      <MobileHeader />
      <Navbar />
      <PageShell>
        <AdminColaboradores />
        <Footer />
      </PageShell>
    </>
  );
};

export default AdminColaboradoresPage;
