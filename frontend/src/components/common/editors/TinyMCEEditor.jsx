import { useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';

/**
 * TinyMCE Editor Wrapper
 * Professional-grade rich text editor with extensive features
 */
const TinyMCEEditor = ({ value, onChange, placeholder, minHeight = '400px' }) => {
  const editorRef = useRef(null);

  const handleEditorChange = (content) => {
    onChange(content);
  };

  return (
    <Editor
      apiKey="s0sdrqeafe4bciz51dnufrpav75zuet7g7tr7088hjgb79q5"
      onInit={(evt, editor) => editorRef.current = editor}
      initialValue={value}
      onEditorChange={handleEditorChange}
      init={{
        height: parseInt(minHeight),
        menubar: true,
        plugins: [
          'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
          'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
          'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount'
        ],
        toolbar: 'undo redo | blocks | ' +
          'bold italic forecolor backcolor | alignleft aligncenter ' +
          'alignright alignjustify | bullist numlist outdent indent | ' +
          'removeformat | link image | code | help',
        placeholder: placeholder,
        content_style: `
          body { 
            font-family: 'Noto Sans Ethiopic', Arial, sans-serif; 
            font-size: 14px;
            line-height: 1.6;
          }
        `,
        // Use the free cloud version (limited to 1000 loads/month)
        // For production, get a free API key from tiny.cloud
      }}
    />
  );
};

export default TinyMCEEditor;
