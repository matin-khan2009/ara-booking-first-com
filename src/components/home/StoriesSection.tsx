"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";

export interface StoryItem {
  id: string;
  imageUrl: string;
  caption: string | null;
  salon: { name: string; slug: string };
}

export function StoriesSection({ stories }: { stories: StoryItem[] }) {
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);

  if (stories.length === 0) return null;

  return (
    <>
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-6 text-2xl font-bold">استوری سالن‌ها</h2>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {stories.map((story, i) => (
              <motion.button
                key={story.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                onClick={() => setActiveStory(story)}
                className="flex shrink-0 flex-col items-center gap-2"
              >
                <div className="rounded-full bg-gradient-to-br from-gold to-gold-dark p-[3px]">
                  <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-white dark:border-background">
                    <Image
                      src={story.imageUrl}
                      alt={story.salon.name}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                </div>
                <span className="max-w-[72px] truncate text-xs">
                  {story.salon.name}
                </span>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {activeStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setActiveStory(null)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-sm overflow-hidden rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={activeStory.imageUrl}
              alt={activeStory.caption || activeStory.salon.name}
              width={400}
              height={700}
              className="h-auto w-full object-cover"
              unoptimized
            />
            <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/80 to-transparent p-4 text-white">
              <p className="font-semibold">{activeStory.salon.name}</p>
              {activeStory.caption && (
                <p className="text-sm opacity-90">{activeStory.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
