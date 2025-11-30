'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Checkbox } from '@/components/ui/checkbox'
import TiptapEditor from './Editor'
import { toast } from 'sonner'

const formSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.any().optional(),
  published: z.boolean(),
  categoryIds: z.array(z.string()).optional(),
  tagIds: z.array(z.string()).optional(),
})

type PostFormValues = z.infer<typeof formSchema>

interface PostFormProps {
  initialData?: Post & { categories: { id: string }[], tags: { id: string }[] };
}

interface Post {
    id: string;
    title: string;
    content: any;
    published: boolean;
}

interface Category {
  id: string;
  name: string;
}

interface Tag {
  id: string;
  name: string;
}

export default function PostForm({ initialData }: PostFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])

  const { register, handleSubmit, control, setValue, watch, formState: { errors } } = useForm<PostFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: initialData?.title || '',
      content: initialData?.content || { "type": "doc", "content": [{ "type": "paragraph" }] },
      published: initialData?.published || false,
      categoryIds: initialData?.categories.map(c => c.id) || [],
      tagIds: initialData?.tags.map(t => t.id) || [],
    },
  })
  
  const watchedContent = watch('content');

  useEffect(() => {
    const fetchCatsAndTags = async () => {
      const [catRes, tagRes] = await Promise.all([
        fetch('/api/categories'),
        fetch('/api/tags'),
      ])
      const [catData, tagData] = await Promise.all([
        catRes.json(),
        tagRes.json(),
      ])
      setCategories(catData)
      setTags(tagData)
    }
    fetchCatsAndTags()
  }, [])

  const onSubmit = async (data: PostFormValues) => {
    setLoading(true)
    const method = initialData ? 'PATCH' : 'POST'
    const url = initialData ? `/api/posts/${initialData.id}` : '/api/posts'
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })

    setLoading(false)

    if (res.ok) {
      toast.success(`Post ${initialData ? 'updated' : 'created'}`)
      router.push('/admin/posts')
      router.refresh()
    } else {
      toast.error(`Failed to ${initialData ? 'update' : 'create'} post`)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <div className="grid gap-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" {...register('title')} />
        {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
      </div>

      <div className="grid gap-2">
        <Label>Content</Label>
        <TiptapEditor
            value={watchedContent}
            onChange={(newContent) => setValue('content', newContent)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="grid gap-4">
            <Label>Categories</Label>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline">Select Categories</Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-0">
                    <div className="p-4 grid gap-2">
                        {categories.map(cat => (
                            <Label key={cat.id} className="flex items-center gap-2 font-normal">
                                <Controller
                                    name="categoryIds"
                                    control={control}
                                    render={({ field }) => (
                                        <Checkbox
                                            checked={field.value?.includes(cat.id)}
                                            onCheckedChange={(checked) => {
                                                return checked
                                                    ? field.onChange([...(field.value || []), cat.id])
                                                    : field.onChange(field.value?.filter(id => id !== cat.id))
                                            }}
                                        />
                                    )}
                                />
                                {cat.name}
                            </Label>
                        ))}
                    </div>
                </PopoverContent>
            </Popover>
        </div>

        <div className="grid gap-4">
            <Label>Tags</Label>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline">Select Tags</Button>
                </PopoverTrigger>
                <PopoverContent className="w-64 p-0">
                    <div className="p-4 grid gap-2">
                        {tags.map(tag => (
                            <Label key={tag.id} className="flex items-center gap-2 font-normal">
                                <Controller
                                    name="tagIds"
                                    control={control}
                                    render={({ field }) => (
                                        <Checkbox
                                            checked={field.value?.includes(tag.id)}
                                            onCheckedChange={(checked) => {
                                                return checked
                                                    ? field.onChange([...(field.value || []), tag.id])
                                                    : field.onChange(field.value?.filter(id => id !== tag.id))
                                            }}
                                        />
                                    )}
                                />
                                {tag.name}
                            </Label>
                        ))}
                    </div>
                </PopoverContent>
            </Popover>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Controller
            name="published"
            control={control}
            render={({ field }) => (
                <Switch
                    id="published"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                />
            )}
        />
        <Label htmlFor="published">Publish</Label>
      </div>

      <Button type="submit" disabled={loading}>
        {loading ? 'Saving...' : 'Save Post'}
      </Button>
    </form>
  )
}
