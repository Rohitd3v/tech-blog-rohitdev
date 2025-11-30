'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { toast } from 'sonner'

interface Tag {
  id: string;
  name: string;
}

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([])
  const [newTagName, setNewTagName] = useState('')
  const [editingTag, setEditingTag] = useState<Tag | null>(null)

  useEffect(() => {
    fetchTags()
  }, [])

  const fetchTags = async () => {
    const res = await fetch('/api/tags')
    const data = await res.json()
    setTags(data)
  }

  const handleCreate = async () => {
    const res = await fetch('/api/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newTagName }),
    })
    if (res.ok) {
      toast.success('Tag created')
      setNewTagName('')
      fetchTags()
    } else {
      toast.error('Failed to create tag')
    }
  }
  
  const handleUpdate = async () => {
    if (!editingTag) return

    const res = await fetch(`/api/tags/${editingTag.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: editingTag.name }),
    })

    if (res.ok) {
      toast.success('Tag updated')
      setEditingTag(null)
      fetchTags()
    } else {
      toast.error('Failed to update tag')
    }
  }

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/tags/${id}`, { method: 'DELETE' })
    if (res.ok) {
      toast.success('Tag deleted')
      fetchTags()
    } else {
      toast.error('Failed to delete tag')
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Tags</h1>
      <div className="mb-6 flex gap-2">
        <Input
          value={newTagName}
          onChange={(e) => setNewTagName(e.target.value)}
          placeholder="New tag name"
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
            {tags.map((tag) => (
              <TableRow key={tag.id}>
                <TableCell>
                  {editingTag?.id === tag.id ? (
                    <Input 
                      value={editingTag.name}
                      onChange={(e) => setEditingTag({ ...editingTag, name: e.target.value })}
                    />
                  ) : (
                    tag.name
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {editingTag?.id === tag.id ? (
                    <div className="flex gap-2 justify-end">
                      <Button size="sm" onClick={handleUpdate}>Save</Button>
                      <Button size="sm" variant="outline" onClick={() => setEditingTag(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <div className="flex gap-2 justify-end">
                      <Button size="sm" variant="outline" onClick={() => setEditingTag(tag)}>Edit</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(tag.id)}>Delete</Button>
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
