export function parseProductId(value: string | undefined): number | null {
  if (!value || !/^[1-9]\d*$/.test(value)) return null
  const id = Number(value)
  return Number.isSafeInteger(id) ? id : null
}

export function normalizeProductQuantity(quantity: number, stock: number): number {
  if (stock <= 0) return 0
  return Math.min(stock, Math.max(1, Math.trunc(quantity)))
}

export function getProductImages(thumbnail: string, images: string[]): string[] {
  return [...new Set([thumbnail, ...images].filter(Boolean))]
}
