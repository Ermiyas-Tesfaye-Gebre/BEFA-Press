import { useMemo } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

/**
 * Quill Editor Wrapper
 * Lightweight, fast, and simple rich text editor
 */
const QuillEditor = ({ value, onChange, placeholder, minHeight = '400px' }) => {
  const modules = useMemo(() => ({
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      [{ 'font': [] }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'script': 'sub' }, { 'script': 'super' }],
      [{ 'list': 'ordered' }, { 'list': 'bullet' }],
      [{ 'indent': '-1' }, { 'indent': '+1' }],
      [{ 'direction': 'rtl' }],
      [{ 'align': [] }],
      ['link', 'image', 'video', 'blockquote', 'code-block'],
      ['clean']
    ],
    clipboard: {
      matchVisual: false
    }
  }), []);

  const formats = [
    'header', 'font', 'size',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'script',
    'list', 'bullet', 'indent',
    'direction', 'align',
    'link', 'image', 'video', 'blockquote', 'code-block'
  ];

  return (
    <div className="quill-wrapper">
      <ReactQuill
        theme="snow"
        value={value || ''}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder || 'Write your content here...'}
        style={{ minHeight }}
      />
      <style>{`
        .quill-wrapper .ql-container {
          min-height: calc(${minHeight} - 42px);
          font-family: 'Noto Sans Ethiopic', Arial, sans-serif;
          font-size: 14px;
        }
        .quill-wrapper .ql-editor {
          min-height: calc(${minHeight} - 42px);
        }
        .quill-wrapper .ql-editor.ql-blank::before {
          font-style: normal;
          color: #9ca3af;
        }
        .quill-wrapper .ql-toolbar.ql-snow {
          border-radius: 8px 8px 0 0;
          border-color: #d1d5db;
        }
        .quill-wrapper .ql-container.ql-snow {
          border-radius: 0 0 8px 8px;
          border-color: #d1d5db;
        }
        .quill-wrapper .ql-editor:focus {
          outline: none;
        }
        .quill-wrapper .ql-container.ql-snow:focus-within {
          border-color: #3b82f6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
        }
      `}</style>
    </div>
  );
};

export default QuillEditor;
