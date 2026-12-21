import { highlights } from '../../data/lab'

/** A one-row strip of headline facts under the Products row. Each one jumps to its section further down. */
export function HighlightsStrip() {
  return (
    <section aria-label="Highlights" className="border-b border-[#E5E5E5] bg-[#FAFAFA]">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-px bg-[#E5E5E5] md:grid-cols-4">
        {highlights.map((item) => (
          <a
            key={item.label}
            href={`#${item.target}`}
            className="group bg-[#FAFAFA] px-4 py-5 transition-colors duration-300 hover:bg-[#FEF3C7] sm:px-5 md:px-8"
          >
            <p className="text-lg font-semibold tracking-tight text-[#171717] md:text-xl">{item.value}</p>
            <p className="mt-1 text-xs leading-5 text-[#525252] sm:text-sm">{item.label}</p>
          </a>
        ))}
      </div>
    </section>
  )
}
