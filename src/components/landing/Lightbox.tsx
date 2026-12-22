import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import type { GalleryPhoto } from '../../data/gallery'

type LightboxProps = {
  photos: GalleryPhoto[]
  startIndex: number
  onClose: () => void
}

/** Full-screen photo viewer: arrows, swipe, Esc to close, counter and caption. */
export function Lightbox({ photos, startIndex, onClose }: LightboxProps) {
  const [index, setIndex] = useState(startIndex)
  const closeRef = useRef<HTMLButtonElement>(null)
  const touchStart = useRef<number | null>(null)
  const photo = photos[index]
  const many = photos.length > 1

  const step = (direction: 1 | -1) => setIndex((current) => (current + direction + photos.length) % photos.length)

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') setIndex((current) => (current + 1) % photos.length)
      if (event.key === 'ArrowLeft') setIndex((current) => (current - 1 + photos.length) % photos.length)
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
      previousFocus?.focus()
    }
  }, [onClose, photos.length])

  // Load the neighbours in the background so moving to them is instant.
  useEffect(() => {
    if (!many) return
    for (const offset of [1, -1]) {
      const next = photos[(index + offset + photos.length) % photos.length]
      const img = new Image()
      img.src = next.full // for a video this is its cover image
    }
  }, [index, many, photos])

  if (!photo) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption}
      className="fixed inset-0 z-[60] flex flex-col bg-[#0A0A0A]/95 text-[#FAFAFA]"
      onClick={onClose}
      onTouchStart={(event) => (touchStart.current = event.touches[0].clientX)}
      onTouchEnd={(event) => {
        if (touchStart.current === null || !many) return
        const distance = event.changedTouches[0].clientX - touchStart.current
        if (Math.abs(distance) > 50) step(distance < 0 ? 1 : -1)
        touchStart.current = null
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6" onClick={(event) => event.stopPropagation()}>
        <p className="min-w-0 truncate text-sm text-[#D4D4D4]">
          {many && (
            <span className="mr-3 font-medium text-[#FACC15]">
              {index + 1} / {photos.length}
            </span>
          )}
          {photo.caption}
        </p>
        <button
          ref={closeRef}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="cursor-pointer rounded-full p-2 text-[#FAFAFA] transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#FACC15]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-6 sm:px-16">
        {photo.video ? (
          <video
            key={photo.video}
            src={photo.video}
            poster={photo.full}
            controls
            autoPlay
            playsInline
            className="max-h-full max-w-full rounded-lg bg-black"
            onClick={(event) => event.stopPropagation()}
          />
        ) : (
          <img
            key={photo.full}
            src={photo.full}
            alt={photo.alt}
            className={`max-h-full max-w-full rounded-lg object-contain ${photo.contain ? 'bg-white' : ''}`}
            onClick={(event) => event.stopPropagation()}
          />
        )}

        {many && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={(event) => {
                event.stopPropagation()
                step(-1)
              }}
              className="absolute left-2 hidden cursor-pointer rounded-full bg-white/10 p-3 transition-colors hover:bg-[#FACC15] hover:text-[#171717] sm:block"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={(event) => {
                event.stopPropagation()
                step(1)
              }}
              className="absolute right-2 hidden cursor-pointer rounded-full bg-white/10 p-3 transition-colors hover:bg-[#FACC15] hover:text-[#171717] sm:block"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
