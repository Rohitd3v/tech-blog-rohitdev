import Link from 'next/link'
import { ReactNode } from 'react'

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-gray-50 border-r p-6">
        <nav className="flex flex-col gap-4">
          <Link href="/admin/dashboard" className="font-semibold text-gray-800">Dashboard</Link>
          <Link href="/admin/posts" className="font-semibold text-gray-800">Posts</Link>
          <Link href="/admin/categories" className="font-semibold text-gray-800">Categories</Link>
          <Link href="/admin/tags" className="font-semibold text-gray-800">Tags</Link>
        </nav>
      </aside>
      <main className="flex-1 p-6">
        {children}
      </main>
    </div>
  )
}
