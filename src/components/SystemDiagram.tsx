import React from 'react';
import type { DiagramVariant } from '../data/portfolio';

interface SystemDiagramProps {
  variant: DiagramVariant;
  /** 'burgundy' renders on deep burgundy panel; 'cream' renders on cream panel; 'sage' renders on sage panel. */
  theme?: 'burgundy' | 'cream' | 'sage';
  className?: string;
}

const PALETTE = {
  cream: '#E8D2B5',
  burgundy: '#590907',
  sage: '#9FA69A',
  copper: '#B66A50',
} as const;

/**
 * Editorial ML architecture diagrams rendered purely with the 3-color palette.
 * Every text label uses a WCAG-verified contrast pair:
 * - Burgundy (#590907) on Cream (#E8D2B5) => 9.76:1
 * - Burgundy (#590907) on Sage (#9FA69A)  => 5.72:1
 * - Cream (#E8D2B5) on Burgundy (#590907) => 9.76:1
 */
export const SystemDiagram: React.FC<SystemDiagramProps> = ({
  variant,
  theme = 'burgundy',
  className,
}) => {
  const bg =
    theme === 'burgundy'
      ? PALETTE.burgundy
      : theme === 'sage'
        ? PALETTE.sage
        : PALETTE.cream;
  const fg = theme === 'burgundy' ? PALETTE.cream : PALETTE.burgundy;
  const accent = theme === 'sage' ? PALETTE.cream : PALETTE.sage;
  const boxFill = theme === 'burgundy' ? PALETTE.burgundy : PALETTE.cream;
  const highlightFill = theme === 'burgundy' ? PALETTE.cream : PALETTE.burgundy;
  const highlightText = theme === 'burgundy' ? PALETTE.burgundy : PALETTE.cream;
  const sageFill = PALETTE.sage;
  const sageText = PALETTE.burgundy;

  return (
    <svg
      viewBox="0 0 480 220"
      width="100%"
      role="img"
      aria-label={getDiagramAlt(variant)}
      className={className}
      style={{ display: 'block', backgroundColor: bg }}
    >
      {/* Subtle architectural frame & ticks */}
      <rect x="10" y="10" width="460" height="200" fill="none" stroke={fg} strokeWidth="1" />
      <line x1="10" y1="36" x2="470" y2="36" stroke={accent} strokeWidth="1" />
      <text
        x="22"
        y="27"
        fill={fg}
        fontFamily="IBM Plex Mono, monospace"
        fontSize="9.5"
        letterSpacing="1.2"
      >
        {getDiagramHeader(variant)}
      </text>
      <circle cx="452" cy="23" r="3" fill={PALETTE.copper} />
      <circle cx="440" cy="23" r="3" fill={accent} />

      {variant === 'rag' && (
        <g fontFamily="IBM Plex Mono, monospace" fontSize="9.5" textAnchor="middle">
          {/* Nodes */}
          <rect x="28" y="80" width="84" height="58" fill={boxFill} stroke={fg} strokeWidth="1.5" />
          <text x="70" y="105" fill={fg} fontWeight="600">DOCS</text>
          <text x="70" y="121" fill={fg} fontSize="8">CHUNK + META</text>

          <rect x="138" y="62" width="90" height="42" fill={sageFill} stroke={fg} strokeWidth="1.5" />
          <text x="183" y="81" fill={sageText} fontWeight="600">HYBRID</text>
          <text x="183" y="95" fill={sageText} fontSize="8">INDEX</text>

          <rect x="138" y="118" width="90" height="42" fill={boxFill} stroke={fg} strokeWidth="1.5" />
          <text x="183" y="137" fill={fg} fontWeight="600">QUERY</text>
          <text x="183" y="151" fill={fg} fontSize="8">RERANK</text>

          <rect x="256" y="80" width="92" height="58" fill={highlightFill} stroke={fg} strokeWidth="1.5" />
          <text x="302" y="105" fill={highlightText} fontWeight="600">LLM +</text>
          <text x="302" y="121" fill={highlightText} fontSize="8">CITATIONS</text>

          <rect x="374" y="62" width="78" height="42" fill={boxFill} stroke={fg} strokeWidth="1.5" />
          <text x="413" y="81" fill={fg} fontWeight="600">ANSWER</text>
          <text x="413" y="95" fill={fg} fontSize="8">GROUNDED</text>

          <rect x="374" y="118" width="78" height="42" fill={sageFill} stroke={fg} strokeWidth="1.5" />
          <text x="413" y="137" fill={sageText} fontWeight="600">EVAL</text>
          <text x="413" y="151" fill={sageText} fontSize="8">HARNESS</text>

          {/* Connections */}
          <path d="M112 109 H138" stroke={fg} strokeWidth="1.5" />
          <path d="M183 104 V118" stroke={fg} strokeWidth="1.5" />
          <path d="M228 83 H256 M228 139 H256" stroke={fg} strokeWidth="1.5" />
          <path d="M348 109 H362 V83 H374 M362 109 V139 H374" stroke={fg} strokeWidth="1.5" />
          <path d="M413 160 V184 H183 V160" fill="none" stroke={PALETTE.copper} strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="298" y="196" fill={fg} fontSize="8">FEEDBACK &amp; REGRESSION LOOP</text>
        </g>
      )}

      {variant === 'tabular' && (
        <g fontFamily="IBM Plex Mono, monospace" fontSize="9.5" textAnchor="middle">
          {/* Data + Splits */}
          <rect x="28" y="76" width="84" height="66" fill={boxFill} stroke={fg} strokeWidth="1.5" />
          <text x="70" y="102" fill={fg} fontWeight="600">RAW DATA</text>
          <text x="70" y="118" fill={fg} fontSize="8">TIME SPLIT</text>
          <text x="70" y="130" fill={fg} fontSize="8">NO LEAKAGE</text>

          {/* Features */}
          <rect x="138" y="76" width="88" height="66" fill={sageFill} stroke={fg} strokeWidth="1.5" />
          <text x="182" y="102" fill={sageText} fontWeight="600">FEATURES</text>
          <text x="182" y="118" fill={sageText} fontSize="8">ABLATIONS</text>
          <text x="182" y="130" fill={sageText} fontSize="8">SCHEMA CHECK</text>

          {/* Model Comparison bars (abstract, zero fake numbers) */}
          <rect x="252" y="58" width="110" height="104" fill={boxFill} stroke={fg} strokeWidth="1.5" />
          <text x="307" y="76" fill={fg} fontWeight="600" fontSize="8.5">VALIDATION</text>
          <rect x="268" y="88" width="38" height="10" fill={accent} />
          <rect x="268" y="106" width="58" height="10" fill={accent} />
          <rect x="268" y="124" width="76" height="10" fill={highlightFill} stroke={fg} strokeWidth="1" />
          <rect x="338" y="124" width="6" height="10" fill={PALETTE.copper} />
          <text x="307" y="150" fill={fg} fontSize="7.5">BASELINE → ITERATED</text>

          {/* Output */}
          <rect x="386" y="76" width="66" height="66" fill={highlightFill} stroke={fg} strokeWidth="1.5" />
          <text x="419" y="102" fill={highlightText} fontWeight="600">CALIBR.</text>
          <text x="419" y="118" fill={highlightText} fontSize="8">SCORE</text>

          <path d="M112 109 H138 M226 109 H252 M362 109 H386" stroke={fg} strokeWidth="1.5" />
          <text x="240" y="190" fill={fg} fontSize="8">ILLUSTRATIVE WORKFLOW · NO INVENTED METRICS</text>
        </g>
      )}

      {variant === 'vision' && (
        <g fontFamily="IBM Plex Mono, monospace" fontSize="9.5" textAnchor="middle">
          {/* Input Frame with bounding boxes */}
          <rect x="30" y="64" width="106" height="90" fill={boxFill} stroke={fg} strokeWidth="1.5" />
          <rect x="44" y="80" width="44" height="36" fill="none" stroke={PALETTE.copper} strokeWidth="1.5" strokeDasharray="3 2" />
          <rect x="78" y="102" width="42" height="36" fill={sageFill} stroke={fg} strokeWidth="1.2" />
          <text x="83" y="170" fill={fg} fontSize="8.5">CURATED INPUT</text>

          {/* Encoder Grid */}
          <g>
            <rect x="166" y="68" width="22" height="82" fill={sageFill} stroke={fg} strokeWidth="1.5" />
            <rect x="196" y="78" width="20" height="62" fill={highlightFill} stroke={fg} strokeWidth="1.5" />
            <rect x="224" y="88" width="18" height="42" fill={boxFill} stroke={fg} strokeWidth="1.5" />
            <text x="204" y="170" fill={fg} fontSize="8.5">BACKBONE</text>
          </g>

          {/* Error Review */}
          <rect x="272" y="68" width="84" height="38" fill={boxFill} stroke={fg} strokeWidth="1.5" />
          <text x="314" y="90" fill={fg} fontWeight="600">PREDICT</text>

          <rect x="272" y="116" width="84" height="38" fill={sageFill} stroke={fg} strokeWidth="1.5" />
          <text x="314" y="138" fill={sageText} fontWeight="600">SLICE AUDIT</text>

          {/* Serving */}
          <rect x="384" y="80" width="68" height="60" fill={highlightFill} stroke={fg} strokeWidth="1.5" />
          <text x="418" y="106" fill={highlightText} fontWeight="600">EXPORT</text>
          <text x="418" y="122" fill={highlightText} fontSize="8">API / DEMO</text>

          <path d="M136 109 H166 M242 109 H258 V87 H272 M258 109 V135 H272 M356 87 H370 V110 H384 M356 135 H370 V110" stroke={fg} strokeWidth="1.5" fill="none" />
          <text x="240" y="194" fill={fg} fontSize="8">DATA CURATION · FINE-TUNING · ERROR INSPECTION</text>
        </g>
      )}

      {variant === 'pipeline' && (
        <g fontFamily="IBM Plex Mono, monospace" fontSize="9.5" textAnchor="middle">
          {/* 4-stage horizontal rail */}
          <line x1="60" y1="109" x2="420" y2="109" stroke={fg} strokeWidth="2" />

          {[
            { x: 32, title: 'INGEST', sub: 'CONTRACTS', fill: boxFill, txt: fg },
            { x: 140, title: 'TRAIN', sub: 'TRACKED', fill: sageFill, txt: sageText },
            { x: 248, title: 'TEST', sub: 'GATES', fill: boxFill, txt: fg },
            { x: 356, title: 'SERVE', sub: 'MONITOR', fill: highlightFill, txt: highlightText },
          ].map((node) => (
            <g key={node.title}>
              <rect
                x={node.x}
                y="74"
                width="92"
                height="70"
                fill={node.fill}
                stroke={fg}
                strokeWidth="1.5"
              />
              <text x={node.x + 46} y="103" fill={node.txt} fontWeight="600">
                {node.title}
              </text>
              <text x={node.x + 46} y="121" fill={node.txt} fontSize="8">
                {node.sub}
              </text>
            </g>
          ))}

          {/* Artifact Registry bar */}
          <rect x="86" y="164" width="308" height="28" fill={boxFill} stroke={accent} strokeWidth="1.5" />
          <text x="240" y="182" fill={fg} fontSize="8.5" letterSpacing="1">
            VERSIONED DATA · PARAMS · MODEL ARTIFACTS
          </text>
          <path d="M186 144 V164 M294 144 V164 M402 144 V164" stroke={PALETTE.copper} strokeWidth="1.4" strokeDasharray="3 3" />
        </g>
      )}
    </svg>
  );
};

function getDiagramHeader(variant: DiagramVariant): string {
  switch (variant) {
    case 'rag':
      return 'SCHEMATIC 01 · RETRIEVAL-AUGMENTED PIPELINE';
    case 'tabular':
      return 'SCHEMATIC 02 · TABULAR VALIDATION WORKFLOW';
    case 'vision':
      return 'SCHEMATIC 03 · VISION & MULTIMODAL FLOW';
    case 'pipeline':
      return 'SCHEMATIC 04 · REPRODUCIBLE ML PIPELINE';
  }
}

function getDiagramAlt(variant: DiagramVariant): string {
  switch (variant) {
    case 'rag':
      return 'Architecture schematic showing documents indexed for hybrid retrieval, reranked with queries, passed to an LLM with citations, grounded into an answer, and evaluated via a regression loop.';
    case 'tabular':
      return 'Workflow schematic showing raw data with leakage-free time split, feature ablations, baseline versus iterated validation bars, and calibrated score output.';
    case 'vision':
      return 'Pipeline schematic showing curated visual input with bounding regions, a vision backbone, prediction and slice audit stages, and export to API or demo.';
    case 'pipeline':
      return 'MLOps pipeline schematic showing ingest with data contracts, tracked training, automated quality gates, serving and monitoring, connected to versioned artifacts.';
  }
}
