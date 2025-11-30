'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { toast } from 'sonner'

interface Category {
  id: string;
  name: string;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [newCategoryName, setNewCategoryName] = useState('')
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    const res = await fetch('/api/categories')
    const data = await res.json()
    setCategories(data)
  }

  const handleCreate = async () => {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newCategoryName }),
    })
    if (res.ok) {
      toast.success('Category created')
      setNewCategoryName('')
      fetchCategories()
    } else {
      toast.error('Failed to create category')
    }
  }
  
  const handleUpdate = async () => {
    if (!editingCategory) return

    const res = await fetch(`/api/categories/${editingCategory.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editingCategory.name }),
    })

    if (res.ok) {
      toast.success('Category updated')
      setEditingCategory(null)
      fetchCategories()
    } else {
      toast.error('Failed to update category')
    }
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Category deleted')
      fetchCategories()
    } else {
      toast.error('Failed to delete category')
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Categories</h1>
      <div className="mb-6 flex gap-2">
        <Input
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          placeholder="New category name"
        />
        <Button onClick={handleCreate}>Create</Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((cat) => (
              <TableRow key={cat.id}>
                <TableCell>
                  {editingCategory?.id === cat.id ? (
                    <Input 
                      value={editingCategory.name}
                      onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                    />
                  ) : (
                    cat.name
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {editingCategory?.id === cat.id ? (
                    <div className="flex gap-2 justify-end">
                      <Button size="sm" onClick={handleUpdate}>Save</Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingCategory(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <div className="flex gap-2 justify-end">
                      <Button size="sm" variant="outline" onClick={() => setEditingCategory(cat)}>Edit</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(cat.id)}>Delete</Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
