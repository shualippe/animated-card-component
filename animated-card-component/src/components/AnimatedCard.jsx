import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

// #region agent log
const LOG = (msg, data, hypothesisId) => fetch('http://127.0.0.1:7242/ingest/3ffaa692-9ca8-4e74-9319-4ba64d243499', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: 'AnimatedCard.jsx', message: msg, data: { ...data, hypothesisId }, timestamp: Date.now(), sessionId: 'debug-session' }) }).catch(() => {});
// #endregion

const ease = [0.22, 1, 0.36, 1];

const CARD_CLIP_RADIUS = '40px'; // clipping mask border radius (60% smoothing applied via radius)

export default function AnimatedCard({
  src,
  alt = '',
  index = 0,
  isLogo = false,
  reduceMotion = false,
  clipFrame = false,
  objectPosition = 'center',
  imageScaleY = 1,
  borderRadius = CARD_CLIP_RADIUS,
  rotate3dX = 0,
  rotate3dY = 0,
  className = '',
  style = {},
}) {
  const floatDuration = 2.5 + index * 0.35;
  const floatY = -4 - index * 0.5;
  const floatRotate = 0.3 + index * 0.15;
  const cardInnerRef = useRef(null);

  // #region agent log
  useEffect(() => {
    LOG('AnimatedCard mount', { index, id: alt?.slice(0, 12), reduceMotion, rotate3dX, rotate3dY, floatY, floatRotate, floatDuration, hasFloatKeyframes: !reduceMotion }, 'H2,H3,H5');
  }, [index, alt, reduceMotion, rotate3dX, rotate3dY, floatY, floatRotate, floatDuration]);
  useEffect(() => {
    LOG('card-outer style', { overflow: 'hidden', transformStyle: 'preserve-3d', tiltOnOuter: true }, 'H4');
  }, []);
  useEffect(() => {
    const t = setTimeout(() => {
      const el = cardInnerRef.current;
      if (!el) return;
      const cs = getComputedStyle(el);
      const parent = el.parentElement;
      const parentCs = parent ? getComputedStyle(parent) : null;
      LOG('card-outer computed after 2s', {
        index,
        transform: cs.transform,
        transformStyle: cs.transformStyle,
        parentTransformStyle: parentCs?.transformStyle ?? null,
        parentTransform: parentCs?.transform ?? null,
      }, 'H8,H9,H10');
    }, 2000);
    return () => clearTimeout(t);
  }, [index]);
  // #endregion

  const buildInDelay = 0.15 + index * 0.05;

  return (
    <motion.div
      ref={cardInnerRef}
      className={`card-outer ${className}`}
      style={{
        ...style,
        overflow: 'hidden',
        borderRadius,
        transformStyle: 'preserve-3d',
        transformOrigin: 'center center',
      }}
      initial={
        reduceMotion
          ? false
          : {
              rotateX: -12,
              rotateY: 5,
              translateZ: -40,
              opacity: 0,
            }
      }
      animate={
        reduceMotion
          ? { scale: 1, opacity: 1, rotateX: rotate3dX, rotateY: rotate3dY }
          : {
              scale: 1,
              opacity: 1,
              rotateX: rotate3dX,
              rotateY: rotate3dY,
              translateZ: 0,
              y: [0, floatY, 0],
              rotate: [0, floatRotate, 0],
            }
      }
      transition={
        reduceMotion
          ? undefined
          : {
              scale: { duration: 0 },
              rotateX: { duration: 0.6, delay: buildInDelay, ease },
              rotateY: { duration: 0.6, delay: buildInDelay, ease },
              translateZ: { duration: 0.6, delay: buildInDelay, ease },
              opacity: { duration: 0.6, delay: buildInDelay, ease },
              y: {
                duration: floatDuration,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              },
              rotate: {
                duration: floatDuration,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              },
            }
      }
    >
      <div className="card-inner" style={{ height: '100%' }}>
        <div className="card-content" style={{ height: '100%', width: '100%' }}>
          <img
            src={src}
            alt={alt}
            loading="lazy"
            draggable={false}
            style={{
              width: '100%',
              height: imageScaleY > 1 ? `${imageScaleY * 100}%` : '100%',
              objectFit: 'cover',
              objectPosition,
              display: 'block',
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}
