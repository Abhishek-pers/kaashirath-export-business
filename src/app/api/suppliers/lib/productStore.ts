/**
 * In-memory store for supplier-uploaded products.
 *
 * This previously lived inside `suppliers/products/upload/route.ts` and was exported
 * from there, which Next.js 15 rejects: a route module may only export HTTP method
 * handlers. `suppliers/products/route.ts` was importing across route boundaries to
 * reach it. The state now lives in a plain module that both routes import.
 *
 * NOTE: this is process-local memory, not a database. It is emptied on every restart
 * and is not shared between serverless instances, so supplier uploads will appear to
 * vanish once the app is hosted. Migrating this to Prisma is tracked as a known gap.
 */
const supplierProducts: any[] = []

export function getSupplierProducts(): any[] {
  return supplierProducts
}

export function addSupplierProducts(products: any[]): void {
  supplierProducts.push(...products)
}

export function replaceSupplierProducts(products: any[]): void {
  supplierProducts.length = 0
  supplierProducts.push(...products)
}
