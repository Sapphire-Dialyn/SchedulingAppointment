import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";

export default function NotFound() {
  return (
    <div className="min-h-screen">
      <Header />
      <div className="flex flex-col items-center justify-center h-screen">
        <h1 className="text-5xl font-bold mb-4">404</h1>
        <p className="text-xl">Trang bạn tìm không tồn tại.</p>
      </div>
      <Footer />
    </div>
  );
}
