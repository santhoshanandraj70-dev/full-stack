import { useState } from 'react';

interface ProjectVisualProps {
  imageUrl: string;
  title: string;
  category: string;
  year: string;
  className?: string;
}

export function ProjectVisual({
  imageUrl,
  title,
  category,
  year,
  className = '',
}: ProjectVisualProps) {
  const [hasError, setHasError] = useState(false);

  if (!imageUrl || hasError) {
    return (
      <div
        className={`relative flex flex-col justify-between overflow-hidden bg-zinc-100 p-6 text-zinc-800 ${className}`}
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="architectural-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="#d4d4d8"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#architectural-grid)" />
        </svg>
        <div className="relative z-10 flex items-center justify-between text-xs font-mono text-zinc-500">
          <span>{category}</span>
          <span className="tabular-nums">{year}</span>
        </div>
        <div className="relative z-10 max-w-xs">
          <p className="font-serif text-xl italic text-zinc-900">{title}</p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={`${title} showcase preview`}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
