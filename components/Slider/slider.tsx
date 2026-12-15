import Slider from 'react-slick';
import React, { useEffect, useState, useRef, JSX } from 'react';
import { useMediaQuery } from 'react-responsive';

interface ISlider {
  children: React.ReactNode[];
}

const PAUSED_TRACK_CSS = `
[data-test='venue-slider'][data-paused='true'] .slick-track {
  transition: none !important;
  transform: var(--paused-transform) !important;
}
`;

function ReactSlider({ children }: ISlider): JSX.Element {
  const isMobile = useMediaQuery({ maxWidth: '260px' });
  const [slides, setSlides] = useState<number>(1);

  useEffect(() => {
    if (isMobile) {
      setSlides(1);
    }
  }, [isMobile]);

  const slider = useRef<Slider>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const isHoveredRef = useRef<boolean>(false);
  const isFocusedRef = useRef<boolean>(false);

  const getTrackElement = (): HTMLElement | null =>
    containerRef.current?.querySelector('.slick-track') ?? null;

  const pauseCarousel = () => {
    const container = containerRef.current;
    const track = getTrackElement();
    if (container && track && !container.hasAttribute('data-paused')) {
      // react-slick's pauseOnHover only stops the next timer; freeze the active 10s CSS transform via an override attribute so React's own inline trackStyle stays intact.
      const computedTransform = window.getComputedStyle(track).transform;
      if (computedTransform && computedTransform !== 'none') {
        container.style.setProperty('--paused-transform', computedTransform);
        container.setAttribute('data-paused', 'true');
      }
    }
    slider.current?.slickPause();
  };

  const resumeCarousel = () => {
    const container = containerRef.current;
    if (container) {
      container.removeAttribute('data-paused');
      container.style.removeProperty('--paused-transform');
    }
    slider.current?.slickPlay();
  };

  const handleMouseEnter = () => {
    isHoveredRef.current = true;
    pauseCarousel();
  };

  const handleMouseLeave = () => {
    isHoveredRef.current = false;
    if (!isFocusedRef.current) {
      resumeCarousel();
    }
  };

  const handleFocusCapture = () => {
    isFocusedRef.current = true;
    pauseCarousel();
  };

  const handleBlurCapture = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      isFocusedRef.current = false;
      if (!isHoveredRef.current) {
        resumeCarousel();
      }
    }
  };

  const settings = {
    slidesToScroll: slides,
    infinite: true,
    autoplay: true,
    speed: 10000,
    autoplaySpeed: 0,
    centerMode: true,
    cssEase: 'linear',
    variableWidth: !isMobile,
    arrows: false,
    pauseOnHover: true,
    pauseOnFocus: true,
  };

  return (
    <>
      {children.length > 4 || isMobile ? (
        <div
          ref={containerRef}
          data-test="venue-slider"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocusCapture={handleFocusCapture}
          onBlurCapture={handleBlurCapture}
        >
          <style>{PAUSED_TRACK_CSS}</style>
          <Slider ref={slider} {...settings}>
            {children}
          </Slider>
        </div>
      ) : (
        <div className="flex m-2 justify-center">{children}</div>
      )}
    </>
  );
}

export default ReactSlider;
