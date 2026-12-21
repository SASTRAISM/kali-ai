import { Award, Globe, HandCoins, Presentation } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { inauguration, interns, milestones, visits, type MilestoneKind } from '../../data/lab'
import { formatDate } from '../../lib/formatDate'
import { DateLabel, Pending, PhotoFrame } from './LabPlaceholders'

const KIND: Record<MilestoneKind, { label: string; icon: LucideIcon }> = {
  award: { label: 'Award', icon: Award },
  funding: { label: 'Funding', icon: HandCoins },
  event: { label: 'Presented at', icon: Presentation },
  international: { label: 'International', icon: Globe },
}

/** Newest first; entries without a date keep their order at the end. */
const sortedMilestones = milestones
  .map((item, index) => ({ item, index }))
  .sort((a, b) => {
    if (a.item.date && b.item.date) return b.item.date.localeCompare(a.item.date)
    if (a.item.date) return -1
    if (b.item.date) return 1
    return a.index - b.index
  })
  .map(({ item }) => item)

const initials = (name: string) =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

function SectionHeading({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <div className="max-w-3xl">
      <p className="text-xs font-medium tracking-[0.14em] text-[#A16207] uppercase">{label}</p>
      <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#171717] md:text-4xl">{title}</h2>
      {children && <p className="mt-4 text-base leading-7 text-[#525252]">{children}</p>}
    </div>
  )
}

export function LabSection() {
  const [mainPhoto, ...sidePhotos] = inauguration.photos
  const [mainHint, ...sideHints] = inauguration.photoHints

  return (
    <div id="lab">
      {/* The lab and its inauguration */}
      <section className="border-y border-[#E5E5E5] bg-[#FAFAFA]">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-16 sm:px-5 md:grid-cols-[1fr_1.2fr] md:gap-10 md:px-8 md:py-24">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#A16207] uppercase">The lab</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#171717] md:text-4xl">{inauguration.title}</h2>
            <div className="mt-5 space-y-4">
              {inauguration.summary.map((paragraph) => (
                <p key={paragraph.slice(0, 24)} className="text-base leading-7 text-[#525252]">
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-[#404040]">
              <span className="font-medium">Inaugurated</span>
              {inauguration.date ? <span>on {formatDate(inauguration.date)}</span> : <Pending>Date to be confirmed</Pending>}
              <span className="font-medium">by</span>
              {inauguration.chiefGuest ? <span>{inauguration.chiefGuest}</span> : <Pending>Chief guest to be confirmed</Pending>}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-3 aspect-video overflow-hidden rounded-2xl">
              <PhotoFrame src={mainPhoto} hint={mainHint} alt="Inauguration of the lab" className="rounded-2xl" />
            </div>
            {sidePhotos.map((photo, index) => (
              <div key={sideHints[index]} className="aspect-[4/3] overflow-hidden rounded-xl">
                <PhotoFrame src={photo} hint={sideHints[index]} alt={sideHints[index]} className="rounded-xl" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Milestones and recognition */}
      <section id="milestones" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-5 md:px-8 md:py-24">
        <SectionHeading label="Milestones" title="Recognition and where we have presented" />

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sortedMilestones.map((item) => {
            const kind = KIND[item.kind]
            const Icon = kind.icon
            return (
              <li key={item.id} className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white/90 transition-all duration-300 hover:border-[#FACC15]">
                <div className="aspect-[16/9]">
                  <PhotoFrame src={item.photo} hint={item.photoHint} alt={item.title} />
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-[#A16207] uppercase">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {kind.label}
                    </span>
                    <DateLabel date={item.date} />
                  </div>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight text-[#171717]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#525252]">{item.detail}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </section>

      {/* Mentors and honourable visits */}
      <section id="visits" className="border-y border-[#E5E5E5] bg-gradient-to-br from-[#FFF8E1] via-[#FEF3C7] to-[#FFFBEB]">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-5 md:px-8 md:py-24">
          <SectionHeading label="Mentors and visits" title="People who have guided and visited the lab" />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visits.map((visit) => (
              <article key={visit.id} className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white/90">
                <div className="aspect-video">
                  <PhotoFrame src={visit.photo} hint={visit.photoHint} alt={visit.names} />
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        visit.tag === 'Mentor' ? 'bg-[#171717] text-[#FAFAFA]' : 'border border-[#E5E5E5] text-[#404040]'
                      }`}
                    >
                      {visit.tag}
                    </span>
                    <DateLabel date={visit.date} />
                  </div>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight text-[#171717]">{visit.names}</h3>
                  <p className="mt-1 text-sm leading-6 text-[#525252]">{visit.affiliation}</p>
                  {visit.note && <p className="mt-1 text-sm leading-6 text-[#404040]">{visit.note}</p>}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interns */}
      <section id="interns" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-5 md:px-8 md:py-24">
        <SectionHeading label="Interns" title="Interns who have worked at the lab" />

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {interns.map((intern) => (
            <li key={intern.name} className="flex flex-col items-start gap-3 rounded-xl border border-[#E5E5E5] bg-white/90 p-4 sm:flex-row sm:items-center">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FEF3C7] text-sm font-semibold text-[#A16207]">
                {intern.photo ? <img src={intern.photo} alt={intern.name} className="h-full w-full object-cover" /> : initials(intern.name)}
              </span>
              <div className="min-w-0">
                <p className="text-sm leading-5 font-semibold text-[#171717]">{intern.name}</p>
                {intern.role ? (
                  <p className="truncate text-xs text-[#525252]">
                    {intern.role}
                    {intern.period ? ` · ${intern.period}` : ''}
                  </p>
                ) : (
                  <div className="mt-1">
                    <Pending>Role to be confirmed</Pending>
                  </div>
                )}
                {intern.project && <p className="truncate text-xs text-[#737373]">{intern.project}</p>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
