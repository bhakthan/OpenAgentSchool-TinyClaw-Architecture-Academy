import React, { useState, useEffect } from 'react';
import { Folder, FileCode, ChevronRight, ChevronDown } from 'lucide-react';
import { FileNode } from '../types';

interface FileExplorerProps {
  node: FileNode;
  depth?: number;
  onSelect: (node: FileNode) => void;
  selectedFile?: FileNode | null;
  highlightedFileName?: string | null;
  defaultOpen?: boolean;
}

const FileExplorer: React.FC<FileExplorerProps> = ({ 
  node, 
  depth = 0, 
  onSelect, 
  selectedFile, 
  highlightedFileName,
  defaultOpen = false 
}) => {
  // Initialize isOpen. If defaultOpen is true (searching), start open.
  const [isOpen, setIsOpen] = useState(depth < 2 || defaultOpen);
  const isDirectory = node.type === 'directory';
  const isHighlighted = highlightedFileName === node.name;

  // Auto-open if a child is highlighted for the tour
  useEffect(() => {
     if (isHighlighted && !isOpen && isDirectory) {
         setIsOpen(true);
     }
  }, [isHighlighted, isDirectory, isOpen]);

  // Handle defaultOpen changes (e.g., search toggling) or node changes (search results update)
  useEffect(() => {
    if (defaultOpen) {
        setIsOpen(true);
    } else {
        // When clearing search, revert to default depth logic
        setIsOpen(depth < 2);
    }
  }, [defaultOpen, depth, node]);

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isDirectory) {
      setIsOpen(!isOpen);
    } else {
      onSelect(node);
    }
  };

  return (
    <div className="select-none">
      <div 
        onClick={handleSelect}
        className={`flex items-center gap-2 py-1 px-2 cursor-pointer rounded transition-all duration-300 ${
          selectedFile?.name === node.name 
            ? 'bg-emerald-500/20 text-emerald-400' 
            : isHighlighted 
                ? 'bg-yellow-500/20 text-yellow-400 animate-pulse border border-yellow-500/30'
                : 'text-slate-400 hover:bg-slate-800'
        }`}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        <span className="opacity-70">
          {isDirectory ? (
             isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />
          ) : <span className="w-3.5" />}
        </span>
        
        {isDirectory ? (
          <Folder size={16} className={isHighlighted ? "text-yellow-400" : "text-blue-400"} />
        ) : (
          <FileCode size={16} className={isHighlighted ? "text-yellow-400" : "text-yellow-400"} />
        )}
        
        <span className="font-mono text-sm truncate">{node.name}</span>
        {isHighlighted && <span className="ml-auto text-[10px] bg-yellow-500/20 px-1.5 rounded text-yellow-200 uppercase font-bold">Tour</span>}
      </div>

      {isDirectory && isOpen && node.children && (
        <div className="border-l border-slate-800 ml-4">
          {node.children.map((child, idx) => (
            <FileExplorer 
              key={idx} 
              node={child} 
              depth={depth + 1} 
              onSelect={onSelect} 
              selectedFile={selectedFile} 
              highlightedFileName={highlightedFileName}
              defaultOpen={defaultOpen}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FileExplorer;