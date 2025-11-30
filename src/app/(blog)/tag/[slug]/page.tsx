import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface TagPageProps {
  params: {
    slug: string
  }
}

export async function generateStaticParams() {
    const tags = await prisma.tag.findMany({ select: { slug: true } })
    return tags.map(tag => ({ slug: tag.slug }))
}

export default async function TagPage({ params }: TagPageProps) {
  const tag = await prisma.tag.findUnique({
    where: { slug: params.slug },
    include: {
      posts: {
        where: { published: true },
        orderBy: { createdAt: 'desc' },
        include: {
            categories: true,
            tags: true,
        }
      },
    },
  })

  if (!tag) {
    notFound()
  }

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold">Posts tagged: {tag.name}</h1>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {tag.posts.map((post) => (
          <Link href={`/post/${post.slug}`} key={post.id}>
            <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>{post.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <div className="flex flex-wrap gap-2 mt-4">
                    {post.categories.slice(0, 1).map(cat => (
                        <Badge key={cat.id} variant="secondary">{cat.name}</Badge>
                    ))}
                    {post.tags.slice(0, 2).map(tag => (
                        <Badge key={tag.id} variant="outline">{tag.name}</Badge>
                    ))}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
