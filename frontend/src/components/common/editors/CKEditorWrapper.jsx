import { useEffect, useState } from 'react';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

/**
 * CKEditor 5 Wrapper
 * Modern, powerful editor with clean interface
 */
const CKEditorWrapper = ({ value, onChange, placeholder, minHeight = '400px' }) => {
  const [editorLoaded, setEditorLoaded] = useState(false);

  useEffect(() => {
    setEditorLoaded(true);
  }, []);

  const editorConfig = {
    placeholder: placeholder || 'Write your content here...',
    toolbar: [
      'heading', '|',
      'bold', 'italic', 'underline', 'strikethrough', '|',
      'bulletedList', 'numberedList', '|',
      'outdent', 'indent', '|',
      'link', 'blockQuote', 'insertTable', '|',
      'undo', 'redo'
    ],
  };

  if (!editorLoaded) {
    return (
      <div 
        className="border border-neutral-300 rounded-lg p-4 bg-neutral-50"
        style={{ minHeight }}
      >
        <p className="text-neutral-400">Loading CKEditor...</p>
      </div>
    );
  }

  return (
    <div className="ckeditor-wrapper" style={{ minHeight }}>
      <CKEditor
        editor={ClassicEditor}
        config={editorConfig}
        data={value || ''}
        onChange={(event, editor) => {
          const data = editor.getData();
          onChange(data);
        }}
      />
      <style>{`
        .ckeditor-wrapper .ck-editor__editable {
          min-height: ${minHeight};
          font-family: 'Noto Sans Ethiopic', Arial, sans-serif;
        }
        .ckeditor-wrapper .ck-editor__editable:focus {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2) !important;
        }
      `}</style>
    </div>
  );
};

export default CKEditorWrapper;
