import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { HOME_CAROUSEL_SLIDES } from '../../data/homeCarouselSlides.js';
import './HomeCarousel.css';

const DESKTOP_MEDIA_QUERY = '(min-width: 768px)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const AUTO_ADVANCE_MS = 5000;
const SWIPE_THRESHOLD_PX = 40;

export const HomeCarousel: React.FC = () => {
  const totalSlides = HOME_CAROUSEL_SLIDES.length;
  const baseUrl = import.meta.env.BASE_URL.replace(/\/$/, '');

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(DESKTOP_MEDIA_QUERY).matches
      : true
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(REDUCED_MOTION_QUERY).matches
      : false
  );
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocusWithin, setHasFocusWithin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [isInViewport, setIsInViewport] = useState(true);
  const [isManualMode, setIsManualMode] = useState(false);
  const [failedKeys, setFailedKeys] = useState<Record<string, boolean>>({});

  const sectionRef = useRef<HTMLElement>(null);
  const dragStateRef = useRef<{
    pointerId: number | null;
    startX: number;
    startY: number;
    lockedAxis: 'x' | 'y' | null;
  }>({
    pointerId: null,
    startX: 0,
    startY: 0,
    lockedAxis: null,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const desktopMql = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const motionMql = window.matchMedia(REDUCED_MOTION_QUERY);

    const onDesktopChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);

    setIsDesktop(desktopMql.matches);
    setPrefersReducedMotion(motionMql.matches);

    desktopMql.addEventListener('change', onDesktopChange);
    motionMql.addEventListener('change', onMotionChange);
    return () => {
      desktopMql.removeEventListener('change', onDesktopChange);
      motionMql.removeEventListener('change', onMotionChange);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVisibilityChange = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      entries => {
        const entry = entries[0];
        if (entry) setIsInViewport(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goToSlide = useCallback(
    (index: number, manual = true) => {
      const normalized = ((index % totalSlides) + totalSlides) % totalSlides;
      setActiveIndex(normalized);
      if (manual) setIsManualMode(true);
    },
    [totalSlides]
  );

  const goPrev = useCallback(() => {
    setIsManualMode(true);
    setActiveIndex(prev => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goNext = useCallback(
    (manual = true) => {
      if (manual) setIsManualMode(true);
      setActiveIndex(prev => (prev + 1) % totalSlides);
    },
    [totalSlides]
  );

  const isPaused =
    prefersReducedMotion ||
    isHovered ||
    hasFocusWithin ||
    isDragging ||
    isTabHidden ||
    !isInViewport;

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setIsManualMode(false);
      setActiveIndex(prev => (prev + 1) % totalSlides);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, totalSlides]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext(true);
    }
  };

  const resetDrag = () => {
    dragStateRef.current.pointerId = null;
    dragStateRef.current.lockedAxis = null;
    setIsDragging(false);
    setDragOffsetPx(0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lockedAxis: null,
    };
    setIsDragging(true);
    setDragOffsetPx(0);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (!drag.lockedAxis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      drag.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }

    if (drag.lockedAxis === 'y') {
      resetDrag();
      return;
    }

    setDragOffsetPx(dx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (drag.pointerId !== e.pointerId) return;

    const dx = e.clientX - drag.startX;
    const axis = drag.lockedAxis;
    resetDrag();

    if (axis !== 'y' && Math.abs(dx) >= SWIPE_THRESHOLD_PX) {
      if (dx < 0) {
        goNext(true);
      } else {
        goPrev();
      }
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current.pointerId === e.pointerId) {
      resetDrag();
    }
  };

  const handleImageError = (key: string) => {
    setFailedKeys(prev => (prev[key] ? prev : { ...prev, [key]: true }));
  };

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setHasFocusWithin(false);
    }
  };

  const variantKey = isDesktop ? 'desktop' : 'mobile';
  const trackTransform = isDragging && dragOffsetPx !== 0
    ? `translate3d(calc(-${activeIndex * 100}% + ${dragOffsetPx}px), 0, 0)`
    : `translate3d(-${activeIndex * 100}%, 0, 0)`;

  return (
    <section
      ref={sectionRef}
      className="home-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Giới thiệu Solo Leveling"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setHasFocusWithin(true)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      <div className="home-carousel__frame">
        <div
          className="home-carousel__viewport"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <ul
            className={`home-carousel__track${isDragging ? ' is-dragging' : ''}`}
            style={{ transform: trackTransform }}
            aria-live={isPaused || isManualMode ? 'polite' : 'off'}
          >
            {HOME_CAROUSEL_SLIDES.map((slide, index) => {
              const asset = isDesktop ? slide.desktop : slide.mobile;
              const pngSrc = `${baseUrl}${asset.src}`;
              const webpSrc = `${baseUrl}${asset.webpSrc}`;
              const failKey = `${slide.id}:${variantKey}`;
              const isActive = index === activeIndex;
              const isFirst = index === 0;

              return (
                <li
                  key={slide.id}
                  className="home-carousel__slide"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} / ${totalSlides}`}
                  aria-hidden={!isActive}
                >
                  {failedKeys[failKey] ? (
                    <div className="home-carousel__fallback" role="img" aria-label={slide.alt}>
                      {slide.alt}
                    </div>
                  ) : (
                    <picture>
                      <source srcSet={webpSrc} type="image/webp" />
                      <img
                        className="home-carousel__img"
                        src={pngSrc}
                        alt={slide.alt}
                        width={asset.width}
                        height={asset.height}
                        loading={isFirst ? 'eager' : 'lazy'}
                        fetchPriority={isFirst ? 'high' : 'auto'}
                        decoding="async"
                        draggable={false}
                        onError={() => handleImageError(failKey)}
                      />
                    </picture>
                  )}
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            className="home-carousel__nav home-carousel__prev"
            aria-label="Slide trước"
            onClick={goPrev}
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            className="home-carousel__nav home-carousel__next"
            aria-label="Slide sau"
            onClick={() => goNext(true)}
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="home-carousel__dots">
          {HOME_CAROUSEL_SLIDES.map((slide, index) => {
            const isCurrent = index === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                className="home-carousel__dot"
                aria-label={`Đến slide ${index + 1}`}
                aria-current={isCurrent ? 'true' : undefined}
                onClick={() => goToSlide(index, true)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
