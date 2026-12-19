const inr = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })

/** 124999 -> "₹1,24,999" */
export const rupees = (amount: number) => `₹${inr.format(amount)}`

export const percentOff = (price: number, mrp: number) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0
