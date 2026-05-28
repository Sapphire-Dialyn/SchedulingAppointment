"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./dialog"
import { Button } from "./button"
import { Badge } from "./badge"
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react"
import Image from "next/image"

interface ImageGalleryProps {
  images: string[]
  title?: string
  className?: string
}

export function ImageGallery({ images, title = "Hình ảnh", className = "" }: ImageGalleryProps) {
  // Debug: Log images để kiểm tra dữ liệu
  console.log('ImageGallery images:', images)

  if (!images || images.length === 0) {
    return (
      <div className={`text-center text-gray-500 py-8 ${className}`}>
        <p>Chưa có hình ảnh</p>
      </div>
    )
  }

  // Get optimized image URL from Cloudinary
  const getOptimizedImageUrl = (url: string, width?: number, height?: number) => {
    // Debug: Log URL processing
    console.log('Processing image URL:', url)
    
    if (!url || !url.includes('cloudinary.com')) {
      console.log('Non-cloudinary URL, returning as-is:', url)
      return url
    }
    
    try {
      // Extract public_id from Cloudinary URL
      const parts = url.split('/')
      const uploadIndex = parts.findIndex(part => part === 'upload')
      if (uploadIndex === -1) {
        console.log('No upload part found, returning original URL')
        return url
      }
      
      const publicIdParts = parts.slice(uploadIndex + 1)
      const publicId = publicIdParts.join('/').replace(/\.[^/.]+$/, '') // Remove extension
      
      // Build Cloudinary transformation URL
      const cloudName = parts[3] // Usually after res.cloudinary.com
      const transformations = []
      
      if (width) transformations.push(`w_${width}`)
      if (height) transformations.push(`h_${height}`)
      transformations.push('c_fill', 'f_webp', 'q_auto')
      
      const transformationString = transformations.join(',')
      const optimizedUrl = `https://res.cloudinary.com/${cloudName}/image/upload/${transformationString}/${publicId}`
      
      console.log('Optimized URL:', optimizedUrl)
      return optimizedUrl
    } catch (error) {
      console.error('Error processing Cloudinary URL:', error)
      return url
    }
  }

  return (
    <div className={className}>
      {/* Simple Gallery Grid - No popup */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((image, index) => (
          <div
            key={index}
            className="relative aspect-square overflow-hidden rounded-lg border bg-gray-100 hover:shadow-lg transition-shadow"
          >
            <img
              src={getOptimizedImageUrl(image, 300, 300) || "/placeholder.svg"}
              alt={`${title} ${index + 1}`}
              className="w-full h-full object-cover"
              onLoad={() => console.log(`Image ${index} loaded successfully`)}
              onError={(e) => {
                console.error(`Error loading image ${index}:`, image)
                // Fallback to placeholder
                const target = e.currentTarget
                target.src = "/placeholder.svg"
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

// Hospital Gallery with categorized images
interface HospitalGalleryProps {
  hospital: {
    name: string
    gallery?: string[] | string
    logo?: string
  }
  className?: string
}

export function HospitalGallery({ hospital, className = "" }: HospitalGalleryProps) {
  // Debug: Log hospital data
  console.log('HospitalGallery hospital:', hospital)

  // Parse gallery images
  let galleryImages: string[] = []
  try {
    if (typeof hospital.gallery === 'string') {
      // Nếu gallery là string, parse JSON
      galleryImages = JSON.parse(hospital.gallery)
      console.log('Parsed gallery from string:', galleryImages)
    } else if (Array.isArray(hospital.gallery)) {
      galleryImages = hospital.gallery
      console.log('Gallery is already array:', galleryImages)
    }
  } catch (e) {
    console.warn('Failed to parse gallery images:', e)
    console.warn('Original gallery value:', hospital.gallery)
  }

  // Combine logo and gallery images
  const allImages = [
    ...(hospital.logo ? [hospital.logo] : []),
    ...galleryImages
  ]

  console.log('All images for gallery:', allImages)

  return (
    <ImageGallery
      images={allImages}
      title={`Hình ảnh ${hospital.name}`}
      className={className}
    />
  )
} 