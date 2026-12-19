import { variantInfo } from '@/data/eras'
import { joinLines } from '@/store/bag'
import type { Order } from '@/types'
import { formatDate, formatDateTime, parseDay } from './dates'
import { rupees } from './money'

type Row = [string, string]

/** One list of rows feeds both the picture and the plain-text receipt. */
export function receiptRows(order: Order): { items: Row[]; totals: Row[]; facts: Row[] } {
  const t = order.totals
  return {
    facts: [
      ['Order ID', order.id],
      ['Placed', formatDateTime(new Date(order.placedAt))],
      [order.method === 'cod' ? 'Payment' : 'Paid with', order.methodLabel],
      ['Delivery', `${formatDate(parseDay(order.delivery.date))}, ${order.delivery.slot}`],
    ],
    items: joinLines(order.lines).map((l) => [`${l.qty} x ${l.product.name} (${variantInfo[l.variantId].name})`, rupees(l.variant.price * l.qty)]),
    totals: [
      ['Total MRP', rupees(t.mrp)],
      ['Discount on MRP', `−${rupees(t.discount)}`],
      ...(t.coupon ? ([[`Coupon ${t.couponCode}`, `−${rupees(t.coupon)}`]] as Row[]) : []),
      ['Delivery fee', t.delivery ? rupees(t.delivery) : 'Free'],
      [order.method === 'cod' ? 'To pay on delivery' : 'Amount paid', rupees(t.payable)],
    ],
  }
}

export function receiptText(order: Order) {
  const { facts, items, totals } = receiptRows(order)
  return ['Second Hand (demo order)', ...[...facts, ...items, ...totals].map(([a, b]) => `${a}: ${b}`)].join('\n')
}

export async function receiptImage(order: Order): Promise<File> {
  const { facts, items, totals } = receiptRows(order)
  const rows: (Row | null)[] = [...facts, null, ...items, null, ...totals]
  const [width, line, pad] = [800, 44, 48]
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = 190 + rows.length * line + pad
  const ctx = canvas.getContext('2d')!
  await document.fonts.ready
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, width, canvas.height)
  ctx.fillStyle = '#a9dcff'
  ctx.fillRect(0, 0, width, 130)
  ctx.fillStyle = '#15130f'
  ctx.font = "900 46px 'Anybody Variable', sans-serif"
  ctx.fillText('Second Hand', pad, 72)
  ctx.font = "500 20px 'Hanken Grotesk Variable', sans-serif"
  ctx.fillText('Demo receipt. No money was charged.', pad, 104)
  rows.forEach((row, i) => {
    const y = 180 + i * line
    if (!row) return ctx.fillRect(pad, y - 10, width - pad * 2, 2)
    const last = i === rows.length - 1
    ctx.font = `${last ? 800 : 500} ${last ? 26 : 21}px 'Hanken Grotesk Variable', sans-serif`
    ctx.textAlign = 'right'
    ctx.fillText(row[1], width - pad, y)
    const room = width - pad * 2 - ctx.measureText(row[1]).width - 20
    ctx.textAlign = 'left'
    ctx.fillText(row[0], pad, y, room)
  })
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No image'))), 'image/png'))
  return new File([blob], `second-hand-${order.id}.png`, { type: 'image/png' })
}
