import { prisma } from '@/lib/prisma';

interface TagData {
    name: string;
}

export async function getAllTags() {
    return await prisma.tag.findMany({
        orderBy: { name: 'asc' },
    });
}

export async function createTag(data: TagData) {
    const slug = data.name.toLowerCase().replace(/\s/g, '-').replace(/[^\w-]+/g, '');

    return await prisma.tag.create({
        data: {
            name: data.name,
            slug,
        },
    });
}

export async function updateTag(id: string, data: Partial<TagData>) {
    const slug = data.name ? data.name.toLowerCase().replace(/\s/g, '-').replace(/[^\w-]+/g, '') : undefined;

    return await prisma.tag.update({
        where: { id },
        data: {
            name: data.name,
            slug,
        },
    });
}

export async function deleteTag(id: string) {
    return await prisma.tag.delete({
        where: { id },
    });
}
