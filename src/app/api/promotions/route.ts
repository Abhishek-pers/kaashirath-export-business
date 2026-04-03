import { NextResponse } from 'next/server'
import { getActivePromotions, BCGStrategy } from '@/lib/bcgEngine'
import fs from 'fs'
import path from 'path'

const STRATEGIES_FILE = path.join(process.cwd(), 'data', 'bcg_strategies.json')

// GET: Public endpoint — returns active promotions for customer persona
export async function GET() {
  try {
    let strategies: BCGStrategy[] = []
    if (fs.existsSync(STRATEGIES_FILE)) {
      strategies = JSON.parse(fs.readFileSync(STRATEGIES_FILE, 'utf-8'))
    }

    const promotions = getActivePromotions(strategies)

    return NextResponse.json({ success: true, promotions })
  } catch {
    return NextResponse.json({ success: true, promotions: [] })
  }
}
