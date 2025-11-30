import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getAllCategories, createCategory } from '@/services/category.service'

export async function GET() {
    try {
        const categories = await getAllCategories()
        return NextResponse.json(categories)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 })
    }
}

export async function POST(req: Request) {
  const supabase = createRouteHandlerClient({ cookies })
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
      const body = await req.json()
      const newCategory = await createCategory(body)
      return NextResponse.json(newCategory, { status: 201 })
  } catch (error) {
      return NextResponse.json({ error: 'Failed to create category' }, { status: 500 })
  }
}

