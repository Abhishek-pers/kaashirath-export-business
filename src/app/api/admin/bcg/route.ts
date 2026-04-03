import { NextRequest, NextResponse } from 'next/server'
import { computeBCGMatrix, getActivePromotions, BCGStrategy } from '@/lib/bcgEngine'
import fs from 'fs'
import path from 'path'

const STRATEGIES_FILE = path.join(process.cwd(), 'data', 'bcg_strategies.json')

function readStrategies(): BCGStrategy[] {
  try {
    if (fs.existsSync(STRATEGIES_FILE)) {
      return JSON.parse(fs.readFileSync(STRATEGIES_FILE, 'utf-8'))
    }
  } catch {}
  return []
}

function writeStrategies(strategies: BCGStrategy[]) {
  fs.writeFileSync(STRATEGIES_FILE, JSON.stringify(strategies, null, 2))
}

// GET: Return BCG matrix data + active strategies
export async function GET() {
  const matrix = computeBCGMatrix()
  const strategies = readStrategies()
  const promotions = getActivePromotions(strategies)

  return NextResponse.json({
    success: true,
    matrix,
    strategies,
    promotions,
  })
}

// POST: Create or update a strategy
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { category, quadrant, strategyType, action, discountPercent, description, expiresAt } = body

    if (!category || !quadrant || !strategyType) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 })
    }

    const strategies = readStrategies()

    // Deactivate existing strategy of same type for same category
    strategies.forEach(s => {
      if (s.category === category && s.strategyType === strategyType) {
        s.isActive = false
      }
    })

    const newStrategy: BCGStrategy = {
      id: `bcg-${category}-${strategyType}-${Date.now()}`,
      quadrant,
      category,
      strategyType,
      action: action || '',
      discountPercent: strategyType === 'discount' ? (discountPercent || 10) : undefined,
      description: description || '',
      isActive: true,
      createdAt: new Date().toISOString(),
      expiresAt: expiresAt || undefined,
    }

    strategies.push(newStrategy)
    writeStrategies(strategies)

    const promotions = getActivePromotions(strategies)

    return NextResponse.json({ success: true, strategy: newStrategy, promotions })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to save strategy' }, { status: 500 })
  }
}

// DELETE: Deactivate a strategy
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing strategy id' }, { status: 400 })
    }

    const strategies = readStrategies()
    const strategy = strategies.find(s => s.id === id)
    if (strategy) {
      strategy.isActive = false
      writeStrategies(strategies)
    }

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to delete strategy' }, { status: 500 })
  }
}
