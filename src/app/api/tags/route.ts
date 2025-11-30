import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getAllTags, createTag } from '@/services/tag.service'

export async function GET() {
    try {
        const tags = await getAllTags()
        return NextResponse.json(tags)
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 })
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
      const newTag = await createTag(body)
      return NextResponse.json(newTag, { status: 201 })
  } catch (error) {
      return NextResponse.json({ error: 'Failed to create tag' }, { status: 500 })
  }
}

