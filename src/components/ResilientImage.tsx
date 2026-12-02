import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ResilientImage({ src, alt, className = '' }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F3EFE9] text-[#57534E] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="mb-2 text-[#8C6A4B]"
        >
          <circle cx="24" cy="24" r="15" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="24" cy="24" r="11" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 3" />
        </svg>
        <span className="font-display text-sm font-medium text-[#1C1917] max-w-[18ch] truncate">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
