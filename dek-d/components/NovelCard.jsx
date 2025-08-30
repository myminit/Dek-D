"use client";

import Image from "next/image";
import {
  CheckIcon,
  ListBulletIcon,
  BookmarkIcon,
} from "@heroicons/react/24/solid";
import { useState, useEffect } from "react";

export default function NovelCard({
  data,
  selectable = false,
  selected = false,
  onSelect,
}) {
  const { title, author, cover, chapter, episodeName, progress, updatedAt } =
    data || {};

  const [formattedDateTime, setFormattedDateTime] = useState("");
  useEffect(() => {
    if (updatedAt) {
      const date = new Date(updatedAt);
      const dateStr = date.toLocaleDateString("th-TH", {
        day: "2-digit",
        month: "short",
        year: "2-digit",
      });
      const timeStr = date
        .toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
        .replace(":", ".");
      setFormattedDateTime(`${dateStr} / ${timeStr} น.`);
    }
  }, [updatedAt]);

  return (
    <div className="relative group flex gap-5 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5">
      {selectable && (
        <button
          onClick={onSelect}
          className={`absolute right-3 top-3 h-6 w-6 flex items-center justify-center rounded-full border-2 border-orange-500 transition ${
            selected ? "bg-orange-500" : "bg-white"
          }`}
        >
          {selected && <CheckIcon className="h-4 w-4 text-white" />}
        </button>
      )}

      <div className="relative h-28 w-24 overflow-hidden rounded-lg bg-neutral-100 sm:h-40 sm:w-30">
        <Image
          src={cover || "/images/cover.jpg"}
          alt={title || "cover"}
          fill
          className="object-cover"
          sizes="112px"
        />
      </div>

      <div className="flex flex-col min-w-0 flex-1 justify-between">
        <div>
          <h3 className="text-lg font-semibold text-neutral-900 break-words">
            {title || "ไม่มีชื่อ"}
          </h3>

          <p className="mt-1 text-sm text-neutral-500">
            โดย {author || "ไม่ทราบผู้แต่ง"}
          </p>

          <p className="mt-1 flex items-center gap-1 text-sm text-neutral-500">
            <ListBulletIcon className="h-4 w-4 text-neutral-400" />
            ตอนที่ {chapter} {episodeName}
          </p>

          {formattedDateTime && (
            <p className="mt-1 flex items-center gap-1 text-sm text-neutral-500">
              <BookmarkIcon className="h-4 w-4 text-neutral-400" />
              คั่นล่าสุด {formattedDateTime}
            </p>
          )}
        </div>

        {/* Progress bar พร้อมเปอร์เซ็นต์ */}
        <div className="mt-3 w-full">
          <div className="flex items-center justify-between text-xs text-neutral-500 mb-1">
            <span>ความคืบหน้า</span>
            <span>{progress ?? 0}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200">
            <div
              className="h-full rounded-full bg-orange-500 transition-[width]"
              style={{ width: `${Math.max(0, Math.min(100, progress ?? 0))}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
