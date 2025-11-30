import { prisma } from '@/lib/prisma';

interface CategoryData {
    name: string;
}

export async function getAllCategories() {
    return await prisma.category.findMany({
        orderBy: { name: 'asc' },
    });
}

export async function createCategory(data: CategoryData) {
    const slug = data.name.toLowerCase().replace(/\s/g, '-').replace(/[^\w-]+/g, '');

    return await prisma.category.create({
        data: {
            name: data.name,
            slug,
        },
    });
}

export async function updateCategory(id: string, data: Partial<CategoryData>) {
    const slug = data.name ? data.name.toLowerCase().replace(/\s/g, '-').replace(/[^\w-]+/g, '') : undefined;

    return await prisma.category.update({
        where: { id },
        data: {
            name: data.name,
            slug,
        },
    });
}

export async function deleteCategory(id: string) {
    return await prisma.category.delete({
        where: { id },
    });
}
