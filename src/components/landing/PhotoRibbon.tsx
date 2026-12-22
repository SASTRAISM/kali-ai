import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { getAlbum, type GalleryPhoto } from '../../data/gallery'
import { Lightbox } from './Lightbox'

/** Photos in the rolling strip, as [album, position]. Landscape photos read best at this height. */
const PICKS: [string, number][] = [
  ['inauguration', 0],
  ['zoho-visit', 0],
  ['workshops', 0],
  ['lab-community', 0],
  ['class-of-2026', 2],
  ['microchip-visit', 0],
  ['lt-ideation', 0],
  ['cibcb-2025', 0],
  ['inauguration', 1],
  ['iit-gandhinagar-visit', 0],
  ['startup-expo', 0],
  ['workshops', 1],
  ['meetings', 1],
  ['class-of-2026', 0],
  ['lab-community', 1],
  ['inauguration', 3],
]

const photos = PICKS.map(([album, index]) => getAlbum(album)?.photos[index]).filter(
  (photo): photo is GalleryPhoto => Boolean(photo && !photo.video && !photo.contain),
)

/** A slow, endless strip of lab photos. Pauses on hover or focus; stands still for reduced motion. */
export function PhotoRibbon() {
  const [viewer, setViewer] = useState<number | null>(null)
  if (photos.length === 0) return null

  // The list is drawn twice so the loop has no gap; the copy is hidden from screen readers and the keyboard.
  const track = [...photos, ...photos]

  return (
    <section aria-label="Photos from the lab" className="border-b border-[#E5E5E5] bg-[#FAFAFA] py-6 md:py-8">
      <div className="mx-auto mb-4 flex w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-5 md:px-8">
        <p className="text-xs font-semibold tracking-[0.18em] text-[#A16207] uppercase">Life at the lab</p>
        <a
          href="#gallery"
          className="inline-flex items-center gap-1 text-sm font-medium text-[#525252] transition-colors hover:text-[#171717]"
        >
          See all photos
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      <div className="photo-ribbon overflow-hidden">
        <ul className="photo-ribbon-track flex w-max gap-3 px-3">
          {track.map((photo, index) => {
            const copy = index >= photos.length
            return (
              <li key={`${photo.full}-${index}`} aria-hidden={copy || undefined} className="h-36 shrink-0 md:h-44">
                <button
                  type="button"
                  tabIndex={copy ? -1 : undefined}
                  onClick={() => setViewer(index % photos.length)}
                  aria-label={`Open photo: ${photo.caption}`}
                  className="group block aspect-[4/3] h-full cursor-zoom-in overflow-hidden rounded-xl bg-[#F5F5F5]"
                >
                  <img
                    src={photo.thumb}
                    alt={copy ? '' : photo.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {viewer !== null && <Lightbox photos={photos} startIndex={viewer} onClose={() => setViewer(null)} />}
    </section>
  )
}
