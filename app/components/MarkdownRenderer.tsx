'use client';

import ReactMarkdown from 'react-markdown';

interface MarkdownRendererProps {
  content: string;
  className?: string;
  textColor?: 'dark' | 'light';
}

export default function MarkdownRenderer({ content, className = '', textColor = 'dark' }: MarkdownRendererProps) {
  const textColorClass = textColor === 'light' ? 'text-white' : 'text-gray-700';
  const strongColorClass = textColor === 'light' ? 'text-white' : 'text-gray-800';
  const headingColorClass = textColor === 'light' ? 'text-white' : 'text-gray-800';

  return (
    <div className={`prose prose-gray max-w-none ${className}`}>
      <ReactMarkdown
        components={{
          // Custom styling for markdown elements
          h1: ({ children }) => <h1 className={`text-2xl font-bold ${headingColorClass} mb-4`}>{children}</h1>,
          h2: ({ children }) => <h2 className={`text-xl font-semibold ${headingColorClass} mb-3`}>{children}</h2>,
          h3: ({ children }) => <h3 className={`text-lg font-semibold ${headingColorClass} mb-2`}>{children}</h3>,
          p: ({ children }) => <p className={`${textColorClass} mb-2 leading-relaxed`}>{children}</p>,
          strong: ({ children }) => <strong className={`font-semibold ${strongColorClass}`}>{children}</strong>,
          em: ({ children }) => <em className={`italic ${textColorClass}`}>{children}</em>,
          ul: ({ children }) => <ul className="list-disc pl-6 mb-4 space-y-1">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-6 mb-4 space-y-1">{children}</ol>,
          li: ({ children }) => <li className={textColorClass}>{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className={`border-l-4 border-primary-300 pl-4 italic ${textColorClass} my-4`}>
              {children}
            </blockquote>
          ),
          code: ({ children }) => (
            <code className={`bg-gray-100 px-2 py-1 rounded text-sm font-mono ${textColor === 'light' ? 'text-gray-900' : 'text-gray-800'}`}>
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
              {children}
            </pre>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
