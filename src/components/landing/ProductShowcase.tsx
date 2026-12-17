import { useRef } from 'react'
import { ChevronLeft, ChevronRight, ExternalLink, Info } from 'lucide-react'
import { products, type Product } from '../../data/products'

type ProductShowcaseProps = {
  onOpenProduct: (slug: string) => void
}

function ProductCard({ product, onOpenProduct }: { product: Product; onOpenProduct: (slug: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)

  const startPreview = () => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = 0
    void video.play().catch(() => {})
  }

  const stopPreview = () => {
    const video = videoRef.current
    if (!video) return
    video.pause()
  }

  const isExternal = Boolean(product.externalUrl)

  return (
    <article
      className="group w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[31%]"
      onMouseEnter={startPreview}
      onMouseLeave={stopPreview}
      onFocus={startPreview}
      onBlur={stopPreview}
    >
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-[#E5E5E5] bg-[#171717] shadow-[0_12px_40px_rgba(23,23,23,0.06)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#FACC15]">
        <img
          src={product.poster}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <video
          ref={videoRef}
          src={product.previewVideo}
          poster={product.poster}
          muted
          loop
          playsInline
          preload="none"
          className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171717]/80 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <p className="text-[11px] font-medium tracking-[0.14em] text-[#FACC15] uppercase">{product.category}</p>
          <h3 className="mt-1 text-lg font-semibold tracking-tight text-[#FAFAFA]">{product.name}</h3>
        </div>
      </div>

      <p className="mt-4 line-clamp-2 min-h-12 text-sm leading-6 text-[#525252]">{product.tagline}</p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onOpenProduct(product.slug)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#171717] px-5 py-2.5 text-sm font-medium text-[#FAFAFA] transition-colors duration-300 ease-in-out hover:bg-[#FACC15] hover:text-[#171717]"
        >
          <Info className="h-4 w-4" />
          More info
        </button>
        {isExternal && (
          <a
            href={product.externalUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D4D4D4] bg-white/80 px-5 py-2.5 text-sm font-medium text-[#404040] transition-all duration-300 hover:border-[#FACC15] hover:bg-[#FEF3C7] hover:text-[#171717]"
          >
            View product
            <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </div>
    </article>
  )
}

export function ProductShowcase({ onOpenProduct }: ProductShowcaseProps) {
  const rowRef = useRef<HTMLDivElement>(null)

  const scrollRow = (direction: 1 | -1) => {
    const row = rowRef.current
    if (!row) return
    const firstCard = row.firstElementChild as HTMLElement | null
    if (!firstCard) return
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0
    const step = firstCard.offsetWidth + gap
    const cardsPerView = Math.max(1, Math.floor((row.clientWidth + gap) / step))
    row.scrollBy({ left: direction * cardsPerView * step, behavior: 'smooth' })
  }

  const showArrows = products.length > 3

  return (
    <section id="products" className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-5 md:px-8 md:py-16">
        <div className="flex items-end justify-between gap-4">
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-[0.14em] text-[#A16207] uppercase">Products</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#171717] md:text-4xl">
              What we are building at Kauvery Labs
            </h2>
          </div>

          {showArrows && (
            <div className="hidden shrink-0 gap-2 md:flex">
              <button
                type="button"
                aria-label="Previous products"
                onClick={() => scrollRow(-1)}
                className="cursor-pointer rounded-full border border-[#D4D4D4] bg-white/80 p-2.5 text-[#404040] transition-all duration-300 hover:border-[#FACC15] hover:bg-[#FEF3C7] hover:text-[#171717]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next products"
                onClick={() => scrollRow(1)}
                className="cursor-pointer rounded-full border border-[#D4D4D4] bg-white/80 p-2.5 text-[#404040] transition-all duration-300 hover:border-[#FACC15] hover:bg-[#FEF3C7] hover:text-[#171717]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        <div
          ref={rowRef}
          className="scrollbar-thin mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
        >
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} onOpenProduct={onOpenProduct} />
          ))}
        </div>
      </div>
    </section>
  )
}
