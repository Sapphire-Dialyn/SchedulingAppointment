import { HeroSection } from "../components/home/hero-section"
import { ProcessSection } from "../components/home/process-section"
import { ServicesSection } from "../components/home/services-section"
import { DoctorsSection } from "../components/home/doctors-section"
import { TestimonialsSection } from "../components/home/testimonials-section"
import { FAQSection } from "../components/home/faq-section"
import { Header } from "../components/layout/header"
import { Footer } from "../components/layout/footer"

export default function HomePage() {
  return (

    <div className="min-h-screen">
      <Header />
      <main>
        <HeroSection />
        <ProcessSection />
        <ServicesSection />
        <DoctorsSection />
        <TestimonialsSection />
        <FAQSection />
      </main>
      <Footer />
    </div>
  )
}
