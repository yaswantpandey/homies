import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { TechnicianStoreRedirect } from "@/components/auth/TechnicianStoreRedirect";
import { BottomNav } from "@/components/layout/BottomNav";
import { MobileCartBar } from "@/components/layout/MobileCartBar";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <TechnicianStoreRedirect />
      <Navbar />
      <CartDrawer />
      <main className="min-h-[calc(100vh-64px)] pb-20 md:pb-0 overflow-x-clip">{children}</main>
      <MobileCartBar />
      <BottomNav />
      {/* Desktop website footer; hidden on mobile app views (accessible on /about) */}
      <Footer className="hidden md:block" />
    </AuthProvider>
  );
}
