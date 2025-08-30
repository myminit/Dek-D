"use client";

import { Fragment, useState } from "react";
import {
  TrashIcon,
  PencilSquareIcon,
  PlusIcon,
} from "@heroicons/react/24/outline";
import dynamic from "next/dynamic";
import novelsMock from "/mock/novels";

const NovelCard = dynamic(() => import("./NovelCard"), { ssr: false });

export default function NovelList({ novels = [], onCreate, onDelete }) {
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [addedIndex, setAddedIndex] = useState(0);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const confirmDelete = () => {
    selectedIds.forEach((id) => onDelete?.(id));
    setSelectedIds([]);
    setSelectMode(false);
    setConfirmOpen(false);
  };

  const handleAddNovel = () => {
    // เลือก mock ตาม addedIndex และวนได้ไม่จำกัด
    const nextNovel = novelsMock[addedIndex % novelsMock.length];
    onCreate?.({
      ...nextNovel,
      id: `mock-${Date.now()}`, // id ใหม่
      title: `${nextNovel.title} #${novels.length + 1}`, // เปลี่ยนชื่อให้ไม่ซ้ำ
    });
    setAddedIndex((prev) => prev + 1);
  };

  return (
    <Fragment>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-neutral-600">
          จำนวนทั้งหมด{" "}
          <span className="font-semibold text-neutral-900">
            {novels.length}
          </span>{" "}
          รายการ
        </p>

        <div className="flex gap-2">
          {/* ปุ่มเพิ่มนิยาย */}
          <button
            onClick={handleAddNovel}
            className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
          >
            <PlusIcon className="h-5 w-5" />
            เพิ่มนิยาย
          </button>

          {/* ปุ่มแก้ไขรายการ */}
          <button
            onClick={() => setSelectMode(!selectMode)}
            className="inline-flex items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
          >
            <PencilSquareIcon className="h-5 w-5" />
            {selectMode ? "ยกเลิกแก้ไข" : "แก้ไขรายการ"}
          </button>

          {selectMode && selectedIds.length > 0 && (
            <button
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              <TrashIcon className="h-5 w-5" />
              ลบ {selectedIds.length} รายการ
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {novels.map((n) => (
          <NovelCard
            key={n.id}
            data={n}
            selectable={selectMode}
            selected={selectedIds.includes(n.id)}
            onSelect={() => toggleSelect(n.id)}
          />
        ))}
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="rounded-lg bg-white p-6 shadow-lg max-w-sm w-full text-center">
            <p className="mb-4 text-neutral-900">
              ต้องการลบ {selectedIds.length} รายการจริงหรือไม่?
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-neutral-300 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
              >
                ยกเลิก
              </button>
              <button
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                ลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </Fragment>
  );
}
