import { SERVICE_ICONS } from "@/lib/utils";

const defaultServices = [
  { name: "کوتاهی مو", desc: "استایل‌های مدرن و کلاسیک" },
  { name: "رنگ مو", desc: "رنگ و هایلایت حرفه‌ای" },
  { name: "کاشت ناخن", desc: "طراحی‌های لوکس ناخن" },
  { name: "اصلاح صورت", desc: "اصلاح و مراقبت پوست" },
  { name: "پاکسازی پوست", desc: "فیشیال و مراقبت تخصصی" },
  { name: "میکاپ", desc: "آرایش مجلسی و روزانه" },
  { name: "ماساژ", desc: "آرامش و ریلکسیشن" },
  { name: "فید و پیرایش", desc: "پیرایش مردانه حرفه‌ای" },
];

export function ServicesSection() {
  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 text-center">
          <h2 className="mb-2 text-3xl font-bold">خدمات ویژه</h2>
          <p className="text-muted-foreground">
            طیف گسترده‌ای از خدمات زیبایی در بهترین سالن‌ها
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {defaultServices.map((service) => (
            <div
              key={service.name}
              className="group rounded-2xl border border-gold/15 bg-white p-5 transition hover:border-gold/40 hover:shadow-lg hover:shadow-gold/5 dark:bg-surface"
            >
              <span className="mb-3 block text-3xl">
                {SERVICE_ICONS[service.name] || "✨"}
              </span>
              <h3 className="mb-1 font-semibold group-hover:text-gold">
                {service.name}
              </h3>
              <p className="text-xs text-muted-foreground">{service.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
