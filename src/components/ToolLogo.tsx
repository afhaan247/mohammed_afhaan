import React from 'react';
import {
  siCss,
  siDjango,
  siFastapi,
  siFlask,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siJsonwebtokens,
  siMysql,
  siNumpy,
  siOpenjdk,
  siPandas,
  siPostgresql,
  siPostman,
  siPython,
  siReact,
  siScikitlearn,
  siSqlalchemy,
  siTailwindcss,
  siVite,
  type SimpleIcon,
} from 'simple-icons';
import type { ToolIconId } from '../data/portfolio';

interface ToolLogoProps {
  icon: ToolIconId;
  size?: number;
  className?: string;
}

const SIMPLE_ICON_MAP: Partial<Record<ToolIconId, SimpleIcon>> = {
  pandas: siPandas,
  numpy: siNumpy,
  'scikit-learn': siScikitlearn,
  python: siPython,
  java: siOpenjdk,
  javascript: siJavascript,
  fastapi: siFastapi,
  flask: siFlask,
  django: siDjango,
  react: siReact,
  vite: siVite,
  tailwindcss: siTailwindcss,
  jwt: siJsonwebtokens,
  sqlalchemy: siSqlalchemy,
  html5: siHtml5,
  css3: siCss,
  postgresql: siPostgresql,
  mysql: siMysql,
  git: siGit,
  github: siGithub,
  postman: siPostman,
};

/**
 * Monochrome brand & concept marks inheriting `currentColor` strictly.
 * Every SVG is hidden from screen readers (`aria-hidden="true"`); the visible
 * tool name serves as the accessible label.
 */
export const ToolLogo: React.FC<ToolLogoProps> = ({
  icon,
  size = 28,
  className,
}) => {
  const si = SIMPLE_ICON_MAP[icon];

  if (si) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        className={className}
      >
        <path d={si.path} />
      </svg>
    );
  }

  // Recognizable monochrome VS Code ribbon emblem (not in simple-icons)
  if (icon === 'vscode') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
        className={className}
      >
        <path d="M17.583 2.094a1.5 1.5 0 0 0-1.036.382L7.78 10.468 3.963 7.573a1 1 0 0 0-1.277.058L1.44 8.765a1 1 0 0 0-.002 1.47l2.973 2.715-2.973 2.715a1 1 0 0 0 .002 1.47l1.246 1.134a1 1 0 0 0 1.277.058l3.817-2.895 8.767 7.992A1.5 1.5 0 0 0 19.06 22.3l2.93-1.41A1.5 1.5 0 0 0 22.84 19.5V5.4a1.5 1.5 0 0 0-.85-1.35l-2.93-1.41a1.5 1.5 0 0 0-1.477-.546ZM18 7.45v9.999l-5.744-5L18 7.45Z" />
      </svg>
    );
  }

  // Uniform monochrome geometric marks for engineering concepts
  const strokeProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    focusable: false as const,
    className,
  };

  switch (icon) {
    case 'rest-apis':
      return (
        <svg {...strokeProps}>
          <path d="M8 6 3 12l5 6" />
          <path d="m16 6 5 6-5 6" />
          <path d="M13.5 5 10.5 19" />
        </svg>
      );
    case 'websockets':
      return (
        <svg {...strokeProps}>
          <path d="M4 9h14l-3.5-3.5" />
          <path d="M20 15H6l3.5 3.5" />
        </svg>
      );
    case 'ui-ux':
      return (
        <svg {...strokeProps}>
          <rect x="3" y="4" width="18" height="16" rx="1.5" />
          <path d="M3 9h18" />
          <path d="M9 9v11" />
        </svg>
      );
    case 'responsive-ui':
      return (
        <svg {...strokeProps}>
          <rect x="2.5" y="4.5" width="14" height="10" rx="1" />
          <path d="M6.5 18h6" />
          <path d="M9.5 14.5V18" />
          <rect x="16" y="10" width="5.5" height="9.5" rx="1" />
        </svg>
      );
    default:
      return null;
  }
};
