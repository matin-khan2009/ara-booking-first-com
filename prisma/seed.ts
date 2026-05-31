import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

async function main() {
  console.log("🌱 Seeding database...");

  await prisma.appointment.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.portfolioItem.deleteMany();
  await prisma.stylistService.deleteMany();
  await prisma.workingHours.deleteMany();
  await prisma.service.deleteMany();
  await prisma.stylist.deleteMany();
  await prisma.post.deleteMany();
  await prisma.story.deleteMany();
  await prisma.salon.deleteMany();
  await prisma.user.deleteMany();

  const password = await hashPassword("123456");

  const salonOwner = await prisma.user.create({
    data: {
      name: "مریم احمدی",
      phone: "09121111111",
      email: "salon@nobino.ir",
      password,
      role: "SALON_ADMIN",
    },
  });

  const salon = await prisma.salon.create({
    data: {
      name: "سالن زیبایی الماس",
      slug: "salon-almas",
      description:
        "سالن لوکس زیبایی با تیم حرفه‌ای. ارائه خدمات رنگ مو، کوتاهی، میکاپ و مراقبت پوست.",
      address: "تهران، ونک، خیابان ملاصدرا",
      phone: "02188776655",
      managerName: "مریم احمدی",
      startingPrice: 350000,
      rating: 4.9,
      reviewCount: 128,
      prepayEnabled: true,
      prepayPercent: 20,
      ownerId: salonOwner.id,
      workingHours: {
        create: Array.from({ length: 7 }, (_, dayOfWeek) => ({
          dayOfWeek,
          startTime: "09:00",
          endTime: "21:00",
          breakStart: "13:00",
          breakEnd: "14:00",
          isClosed: dayOfWeek === 6,
        })),
      },
    },
  });

  const services = await Promise.all(
    [
      { name: "کوتاهی مو", duration: 45, price: 350000 },
      { name: "رنگ مو", duration: 120, price: 1500000 },
      { name: "میکاپ", duration: 90, price: 800000 },
      { name: "کاشت ناخن", duration: 90, price: 600000 },
    ].map((s) =>
      prisma.service.create({ data: { ...s, salonId: salon.id } })
    )
  );

  const stylistUser = await prisma.user.create({
    data: {
      name: "سارا رضایی",
      phone: "09122222222",
      password,
      role: "STYLIST",
      stylist: {
        create: {
          salonId: salon.id,
          specialty: "متخصص رنگ و کوتاهی",
        },
      },
    },
    include: { stylist: true },
  });

  for (const service of services.slice(0, 2)) {
    await prisma.stylistService.create({
      data: {
        stylistId: stylistUser.stylist!.id,
        serviceId: service.id,
      },
    });
  }

  const barberOwner = await prisma.user.create({
    data: {
      name: "علی محمدی",
      phone: "09123333333",
      email: "barber@nobino.ir",
      password,
      role: "SALON_ADMIN",
    },
  });

  const barbershop = await prisma.salon.create({
    data: {
      name: "آرایشگاه سلطان",
      slug: "barbershop-soltan",
      description: "پیرایش مردانه حرفه‌ای — فید، اصلاح، مراقبت ریش",
      address: "تهران، سعادت‌آباد",
      phone: "02144556677",
      managerName: "علی محمدی",
      isBarbershop: true,
      startingPrice: 150000,
      rating: 4.7,
      reviewCount: 89,
      ownerId: barberOwner.id,
      workingHours: {
        create: Array.from({ length: 7 }, (_, dayOfWeek) => ({
          dayOfWeek,
          startTime: "10:00",
          endTime: "22:00",
          breakStart: "14:00",
          breakEnd: "15:00",
          isClosed: dayOfWeek === 6,
        })),
      },
    },
  });

  await Promise.all(
    [
      { name: "فید و پیرایش", duration: 30, price: 150000 },
      { name: "اصلاح صورت", duration: 20, price: 80000 },
    ].map((s) =>
      prisma.service.create({ data: { ...s, salonId: barbershop.id } })
    )
  );

  const customer = await prisma.user.create({
    data: {
      name: "زهرا کریمی",
      phone: "09124444444",
      password,
      role: "CUSTOMER",
    },
  });

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowISO = tomorrow.toISOString().split("T")[0];

  await prisma.appointment.create({
    data: {
      trackingCode: "NB-123456",
      salonId: salon.id,
      serviceId: services[0].id,
      stylistId: stylistUser.stylist!.id,
      customerId: customer.id,
      customerName: customer.name,
      customerPhone: customer.phone!,
      date: tomorrowISO,
      time: "10:00",
      status: "CONFIRMED",
      paymentStatus: "NOT_REQUIRED",
    },
  });

  const storyImages = [
    "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&q=80",
    "https://images.unsplash.com/photo-1562322140-8baeececf3df?w=400&q=80",
    "https://images.unsplash.com/photo-1633681926022-84c23e8cb124?w=400&q=80",
  ];

  for (const [i, imageUrl] of storyImages.entries()) {
    await prisma.story.create({
      data: {
        salonId: salon.id,
        imageUrl,
        caption: ["تخفیف امروز ✨", "نمونه کار جدید 💅", "تایم خالی 🕐"][i],
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
  }

  await prisma.portfolioItem.createMany({
    data: [
      {
        salonId: salon.id,
        title: "رنگ مو بلوند",
        imageUrl:
          "https://images.unsplash.com/photo-1492106087820-71f1a00d2bdf?w=600&q=80",
        type: "photo",
      },
      {
        salonId: salon.id,
        title: "کاشت ناخن",
        imageUrl:
          "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&q=80",
        type: "photo",
      },
      {
        salonId: salon.id,
        title: "ترمیم مو",
        type: "before_after",
        imageUrl:
          "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600&q=80",
        beforeUrl:
          "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&q=80",
        afterUrl:
          "https://images.unsplash.com/photo-1622286342621-4bd7861c8c84?w=400&q=80",
      },
    ],
  });

  console.log("✅ Seed completed!");
  console.log("");
  console.log("Demo accounts (password: 123456):");
  console.log("  Salon:    09121111111");
  console.log("  Barber:   09123333333");
  console.log("  Stylist:  09122222222");
  console.log("  Customer: 09124444444");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
