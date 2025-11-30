import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import PostContent from '@/components/blog/PostContent'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

interface PostPageProps {
  params: {
    slug: string
  }
}

export async function generateStaticParams() {
  const posts = await prisma.post.findMany({
    where: { published: true },
    select: { slug: true },
  })
  return posts.map(post => ({ slug: post.slug }))
}

export default async function PostPage({ params }: PostPageProps) {
  const post = await prisma.post.findUnique({
    where: { slug: params.slug },
    include: {
      categories: true,
      tags: true,
      author: true,
    },
  })

  if (!post || !post.published) {
    notFound()
  }
  
  // Increment view count - in a real app, handle this more robustly to avoid double counting
  await prisma.view.create({
      data: {
          postId: post.id
      }
  })

  return (
    <article className="space-y-8">
      <header className="text-center">
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl">{post.title}</h1>
        <p className="mt-4 text-gray-500">
          Posted on {new Date(post.createdAt).toLocaleDateString()} by {post.author.name || 'Admin'}
        </p>
      </header>
      
      {post.coverImage && (
          <img 
            src={post.coverImage} 
            alt={post.title}
            className="w-full h-96 object-cover rounded-lg"
          />
      )}

      <PostContent content={post.content} />

      <footer className="border-t pt-8">
        <div className="flex flex-wrap gap-4">
            <div className="w-full">
                <h3 className="font-semibold mb-2">Categories</h3>
                <div className="flex flex-wrap gap-2">
                    {post.categories.map(cat => (
                        <Link href={`/category/${cat.slug}`} key={cat.id}>
                            <Badge variant="secondary">{cat.name}</Badge>
                        </Link>
                    ))}
                </div>
            </div>
            <div className="w-full">
                <h3 className="font-semibold mb-2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                    {post.tags.map(tag => (
                        <Link href={`/tag/${tag.slug}`} key={tag.id}>
                            <Badge variant="outline">{tag.name}</Badge>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
      </footer>
    </article>
  )
}
