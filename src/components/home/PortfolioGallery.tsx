"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

export interface PortfolioItem {
  id: string;
  title: string | null;
  imageUrl: string;
  type: string;
  beforeUrl: string | null;
  afterUrl: string | null;
  salon: { name: string };
}

export function PortfolioGallery({ items }: { items: PortfolioItem[] }) {
  const [compareIndex, setCompareIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 text-center">
          <h2 className="mb-2 text-3xl font-bold">نمونه کارها</h2>
          <p className="text-muted-foreground">
            Before / After و گالری کارهای حرفه‌ای
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="group overflow-hidden rounded-2xl border border-gold/15 bg-white dark:bg-surface"
            >
              {item.type === "before_after" && item.beforeUrl && item.afterUrl ? (
                <button
                  className="relative aspect-square w-full"
                  onClick={() =>
                    setCompareIndex(compareIndex === i ? null : i)
                  }
                >
                  <div className="flex h-full">
                    <div className="relative w-1/2">
                      <Image
                        src={item.beforeUrl}
                        alt="قبل"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <span className="absolute bottom-2 right-2 rounded bg-black/60 px-2 py-0.5 text-xs text-white">
                        قبل
                      </span>
                    </div>
                    <div className="relative w-1/2">
                      <Image
                        src={item.afterUrl}
                        alt="بعد"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                      <span className="absolute bottom-2 right-2 rounded bg-gold/90 px-2 py-0.5 text-xs text-white">
                        بعد
                      </span>
                    </div>
                  </div>
                </button>
              ) : (
                <div className="relative aspect-square">
                  <Image
                    src={item.imageUrl}
                    alt={item.title || item.salon.name}
                    fill
                    className="object-cover transition group-hover:scale-105"
                    unoptimized
                  />
                </div>
              )}
              <div className="p-4">
                <p className="font-semibold">{item.title || "نمونه کار"}</p>
                <p className="text-xs text-muted-foreground">{item.salon.name}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
