import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import AnimatedCard from './AnimatedCard';

// #region agent log
const LOG = (msg, data, hypothesisId) => fetch('http://127.0.0.1:7242/ingest/3ffaa692-9ca8-4e74-9319-4ba64d243499', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'CollageContainer.jsx', message: msg, data: { ...data, hypothesisId }, timestamp: Date.now(), sessionId: 'debug-session' }) }).catch(() => {});
// #endregion

const DURATION_MS = 0.8;
const EASE = [0.22, 1, 0.36, 1];
const STAGGER_DELAY = 0.18; // per card, so each build-out is visible

// Figma frame 10333-7560: canvas 690×650, yellow 690×512, transparent frame bg (cards extend beyond yellow)
const FRAME_WIDTH = 690;
const FRAME_HEIGHT = 650;
const YELLOW_WIDTH = 690;
const YELLOW_HEIGHT = 512;
const YELLOW_RADIUS = 48;

// Center of yellow container – cards build out from here
const YELLOW_LEFT = (FRAME_WIDTH - YELLOW_WIDTH) / 2;
const YELLOW_TOP = (FRAME_HEIGHT - YELLOW_HEIGHT) / 2;
const YELLOW_CENTER_X = YELLOW_LEFT + YELLOW_WIDTH / 2;
const YELLOW_CENTER_Y = YELLOW_TOP + YELLOW_HEIGHT / 2;

// Card positions/sizes: logo unchanged; others scaled 1.2× and positioned to slightly overlap the logo
const SCALE_PHOTOS = 1.2;
const PHOTO_SIZE_REDUCE = 0.9; // reduce photo cards (non-logo) by 10%
const LOGO_OVERLAP = 20; // px that photo cards overlap the fold-icon edge

// 3D tilt per card (degrees) – reduced another 20% for subtler effect, less yellow clipping
const CARDS_RAW = [
  {
    id: 'warehouse',
    src: '/card-images/employee-bonus-warehouse.png',
    alt: 'Warehouse team',
    isLogo: false,
    index: 0,
    clipFrame: true,
    objectPosition: 'top',
    imageScaleY: 1,
    position: { x: 307, y: 91, width: 348, height: 200, zIndex: 1, rotate: 4 },
    rotate3dX: -6,
    rotate3dY: 3,
  },
  {
    id: 'logo',
    src: '/card-images/fold-icon.png',
    alt: 'Fold logo',
    isLogo: true,
    index: 1,
    clipFrame: true,
    position: { x: 330, y: 320, width: 160, height: 160, zIndex: 2, rotate: 0 },
    rotate3dX: 2,
    rotate3dY: -2,
  },
  {
    id: 'manager',
    src: '/card-images/employee-bonus-manager.png',
    alt: 'Manager with folder',
    isLogo: false,
    index: 2,
    position: { x: 180, y: 440, width: 200, height: 300, zIndex: 0, rotate: 2 },
    rotate3dX: 3.6,
    rotate3dY: -5.4,
  },
  {
    id: 'teacher',
    src: '/card-images/employee-bonus-teacher.png',
    alt: 'Teacher with folder',
    isLogo: false,
    index: 3,
    position: { x: 500, y: 448, width: 220, height: 220, zIndex: 1, rotate: -2 },
    rotate3dX: -5,
    rotate3dY: 6,
  },
];

const logoCard = CARDS_RAW.find((c) => c.id === 'logo');
const logoCenterX = logoCard.position.x + logoCard.position.width / 2;
const logoCenterY = logoCard.position.y + logoCard.position.height / 2;
const offsetX = YELLOW_CENTER_X - logoCenterX;
const offsetY = YELLOW_CENTER_Y - logoCenterY;

// Logo final bounds (after offset) – photo cards will overlap these edges
const logoLeft = logoCard.position.x + offsetX;
const logoRight = logoLeft + logoCard.position.width;
const logoTop = logoCard.position.y + offsetY;
const logoBottom = logoTop + logoCard.position.height;

const CARDS = CARDS_RAW.map((card) => {
  const isLogo = card.id === 'logo';
  let position = { ...card.position };

  if (!isLogo) {
    let w = Math.round(position.width * SCALE_PHOTOS * PHOTO_SIZE_REDUCE);
    let h = Math.round(position.height * SCALE_PHOTOS * PHOTO_SIZE_REDUCE);
    if (card.id === 'warehouse') {
      w = Math.round(w * 0.85);
      h = Math.round(h * 0.85);
    } else if (card.id === 'teacher') {
      w = 220;
      h = 220;
    }
    position = { ...position, width: w, height: h };
    let finalX, finalY;
    if (card.id === 'warehouse') {
      finalX = YELLOW_CENTER_X - w / 2;
      finalY = logoTop - h + LOGO_OVERLAP - 20;
    } else if (card.id === 'manager') {
      finalX = logoLeft - w + LOGO_OVERLAP;
      finalY = YELLOW_CENTER_Y - h / 2 + 140;
    } else {
      finalX = logoRight - LOGO_OVERLAP;
      finalY = YELLOW_CENTER_Y - h / 2 + 128;
    }
    position.x = finalX - offsetX;
    position.y = finalY - offsetY;
    if (card.id === 'teacher') position.x -= 10;
  }

  return {
    ...card,
    position: {
      ...position,
      x: Math.round(position.x + offsetX),
      y: Math.round(position.y + offsetY),
    },
  };
});

export default function CollageContainer() {
  const reduceMotion = useReducedMotion();
  // #region agent log
  useEffect(() => {
    LOG('CollageContainer mounted', { reduceMotion, firstCardId: CARDS[0]?.id, firstCardRotate3dX: CARDS[0]?.rotate3dX, firstCardRotate3dY: CARDS[0]?.rotate3dY, animateKeys: reduceMotion ? [] : ['left','top','x','y','scale','opacity','rotate'] }, 'H5,H3,H1');
  }, [reduceMotion]);
  // #endregion

  return (
    <div
      className="collage-scene"
      style={{
        minHeight: '100vh',
        background: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        className="collage-frame"
        style={{
          position: 'relative',
          width: FRAME_WIDTH,
          height: FRAME_HEIGHT,
          flexShrink: 0,
          overflow: 'visible',
          perspective: '400px',
          perspectiveOrigin: '50% 50%',
        }}
      >
        {/* Yellow container: 690×512 – pushed back in z-space; optical scale so it appears 690×512 */}
        <div
          style={{
            position: 'absolute',
            left: YELLOW_LEFT,
            top: YELLOW_TOP,
            width: YELLOW_WIDTH,
            height: YELLOW_HEIGHT,
            borderRadius: YELLOW_RADIUS,
            background: '#FFE600',
            pointerEvents: 'none',
            transformOrigin: '50% 50%',
            transform: 'translateZ(-40px) scale(1.111)',
          }}
        />
        {CARDS.map((card) => {
          const { position } = card;
          const cardTranslateZ = card.id === 'manager' || card.id === 'warehouse' ? 5 : 40;
          const cardScale = card.id === 'warehouse' ? 1.1 : 1;
          const fromCenter = reduceMotion
            ? {}
            : {
                initial: {
                  left: YELLOW_CENTER_X,
                  top: YELLOW_CENTER_Y,
                  x: '-50%',
                  y: '-50%',
                  scale: 0,
                  opacity: 0,
                  rotate: position.rotate ?? 0,
                  translateZ: cardTranslateZ,
                },
                animate: {
                  left: position.x,
                  top: position.y,
                  x: 0,
                  y: 0,
                  scale: cardScale,
                  opacity: 1,
                  rotate: position.rotate ?? 0,
                  translateZ: cardTranslateZ,
                },
                transition: {
                  duration: DURATION_MS,
                  ease: EASE,
                  delay: card.index * STAGGER_DELAY,
                },
              };
          return (
            <motion.div
              key={card.id}
              style={{
                position: 'absolute',
                left: reduceMotion ? position.x : YELLOW_CENTER_X,
                top: reduceMotion ? position.y : YELLOW_CENTER_Y,
                width: position.width,
                height: position.height,
                zIndex: position.zIndex,
                transformOrigin: 'center center',
                transformStyle: 'preserve-3d',
                ...(reduceMotion ? { rotate: position.rotate ?? 0, translateZ: cardTranslateZ, scale: cardScale } : {}),
              }}
              {...fromCenter}
            >
              <AnimatedCard
                src={card.src}
                alt={card.alt}
                index={card.index}
                isLogo={card.isLogo}
                reduceMotion={!!reduceMotion}
                clipFrame={!!card.clipFrame}
                objectPosition={card.objectPosition ?? 'center'}
                imageScaleY={card.imageScaleY ?? 1}
                rotate3dX={card.rotate3dX ?? 0}
                rotate3dY={card.rotate3dY ?? 0}
                style={{
                  width: position.width,
                  height: position.height,
                  boxShadow: '0 12px 40px rgba(0,0,0,0.12)',
                }}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

