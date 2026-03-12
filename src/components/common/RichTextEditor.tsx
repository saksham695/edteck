import React, { useRef, useEffect, useCallback } from 'react';
import './RichTextEditor.css';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder = 'Write notes here...' }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isInternalChange = useRef(false);

  // Sync external value changes (e.g., when switching lectures)
  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.innerHTML !== value) {
      isInternalChange.current = true;
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  const exec = useCallback((command: string, val?: string) => {
    document.execCommand(command, false, val);
    editorRef.current?.focus();
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  const isActive = (command: string) => {
    try {
      return document.queryCommandState(command);
    } catch {
      return false;
    }
  };

  return (
    <div className="rte-wrap">
      <div className="rte-toolbar">
        <button
          type="button"
          className={`rte-btn ${isActive('bold') ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); exec('bold'); }}
          title="Bold"
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          className={`rte-btn ${isActive('italic') ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); exec('italic'); }}
          title="Italic"
        >
          <em>I</em>
        </button>
        <button
          type="button"
          className={`rte-btn ${isActive('underline') ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); exec('underline'); }}
          title="Underline"
        >
          <span style={{ textDecoration: 'underline' }}>U</span>
        </button>
        <div className="rte-divider" />
        <button
          type="button"
          className={`rte-btn ${isActive('insertUnorderedList') ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); exec('insertUnorderedList'); }}
          title="Bullet list"
        >
          &#8226;&#8202;&#8226;&#8202;&#8226;
        </button>
        <button
          type="button"
          className={`rte-btn ${isActive('insertOrderedList') ? 'active' : ''}`}
          onMouseDown={(e) => { e.preventDefault(); exec('insertOrderedList'); }}
          title="Numbered list"
        >
          1&#8202;2&#8202;3
        </button>
        <div className="rte-divider" />
        <button
          type="button"
          className="rte-btn"
          onMouseDown={(e) => { e.preventDefault(); exec('removeFormat'); }}
          title="Clear formatting"
        >
          Tx
        </button>
      </div>
      <div
        ref={editorRef}
        className="rte-content"
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        data-placeholder={placeholder}
      />
    </div>
  );
}
