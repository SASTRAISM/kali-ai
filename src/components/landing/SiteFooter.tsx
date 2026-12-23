import { Linkedin, MapPin } from 'lucide-react'
import logo from '../../assets/logo.png'
import { labLocation, linkedinUrl } from '../../data/lab'

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E5E5E5] bg-[#FAFAFA]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-[#525252] sm:px-5 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <img src={logo} alt="Kauvery Labs" className="h-8 w-8 object-contain" />
            <p className="font-medium text-[#171717]">
              {new Date().getFullYear()} KAUVERY<span className="bg-gradient-to-tr from-[#CA8A04] via-[#FACC15] to-[#A16207] bg-clip-text text-transparent">LABS</span>
            </p>
          </div>
          <a
            href={labLocation.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start gap-1.5 text-xs leading-5 transition hover:text-[#171717]"
          >
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A16207]" aria-hidden="true" />
            {labLocation.name}, {labLocation.place}
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <a href="#" className="transition hover:text-[#171717]">
            Privacy
          </a>
          <a href="#" className="transition hover:text-[#171717]">
            Terms
          </a>
          <a href="#" className="transition hover:text-[#171717]">
            Contact
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Kauvery Labs on LinkedIn"
            className="inline-flex items-center gap-1.5 transition hover:text-[#0A66C2]"
          >
            <Linkedin className="h-4 w-4" aria-hidden="true" />
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  )
}

