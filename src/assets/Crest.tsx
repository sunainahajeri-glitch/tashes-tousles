import React, { useEffect, useState } from 'react';

interface CrestProps extends React.SVGProps<SVGSVGElement> {
  maskId?: string;
  maskR?: number;
  ornamentStyle?: React.CSSProperties;
  monogramStyle?: React.CSSProperties;
}

export default function Crest({ maskId, ornamentStyle, monogramStyle, maskR = 0, ...props }: CrestProps) {
  const [paths, setPaths] = useState<{ ornament: string; monogram: string } | null>(null);

  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/gh/maulikoff-bit/tt-frames@main/crest.svg')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch crest.svg');
        return res.text();
      })
      .then((text) => {
        const parser = new DOMParser();
        const doc = parser.parseFromString(text, 'image/svg+xml');
        const ornament = doc.querySelector('[data-slot="crest-ornament"]')?.getAttribute('d') || '';
        const monogram = doc.querySelector('[data-slot="crest-monogram"]')?.getAttribute('d') || '';
        setPaths({ ornament, monogram });
      })
      .catch((err) => {
        console.error('Failed to fetch crest SVG:', err);
      });
  }, []);

  if (!paths) {
    // Return an empty SVG with the same viewBox to maintain layout before loading
    return <svg viewBox="0 0 1000 1000" aria-hidden="true" {...props} />;
  }

  return (
    <svg viewBox="0 0 1000 1000" aria-hidden="true" {...props}>
      {maskId && (
        <defs>
          <mask id={maskId}>
            <circle cx="500" cy="500" r={maskR} fill="#fff" />
          </mask>
        </defs>
      )}
      <path
        data-slot="crest-ornament"
        fill="currentColor"
        fillRule="evenodd"
        mask={maskId ? `url(#${maskId})` : undefined}
        style={ornamentStyle}
        d={paths.ornament}
      />
      <path
        data-slot="crest-monogram"
        fill="currentColor"
        fillRule="evenodd"
        style={monogramStyle}
        d={paths.monogram}
      />
    </svg>
  );
}
