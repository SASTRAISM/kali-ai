import { ArrowLeft, ExternalLink } from 'lucide-react'
import type { Product } from '../../data/products'
import { Navbar } from '../landing/Navbar'
import { SiteFooter } from '../landing/SiteFooter'

type ProductPageProps = {
  product: Product
  onBack: () => void
  onGetStarted: () => void
}

export function ProductPage({ product, onBack, onGetStarted }: ProductPageProps) {
  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#171717]">
      <Navbar onGetStarted={onGetStarted} />

      <main>
        <section className="relative w-full overflow-hidden bg-[#FAFAFA]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(254,243,199,0.88),transparent_28%),radial-gradient(circle_at_82%_18%,rgba(255,255,255,0.8),transparent_24%)]" />

          <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-5 md:px-8 md:pb-24 md:pt-12">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D4D4D4] bg-white/80 px-4 py-2 text-sm font-medium text-[#404040] transition-all duration-300 hover:border-[#FACC15] hover:bg-[#FEF3C7] hover:text-[#171717]"
            >
              <ArrowLeft className="h-4 w-4" />
              All products
            </button>

            <div className="mt-8 grid gap-8 md:grid-cols-[1fr_1.25fr] md:gap-10">
              <div>
                <p className="inline-flex rounded-full border border-[#E5E5E5] bg-white/75 px-3 py-1 text-[11px] font-medium text-[#404040] sm:text-xs">
                  {product.category}
                </p>

                <h1 className="mt-5 text-3xl leading-tight font-semibold tracking-tight text-[#171717] sm:text-4xl">
                  {product.title}
                </h1>

                <p className="mt-4 text-base leading-7 text-[#525252] sm:text-lg">{product.tagline}</p>

                <div className="mt-6 space-y-4">
                  {product.summary.map((paragraph) => (
                    <p key={paragraph.slice(0, 32)} className="text-sm leading-7 text-[#404040]">
                      {paragraph}
                    </p>
                  ))}
                </div>

                {product.externalUrl && (
                  <a
                    href={product.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-8 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#171717] px-6 py-3 text-sm font-medium text-[#FAFAFA] transition-colors duration-300 ease-in-out hover:bg-[#FACC15] hover:text-[#171717]"
                  >
                    Open {product.name}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>

              <div className="order-first md:order-none md:sticky md:top-24 md:self-start">
                <div className="rounded-2xl border border-[#E5E5E5] bg-white/90 p-3 shadow-[0_12px_40px_rgba(23,23,23,0.06)] sm:p-4">
                  {product.fullVideo ? (
                    <video
                      src={product.fullVideo}
                      poster={product.poster}
                      controls
                      playsInline
                      preload="metadata"
                      className="aspect-video w-full rounded-xl bg-[#171717] object-contain"
                    />
                  ) : (
                    <img
                      src={product.poster}
                      alt={product.name}
                      className="aspect-video w-full rounded-xl bg-[#171717] object-cover"
                    />
                  )}
                </div>

                <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                  {product.highlights.map((item) => (
                    <li key={item.label} className="rounded-xl border sm:odd:last:col-span-2 border-[#E5E5E5] bg-white/90 p-4">
                      <p className="text-[11px] font-semibold tracking-wide text-[#737373] uppercase">{item.label}</p>
                      <p className="mt-1 text-sm leading-6 text-[#404040]">{item.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
