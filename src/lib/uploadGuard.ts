import * as XLSX from 'xlsx'

/**
 * Hardened spreadsheet intake.
 *
 * The upload routes previously called `XLSX.read(buffer, { type: 'buffer' })`
 * directly: no size ceiling, no row/column ceiling, formula parsing left enabled,
 * and file type judged purely by the filename supplied by the caller. A repository
 * helper (src/lib/secureExcel.ts) implemented most of these controls but was never
 * imported by any route. This module is the enforced version of those controls.
 */

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024 // 5 MB
export const MAX_ROWS = 5_000
export const MAX_COLS = 60

const ALLOWED_EXTENSIONS = ['.xlsx', '.xls', '.csv']

export class UploadRejected extends Error {
  constructor(message: string, readonly status = 400) {
    super(message)
    this.name = 'UploadRejected'
  }
}

/**
 * Reject on real bytes, not on the caller's claimed filename.
 * xlsx -> ZIP container ("PK"), xls -> OLE2 compound file.
 */
function sniff(buffer: Buffer): 'xlsx' | 'xls' | 'other' {
  if (buffer.length >= 2 && buffer[0] === 0x50 && buffer[1] === 0x4b) return 'xlsx'
  const ole = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]
  if (buffer.length >= 8 && ole.every((b, i) => buffer[i] === b)) return 'xls'
  return 'other'
}

/**
 * Neutralise spreadsheet formula injection.
 *
 * A cell beginning with = + - @ (or tab/CR variants) is executed as a formula when
 * the exported data is opened in Excel. Values reach this system from suppliers and
 * are later re-exported, so they are prefixed with an apostrophe to force text.
 */
export function neutralizeFormula(value: string): string {
  if (typeof value !== 'string' || value.length === 0) return value
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
}

export function sanitizeCell(value: unknown): string | number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const s = String(value ?? '').slice(0, 1000)
  // Strip control characters that can corrupt downstream rendering/logs.
  const cleaned = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
  return neutralizeFormula(cleaned).trim()
}

export interface ExtractedFile {
  buffer: Buffer
  filename: string
}

/** Pulls the uploaded file out of a multipart request, enforcing the size ceiling. */
export async function extractUpload(request: Request): Promise<ExtractedFile> {
  const contentType = request.headers.get('content-type') || ''
  if (!contentType.includes('multipart/form-data')) {
    throw new UploadRejected('Upload must be sent as multipart/form-data')
  }

  const declared = Number(request.headers.get('content-length') || 0)
  if (declared > MAX_UPLOAD_BYTES) {
    throw new UploadRejected(
      `File too large. Maximum size is ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.`,
      413
    )
  }

  const formData = await request.formData()
  const file = formData.get('file')
  if (!file || typeof file === 'string') {
    throw new UploadRejected('No file uploaded')
  }

  const blob = file as File
  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new UploadRejected(
      `File too large. Maximum size is ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.`,
      413
    )
  }

  const filename = blob.name || 'upload.xlsx'
  const ext = filename.toLowerCase().slice(filename.lastIndexOf('.'))
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    throw new UploadRejected('Only .xlsx, .xls or .csv files are accepted')
  }

  const buffer = Buffer.from(await blob.arrayBuffer())
  if (buffer.length === 0) throw new UploadRejected('Uploaded file is empty')

  if (ext !== '.csv' && sniff(buffer) === 'other') {
    throw new UploadRejected('File content does not match a valid Excel workbook')
  }

  return { buffer, filename }
}

/** Parses a workbook with formula and macro handling disabled. */
export function parseWorkbookRows(buffer: Buffer): Record<string, string | number>[] {
  let workbook: XLSX.WorkBook
  try {
    workbook = XLSX.read(buffer, {
      type: 'buffer',
      cellFormula: false, // do not evaluate or retain formulas
      cellHTML: false,
      cellStyles: false,
      bookVBA: false, // ignore macro payloads
      dense: false,
    })
  } catch {
    throw new UploadRejected('Could not read the spreadsheet. Please check the file and try again.')
  }

  const sheetName = workbook.SheetNames[0]
  if (!sheetName) throw new UploadRejected('The workbook contains no sheets')

  const sheet = workbook.Sheets[sheetName]
  const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1')
  const rowCount = range.e.r - range.s.r + 1
  const colCount = range.e.c - range.s.c + 1

  if (rowCount > MAX_ROWS) {
    throw new UploadRejected(`Too many rows (${rowCount}). Maximum is ${MAX_ROWS}.`)
  }
  if (colCount > MAX_COLS) {
    throw new UploadRejected(`Too many columns (${colCount}). Maximum is ${MAX_COLS}.`)
  }

  const raw = XLSX.utils.sheet_to_json(sheet, { defval: '', blankrows: false }) as Record<string, unknown>[]
  if (raw.length === 0) throw new UploadRejected('The spreadsheet contains no data rows')

  return raw.map((row) => {
    const clean: Record<string, string | number> = {}
    for (const [key, value] of Object.entries(row)) {
      clean[String(key).trim().slice(0, 120)] = sanitizeCell(value)
    }
    return clean
  })
}
