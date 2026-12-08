import { Footer } from "../components/Layout/Footer";
import { Navbar } from "../components/Layout/Navbar";
import { MobileHeader } from "../components/Layout/MobileHeader";
import { AdminSaques } from "../components/Admin/AdminSaques";
import PageShell from "../components/Layout/PageShell";
import HomeButton from "../components/HomeButton";

export const AdminSaquesPage = () => {
  return (
    <>
      <HomeButton />
      <MobileHeader />
      <Navbar />
      <PageShell>
        <AdminSaques />
        <Footer />
      </PageShell>
    </>
  );
};

export default AdminSaquesPage;
