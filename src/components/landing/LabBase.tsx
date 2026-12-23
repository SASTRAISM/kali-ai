import { ArrowUpRight, Linkedin, MapPin } from 'lucide-react'
import sastraLogo from '../../assets/sastra-logo.webp'
import { labLocation, linkedinUrl } from '../../data/lab'

/** SASTRA logo, the lab's address and the LinkedIn link, shown once near the top of the homepage. */
export function LabBase() {
  return (
    <section aria-label="Where we work" className="border-b border-[#E5E5E5] bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-5 md:flex-row md:items-center md:gap-10 md:px-8 md:py-10">
        <img
          src={sastraLogo}
          alt="SASTRA Deemed to be University, 40 years of excellence"
          width={875}
          height={240}
          className="h-16 w-auto self-start object-contain md:h-20 md:self-center"
        />

        <div className="hidden h-16 w-px bg-[#E5E5E5] md:block" aria-hidden="true" />

        <div className="flex-1">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#A16207] uppercase">Where we work</p>
          <p className="mt-2 flex items-start gap-2 text-base font-semibold tracking-tight text-[#171717] md:text-lg">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#A16207]" aria-hidden="true" />
            <span>
              {labLocation.name}, {labLocation.place}
            </span>
          </p>
          <a
            href={labLocation.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 ml-6 inline-flex items-center gap-1 text-sm text-[#525252] underline-offset-4 transition-colors hover:text-[#171717] hover:underline"
          >
            View on map
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <a
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-[#171717] px-5 py-3 text-sm font-medium text-[#FAFAFA] transition-colors duration-300 hover:bg-[#0A66C2] md:self-center"
        >
          <Linkedin className="h-4 w-4" aria-hidden="true" />
          Follow us on LinkedIn
        </a>
      </div>
    </section>
  )
}
