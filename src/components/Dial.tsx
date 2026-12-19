import { animate, motion, useMotionTemplate, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { eras } from '@/data/eras'
import { cutout, findProduct } from '@/data/products'
import { formatYear } from '@/lib/dates'
import type { EraId } from '@/types'
import css from './Dial.module.css'
import { Icon } from './Icon'

const faces: Record<EraId, string> = {
  egypt: 'hedgehog-scarab', classical: 'corinthian-helmet', andes: 'bat-vessel',
  medieval: 'savoyard-helmet', edo: 'dragonfly-helmet', gilded: 'peacock-lamp',
}
const NOW = eras.length
const stops = [
  ...eras.map((era) => ({ id: era.id as EraId | 'now', name: era.name, year: findProduct(faces[era.id])?.year ?? 0, relics: [faces[era.id]] })),
  { id: 'now' as const, name: 'All of time', year: new Date().getFullYear(), relics: ['glaring-mask', 'bronze-cat', 'ram-cup'] },
]
const DEGREES = 24
const PX_PER_STOP = 170
const RADIUS = 560
const clamp = (n: number) => Math.max(0, Math.min(NOW, n))

const yearAt = (pos: number) => {
  const i = Math.min(Math.floor(pos), NOW - 1)
  const [a, b] = [stops[i]!.year, stops[i + 1]!.year]
  return Math.round(a + (b - a) * (pos - i))
}

function Relic({ index, pos }: { index: number; pos: MotionValue<number> }) {
  const x = useTransform(pos, (p) => `${(index - p) * 85}vw`)
  const rotate = useTransform(pos, (p) => (index - p) * 140)
  const visibility = useTransform(pos, (p) => (Math.abs(index - p) < 0.95 ? 'visible' : 'hidden'))
  const { relics } = stops[index]!
  return (
    <motion.div className={relics.length > 1 ? css.cluster : css.relic} style={{ x, rotate, visibility }}>
      {relics.map((id) => <img key={id} src={cutout(id)} alt="" draggable={false} />)}
    </motion.div>
  )
}

/**
 * The time machine. Dragging previews each era (year, relic, page colour);
 * letting go picks it. The range input underneath serves keyboards and screen readers.
 */
export function Dial({ era, onPick, onPreview, children }: {
  era: EraId | null
  onPick: (era: EraId | null) => void
  onPreview: (era: EraId | 'now') => void
  children: ReactNode
}) {
  const target = era ? eras.findIndex((e) => e.id === era) : NOW
  const still = useReducedMotion()
  const pos = useMotionValue(target)
  const drag = useRef<{ x: number; from: number; moved: boolean } | null>(null)
  const [near, setNear] = useState(target)

  const rotate = useTransform(pos, (p) => -p * DEGREES)
  const digits = useTransform(pos, (p) => String(Math.abs(yearAt(p))).padStart(4, '0'))
  const left = useTransform(digits, (d) => d.slice(0, 2))
  const right = useTransform(digits, (d) => d.slice(2))
  // The numerals squeeze while travelling and spread out on arrival.
  const width = useTransform(pos, (p) => 150 - Math.abs(Math.sin(p * Math.PI)) * 95)
  const shape = useMotionTemplate`"wdth" ${width}`

  const goTo = (index: number) => {
    if (still) pos.set(index)
    else animate(pos, index, { type: 'spring', stiffness: 70, damping: 17 })
  }

  useEffect(() => {
    if (drag.current) return
    if (still) { pos.set(target); return }
    const run = animate(pos, target, { type: 'spring', stiffness: 60, damping: 16 })
    return () => run.stop()
  }, [target, pos, still])

  useMotionValueEvent(pos, 'change', (p) => {
    const next = clamp(Math.round(p))
    if (next !== near) { setNear(next); onPreview(stops[next]!.id) }
  })

  const pick = (index: number) => {
    const next = clamp(index)
    if (next === target) goTo(next)
    else onPick(next === NOW ? null : (stops[next]!.id as EraId))
  }

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button, a')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pos.stop()
    drag.current = { x: e.clientX, from: pos.get(), moved: false }
  }
  const onPointerMove = (e: PointerEvent) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    if (Math.abs(dx) > 6) drag.current.moved = true
    pos.set(clamp(drag.current.from - dx / PX_PER_STOP))
  }
  const onPointerUp = (e: PointerEvent) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    const dx = e.clientX - d.x
    // A flick carries on to the next stop; a tap on the ring goes to the era tapped.
    if (d.moved) return pick(Math.abs(dx) > 50 && Math.round(pos.get()) === d.from ? d.from - Math.sign(dx) : Math.round(pos.get()))
    const ring = (e.target as Element).closest(`.${css.ring}`)
    if (ring) {
      const box = ring.getBoundingClientRect()
      const angle = (Math.asin(Math.max(-1, Math.min(1, (e.clientX - box.left - box.width / 2) / RADIUS))) * 180) / Math.PI
      pick(Math.round(pos.get() + angle / DEGREES))
    }
  }

  const here = stops[near]!
  return (
    <section className={css.stage} aria-label="Time dial" onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={onPointerUp} onPointerCancel={() => { drag.current = null; goTo(target) }}>
      <div className={css.year} aria-hidden="true">
        <motion.span style={{ fontVariationSettings: shape }}>{left}</motion.span>
        <motion.span style={{ fontVariationSettings: shape }}>{right}</motion.span>
      </div>
      <div className={css.relics} aria-hidden="true">{stops.map((s, i) => <Relic key={s.id} index={i} pos={pos} />)}</div>
      <div className={css.caption}>{children}</div>

      <div className={css.dial}>
        <input className={css.range} type="range" min={0} max={NOW} step={1} value={target} aria-label="Travel to an era"
          aria-valuetext={target === NOW ? 'All of time' : `${stops[target]!.name}, around ${formatYear(stops[target]!.year)}`}
          onChange={(e) => pick(Number(e.target.value))} />
        <div className={css.ring} aria-hidden="true">
          <motion.svg viewBox={`${-RADIUS} ${-RADIUS} ${RADIUS * 2} ${RADIUS * 2}`} style={{ rotate }}>
            <circle r={RADIUS} className={css.disc} />
            {Array.from({ length: 96 }, (_, i) => (
              <path key={i} d={`M0 ${-RADIUS + 10}v${i % 4 ? 9 : 18}`} transform={`rotate(${i * 3.75})`} className={css.tick} />
            ))}
            {stops.map((s, i) => (
              <text key={s.id} y={-RADIUS + 64} transform={`rotate(${i * DEGREES})`} className={i === near ? css.on : undefined}>{s.name}</text>
            ))}
          </motion.svg>
        </div>
        <div className={css.hand} aria-hidden="true" />
        <button type="button" className={css.prev} disabled={target === 0} onClick={() => pick(target - 1)} aria-label="Go back in time"><Icon name="left" /></button>
        <p className={css.when} aria-hidden="true">{here.id === 'now' ? 'Drag to go back' : `around ${formatYear(here.year)}`}</p>
        <button type="button" className={css.next} disabled={target === NOW} onClick={() => pick(target + 1)} aria-label="Go forward in time"><Icon name="right" /></button>
      </div>
    </section>
  )
}
