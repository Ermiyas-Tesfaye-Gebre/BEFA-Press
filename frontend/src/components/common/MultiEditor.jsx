import { useState, useEffect, lazy, Suspense } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';

// Lazy load editors to avoid loading all at once
const TinyMCEEditor = lazy(() => import('./editors/TinyMCEEditor'));
const CKEditorWrapper = lazy(() => import('./editors/CKEditorWrapper'));
const QuillEditor = lazy(() => import('./editors/QuillEditor'));
const DefaultEditor = lazy(() => import('./RichTextEditor'));

const EDITOR_OPTIONS = [
  { id: 'default', name: 'Default Editor', description: 'Built-in lightweight editor' },
  { id: 'tinymce', name: 'TinyMCE', description: 'Professional, feature-rich editor' },
  { id: 'ckeditor', name: 'CKEditor 5', description: 'Modern, powerful editor' },
  { id: 'quill', name: 'Quill', description: 'Clean, fast, simple editor' },
];

const STORAGE_KEY = 'befa_preferred_editor';

/**
 * Multi-Editor Component with Dropdown Selection
 * Allows users to choose between TinyMCE, CKEditor 5, Quill, or default editor
 */
const MultiEditor = ({ value, onChange, placeholder, minHeight = '400px' }) => {
  const [selectedEditor, setSelectedEditor] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || 'default';
  });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Save preference to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, selectedEditor);
  }, [selectedEditor]);

  const handleEditorChange = (editorId) => {
    setSelectedEditor(editorId);
    setIsDropdownOpen(false);
  };

  const currentEditor = EDITOR_OPTIONS.find(e => e.id === selectedEditor) || EDITOR_OPTIONS[0];

  const renderEditor = () => {
    const editorProps = {
      value,
      onChange,
      placeholder,
      minHeight,
    };

    const loadingFallback = (
      <div 
        className="flex items-center justify-center bg-neutral-50 border border-neutral-300 rounded-lg"
        style={{ minHeight }}
      >
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-2" />
          <p className="text-neutral-500 text-sm">Loading {currentEditor.name}...</p>
        </div>
      </div>
    );

    return (
      <Suspense fallback={loadingFallback}>
        {selectedEditor === 'tinymce' && <TinyMCEEditor {...editorProps} />}
        {selectedEditor === 'ckeditor' && <CKEditorWrapper {...editorProps} />}
        {selectedEditor === 'quill' && <QuillEditor {...editorProps} />}
        {selectedEditor === 'default' && <DefaultEditor {...editorProps} />}
      </Suspense>
    );
  };

  return (
    <div className="space-y-2">
      {/* Editor Selector Dropdown */}
      <div className="flex items-center justify-between">
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 bg-white border border-neutral-300 rounded-lg text-sm hover:bg-neutral-50 transition-colors"
          >
            <span className="font-medium text-neutral-700">{currentEditor.name}</span>
            <ChevronDown className={`w-4 h-4 text-neutral-500 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isDropdownOpen && (
            <>
              <div 
                className="fixed inset-0 z-10" 
                onClick={() => setIsDropdownOpen(false)}
              />
              <div className="absolute left-0 top-full mt-1 w-64 bg-white border border-neutral-200 rounded-lg shadow-lg z-20 py-1">
                {EDITOR_OPTIONS.map((editor) => (
                  <button
                    key={editor.id}
                    type="button"
                    onClick={() => handleEditorChange(editor.id)}
                    className={`w-full text-left px-4 py-2 hover:bg-neutral-50 transition-colors ${
                      selectedEditor === editor.id ? 'bg-primary-50' : ''
                    }`}
                  >
                    <div className="font-medium text-neutral-900">{editor.name}</div>
                    <div className="text-xs text-neutral-500">{editor.description}</div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <span className="text-xs text-neutral-400">Editor preference saved automatically</span>
      </div>

      {/* Editor Content */}
      {renderEditor()}
    </div>
  );
};

export default MultiEditor;
