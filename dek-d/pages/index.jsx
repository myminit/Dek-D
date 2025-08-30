"use client";

import { useMemo, useState } from "react";
import Banner from "@/components/Banner";
import NovelList from "@/components/NovelList";
import initialNovels from "@/mock/novels";
import banners from "@/mock/banners";

const STORAGE_KEY = "dekd:novels";

export default function Home() {
  // โหลด mock ค่า fixed จาก localStorage หรือ fallback เป็น initialNovels
  const [novels, setNovels] = useState(() => {
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          return JSON.parse(raw);
        } catch {}
      }
    }
    return initialNovels;
  });

  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("updatedAt_desc");

  // ฟังก์ชันบันทึก state + localStorage
  const persistNovels = (newNovels) => {
    setNovels(newNovels);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newNovels));
    }
  };

  // filter + sort
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = [...novels];
    if (q) {
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.author.toLowerCase().includes(q)
      );
    }
    if (sortBy === "updatedAt_desc") {
      list.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    } else if (sortBy === "title_asc") {
      list.sort((a, b) => a.title.localeCompare(b.title, "th"));
    }
    return list;
  }, [novels, query, sortBy]);

  // CRUD
  const handleCreate = (payload) => {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    persistNovels([{ ...payload, id, updatedAt: now }, ...novels]);
  };

  const handleUpdate = (id, payload) => {
    const now = new Date().toISOString();
    persistNovels(
      novels.map((n) =>
        n.id === id ? { ...n, ...payload, updatedAt: now } : n
      )
    );
  };

  const handleDelete = (id) => {
    persistNovels(novels.filter((n) => n.id !== id));
  };

  return (
    <main className="min-h-screen bg-neutral-50">
      {/* Top banners */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="w-full py-">
          <Banner items={banners} />
        </div>
      </section>

      {/* Reading list */}
      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900">
              รายการที่คั่นไว้
            </h1>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นชื่อนิยายหรือผู้เขียน…"
                className="w-full sm:w-72 rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm shadow-sm placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              />
            </div>
          </div>
        </div>

        <div className="mt-6">
          <NovelList
            novels={filtered} // เอา slice(0,100) ออก เพื่อให้แสดงทั้งหมด
            onCreate={handleCreate}
            onUpdate={handleUpdate}
            onDelete={handleDelete}
          />
        </div>
      </section>

      <footer className="py-10 text-center text-xs text-neutral-400">
        © {new Date().getFullYear()} Dek-D Demo. All rights reserved.
      </footer>
    </main>
  );
}
