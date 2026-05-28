"use client"

import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface PaginationMeta {
  page: number;
  totalPages: number;
}

interface PaginationControlsProps {
  meta: PaginationMeta | undefined;
  setPage: (page: number) => void;
}

export function PaginationControls({ meta, setPage }: PaginationControlsProps) {
  if (!meta || meta.totalPages <= 1) {
    return null
  }

  return (
    <div className="flex justify-center items-center gap-4 mt-8">
      <Button variant="outline" onClick={() => setPage(meta.page - 1)} disabled={meta.page <= 1}>
        <ChevronLeft className="w-4 h-4 mr-1" />
        Trang trước
      </Button>
      <span className="font-medium text-gray-700">
        Trang {meta.page} / {meta.totalPages}
      </span>
      <Button variant="outline" onClick={() => setPage(meta.page + 1)} disabled={meta.page >= meta.totalPages}>
        Trang sau
        <ChevronRight className="w-4 h-4 ml-1" />
      </Button>
    </div>
  )
}