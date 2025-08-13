import * as XLSX from 'xlsx'
import { sanitizeInput, logSecurityEvent } from './security'

// Secure Excel processing with validation and sanitization
export class SecureExcelProcessor {
  private static readonly MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
  private static readonly MAX_ROWS = 10000
  private static readonly MAX_COLS = 50
  private static readonly ALLOWED_EXTENSIONS = ['.xlsx', '.xls']

  static validateFile(file: File | Buffer, filename?: string): boolean {
    try {
      // Check file size
      if (file instanceof File && file.size > this.MAX_FILE_SIZE) {
        logSecurityEvent('FILE_TOO_LARGE', { size: file.size, filename })
        return false
      }

      // Check file extension
      if (filename) {
        const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'))
        if (!this.ALLOWED_EXTENSIONS.includes(ext)) {
          logSecurityEvent('INVALID_FILE_EXTENSION', { extension: ext, filename })
          return false
        }
      }

      return true
    } catch (error) {
      logSecurityEvent('FILE_VALIDATION_ERROR', { error: (error as Error).message, filename })
      return false
    }
  }

  static async processExcelFile(buffer: Buffer, filename?: string): Promise<any[]> {
    try {
      // Validate file first
      if (!this.validateFile(buffer, filename)) {
        throw new Error('File validation failed')
      }

      // Set XLSX options for security
      const options = {
        type: 'buffer' as const,
        cellText: false,
        cellNF: false,
        cellFormula: false, // Disable formula processing for security
        cellStyles: false,
        cellDates: true,
        sheetStubs: false,
        bookDeps: false,
        bookFiles: false,
        bookProps: false,
        bookSheets: false,
        bookVBA: false // Disable VBA for security
      }

      const workbook = XLSX.read(buffer, options)
      const sheetName = workbook.SheetNames[0]

      if (!sheetName) {
        throw new Error('No sheets found in Excel file')
      }

      const worksheet = workbook.Sheets[sheetName]
      const rawData = XLSX.utils.sheet_to_json(worksheet, { 
        header: 1,
        defval: '',
        blankrows: false
      })

      // Security checks
      if (rawData.length > this.MAX_ROWS) {
        logSecurityEvent('TOO_MANY_ROWS', { rows: rawData.length, filename })
        throw new Error(`File has too many rows (max: ${this.MAX_ROWS})`)
      }

      // Process and sanitize data
      const sanitizedData = (rawData as any[][]).map((row: any[], rowIndex) => {
        if (Array.isArray(row) && row.length > this.MAX_COLS) {
          logSecurityEvent('TOO_MANY_COLUMNS', { cols: row.length, rowIndex, filename })
          throw new Error(`Row ${rowIndex} has too many columns (max: ${this.MAX_COLS})`)
        }

        return row.map((cell: any) => {
          if (typeof cell === 'string') {
            return sanitizeInput(cell)
          } else if (typeof cell === 'number') {
            return cell
          } else {
            return String(cell || '').substring(0, 1000) // Limit cell content
          }
        })
      })

      // Convert to objects with proper headers
      if (sanitizedData.length === 0) {
        return []
      }

      const headers = sanitizedData[0] as string[]
      const dataRows = sanitizedData.slice(1)

      const processedData = (dataRows as any[][]).map((row: any[]) => {
        const obj: any = {}
        headers.forEach((header, index) => {
          if (header && typeof header === 'string') {
            const cleanHeader = sanitizeInput(header.trim().toLowerCase())
            obj[cleanHeader] = row[index] || ''
          }
        })
        return obj
      })

      logSecurityEvent('EXCEL_PROCESSED_SUCCESSFULLY', { 
        rows: processedData.length, 
        columns: headers.length,
        filename 
      })

      return processedData

    } catch (error) {
      logSecurityEvent('EXCEL_PROCESSING_ERROR', { 
        error: (error as Error).message, 
        filename 
      })
      throw new Error(`Excel processing failed: ${(error as Error).message}`)
    }
  }

  // Secure data validation for products
  static validateProductData(data: any[]): { valid: any[]; errors: string[] } {
    const errors: string[] = []
    const valid: any[] = []

    data.forEach((item, index) => {
      const rowErrors: string[] = []

      // Required field validation
      if (!item.name || typeof item.name !== 'string' || item.name.trim().length < 2) {
        rowErrors.push(`Row ${index + 2}: Product name is required`)
      }

      if (!item.category || typeof item.category !== 'string') {
        rowErrors.push(`Row ${index + 2}: Category is required`)
      }

      // Price validation
      const price = parseFloat(item.price)
      if (isNaN(price) || price < 0 || price > 1000000) {
        rowErrors.push(`Row ${index + 2}: Invalid price`)
      }

      // Subsidy validation
      const subsidy = parseFloat(item.subsidypercentage || 0)
      if (isNaN(subsidy) || subsidy < 0 || subsidy > 100) {
        rowErrors.push(`Row ${index + 2}: Invalid subsidy percentage`)
      }

      // MOQ validation
      const moq = parseInt(item.moq || item.minimumorderquantity || 0)
      if (isNaN(moq) || moq < 0 || moq > 100000) {
        rowErrors.push(`Row ${index + 2}: Invalid MOQ`)
      }

      if (rowErrors.length > 0) {
        errors.push(...rowErrors)
      } else {
        // Sanitize and normalize data
        valid.push({
          name: sanitizeInput(item.name.trim()),
          category: sanitizeInput(item.category.trim().toLowerCase()),
          price: price,
          subsidyPercentage: subsidy,
          moq: moq,
          description: sanitizeInput((item.description || '').trim()),
          specifications: sanitizeInput((item.specifications || '').trim()),
          origin: sanitizeInput((item.origin || 'India').trim())
        })
      }
    })

    return { valid, errors }
  }
}

export default SecureExcelProcessor
