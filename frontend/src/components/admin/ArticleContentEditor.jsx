import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Image from '@tiptap/extension-image';
import { Bold, Heading2, Heading3, Image as ImageIcon, Italic, List, ListOrdered, Quote, Strikethrough, Underline as UnderlineIcon } from 'lucide-react';
import api from '../../services/api';

const ArticleContentEditor = ({ content, onChange }) => {
  const onChangeRef = useRef(onChange);
  const imageInputRef = useRef(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState('');
  onChangeRef.current = onChange;

  const editor = useEditor({
    extensions: [StarterKit, Underline, Image.configure({ allowBase64: false })],
    content: content || '',
    onUpdate: ({ editor: currentEditor }) => {
      onChangeRef.current(currentEditor.getHTML());
    },
  });

  useEffect(() => {
    if (editor && editor.getHTML() !== (content || '')) {
      editor.commands.setContent(content || '', false);
    }
  }, [content, editor]);

  if (!editor) return null;

  const tools = [
    { label: 'Bold', icon: Bold, active: editor.isActive('bold'), run: () => editor.chain().focus().toggleBold().run() },
    { label: 'Italic', icon: Italic, active: editor.isActive('italic'), run: () => editor.chain().focus().toggleItalic().run() },
    { label: 'Underline', icon: UnderlineIcon, active: editor.isActive('underline'), run: () => editor.chain().focus().toggleUnderline().run() },
    { label: 'Strikethrough', icon: Strikethrough, active: editor.isActive('strike'), run: () => editor.chain().focus().toggleStrike().run() },
    { label: 'Heading 1', text: 'H1', active: editor.isActive('heading', { level: 1 }), run: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
    { label: 'Heading 2', icon: Heading2, active: editor.isActive('heading', { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
    { label: 'Heading 3', icon: Heading3, active: editor.isActive('heading', { level: 3 }), run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
    { label: 'Bulleted list', icon: List, active: editor.isActive('bulletList'), run: () => editor.chain().focus().toggleBulletList().run() },
    { label: 'Numbered list', icon: ListOrdered, active: editor.isActive('orderedList'), run: () => editor.chain().focus().toggleOrderedList().run() },
    { label: 'Block quote', icon: Quote, active: editor.isActive('blockquote'), run: () => editor.chain().focus().toggleBlockquote().run() },
  ];

  const uploadArticleImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImageUploading(true);
    setImageError('');
    try {
      const formData = new FormData();
      formData.append('image', file);
      const response = await api.post('/admin/media?subdir=news', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const imageUrl = response.data?.data?.url;
      if (!response.data?.success || !imageUrl) {
        throw new Error('Image upload did not complete');
      }
      editor.chain().focus().setImage({ src: imageUrl, alt: file.name }).run();
    } catch (error) {
      setImageError(error.response?.data?.message || error.message || 'Image upload failed');
    } finally {
      setImageUploading(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-gray-300 focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500">
      <div className="flex flex-wrap gap-1 border-b border-gray-200 bg-gray-50 p-2" role="toolbar" aria-label="Article formatting">
        {tools.map(({ label, icon: Icon, text, active, run }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            aria-pressed={active}
            onClick={run}
            className={`rounded p-2 hover:bg-gray-200 ${active ? 'bg-gray-200 text-brand-700' : 'text-gray-700'}`}
          >
            {Icon ? <Icon className="h-4 w-4" /> : <span className="text-xs font-semibold">{text}</span>}
          </button>
        ))}
        <button
          type="button"
          aria-label="Insert image"
          onClick={() => imageInputRef.current?.click()}
          disabled={imageUploading}
          className="rounded p-2 text-gray-700 hover:bg-gray-200 disabled:opacity-50"
        >
          <ImageIcon className="h-4 w-4" />
        </button>
        <input
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          aria-label="Upload image into article"
          className="sr-only"
          onChange={uploadArticleImage}
        />
      </div>
      {imageUploading && <p role="status" className="border-b border-gray-200 px-3 py-2 text-sm text-gray-600">Uploading article image...</p>}
      {imageError && <p role="alert" className="border-b border-gray-200 px-3 py-2 text-sm text-red-600">{imageError}</p>}
      <EditorContent
        editor={editor}
        aria-label="Article content"
        className="min-h-[400px] p-4 [&_.ProseMirror]:min-h-[360px] [&_.ProseMirror]:outline-none"
      />
    </div>
  );
};

export default ArticleContentEditor;
