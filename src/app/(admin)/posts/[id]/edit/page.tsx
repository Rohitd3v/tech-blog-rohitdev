import PostForm from '@/components/admin/PostForm'
import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'

export default async function EditPostPage({ params }: { params: { id: string } }) {
  const post = await prisma.post.findUnique({
    where: { id: params.id },
    include: {
        categories: { select: { id: true } },
        tags: { select: { id: true } }
    }
  })

  if (!post) {
    notFound()
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Edit Post</h1>
      <PostForm initialData={post} />
    </div>
  )
}
