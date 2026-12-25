import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HERO_BOOK_MEDIA, type BookMediaPage } from '../data/portfolio';
import { ArrowUpRightIcon, FileTextIcon } from './Icons';
import { OptimizedPicture, specKeyFromSrc } from './OptimizedPicture';
import './HeroPortfolioBook.css';

interface BookFace {
  ariaLabel: string;
  content: React.ReactNode;
}

interface BookLeaf {
  id: string;
  front: BookFace;
  back: BookFace;
}

interface ActiveTurnState {
  /** Desktop: leaf index; Mobile single-page: page index being animated */
  leafIndex: number;
  direction: 'forward' | 'backward';
  initialProgress: number;
  /** Used in single-page mobile mode to know which face rests underneath */
  singleMode: boolean;
}

interface TurnPhysics {
  leafIndex: number;
  direction: 'forward' | 'backward';
  singleMode: boolean;
  /** 0 = flat on right/front (0°), 1 = turned fully over (-180° desktop, -118° mobile) */
  progress: number;
  /** velocity in progress units per second */
  velocity: number;
  /** 0 or 1 when spring-animating; null while actively dragged */
  target: 0 | 1 | null;
  /** target progress tracked smoothly during pointer drag */
  dragTarget: number;
  /** smoothed curvature bias (-1..+1) from velocity & drag */
  velBend: number;
  velBendSpeed: number;
  /** subtle vertical corner position (-1 top .. +1 bottom) */
  cornerY: number;
  /** travelling air-ripple oscillator phase */
  wavePhase: number;
  /** smoothed ripple intensity (0..1) */
  ripple: number;
  /** settling flutter amplitude (0..1) once leaf reaches target */
  flutterAmp: number;
  flutterPhase: number;
  flutterTriggered: boolean;
  /** committed target index once animation settles */
  commitIndex: number | null;
  /** pointer tracking for smooth release momentum */
  dragging: boolean;
  lastDragTime: number;
  lastDragProgress: number;
  dragVelocity: number;
}

interface StackSway {
  left: number;
  leftVel: number;
  right: number;
  rightVel: number;
}

const INTERACTIVE_SELECTOR = 'a, button, input, textarea, select, [role="button"]';
const STRIP_COUNT = 16;
const DRAG_MIN_PX = 8;
const FLIP_THRESHOLD_PROGRESS = 0.26;
const FLICK_VELOCITY_THRESHOLD = 0.45;
const SINGLE_MAX_ANGLE_DEG = 104;
const BLANK_FACE: BookFace = { ariaLabel: 'Paper reverse side', content: null };

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return reduced;
}

function useIsSinglePage(): boolean {
  const [single, setSingle] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 760px)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 760px)');
    const sync = () => setSingle(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  return single;
}

const BOOK_MEDIA_SIZES = '(max-width: 760px) 84vw, 230px';

const renderMediaFace = (item: BookMediaPage): BookFace => {
  if (item.kind === 'pdf') {
    const key = specKeyFromSrc(item.previewSrc);
    return {
      ariaLabel: item.title,
      content: (
        <>
          <div className="hb-media-frame">
            {key ? (
              <OptimizedPicture
                specKey={key}
                alt={item.alt ?? item.title}
                className="hb-media-frame__img"
                sizes={BOOK_MEDIA_SIZES}
                loading="lazy"
                decoding="async"
              />
            ) : item.previewSrc ? (
              <img
                src={item.previewSrc}
                alt={item.alt ?? item.title}
                className="hb-media-frame__img"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="hb-pdf-fallback">PDF</div>
            )}
          </div>

          <h2 className="hb-title">{item.title}</h2>

          <div className="hb-detail">
            <p className={`hb-detail__text${item.note ? ' hb-detail__note' : ' hb-detail__slot'}`}>
              {item.note && item.note.trim().length > 0
                ? item.note
                : '[Add short achievement note]'}
            </p>
          </div>

          {item.pdfUrl && (
            <div className="hb-link-row">
              <a
                href={item.pdfUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="hb-link"
              >
                <span>Open PDF</span>
                <ArrowUpRightIcon size={12} />
              </a>
              <a
                href={item.pdfUrl}
                download
                className="hb-link hb-link--secondary"
              >
                <FileTextIcon size={12} />
                <span>Download</span>
              </a>
            </div>
          )}
        </>
      ),
    };
  }

  const key = specKeyFromSrc(item.src);
  return {
    ariaLabel: item.title,
    content: (
      <>
        <div className="hb-media-frame">
          {key ? (
            <OptimizedPicture
              specKey={key}
              alt={item.alt ?? item.title}
              className="hb-media-frame__img"
              sizes={BOOK_MEDIA_SIZES}
              loading="lazy"
              decoding="async"
            />
          ) : item.src ? (
            <img
              src={item.src}
              alt={item.alt ?? item.title}
              className="hb-media-frame__img"
              loading="lazy"
              decoding="async"
            />
          ) : null}
        </div>

        <h2 className="hb-title">{item.title}</h2>

        <div className="hb-details">
          <div className="hb-detail">
            <h3 className="hb-detail__heading">Why I developed it</h3>
            <p
              className={`hb-detail__text${
                item.whyDeveloped && item.whyDeveloped.trim().length > 0
                  ? ''
                  : ' hb-detail__slot'
              }`}
            >
              {item.whyDeveloped && item.whyDeveloped.trim().length > 0
                ? item.whyDeveloped
                : '[Add why you developed it]'}
            </p>
          </div>

          <div className="hb-detail">
            <h3 className="hb-detail__heading">What I gained</h3>
            <p
              className={`hb-detail__text${
                item.whatIGained && item.whatIGained.trim().length > 0
                  ? ''
                  : ' hb-detail__slot'
              }`}
            >
              {item.whatIGained && item.whatIGained.trim().length > 0
                ? item.whatIGained
                : '[Add what you gained]'}
            </p>
          </div>
        </div>
      </>
    ),
  };
};

interface FaceInnerProps {
  content: React.ReactNode;
  pageNum: number;
  side: 'front' | 'back';
  hint?: string;
  showCornerCue?: boolean;
  showBackCue?: boolean;
}

const FaceInner: React.FC<FaceInnerProps> = ({
  content,
  pageNum,
  side,
  hint,
  showCornerCue,
  showBackCue,
}) => (
  <>
    <div className="hb-body">{content}</div>
    <div className={`hb-footer hb-footer--${side === 'front' ? 'right' : 'left'}`}>
      {side === 'front' ? (
        <>
          <span className="hb-edge-hint">{hint ?? ''}</span>
          <span className="hb-page-num">{String(pageNum).padStart(2, '0')}</span>
        </>
      ) : (
        <>
          <span className="hb-page-num">{String(pageNum).padStart(2, '0')}</span>
          <span className="hb-edge-hint">{hint ?? ''}</span>
        </>
      )}
    </div>
    {showCornerCue && (
      <span
        className={`hb-corner-cue hb-corner-cue--${side === 'front' ? 'right' : 'left'}`}
        aria-hidden="true"
      />
    )}
    {showBackCue && (
      <span className="hb-corner-cue hb-corner-cue--left-soft" aria-hidden="true" />
    )}
  </>
);

interface CurvedStripNodeProps {
  index: number;
  stripWidth: number;
  leafWidth: number;
  front: BookFace;
  back: BookFace;
  frontPageNum: number;
  backPageNum: number;
  frontHint?: string;
  backHint?: string;
  singleMode: boolean;
  stripRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  frontEdgeRef?: React.MutableRefObject<HTMLDivElement | null>;
  backEdgeRef?: React.MutableRefObject<HTMLDivElement | null>;
  creaseRef?: React.MutableRefObject<HTMLDivElement | null>;
}

/**
 * Recursively nested articulated paper strip so each segment hinges seamlessly
 * from the outer edge of the previous strip in true 3D space.
 */
const CurvedStripNode: React.FC<CurvedStripNodeProps> = ({
  index,
  stripWidth,
  leafWidth,
  front,
  back,
  frontPageNum,
  backPageNum,
  frontHint,
  backHint,
  singleMode,
  stripRefs,
  frontEdgeRef,
  backEdgeRef,
  creaseRef,
}) => {
  const isFirst = index === 0;
  const isLast = index === STRIP_COUNT - 1;
  const overlap = isLast ? 0 : 1;
  const faceWidth = stripWidth + overlap;

  const frontOffset = -index * stripWidth;
  const backOffset = -(STRIP_COUNT - 1 - index) * stripWidth + overlap;

  return (
    <div
      ref={(el) => {
        stripRefs.current[index] = el;
      }}
      className="hb-strip"
      style={{
        left: isFirst ? '0px' : `${stripWidth}px`,
        width: `${stripWidth}px`,
      }}
    >
      {/* Front strip slice (Recto) */}
      <div
        ref={isLast ? frontEdgeRef : undefined}
        className={`hb-strip__face hb-strip__face--front${
          isFirst ? ' hb-strip__face--spine-front' : ''
        }${isLast ? ' hb-strip__face--outer-front' : ''}`}
        style={{ width: `${faceWidth}px` }}
      >
        <div
          className={`hb-strip__clone hb-leaf__face--front${
            singleMode ? ' hb-leaf__face--single' : ''
          }`}
          style={{
            width: `${leafWidth}px`,
            transform: `translateX(${frontOffset}px)`,
          }}
        >
          <FaceInner
            content={front.content}
            pageNum={frontPageNum}
            side="front"
            hint={frontHint}
            showCornerCue={Boolean(frontHint)}
          />
        </div>
        {index === Math.floor(STRIP_COUNT * 0.42) && (
          <div ref={creaseRef} className="hb-strip__crease" aria-hidden="true" />
        )}
      </div>

      {/* Back strip slice (Verso) */}
      <div
        ref={isLast ? backEdgeRef : undefined}
        className={`hb-strip__face hb-strip__face--back${
          isFirst ? ' hb-strip__face--spine-back' : ''
        }${isLast ? ' hb-strip__face--outer-back' : ''}`}
        style={{ width: `${faceWidth}px` }}
      >
        <div
          className={`hb-strip__clone hb-leaf__face--back${
            singleMode ? ' hb-leaf__face--single-back' : ''
          }`}
          style={{
            width: `${leafWidth}px`,
            transform: `translateX(${backOffset}px)`,
          }}
        >
          {singleMode ? (
            <div className="hb-single-verso" aria-hidden="true" />
          ) : (
            <FaceInner
              content={back.content}
              pageNum={backPageNum}
              side="back"
              hint={backHint}
              showCornerCue={Boolean(backHint)}
            />
          )}
        </div>
      </div>

      {!isLast && (
        <CurvedStripNode
          index={index + 1}
          stripWidth={stripWidth}
          leafWidth={leafWidth}
          front={front}
          back={back}
          frontPageNum={frontPageNum}
          backPageNum={backPageNum}
          frontHint={frontHint}
          backHint={backHint}
          singleMode={singleMode}
          stripRefs={stripRefs}
          frontEdgeRef={frontEdgeRef}
          backEdgeRef={backEdgeRef}
          creaseRef={creaseRef}
        />
      )}
    </div>
  );
};

interface StampPhoto {
  id: string;
  src: string;
  alt: string;
  variant: 's1' | 's2' | 's3' | 's4' | 's5' | 's6';
}

const STAMP_PHOTOS: StampPhoto[] = [
  {
    id: 'stamp-portrait-suit',
    src: '/book/stamp-portrait-suit.png',
    alt: 'Mohammed Afhaan portrait sketch in a blazer',
    variant: 's1',
  },
  {
    id: 'stamp-hill-profile',
    src: '/book/stamp-hill-profile.png',
    alt: 'Mohammed Afhaan outdoors overlooking hills',
    variant: 's2',
  },
  {
    id: 'stamp-mirror-hoodie',
    src: '/book/stamp-mirror-hoodie.png',
    alt: 'Mohammed Afhaan mirror selfie sketch in a hoodie',
    variant: 's3',
  },
  {
    id: 'stamp-forest-hoodie',
    src: '/book/stamp-forest-hoodie.png',
    alt: 'Mohammed Afhaan standing among misty forest trees',
    variant: 's4',
  },
  {
    id: 'stamp-mirror-chair',
    src: '/book/stamp-mirror-chair.png',
    alt: 'Mohammed Afhaan seated mirror sketch',
    variant: 's5',
  },
  {
    id: 'stamp-hill-looking-down',
    src: '/book/stamp-hill-looking-down.png',
    alt: 'Mohammed Afhaan candid sketch beside a tree on a hillside',
    variant: 's6',
  },
];

const renderOpeningFaces = (): BookFace[] => [
  {
    ariaLabel: 'Mohammed Afhaan portrait illustration and personal photo stamp collage',
    content: (
      <div className="hb-plate">
        <div className="hb-plate__mat">
          <div className="hb-plate__frame">
            <OptimizedPicture
              specKey="mohammed-afhaan-portrait"
              alt="Portrait diptych illustration of Mohammed Afhaan"
              className="hb-plate__img"
              sizes="(max-width: 760px) 84vw, 220px"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
            />
          </div>
        </div>

        <div className="hb-plate__legend">
          <span className="hb-plate__rule" aria-hidden="true" />
          <span className="hb-plate__name">Mohammed Afhaan</span>
          <span className="hb-plate__role">AI/ML Engineer · Full-Stack Developer</span>
        </div>

        <div className="hb-stamps" aria-label="Collected personal portrait stamps">
          {STAMP_PHOTOS.map((photo) => (
            <figure key={photo.id} className={`hb-stamp hb-stamp--${photo.variant}`}>
              <div className="hb-stamp__perf">
                <div className="hb-stamp__window">
                  <OptimizedPicture
                    specKey={photo.id}
                    alt={photo.alt}
                    className="hb-stamp__img"
                    sizes="(max-width: 760px) 24vw, 68px"
                    loading="eager"
                    decoding="async"
                  />
                </div>
              </div>
            </figure>
          ))}
        </div>
      </div>
    ),
  },
  {
    ariaLabel: 'About Me — Mohammed Afhaan',
    content: (
      <div className="hb-about">
        <div className="hb-about__header">
          <p className="hb-about__name">Mohammed Afhaan</p>
          <p className="hb-about__role">AI/ML Engineer · Full-Stack Developer</p>
        </div>

        <h2 className="hb-about__headline">
          Building intelligent systems with clarity, craft, and purpose.
        </h2>

        <p className="hb-about__bio">
          &ldquo;I&rsquo;m Mohammed Afhaan, an AI/ML engineer and full-stack
          developer based in Vellore, Tamil Nadu. I&rsquo;m pursuing a B.Tech in
          Information Technology at C. Abdul Hakeem College of Engineering and
          Technology. I build practical software that brings machine learning and
          thoughtful interface design together, turning complex data into tools
          people can understand and use. My experience includes full-stack Python
          development at Opti Supply AI, and I have contributed to IEEE conference
          research.&rdquo;
        </p>

        <p className="hb-about__closing">
          Open to full-time AI/ML and Full-Stack Developer roles.
        </p>
      </div>
    ),
  },
];

export const HeroPortfolioBook: React.FC = () => {
  const reducedMotion = usePrefersReducedMotion();
  const isSinglePage = useIsSinglePage();
  const isSinglePageRef = useRef(isSinglePage);
  isSinglePageRef.current = isSinglePage;

  const bookRef = useRef<HTMLDivElement | null>(null);
  const meshRef = useRef<HTMLDivElement | null>(null);
  const stripRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frontEdgeRef = useRef<HTMLDivElement | null>(null);
  const backEdgeRef = useRef<HTMLDivElement | null>(null);
  const creaseRef = useRef<HTMLDivElement | null>(null);

  const leftStackSheetRefs = useRef<(SVGElement | null)[]>([]);
  const rightStackSheetRefs = useRef<(SVGElement | null)[]>([]);

  const [leafWidth, setLeafWidth] = useState(292);

  // Opening About Me spread (portrait + bio), followed by verified projects & TechNova certificate
  const mediaFaces = useMemo<BookFace[]>(
    () => [...renderOpeningFaces(), ...HERO_BOOK_MEDIA.map(renderMediaFace)],
    []
  );

  // Desktop 2-page spread leaves
  const leaves = useMemo<BookLeaf[]>(() => {
    const padded = [...mediaFaces];
    if (padded.length % 2 === 1) {
      padded.push({
        ariaLabel: 'Upcoming page',
        content: (
          <div className="hb-details">
            <p className="hb-detail__slot">[Add next project page]</p>
          </div>
        ),
      });
    }

    const allFaces: BookFace[] = [
      { ariaLabel: 'Inside front cover', content: null },
      ...padded,
      { ariaLabel: 'Inside back cover', content: null },
    ];

    const paired: BookLeaf[] = [];
    for (let i = 0; i < allFaces.length; i += 2) {
      paired.push({
        id: `leaf-${i / 2}`,
        front: allFaces[i],
        back: allFaces[i + 1],
      });
    }
    return paired;
  }, [mediaFaces]);

  const minTurned = 1;
  const maxTurned = Math.max(1, leaves.length - 1);
  const totalSpreads = maxTurned;
  const maxSingleIndex = Math.max(0, mediaFaces.length - 1);

  const [turnedCount, setTurnedCount] = useState(1);
  const turnedCountRef = useRef(1);
  turnedCountRef.current = turnedCount;

  // Defer off-page book media until the user interacts with or approaches those spreads
  const [unlockedSpread, setUnlockedSpread] = useState(1);
  const unlockNextSpread = useCallback(() => {
    setUnlockedSpread((prev) =>
      Math.min(maxTurned, Math.max(prev, turnedCountRef.current + 1))
    );
  }, [maxTurned]);

  useEffect(() => {
    setUnlockedSpread((prev) => Math.max(prev, turnedCount));
  }, [turnedCount]);

  const [singleIndex, setSingleIndex] = useState(0);
  const singleIndexRef = useRef(0);
  singleIndexRef.current = singleIndex;

  const [activeTurn, setActiveTurn] = useState<ActiveTurnState | null>(null);
  const physicsRef = useRef<TurnPhysics | null>(null);
  const stackSwayRef = useRef<StackSway>({ left: 0, leftVel: 0, right: 0, rightVel: 0 });
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  const dragMetaRef = useRef<{
    leafIndex: number;
    direction: 'forward' | 'backward';
    singleMode: boolean;
    startX: number;
    startY: number;
    leafWidth: number;
    pointerId: number;
    moved: boolean;
    startCornerY: number;
  } | null>(null);

  // Stop any running animation cleanly if viewport crosses the desktop/mobile breakpoint
  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    lastFrameRef.current = 0;
  }, []);

  useEffect(() => {
    stopLoop();
    physicsRef.current = null;
    dragMetaRef.current = null;
    setActiveTurn(null);
    stackSwayRef.current = { left: 0, leftVel: 0, right: 0, rightVel: 0 };

    if (isSinglePage) {
      // Keep reading position aligned when rotating from spread to phone portrait
      const aligned = clamp((turnedCountRef.current - 1) * 2, 0, maxSingleIndex);
      singleIndexRef.current = aligned;
      setSingleIndex(aligned);
    } else {
      const alignedSpread = clamp(
        Math.floor(singleIndexRef.current / 2) + 1,
        minTurned,
        maxTurned
      );
      turnedCountRef.current = alignedSpread;
      setTurnedCount(alignedSpread);
    }
  }, [isSinglePage, maxSingleIndex, maxTurned, minTurned, stopLoop]);

  // Measure exact leaf width so strip slices match pixels cleanly across all phone/desktop widths
  useEffect(() => {
    const el = bookRef.current;
    if (!el) return;

    const updateWidth = () => {
      const w = isSinglePageRef.current
        ? Math.max(140, el.clientWidth)
        : Math.max(100, el.clientWidth / 2);
      setLeafWidth(w);
    };

    updateWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isSinglePage]);

  // Direct DOM frame application for maximum smoothness
  const applyVisualFrame = useCallback(() => {
    const phys = physicsRef.current;
    const sway = stackSwayRef.current;

    // 1. Subtle follow-through sway on layered fore-edge SVG sheet groups (book cover stays rock-still)
    const multipliers = [0.5, 0.9, 1.35];
    for (let k = 0; k < 3; k++) {
      const leftSheet = leftStackSheetRefs.current[k];
      if (leftSheet) {
        const dx = clamp(-sway.left * multipliers[k], -2.6, 2.6);
        leftSheet.style.transform = `translate3d(${dx.toFixed(2)}px, 0, 0)`;
      }
      const rightSheet = rightStackSheetRefs.current[k];
      if (rightSheet) {
        const dx = clamp(sway.right * multipliers[k], -2.6, 2.6);
        rightSheet.style.transform = `translate3d(${dx.toFixed(2)}px, 0, 0)`;
      }
    }

    if (!phys || !meshRef.current) return;

    const p = phys.progress;
    const maxDeg = phys.singleMode ? SINGLE_MAX_ANGLE_DEG : 180;
    const baseAngle = -maxDeg * p;
    const speedMag = phys.dragging ? Math.abs(phys.dragVelocity) : Math.abs(phys.velocity);

    const archEnvelope = Math.sin(clamp(p, 0, 1) * Math.PI);
    const liftZ = phys.singleMode ? 2 + archEnvelope * 4.5 : 2.5 + archEnvelope * 6;
    meshRef.current.style.transform = `translateZ(${liftZ.toFixed(2)}px)`;

    // Scale bend slightly softer on single-page phones so content stays readable & elegant
    const bendScale = phys.singleMode ? 0.78 : 1;
    const archBend = -Math.sin(clamp(p, 0, 1) * Math.PI * 2) * 50 * bendScale;
    const totalBend = clamp(archBend + phys.velBend * 36 * bendScale, -72, 72);

    const flutterWave =
      phys.flutterAmp > 0.005
        ? Math.abs(Math.sin(phys.flutterPhase)) * phys.flutterAmp * (phys.singleMode ? 12 : 16)
        : 0;
    const flutterSign = phys.target === 1 ? 1 : -1;

    const worldAngles: number[] = new Array(STRIP_COUNT);
    const worldTwists: number[] = new Array(STRIP_COUNT);
    for (let i = 0; i < STRIP_COUNT; i++) {
      const s = i / (STRIP_COUNT - 1);
      const bendWeight = Math.pow(s, 1.35);
      const rippleWeight = Math.pow(s, 1.6);
      const rippleDeg =
        phys.ripple * (phys.singleMode ? 9.5 : 13) * rippleWeight * Math.sin(phys.wavePhase - s * 3.3);
      const midBelly =
        Math.sin(s * Math.PI) *
        (phys.direction === 'forward' ? 1 : -1) *
        ((phys.singleMode ? 6.5 : 9) * archEnvelope + clamp(speedMag * 5.5, 0, 11));
      const flutterDeg = flutterSign * flutterWave * Math.pow(s, 1.4);

      let worldAngle =
        baseAngle + totalBend * bendWeight + rippleDeg + midBelly + flutterDeg;

      // Clamp cleanly so pages never pass through the resting sheet below
      worldAngle = clamp(worldAngle, -maxDeg - (phys.singleMode ? 4 : 0), 0);
      worldAngles[i] = worldAngle;

      // Progressive vertical corner-lead peel (restrained on phones for crisp edges)
      worldTwists[i] = phys.cornerY * (phys.singleMode ? 2.4 : 3.4) * Math.pow(s, 1.45) * archEnvelope;
    }

    for (let i = 0; i < STRIP_COUNT; i++) {
      const strip = stripRefs.current[i];
      if (!strip) continue;
      const localAngle = i === 0 ? worldAngles[0] : worldAngles[i] - worldAngles[i - 1];
      const localTwist = i === 0 ? worldTwists[0] : worldTwists[i] - worldTwists[i - 1];
      strip.style.transform = `rotateY(${localAngle.toFixed(2)}deg) rotateX(${localTwist.toFixed(3)}deg)`;
    }

    const activeEdge =
      Math.abs(totalBend) > 6 || phys.ripple > 0.12 || phys.flutterAmp > 0.05;
    if (frontEdgeRef.current) {
      frontEdgeRef.current.classList.toggle('hb-strip__outer--active', activeEdge);
    }
    if (backEdgeRef.current) {
      backEdgeRef.current.classList.toggle('hb-strip__outer--active', activeEdge);
    }
    if (creaseRef.current) {
      const showCrease = Math.abs(totalBend) > 15 && p > 0.08 && p < 0.92;
      creaseRef.current.classList.toggle('hb-strip__crease--visible', showCrease);
    }
  }, []);

  const stepAnimation = useCallback(
    (now: number) => {
      const prev = lastFrameRef.current || now;
      const dt = Math.min(0.032, Math.max(0.001, (now - prev) / 1000));
      lastFrameRef.current = now;

      const phys = physicsRef.current;
      const sway = stackSwayRef.current;
      let keepRunning = false;

      if (phys) {
        if (phys.dragging && phys.target === null) {
          const lerp = 1 - Math.exp(-dt * 26);
          const nextP = phys.progress + (phys.dragTarget - phys.progress) * lerp;
          const instantVel = (nextP - phys.progress) / dt;
          phys.progress = nextP;
          phys.velocity = phys.velocity * 0.65 + instantVel * 0.35;

          const desiredVelBend = clamp(phys.dragVelocity * 0.42, -1.1, 1.1);
          phys.velBend += (desiredVelBend - phys.velBend) * (1 - Math.exp(-dt * 12));

          const targetRipple = clamp(Math.abs(phys.dragVelocity) * 0.55, 0, 1);
          phys.ripple += (targetRipple - phys.ripple) * (1 - Math.exp(-dt * 10));
          phys.wavePhase += dt * (5.2 + Math.abs(phys.dragVelocity) * 4.5);

          if (phys.direction === 'forward') {
            sway.rightVel += (clamp(phys.dragVelocity * 0.9, -2.5, 2.5) - sway.right) * 14 * dt;
          } else {
            sway.leftVel += (clamp(-phys.dragVelocity * 0.9, -2.5, 2.5) - sway.left) * 14 * dt;
          }

          keepRunning = true;
        } else if (phys.target !== null) {
          const stiffness = phys.singleMode ? 28 : 21;
          const damping = phys.singleMode ? 9.6 : 8.4;
          const err = phys.target - phys.progress;
          const accel = stiffness * err - damping * phys.velocity;
          phys.velocity += accel * dt;
          phys.progress += phys.velocity * dt;

          if (phys.progress > 1) {
            phys.progress = 1;
            if (phys.velocity > 0) phys.velocity = 0;
          } else if (phys.progress < 0) {
            phys.progress = 0;
            if (phys.velocity < 0) phys.velocity = 0;
          }

          const desiredVelBend = clamp(phys.velocity * 0.48, -1.15, 1.15);
          const bendAccel = 44 * (desiredVelBend - phys.velBend) - 8.2 * phys.velBendSpeed;
          phys.velBendSpeed += bendAccel * dt;
          phys.velBend += phys.velBendSpeed * dt;

          const speedMag = Math.abs(phys.velocity);
          const rippleTarget = clamp(speedMag * 0.52 + phys.flutterAmp * 0.55, 0, 1);
          phys.ripple += (rippleTarget - phys.ripple) * (1 - Math.exp(-dt * 11));
          phys.wavePhase += dt * (6.2 + speedMag * 4.8);

          if (
            !phys.flutterTriggered &&
            Math.abs(phys.target - phys.progress) < 0.06 &&
            Math.abs(phys.velocity) < 1.5
          ) {
            phys.flutterTriggered = true;
            // In mobile single-page mode, forward turns sweep away off the spine; flutter lands on incoming pages
            phys.flutterAmp =
              phys.singleMode && phys.target === 1
                ? 0
                : phys.singleMode
                  ? 0.72
                  : 0.9;
            phys.flutterPhase = 0.15;

            if (phys.singleMode) {
              sway.rightVel += 18;
            } else if (phys.target === 1) {
              sway.leftVel += 22;
              sway.rightVel -= 6;
            } else {
              sway.rightVel += 22;
              sway.leftVel -= 6;
            }
          }

          if (!phys.singleMode) {
            if (phys.target === 1 && phys.progress > 0.5) {
              sway.leftVel += clamp(phys.velocity * 3.5, 0, 6) * dt;
            } else if (phys.target === 0 && phys.progress < 0.5) {
              sway.rightVel += clamp(-phys.velocity * 3.5, 0, 6) * dt;
            }
          } else if (phys.progress < 0.7) {
            sway.rightVel += clamp(-phys.velocity * 3.2, -5, 5) * dt;
          }

          if (phys.flutterAmp > 0.005) {
            phys.flutterPhase += dt * 19.5;
            phys.flutterAmp *= Math.exp(-dt * 7.2);
          } else {
            phys.flutterAmp = 0;
          }

          const settled =
            (phys.singleMode && phys.target === 1
              ? phys.progress >= 0.975
              : Math.abs(phys.target - phys.progress) < 0.004 &&
                Math.abs(phys.velocity) < 0.02 &&
                Math.abs(phys.velBend) < 0.03) &&
            phys.flutterAmp < 0.015;

          if (settled) {
            const commit = phys.commitIndex;
            const wasSingle = phys.singleMode;
            physicsRef.current = null;
            if (commit !== null) {
              if (wasSingle) {
                singleIndexRef.current = commit;
                setSingleIndex(commit);
              } else {
                turnedCountRef.current = commit;
                setTurnedCount(commit);
              }
            }
            setActiveTurn(null);
          } else {
            keepRunning = true;
          }
        }
      }

      const stackStiff = 68;
      const stackDamp = 8.8;
      sway.leftVel += (-stackStiff * sway.left - stackDamp * sway.leftVel) * dt;
      sway.left += sway.leftVel * dt;
      sway.rightVel += (-stackStiff * sway.right - stackDamp * sway.rightVel) * dt;
      sway.right += sway.rightVel * dt;

      if (
        Math.abs(sway.left) > 0.02 ||
        Math.abs(sway.leftVel) > 0.05 ||
        Math.abs(sway.right) > 0.02 ||
        Math.abs(sway.rightVel) > 0.05
      ) {
        keepRunning = true;
      } else {
        sway.left = 0;
        sway.leftVel = 0;
        sway.right = 0;
        sway.rightVel = 0;
      }

      applyVisualFrame();

      if (keepRunning) {
        rafRef.current = requestAnimationFrame(stepAnimation);
      } else {
        rafRef.current = null;
        lastFrameRef.current = 0;
      }
    },
    [applyVisualFrame]
  );

  const ensureLoop = useCallback(() => {
    if (rafRef.current === null) {
      lastFrameRef.current = 0;
      rafRef.current = requestAnimationFrame(stepAnimation);
    }
  }, [stepAnimation]);

  useEffect(() => {
    if (activeTurn && physicsRef.current) {
      applyVisualFrame();
      ensureLoop();
    }
  }, [activeTurn, applyVisualFrame, ensureLoop]);

  useEffect(() => stopLoop, [stopLoop]);

  // Snap cleanly if user enables reduced motion mid-turn
  useEffect(() => {
    if (!reducedMotion) return;
    stopLoop();
    const phys = physicsRef.current;
    if (phys && phys.commitIndex !== null) {
      if (phys.singleMode) {
        singleIndexRef.current = phys.commitIndex;
        setSingleIndex(phys.commitIndex);
      } else {
        turnedCountRef.current = phys.commitIndex;
        setTurnedCount(phys.commitIndex);
      }
    }
    physicsRef.current = null;
    stackSwayRef.current = { left: 0, leftVel: 0, right: 0, rightVel: 0 };
    applyVisualFrame();
    setActiveTurn(null);
  }, [reducedMotion, stopLoop, applyVisualFrame]);

  const startAnimatedTurn = useCallback(
    (direction: 'forward' | 'backward', cornerY = 0.42) => {
      const singleMode = isSinglePageRef.current;

      if (singleMode) {
        const current = singleIndexRef.current;
        if (reducedMotion) {
          if (direction === 'forward' && current < maxSingleIndex) {
            singleIndexRef.current = current + 1;
            setSingleIndex(current + 1);
          } else if (direction === 'backward' && current > 0) {
            singleIndexRef.current = current - 1;
            setSingleIndex(current - 1);
          }
          return;
        }

        const existing = physicsRef.current;
        if (existing && existing.singleMode && !existing.dragging) {
          const wantsTarget: 0 | 1 = direction === 'forward' ? 1 : 0;
          if (existing.target !== wantsTarget) {
            existing.target = wantsTarget;
            existing.direction = direction;
            existing.flutterTriggered = false;
            existing.flutterAmp = 0;
            existing.commitIndex =
              wantsTarget === 1 ? existing.leafIndex + 1 : existing.leafIndex;
            existing.velocity += direction === 'forward' ? 0.55 : -0.55;
            ensureLoop();
            return;
          }
          if (existing.commitIndex !== null) {
            singleIndexRef.current = existing.commitIndex;
            setSingleIndex(existing.commitIndex);
          }
          physicsRef.current = null;
        }

        const base = singleIndexRef.current;
        if (direction === 'forward') {
          if (base >= maxSingleIndex) return;
          physicsRef.current = {
            leafIndex: base,
            direction: 'forward',
            singleMode: true,
            progress: 0,
            velocity: 0.78,
            target: 1,
            dragTarget: 0,
            velBend: -0.16,
            velBendSpeed: 0,
            cornerY,
            wavePhase: 0,
            ripple: 0.14,
            flutterAmp: 0,
            flutterPhase: 0,
            flutterTriggered: false,
            commitIndex: base + 1,
            dragging: false,
            lastDragTime: performance.now(),
            lastDragProgress: 0,
            dragVelocity: 0,
          };
          stackSwayRef.current.rightVel += 8;
          setActiveTurn({
            leafIndex: base,
            direction: 'forward',
            initialProgress: 0,
            singleMode: true,
          });
        } else {
          if (base <= 0) return;
          const prevIdx = base - 1;
          physicsRef.current = {
            leafIndex: prevIdx,
            direction: 'backward',
            singleMode: true,
            progress: 1,
            velocity: -0.78,
            target: 0,
            dragTarget: 1,
            velBend: 0.16,
            velBendSpeed: 0,
            cornerY,
            wavePhase: 0,
            ripple: 0.14,
            flutterAmp: 0,
            flutterPhase: 0,
            flutterTriggered: false,
            commitIndex: prevIdx,
            dragging: false,
            lastDragTime: performance.now(),
            lastDragProgress: 1,
            dragVelocity: 0,
          };
          stackSwayRef.current.rightVel -= 6;
          setActiveTurn({
            leafIndex: prevIdx,
            direction: 'backward',
            initialProgress: 1,
            singleMode: true,
          });
        }
        ensureLoop();
        return;
      }

      // Desktop 2-page spread mode
      const current = turnedCountRef.current;
      const canForward = current < maxTurned;
      const canBackward = current > minTurned;

      if (reducedMotion) {
        if (direction === 'forward' && canForward) {
          setTurnedCount(current + 1);
        } else if (direction === 'backward' && canBackward) {
          setTurnedCount(current - 1);
        }
        return;
      }

      const existing = physicsRef.current;
      if (existing && !existing.singleMode && !existing.dragging) {
        const wantsTarget: 0 | 1 = direction === 'forward' ? 1 : 0;
        if (existing.target !== wantsTarget) {
          existing.target = wantsTarget;
          existing.direction = direction;
          existing.flutterTriggered = false;
          existing.flutterAmp = 0;
          existing.commitIndex =
            wantsTarget === 1 ? existing.leafIndex + 1 : existing.leafIndex;
          existing.velocity += direction === 'forward' ? 0.55 : -0.55;
          ensureLoop();
          return;
        }
        if (existing.commitIndex !== null) {
          turnedCountRef.current = existing.commitIndex;
          setTurnedCount(existing.commitIndex);
        }
        physicsRef.current = null;
      }

      const baseTurned = turnedCountRef.current;
      if (direction === 'forward') {
        if (baseTurned >= maxTurned) return;
        const leafIndex = baseTurned;
        physicsRef.current = {
          leafIndex,
          direction: 'forward',
          singleMode: false,
          progress: 0,
          velocity: 0.72,
          target: 1,
          dragTarget: 0,
          velBend: -0.18,
          velBendSpeed: 0,
          cornerY,
          wavePhase: 0,
          ripple: 0.16,
          flutterAmp: 0,
          flutterPhase: 0,
          flutterTriggered: false,
          commitIndex: baseTurned + 1,
          dragging: false,
          lastDragTime: performance.now(),
          lastDragProgress: 0,
          dragVelocity: 0,
        };
        stackSwayRef.current.rightVel += 8.5;
        setActiveTurn({
          leafIndex,
          direction: 'forward',
          initialProgress: 0,
          singleMode: false,
        });
      } else {
        if (baseTurned <= minTurned) return;
        const leafIndex = baseTurned - 1;
        physicsRef.current = {
          leafIndex,
          direction: 'backward',
          singleMode: false,
          progress: 1,
          velocity: -0.72,
          target: 0,
          dragTarget: 1,
          velBend: 0.18,
          velBendSpeed: 0,
          cornerY,
          wavePhase: 0,
          ripple: 0.16,
          flutterAmp: 0,
          flutterPhase: 0,
          flutterTriggered: false,
          commitIndex: baseTurned - 1,
          dragging: false,
          lastDragTime: performance.now(),
          lastDragProgress: 1,
          dragVelocity: 0,
        };
        stackSwayRef.current.leftVel += 8.5;
        setActiveTurn({
          leafIndex,
          direction: 'backward',
          initialProgress: 1,
          singleMode: false,
        });
      }

      ensureLoop();
    },
    [ensureLoop, maxSingleIndex, maxTurned, minTurned, reducedMotion]
  );

  const turnNext = useCallback(() => startAnimatedTurn('forward', 0.42), [startAnimatedTurn]);
  const turnPrev = useCallback(() => startAnimatedTurn('backward', 0.42), [startAnimatedTurn]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      turnNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      turnPrev();
    }
  };

  const isInteractive = (target: EventTarget | null) =>
    target instanceof Element &&
    Boolean(target.closest(INTERACTIVE_SELECTOR)) &&
    !(target instanceof Element && target.closest('.hb-corner-btn'));

  // Global pointer tracking ensures fluid bending without dropping capture across the spine
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const meta = dragMetaRef.current;
      if (!meta || meta.pointerId !== event.pointerId) return;

      const dx = event.clientX - meta.startX;
      const dy = event.clientY - meta.startY;

      // Immediately yield to vertical scrolling on mobile touch
      if (!meta.moved && Math.abs(dy) > Math.abs(dx) * 0.85 && Math.abs(dy) > 8) {
        dragMetaRef.current = null;
        return;
      }

      if (!meta.moved && Math.abs(dx) >= DRAG_MIN_PX) {
        // Determine drag direction naturally on single-page mobile
        if (meta.singleMode) {
          const dragDir: 'forward' | 'backward' = dx < 0 ? 'forward' : 'backward';
          const current = singleIndexRef.current;
          if (
            (dragDir === 'forward' && current >= maxSingleIndex) ||
            (dragDir === 'backward' && current <= 0)
          ) {
            dragMetaRef.current = null;
            return;
          }
          meta.direction = dragDir;
          meta.leafIndex = dragDir === 'forward' ? current : current - 1;
        }

        meta.moved = true;
        window.getSelection()?.removeAllRanges();
        if (!reducedMotion) {
          const initialP = meta.direction === 'forward' ? 0 : 1;
          physicsRef.current = {
            leafIndex: meta.leafIndex,
            direction: meta.direction,
            singleMode: meta.singleMode,
            progress: initialP,
            velocity: 0,
            target: null,
            dragTarget: initialP,
            velBend: 0,
            velBendSpeed: 0,
            cornerY: meta.startCornerY,
            wavePhase: 0,
            ripple: 0.08,
            flutterAmp: 0,
            flutterPhase: 0,
            flutterTriggered: false,
            commitIndex: null,
            dragging: true,
            lastDragTime: performance.now(),
            lastDragProgress: initialP,
            dragVelocity: 0,
          };
          setActiveTurn({
            leafIndex: meta.leafIndex,
            direction: meta.direction,
            initialProgress: initialP,
            singleMode: meta.singleMode,
          });
        }
      }

      if (meta.moved && !reducedMotion && physicsRef.current) {
        const phys = physicsRef.current;
        const rawProgress =
          meta.direction === 'forward'
            ? clamp(-dx / meta.leafWidth, 0, 1)
            : clamp(1 - dx / meta.leafWidth, 0, 1);

        const now = performance.now();
        const dt = Math.max(0.008, (now - phys.lastDragTime) / 1000);
        const instantVel = (rawProgress - phys.lastDragProgress) / dt;
        phys.dragVelocity = clamp(phys.dragVelocity * 0.5 + instantVel * 0.5, -3.5, 3.5);
        phys.lastDragTime = now;
        phys.lastDragProgress = rawProgress;
        phys.dragTarget = rawProgress;

        const bookEl = bookRef.current;
        if (bookEl) {
          const rect = bookEl.getBoundingClientRect();
          if (rect.height > 0) {
            phys.cornerY = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
          }
        }

        ensureLoop();
      }
    };

    const onUp = (event: PointerEvent) => {
      const meta = dragMetaRef.current;
      if (!meta || meta.pointerId !== event.pointerId) return;

      const dx = event.clientX - meta.startX;
      const dy = event.clientY - meta.startY;
      const selection = window.getSelection();
      const hasSelection = Boolean(selection && selection.toString().trim().length > 0);
      dragMetaRef.current = null;

      if (meta.moved) {
        if (reducedMotion) {
          if (meta.singleMode) {
            if (meta.direction === 'forward' && dx < -36) {
              setSingleIndex((prev) => Math.min(maxSingleIndex, prev + 1));
            } else if (meta.direction === 'backward' && dx > 36) {
              setSingleIndex((prev) => Math.max(0, prev - 1));
            }
          } else {
            if (meta.direction === 'forward' && dx < -40) {
              setTurnedCount((prev) => Math.min(maxTurned, prev + 1));
            } else if (meta.direction === 'backward' && dx > 40) {
              setTurnedCount((prev) => Math.max(minTurned, prev - 1));
            }
          }
          return;
        }

        const phys = physicsRef.current;
        if (!phys) return;
        phys.dragging = false;

        const releaseVel = phys.dragVelocity;
        phys.velocity = clamp(releaseVel * 0.85, -3.2, 3.2);

        if (meta.direction === 'forward') {
          const shouldFlip =
            phys.progress > FLIP_THRESHOLD_PROGRESS ||
            (phys.progress > 0.08 && releaseVel > FLICK_VELOCITY_THRESHOLD);
          phys.target = shouldFlip ? 1 : 0;
          phys.commitIndex = shouldFlip ? meta.leafIndex + 1 : meta.leafIndex;
        } else {
          const shouldFlipBack =
            phys.progress < 1 - FLIP_THRESHOLD_PROGRESS ||
            (phys.progress < 0.92 && releaseVel < -FLICK_VELOCITY_THRESHOLD);
          phys.target = shouldFlipBack ? 0 : 1;
          phys.commitIndex = shouldFlipBack ? meta.leafIndex : meta.leafIndex + 1;
        }
        phys.flutterTriggered = false;
        ensureLoop();
      } else if (!hasSelection && Math.abs(dy) < 10) {
        // On mobile single-page, only tap-turn when tapping the outer edge zones (safe middle!)
        if (meta.singleMode) {
          const bookEl = bookRef.current;
          if (!bookEl) return;
          const rect = bookEl.getBoundingClientRect();
          const relX = (event.clientX - rect.left) / Math.max(1, rect.width);
          if (relX >= 0.72 && singleIndexRef.current < maxSingleIndex) {
            startAnimatedTurn('forward', meta.startCornerY);
          } else if (relX <= 0.22 && singleIndexRef.current > 0) {
            startAnimatedTurn('backward', meta.startCornerY);
          }
        } else {
          startAnimatedTurn(meta.direction, meta.startCornerY);
        }
      }
    };

    const onCancel = (event: PointerEvent) => {
      const meta = dragMetaRef.current;
      if (!meta || meta.pointerId !== event.pointerId) return;
      dragMetaRef.current = null;
      const phys = physicsRef.current;
      if (phys && phys.dragging) {
        phys.dragging = false;
        phys.target = meta.direction === 'forward' ? 0 : 1;
        phys.commitIndex = null;
        ensureLoop();
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
    };
  }, [ensureLoop, maxSingleIndex, maxTurned, minTurned, reducedMotion, startAnimatedTurn]);

  const startLeafDrag = (
    leafIndex: number,
    direction: 'forward' | 'backward',
    event: React.PointerEvent<HTMLElement>,
    singleMode = false
  ) => {
    if (isInteractive(event.target)) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    const bookEl = bookRef.current;
    const width = bookEl
      ? singleMode
        ? Math.max(160, bookEl.clientWidth)
        : Math.max(120, bookEl.clientWidth / 2)
      : 260;

    let startCornerY = 0.4;
    if (bookEl) {
      const rect = bookEl.getBoundingClientRect();
      if (rect.height > 0) {
        startCornerY = clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      }
    }

    if (event.pointerType === 'mouse') {
      event.preventDefault();
      const stage = event.currentTarget.closest('.hb-stage');
      if (stage instanceof HTMLElement) {
        stage.focus({ preventScroll: true });
      }
    }
    window.getSelection()?.removeAllRanges();

    dragMetaRef.current = {
      leafIndex,
      direction,
      singleMode,
      startX: event.clientX,
      startY: event.clientY,
      leafWidth: width,
      pointerId: event.pointerId,
      moved: false,
      startCornerY,
    };
  };

  // Compute live screen-reader label & active mesh faces
  const canGoPrevDesktop = turnedCount > minTurned;
  const canGoNextDesktop = turnedCount < maxTurned;
  const leftPageNum = turnedCount * 2 - 1;
  const rightPageNum = turnedCount * 2;
  const liveLabel = isSinglePage
    ? `Page ${singleIndex + 1} of ${mediaFaces.length}: ${mediaFaces[singleIndex]?.ariaLabel ?? ''}`
    : `Spread ${turnedCount} of ${totalSpreads}, showing pages ${leftPageNum} and ${rightPageNum}`;

  const stripWidth = leafWidth / STRIP_COUNT;
  const activeLeaf =
    activeTurn && !activeTurn.singleMode ? leaves[activeTurn.leafIndex] : null;
  const activeSingleFace =
    activeTurn && activeTurn.singleMode ? mediaFaces[activeTurn.leafIndex] : null;

  // Determine the resting face displayed underneath the turning sheet in single-page mode
  const singleUnderlayIndex =
    activeTurn && activeTurn.singleMode
      ? activeTurn.direction === 'forward'
        ? Math.min(maxSingleIndex, activeTurn.leafIndex + 1)
        : Math.min(maxSingleIndex, activeTurn.leafIndex + 1)
      : singleIndex;

  return (
    <div className={`hb-wrapper${isSinglePage ? ' hb-wrapper--single' : ''}`}>
      <div
        className="hb-stage"
        tabIndex={0}
        role="region"
        aria-roledescription="interactive antique portfolio book"
        aria-label={
          isSinglePage
            ? 'Portfolio book displaying project screenshots and TechNova Finalist certificate one page at a time. Swipe left or right, tap the outer page edge, or use Left and Right arrow keys to turn pages.'
            : 'Open portfolio book displaying project screenshots and TechNova Finalist certificate. Drag corners, click edges, or use Left and Right arrow keys to turn pages.'
        }
        onKeyDown={handleKeyDown}
        onPointerEnter={() => {
          if (!isSinglePage) unlockNextSpread();
        }}
        onFocus={() => {
          if (!isSinglePage) unlockNextSpread();
        }}
      >
        <div className={`hb-cover${isSinglePage ? ' hb-cover--single' : ''}`}>
          {/* Original inline SVG antique volume silhouette: worn cover, curved spine & substantial multi-sheet stack */}
          {isSinglePage ? (
            <svg
              className="hb-volume-svg"
              viewBox="0 0 380 582"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {/* Resting table shadow silhouette (sage, solid, zero blur) */}
              <path
                d="M8,572 L132,576 L264,578 L368,572 Q378,571 378,561 L378,24 L373,16 L369,564 L10,564 Z"
                fill="var(--color-sage)"
              />

              {/* Aged burgundy leather cover board with gently worn uneven contour */}
              <path
                d="M3,12 Q4,4 16,3 L140,4 L268,2 L366,5 Q376,7 377,17 L378,260 L376,558 Q376,571 364,572 L248,574 L126,573 L14,572 Q3,571 2,559 L1,288 Z"
                fill="var(--color-burgundy)"
                stroke="var(--color-burgundy)"
                strokeWidth="1.5"
              />

              {/* Subtle copper binding trim & corner guards */}
              <path
                d="M2,18 Q2,5 16,4 L34,4 L34,7 L15,7 Q5,8 5,18 Z"
                fill="var(--color-copper)"
              />
              <path
                d="M350,5 L368,6 Q375,8 376,17 L376,30 L372,30 L372,18 Q371,10 365,9 L350,8 Z"
                fill="var(--color-copper)"
              />
              <path
                d="M375,546 L375,561 Q374,569 363,570 L345,571 L345,567 L362,566 Q370,565 371,558 L371,546 Z"
                fill="var(--color-copper)"
              />

              {/* Rounded stitched left spine ridge marks */}
              <path d="M2,56 L12,56" stroke="var(--color-copper)" strokeWidth="2" />
              <path d="M2,186 L12,186" stroke="var(--color-copper)" strokeWidth="2" />
              <path d="M2,356 L12,356" stroke="var(--color-copper)" strokeWidth="2" />
              <path d="M2,494 L12,494" stroke="var(--color-copper)" strokeWidth="2" />

              {/* Top arched 3-sheet deckle rim */}
              <path
                d="M14,13 Q88,6 192,7 Q290,8 364,12 L363,16 L14,16 Z"
                fill="var(--color-sage)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.9"
              />
              <path
                d="M14,14 Q102,9 208,10 L214,8 L220,10 Q296,10 362,14 L361,18 L14,18 Z"
                fill="var(--color-cream)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.85"
              />

              {/* Substantial bottom 7-sheet warped page stack */}
              <path
                d="M13,566 Q94,570 188,568 L226,569 L232,566 Q304,569 368,562 L366,556 L13,556 Z"
                fill="var(--color-sage)"
                stroke="var(--color-burgundy)"
                strokeWidth="1"
              />
              <path
                d="M13,562 Q84,565 172,564 Q256,563 324,565 L330,561 Q354,562 367,558 L365,553 L13,553 Z"
                fill="var(--color-cream)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.8"
              />
              <path
                d="M13,559 Q116,562 204,559 L210,561 Q290,560 366,555 L364,550 L13,550 Z"
                fill="var(--color-sage)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.75"
              />
              <path
                d="M13,555 Q74,558 148,556 L154,554 Q264,558 364,551 L363,547 L13,547 Z"
                fill="var(--color-cream)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.75"
              />
              <path
                d="M13,551 Q136,554 248,552 Q314,551 363,548 L362,544 L13,544 Z"
                fill="var(--color-copper)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.7"
              />
              <path
                d="M13,548 Q104,550 220,549 L226,547 Q302,550 362,546 L361,542 L13,542 Z"
                fill="var(--color-cream)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.85"
              />

              {/* Subtle irregular deckle chips & fine sheet-separation lines (never geometric triangles) */}
              <path d="M98,566 L102,563 L105,565 L108,562 L112,567" fill="var(--color-burgundy)" />
              <path d="M288,565 L292,562 L296,564 L299,561 L303,566" fill="var(--color-burgundy)" />
              <path d="M28,554 Q112,556 178,554" fill="none" stroke="var(--color-burgundy)" strokeWidth="0.65" />
              <path d="M214,560 Q284,562 346,557" fill="none" stroke="var(--color-burgundy)" strokeWidth="0.6" />

              {/* Outer right fanned 6-sheet uneven fore-edge stack (animated subtly during turns) */}
              <g
                className="hb-edge-group"
                ref={(el) => {
                  rightStackSheetRefs.current[0] = el;
                }}
              >
                <path
                  d="M359,13 L371,16 Q373,164 371,322 L373,332 Q372,462 368,560 L359,556 Z"
                  fill="var(--color-sage)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.9"
                />
                <path
                  d="M359,15 L368,18 Q369,130 367,252 L369,264 Q369,432 366,557 L359,553 Z"
                  fill="var(--color-cream)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.75"
                />
              </g>
              <g
                className="hb-edge-group"
                ref={(el) => {
                  rightStackSheetRefs.current[1] = el;
                }}
              >
                <path
                  d="M359,14 L365,16 Q366,204 364,412 L366,422 Q365,500 363,553 L359,550 Z"
                  fill="var(--color-copper)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.65"
                />
              </g>
              <g
                className="hb-edge-group"
                ref={(el) => {
                  rightStackSheetRefs.current[2] = el;
                }}
              >
                <path
                  d="M359,12 L362,14 Q364,174 362,380 Q363,476 361,549 L359,547 Z"
                  fill="var(--color-cream)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.8"
                />
                {/* Tiny subtle deckle edge tick marks */}
                <path d="M362,138 L370,137" stroke="var(--color-burgundy)" strokeWidth="0.8" />
                <path d="M362,404 L369,406" stroke="var(--color-burgundy)" strokeWidth="0.8" />
              </g>
            </svg>
          ) : (
            <svg
              className="hb-volume-svg"
              viewBox="0 0 600 540"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {/* Solid table resting shadow dipping gently under curved spine cradle */}
              <path
                d="M7,526 L160,531 L276,532 Q300,538 324,532 L456,531 L592,526 Q599,525 599,516 L599,22 L594,16 L592,520 L10,520 Z"
                fill="var(--color-sage)"
              />

              {/* Aged irregular burgundy leather cover board with pinched curved center spine */}
              <path
                d="M4,15 Q5,5 18,4 L148,5 L268,4 Q300,11 332,4 L468,5 L583,4 Q595,6 596,17 L597,270 L595,513 Q594,525 582,526 L444,527 L328,526 Q300,534 272,526 L146,527 L17,526 Q4,524 4,512 L2,258 Z"
                fill="var(--color-burgundy)"
                stroke="var(--color-burgundy)"
                strokeWidth="1.5"
              />

              {/* Restrained copper corner guards & spine saddle accent */}
              <path d="M3,20 Q4,6 18,5 L38,5 L38,8 L17,8 Q7,9 6,20 Z" fill="var(--color-copper)" />
              <path d="M562,5 L584,6 Q594,8 595,18 L595,34 L592,34 L592,19 Q591,10 582,9 L562,8 Z" fill="var(--color-copper)" />
              <path d="M5,500 L5,514 Q6,523 18,524 L36,524 L36,521 L19,521 Q10,520 9,512 L9,500 Z" fill="var(--color-copper)" />
              <path d="M594,499 L594,513 Q593,522 581,523 L564,523 L564,520 L580,520 Q589,519 590,511 L590,499 Z" fill="var(--color-copper)" />
              <path d="M278,527 Q300,534 322,527" fill="none" stroke="var(--color-copper)" strokeWidth="2.5" />
              <path d="M278,8 Q300,13 322,8" fill="none" stroke="var(--color-copper)" strokeWidth="2" />

              {/* Top arched 3-sheet deckle rim dipping into open spine */}
              <path
                d="M17,14 Q126,5 256,8 Q284,10 300,15 Q316,10 348,8 Q466,6 582,14 L581,18 L18,18 Z"
                fill="var(--color-sage)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.9"
              />
              <path
                d="M19,15 Q116,9 218,11 L226,9 L232,11 Q276,12 300,17 Q324,12 384,10 Q482,9 580,15 L579,19 L20,19 Z"
                fill="var(--color-cream)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.85"
              />

              {/* Substantial BOTTOM arched 7-sheet warped page stack dipping sharply into spine hollow */}
              {/* Sheet 7 (bottommost dark-edged shadow sheet) */}
              <path
                d="M10,517 Q114,522 210,520 L218,517 L226,520 Q276,519 300,528 Q324,519 396,520 L404,517 L412,520 Q498,522 590,516 L588,509 L12,509 Z"
                fill="var(--color-sage)"
                stroke="var(--color-burgundy)"
                strokeWidth="1"
              />
              {/* Sheet 6 */}
              <path
                d="M12,513 Q98,517 194,516 Q268,515 300,524 Q332,515 416,516 Q504,517 588,512 L586,506 L14,506 Z"
                fill="var(--color-cream)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.8"
              />
              {/* Sheet 5 */}
              <path
                d="M14,509 Q124,514 236,511 L244,513 Q278,512 300,520 Q322,512 368,513 L376,510 Q486,514 585,508 L583,502 L16,502 Z"
                fill="var(--color-sage)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.75"
              />
              {/* Sheet 4 (subtle aged copper stripe layer) */}
              <path
                d="M16,506 Q116,510 226,508 Q272,508 300,516 Q328,508 386,508 Q490,510 583,505 L581,500 L18,500 Z"
                fill="var(--color-cream)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.75"
              />
              {/* Sheet 3 */}
              <path
                d="M18,503 Q138,506 258,505 Q282,505 300,513 Q318,505 352,505 Q468,507 581,502 L580,498 L19,498 Z"
                fill="var(--color-copper)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.7"
              />
              {/* Sheet 2 (just beneath open spread) */}
              <path
                d="M19,500 Q120,504 242,502 Q278,502 300,510 Q322,502 368,502 Q488,504 580,499 L579,495 L20,495 Z"
                fill="var(--color-cream)"
                stroke="var(--color-burgundy)"
                strokeWidth="0.85"
              />

              {/* Subtle organic deckle chips & fine sheet-separation lines along lower page stack */}
              <path d="M84,518 L89,515 L92,517 L96,514 L100,518" fill="var(--color-burgundy)" />
              <path d="M178,519 L181,516 L185,518 L188,515 L192,519" fill="var(--color-burgundy)" />
              <path d="M438,519 L442,516 L446,518 L449,515 L453,519" fill="var(--color-burgundy)" />
              <path d="M524,517 L528,514 L532,516 L536,513 L539,517" fill="var(--color-burgundy)" />
              <path d="M36,508 Q116,511 196,509" fill="none" stroke="var(--color-burgundy)" strokeWidth="0.6" />
              <path d="M398,511 Q478,512 560,507" fill="none" stroke="var(--color-burgundy)" strokeWidth="0.6" />
              <path d="M58,504 Q152,507 238,505" fill="none" stroke="var(--color-burgundy)" strokeWidth="0.55" />
              <path d="M352,505 Q448,508 548,503" fill="none" stroke="var(--color-burgundy)" strokeWidth="0.55" />

              {/* Center lower spine hollow shadow accent */}
              <path
                d="M286,512 Q300,524 314,512 L310,505 Q300,514 290,505 Z"
                fill="var(--color-burgundy)"
              />

              {/* Outer LEFT fanned 6-sheet uneven fore-edge stack (animated subtly during turns) */}
              <g
                className="hb-edge-group"
                ref={(el) => {
                  leftStackSheetRefs.current[0] = el;
                }}
              >
                <path
                  d="M22,13 L9,17 Q6,158 9,302 L6,314 Q7,428 11,517 L22,511 Z"
                  fill="var(--color-sage)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.9"
                />
                <path
                  d="M22,15 L12,19 Q10,144 12,262 L10,276 Q11,422 14,513 L22,508 Z"
                  fill="var(--color-cream)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.75"
                />
              </g>
              <g
                className="hb-edge-group"
                ref={(el) => {
                  leftStackSheetRefs.current[1] = el;
                }}
              >
                <path
                  d="M22,14 L15,17 Q14,200 16,386 L14,398 Q15,468 17,509 L22,505 Z"
                  fill="var(--color-copper)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.65"
                />
              </g>
              <g
                className="hb-edge-group"
                ref={(el) => {
                  leftStackSheetRefs.current[2] = el;
                }}
              >
                <path
                  d="M22,13 L18,16 Q16,182 19,366 Q18,448 20,505 L22,502 Z"
                  fill="var(--color-cream)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.8"
                />
                <path d="M10,146 L18,144" stroke="var(--color-burgundy)" strokeWidth="0.8" />
                <path d="M9,388 L18,390" stroke="var(--color-burgundy)" strokeWidth="0.8" />
              </g>

              {/* Outer RIGHT fanned 6-sheet uneven fore-edge stack (animated subtly during turns) */}
              <g
                className="hb-edge-group"
                ref={(el) => {
                  rightStackSheetRefs.current[0] = el;
                }}
              >
                <path
                  d="M578,13 L591,17 Q594,166 591,316 L594,328 Q592,434 589,516 L578,511 Z"
                  fill="var(--color-sage)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.9"
                />
                <path
                  d="M578,15 L588,19 Q590,152 588,284 L590,298 Q589,426 586,513 L578,508 Z"
                  fill="var(--color-cream)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.75"
                />
              </g>
              <g
                className="hb-edge-group"
                ref={(el) => {
                  rightStackSheetRefs.current[1] = el;
                }}
              >
                <path
                  d="M578,14 L585,17 Q586,204 584,394 L586,406 Q585,468 583,509 L578,505 Z"
                  fill="var(--color-copper)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.65"
                />
              </g>
              <g
                className="hb-edge-group"
                ref={(el) => {
                  rightStackSheetRefs.current[2] = el;
                }}
              >
                <path
                  d="M578,13 L582,16 Q584,186 581,372 Q582,452 580,505 L578,502 Z"
                  fill="var(--color-cream)"
                  stroke="var(--color-burgundy)"
                  strokeWidth="0.8"
                />
                <path d="M582,164 L590,162" stroke="var(--color-burgundy)" strokeWidth="0.8" />
                <path d="M582,418 L591,420" stroke="var(--color-burgundy)" strokeWidth="0.8" />
              </g>
            </svg>
          )}

          <div
            className={`hb-book${isSinglePage ? ' hb-book--single' : ''}${
              activeTurn ? ' hb-book--turning' : ''
            }`}
            ref={bookRef}
          >

            {/* Stitched binding spine with four copper cords (left-bound on mobile, center on desktop) */}
            <div
              className={`hb-spine${isSinglePage ? ' hb-spine--left' : ''}`}
              aria-hidden="true"
            >
              <span className="hb-spine__stitch" />
              <span className="hb-spine__stitch" />
              <span className="hb-spine__stitch" />
              <span className="hb-spine__stitch" />
            </div>

            {isSinglePage ? (
              <>
                {/* Resting full-width single page for comfortable phone reading */}
                <div
                  className="hb-single-page"
                  onPointerDown={(e) =>
                    startLeafDrag(singleIndex, 'forward', e, true)
                  }
                >
                  <FaceInner
                    content={mediaFaces[singleUnderlayIndex]?.content}
                    pageNum={singleUnderlayIndex + 1}
                    side="front"
                    hint={singleUnderlayIndex < maxSingleIndex ? 'Swipe / tap →' : undefined}
                    showBackCue={singleUnderlayIndex > 0 && !activeTurn}
                  />

                  {singleIndex > 0 && !activeTurn && (
                    <button
                      type="button"
                      className="hb-corner-btn hb-corner-btn--left"
                      aria-label="Turn to previous page"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (e.detail === 0) turnPrev();
                      }}
                    />
                  )}
                  {singleIndex < maxSingleIndex && !activeTurn && (
                    <button
                      type="button"
                      className="hb-corner-btn hb-corner-btn--right"
                      aria-label="Turn to next page"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (e.detail === 0) turnNext();
                      }}
                    />
                  )}
                </div>

                {/* Single-page 16-strip curved mesh anchored to left spine */}
                {activeTurn && activeTurn.singleMode && activeSingleFace && (
                  <div
                    ref={meshRef}
                    className="hb-mesh hb-mesh--single"
                    aria-hidden="true"
                  >
                    <CurvedStripNode
                      index={0}
                      stripWidth={stripWidth}
                      leafWidth={leafWidth}
                      front={activeSingleFace}
                      back={BLANK_FACE}
                      frontPageNum={activeTurn.leafIndex + 1}
                      backPageNum={activeTurn.leafIndex + 1}
                      frontHint={
                        activeTurn.leafIndex < maxSingleIndex
                          ? 'Swipe / tap →'
                          : undefined
                      }
                      singleMode
                      stripRefs={stripRefs}
                      frontEdgeRef={frontEdgeRef}
                      backEdgeRef={backEdgeRef}
                      creaseRef={creaseRef}
                    />
                  </div>
                )}
              </>
            ) : (
              <>
                {/* Crisp static desktop resting spread leaves */}
                {leaves.map((leaf, idx) => {
                  const isTurned = idx < turnedCount;
                  const isHiddenForTurn =
                    activeTurn !== null &&
                    !activeTurn.singleMode &&
                    activeTurn.leafIndex === idx;
                  const angle = isTurned ? -180 : 0;

                  const zIndex = isTurned ? idx + 1 : leaves.length - idx + 1;
                  const isTopRight = idx === turnedCount && canGoNextDesktop;
                  const isTopLeft = idx === turnedCount - 1 && canGoPrevDesktop;

                  const frontPageNum = idx * 2;
                  const backPageNum = idx * 2 + 1;
                  const shouldMountFront =
                    idx <= unlockedSpread ||
                    (activeTurn !== null && !activeTurn.singleMode && activeTurn.leafIndex === idx);
                  const shouldMountBack =
                    idx < unlockedSpread ||
                    (activeTurn !== null && !activeTurn.singleMode && activeTurn.leafIndex === idx);

                  return (
                    <div
                      key={leaf.id}
                      className={`hb-leaf${isHiddenForTurn ? ' hb-leaf--hidden' : ''}`}
                      style={{
                        transform: `rotateY(${angle}deg)`,
                        zIndex,
                      }}
                    >
                      {/* FRONT FACE (Recto) */}
                      <div
                        className="hb-leaf__face hb-leaf__face--front"
                        aria-hidden={isTurned}
                        onPointerDown={
                          isTopRight
                            ? (e) => {
                                unlockNextSpread();
                                startLeafDrag(idx, 'forward', e, false);
                              }
                            : undefined
                        }
                      >
                        <FaceInner
                          content={shouldMountFront ? leaf.front.content : null}
                          pageNum={frontPageNum}
                          side="front"
                          hint={isTopRight ? 'Drag / click →' : undefined}
                        />

                        {isTopRight && (
                          <button
                            type="button"
                            className="hb-corner-btn hb-corner-btn--right"
                            aria-label="Turn page forward"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (e.detail === 0) turnNext();
                            }}
                          />
                        )}
                      </div>

                      {/* BACK FACE (Verso) */}
                      <div
                        className="hb-leaf__face hb-leaf__face--back"
                        aria-hidden={!isTurned}
                        onPointerDown={
                          isTopLeft
                            ? (e) => startLeafDrag(idx, 'backward', e, false)
                            : undefined
                        }
                      >
                        <FaceInner
                          content={shouldMountBack ? leaf.back.content : null}
                          pageNum={backPageNum}
                          side="back"
                          hint={isTopLeft ? '← Turn back' : undefined}
                        />

                        {isTopLeft && (
                          <button
                            type="button"
                            className="hb-corner-btn hb-corner-btn--left"
                            aria-label="Turn page backward"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (e.detail === 0) turnPrev();
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Articulated 16-strip bending 3D sheet (only mounted while turning) */}
                {activeTurn && !activeTurn.singleMode && activeLeaf && (
                  <div
                    ref={meshRef}
                    className="hb-mesh"
                    aria-hidden="true"
                  >
                    <CurvedStripNode
                      index={0}
                      stripWidth={stripWidth}
                      leafWidth={leafWidth}
                      front={activeLeaf.front}
                      back={activeLeaf.back}
                      frontPageNum={activeTurn.leafIndex * 2}
                      backPageNum={activeTurn.leafIndex * 2 + 1}
                      frontHint={
                        activeTurn.leafIndex === turnedCount && canGoNextDesktop
                          ? 'Drag / click →'
                          : undefined
                      }
                      backHint={
                        activeTurn.leafIndex === turnedCount - 1 && canGoPrevDesktop
                          ? '← Turn back'
                          : undefined
                      }
                      singleMode={false}
                      stripRefs={stripRefs}
                      frontEdgeRef={frontEdgeRef}
                      backEdgeRef={backEdgeRef}
                      creaseRef={creaseRef}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {liveLabel}
        </span>
      </div>
    </div>
  );
};
