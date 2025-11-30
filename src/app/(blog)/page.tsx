import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default async function BlogHomePage() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
    include: {
      categories: true,
      tags: true,
    },
  })

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-bold text-center">Welcome to TechFolio</h1>
      <p className="text-center text-gray-600">Your daily dose of tech news, tutorials, and insights.</p>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <Link href={`/post/${post.slug}`} key={post.id}>
            <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>{post.title}</CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                {/* A short excerpt could be generated here */}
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
