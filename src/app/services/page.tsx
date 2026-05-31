import { ServicesSection } from "@/components/home/ServicesSection";

export default function ServicesPage() {
  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pt-12">
        <h1 className="mb-2 text-3xl font-bold">خدمات</h1>
        <p className="mb-4 text-muted-foreground">
          انواع خدمات زیبایی قابل رزرو در پلتفرم نوبینو
        </p>
      </div>
      <ServicesSection />
    </div>
  );
}
