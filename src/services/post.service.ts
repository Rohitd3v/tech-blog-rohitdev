import { prisma } from '@/lib/prisma';

interface PostData {
    title: string;
    content: any;
    published?: boolean;
    categoryIds?: string[];
    tagIds?: string[];
}

export async function getAllPosts() {
    return await prisma.post.findMany({
        orderBy: { createdAt: 'desc' },
    });
}

export async function getPostById(id: string) {
    return await prisma.post.findUnique({
        where: { id },
        include: { categories: true, tags: true },
    });
}

export async function createPost(data: PostData, authorId: string) {
    const slug = data.title.toLowerCase().replace(/\s/g, '-').replace(/[^\w-]+/g, '');
    
    return await prisma.post.create({
        data: {
            title: data.title,
            slug,
            content: data.content,
            published: data.published,
            authorId: authorId,
            categories: {
                connect: data.categoryIds?.map((id: string) => ({ id })),
            },
            tags: {
                connect: data.tagIds?.map((id: string) => ({ id })),
            },
        },
    });
}

export async function updatePost(id: string, data: Partial<PostData>) {
    const slug = data.title ? data.title.toLowerCase().replace(/\s/g, '-').replace(/[^\w-]+/g, '') : undefined;

    return await prisma.post.update({
        where: { id },
        data: {
            title: data.title,
            slug,
            content: data.content,
            published: data.published,
            categories: data.categoryIds ? { set: data.categoryIds.map((id: string) => ({ id })) } : undefined,
            tags: data.tagIds ? { set: data.tagIds.map((id: string) => ({ id })) } : undefined,
        },
    });
}

export async function deletePost(id: string) {
    // Disconnect relations first
    await prisma.post.update({
        where: { id },
        data: {
            categories: { set: [] },
            tags: { set: [] },
        },
    });

    await prisma.view.deleteMany({
        where: { postId: id }
    });

    return await prisma.post.delete({
        where: { id },
    });
}
