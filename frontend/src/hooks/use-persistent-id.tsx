"use client"

import { useState, useEffect } from "react"

/**
 * Hook để tạo và lưu trữ ID người dùng giữa các lần render
 * @param prefix Tiền tố cho ID (mặc định là "user")
 * @returns ID người dùng duy nhất và ổn định
 */
export function usePersistentId(prefix = "user"): number {
  const [id, setId] = useState<number>(0)

  useEffect(() => {
    // Kiểm tra xem đã có ID trong localStorage chưa
    const storedId = localStorage.getItem(`${prefix}-id`)

    if (storedId) {
      // Nếu có, sử dụng ID đã lưu
      setId(Number.parseInt(storedId))
    } else {
      // Nếu chưa có, tạo ID mới và lưu vào localStorage
      const newId = Math.floor(Math.random() * 1000000) + 1
      localStorage.setItem(`${prefix}-id`, newId.toString())
      setId(newId)
    }
  }, [prefix])

  return id
}
