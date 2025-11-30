import { generateHTML } from '@tiptap/html'
import StarterKit from '@tiptap/starter-kit'
import { useMemo } from 'react'

export default function PostContent({ content }: { content: any }) {
  const output = useMemo(() => {
    if (!content) return ''
    return generateHTML(content, [
      StarterKit,
    ])
  }, [content])

  return (
    <div
      className="prose dark:prose-invert lg:prose-xl mx-auto"
      dangerouslySetInnerHTML={{ __html: output }}
    />
  )
}
