import React, { useEffect, useRef } from 'react';

interface CodeViewerProps {
  content: string;
  fileName: string;
}

declare const Prism: any;

const CodeViewer: React.FC<CodeViewerProps> = ({ content, fileName }) => {
  const codeRef = useRef<HTMLElement>(null);

  const getLanguage = (name: string): string => {
    if (name.endsWith('.ts') || name.endsWith('.tsx')) return 'typescript';
    if (name.endsWith('.json')) return 'json';
    if (name.endsWith('.sh')) return 'bash';
    if (name.endsWith('.js')) return 'javascript';
    return 'text'; // default
  };

  const language = getLanguage(fileName);

  useEffect(() => {
    if (codeRef.current && typeof Prism !== 'undefined') {
      Prism.highlightElement(codeRef.current);
    }
  }, [content, fileName]);

  return (
    <div className="bg-[#1e1e1e] p-4 rounded-lg font-mono text-sm overflow-x-auto border border-slate-800 h-full">
      <pre className="h-full">
        <code ref={codeRef} className={`language-${language}`}>
          {content}
        </code>
      </pre>
    </div>
  );
};

export default CodeViewer;