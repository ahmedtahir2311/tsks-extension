import { useRef, useState, useEffect, useCallback } from 'react';

interface Position {
  left: number;
  top: number;
}

interface UseDragOptions {
  /** Where to place the element initially, using bottom/right or bottom/left offsets from viewport edges */
  initialPosition:
    | { bottom: number; right: number }
    | { bottom: number; left: number };
  /** CSS selector within the element that acts as the drag handle. If omitted, entire element is draggable. */
  handleSelector?: string;
}

interface UseDragReturn {
  dragRef: React.RefObject<HTMLDivElement | null>;
  style: React.CSSProperties;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export default function useDrag(options: UseDragOptions): UseDragReturn {
  const { initialPosition, handleSelector } = options;
  const dragRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef<Position>({ left: 0, top: 0 });
  const offsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const [pos, setPos] = useState<Position>({ left: 0, top: 0 });
  const [initialized, setInitialized] = useState(false);
  const initializedRef = useRef(false);

  // Compute initial left/top from the bottom/right or bottom/left spec
  const computeInitialPosition = useCallback((): Position => {
    const el = dragRef.current;
    const w = el ? el.offsetWidth : 0;
    const h = el ? el.offsetHeight : 0;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left: number;
    if ('right' in initialPosition) {
      left = vw - w - initialPosition.right;
    } else {
      left = initialPosition.left;
    }
    const top = vh - h - initialPosition.bottom;
    return { left: clamp(left, 0, vw - w), top: clamp(top, 0, vh - h) };
  }, [initialPosition]);

  // Set initial position once element is mounted and has dimensions
  useEffect(() => {
    if (initializedRef.current) return;
    const el = dragRef.current;
    if (!el) return;

    // Use ResizeObserver to wait for the element to have non-zero size
    const observer = new ResizeObserver(() => {
      if (el.offsetWidth > 0 && el.offsetHeight > 0 && !initializedRef.current) {
        initializedRef.current = true;
        const initial = computeInitialPosition();
        posRef.current = initial;
        setPos(initial);
        setInitialized(true);
        observer.disconnect();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [computeInitialPosition]);

  // Clamp on window resize
  useEffect(() => {
    const onResize = () => {
      const el = dragRef.current;
      if (!el) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const clamped: Position = {
        left: clamp(posRef.current.left, 0, window.innerWidth - w),
        top: clamp(posRef.current.top, 0, window.innerHeight - h),
      };
      posRef.current = clamped;
      setPos(clamped);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Pointer event handlers
  useEffect(() => {
    const el = dragRef.current;
    if (!el) return;

    const handleElement = handleSelector
      ? el.querySelector<HTMLElement>(handleSelector)
      : el;
    if (!handleElement) return;

    const onPointerDown = (e: PointerEvent) => {
      // Only respond to primary button (left click / single touch)
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      draggingRef.current = true;
      handleElement.setPointerCapture(e.pointerId);
      offsetRef.current = {
        x: e.clientX - posRef.current.left,
        y: e.clientY - posRef.current.top,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      e.preventDefault();
      e.stopPropagation();

      const newLeft = e.clientX - offsetRef.current.x;
      const newTop = e.clientY - offsetRef.current.y;

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(() => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const clamped: Position = {
          left: clamp(newLeft, 0, window.innerWidth - w),
          top: clamp(newTop, 0, window.innerHeight - h),
        };
        posRef.current = clamped;
        setPos(clamped);
        rafRef.current = null;
      });
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      handleElement.releasePointerCapture(e.pointerId);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    handleElement.addEventListener('pointerdown', onPointerDown);
    handleElement.addEventListener('pointermove', onPointerMove);
    handleElement.addEventListener('pointerup', onPointerUp);

    return () => {
      handleElement.removeEventListener('pointerdown', onPointerDown);
      handleElement.removeEventListener('pointermove', onPointerMove);
      handleElement.removeEventListener('pointerup', onPointerUp);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [handleSelector]);

  const style: React.CSSProperties = {
    position: 'fixed',
    left: `${pos.left}px`,
    top: `${pos.top}px`,
    bottom: 'auto',
    right: 'auto',
    // Hide until initial position is computed to prevent flash at (0,0)
    ...(initialized ? {} : { visibility: 'hidden' as const }),
  };

  return { dragRef, style };
}
