import { useState } from 'react';

interface ProductImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = '' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FAF5EB] via-[#F4EBD9] to-[#E8DCC4] text-[#4A2511]/70 p-4 text-center ${className}`}
      >
        <svg
          width="44"
          height="44"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="mb-2 opacity-80"
        >
          <path
            d="M16 11H32L34 16H14L16 11Z"
            stroke="#4A2511"
            strokeWidth="2"
            fill="#D99B26"
            fillOpacity="0.3"
          />
          <rect
            x="13"
            y="16"
            width="22"
            height="24"
            rx="4"
            stroke="#4A2511"
            strokeWidth="2"
            fill="#FFFFFF"
            fillOpacity="0.65"
          />
          <path d="M17 24H31" stroke="#4A2511" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
        <span className="font-serif text-xs font-medium text-[#4A2511] line-clamp-2 max-w-[140px]">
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
      loading="lazy"
    />
  );
}
