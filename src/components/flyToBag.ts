/** Throw a copy of a product image into the bag icon. Purely decorative. */
export function flyToBag(image: HTMLImageElement | null) {
  const target = document.getElementById('bag-icon')
  if (!image || !target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const from = image.getBoundingClientRect()
  const to = target.getBoundingClientRect()
  const copy = image.cloneNode() as HTMLImageElement
  Object.assign(copy.style, {
    position: 'fixed', left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`,
    objectFit: 'contain', zIndex: '80', pointerEvents: 'none', margin: '0', maxWidth: 'none',
  })
  copy.alt = ''
  document.body.append(copy)
  const x = to.left + to.width / 2 - (from.left + from.width / 2)
  const y = to.top + to.height / 2 - (from.top + from.height / 2)
  copy
    .animate(
      [
        { transform: 'none' },
        { transform: `translate(${x * 0.35}px, ${y * 0.5 - 60}px) rotate(160deg) scale(0.6)`, offset: 0.5 },
        { transform: `translate(${x}px, ${y}px) rotate(400deg) scale(0.06)` },
      ],
      { duration: 700, easing: 'cubic-bezier(0.5, 0, 0.6, 1)' },
    )
    .finished.finally(() => copy.remove())
}
