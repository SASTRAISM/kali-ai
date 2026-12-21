import type { ReactNode } from 'react'
import { ImageIcon } from 'lucide-react'
import { formatDate } from '../../lib/formatDate'

/** Shows the photo if there is one, otherwise a dashed frame naming the photo that belongs here. */
export function PhotoFrame({ src, hint, alt, className = '' }: { src?: string; hint: string; alt: string; className?: string }) {
  if (src) {
    return <img src={src} alt={alt} loading="lazy" className={`h-full w-full object-cover ${className}`} />
  }

  return (
    <div
      className={`flex h-full w-full flex-col items-center justify-center gap-2 border border-dashed border-[#D4D4D4] bg-[#F5F5F5] text-center text-[#A3A3A3] ${className}`}
    >
      <ImageIcon className="h-6 w-6" aria-hidden="true" />
      <span className="px-3 text-xs font-medium">Photo: {hint}</span>
    </div>
  )
}

/** Marks a detail that is still to be confirmed. */
export function Pending({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-dashed border-[#D4D4D4] px-2.5 py-0.5 text-[11px] font-medium text-[#A3A3A3]">
      {children}
    </span>
  )
}

export function DateLabel({ date }: { date?: string }) {
  return date ? (
    <span className="text-xs font-medium text-[#737373]">{formatDate(date)}</span>
  ) : (
    <Pending>Date to be confirmed</Pending>
  )
}
