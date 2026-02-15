import React, { useEffect, useMemo, useRef, useState } from 'react';
import { STUDENT_GUIDE_MD } from '../constants';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface TocItem {
  level: number;
  text: string;
  id: string;
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

const nodeToText = (node: React.ReactNode): string => {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(nodeToText).join('');
  }

  if (React.isValidElement(node)) {
    return nodeToText(node.props.children);
  }

  return '';
};

const StudentGuide: React.FC = () => {
  const articleRef = useRef<HTMLElement | null>(null);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');

  const tocItems = useMemo<TocItem[]>(() => {
    const lines = STUDENT_GUIDE_MD.split('\n');
    return lines
      .map((line) => {
        const match = line.match(/^(#{1,3})\s+(.+)$/);
        if (!match) return null;
        const level = match[1].length;
        const text = match[2].trim();
        return { level, text, id: slugify(text) };
      })
      .filter((item): item is TocItem => item !== null);
  }, []);

  useEffect(() => {
    const container = articleRef.current;
    if (!container) return;

    const headings = Array.from(container.querySelectorAll('h1[id], h2[id], h3[id]')) as HTMLElement[];
    if (headings.length === 0) return;

    setActiveHeadingId(headings[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          const firstVisibleId = (visible[0].target as HTMLElement).id;
          setActiveHeadingId(firstVisibleId);
          return;
        }

        const passed = headings.filter((heading) => heading.getBoundingClientRect().top < container.getBoundingClientRect().top + 60);
        if (passed.length > 0) {
          setActiveHeadingId(passed[passed.length - 1].id);
        }
      },
      {
        root: container,
        rootMargin: '-12% 0px -70% 0px',
        threshold: [0, 1]
      }
    );

    headings.forEach((heading) => observer.observe(heading));

    return () => {
      headings.forEach((heading) => observer.unobserve(heading));
      observer.disconnect();
    };
  }, [tocItems]);

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-140px)] flex flex-col">
        <div className="text-center space-y-2 mb-6 shrink-0">
            <h2 className="text-3xl font-bold text-white">Student Handbook</h2>
            <p className="text-slate-400">Mastering Multi-Agent Systems with TinyClaw</p>
        </div>

        <div className="flex-1 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl">
            <div className="h-full flex student-guide-layout">
                <article ref={articleRef} className="markdown-content flex-1 h-full overflow-y-auto p-8">
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                            h1: ({ children }) => {
                                const text = nodeToText(children);
                                return <h1 id={slugify(text)}>{children}</h1>;
                            },
                            h2: ({ children }) => {
                                const text = nodeToText(children);
                                return <h2 id={slugify(text)}>{children}</h2>;
                            },
                            h3: ({ children }) => {
                                const text = nodeToText(children);
                                return <h3 id={slugify(text)}>{children}</h3>;
                            }
                        }}
                    >
                        {STUDENT_GUIDE_MD}
                    </ReactMarkdown>
                </article>

                <aside className="hidden lg:block w-72 shrink-0 border-l border-slate-700 bg-slate-900/70">
                    <div className="sticky top-0 p-5 space-y-3">
                        <h4 className="text-sm font-bold uppercase tracking-wider text-slate-300">On This Page</h4>
                        <nav className="max-h-[calc(100vh-240px)] overflow-y-auto pr-1 space-y-1">
                            {tocItems.map((item) => (
                                <a
                                    key={`${item.id}-${item.level}`}
                                    href={`#${item.id}`}
                                    className={`block rounded px-2 py-1.5 text-sm hover:bg-slate-800 hover:text-white transition-colors ${
                                      item.level === 1 ? 'font-semibold' : item.level === 2 ? 'pl-4' : 'pl-7 text-slate-400'
                                    } ${
                                      activeHeadingId === item.id
                                        ? 'toc-link-active border-l-2'
                                        : 'text-slate-300'
                                    }`}
                                >
                                    {item.text}
                                </a>
                            ))}
                        </nav>
                    </div>
                </aside>
            </div>
        </div>
    </div>
  );
};

export default StudentGuide;