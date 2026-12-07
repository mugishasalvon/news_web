import { useState, useRef, useEffect } from 'react';

const ThumbnailCropper = ({
  imageUrl,
  positionX = 50,
  positionY = 50,
  onPositionChange,
  aspectRatio = 16 / 9,
  viewportSize = { width: 400, height: 225 },
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialPos, setInitialPos] = useState({ x: positionX, y: positionY });
  const imageRef = useRef(null);
  const viewportRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    if (imgRef.current) {
      imgRef.current.style.objectPosition = `${positionX}% ${positionY}%`;
    }
  }, [positionX, positionY]);

  const handleMouseDown = (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    setIsDragging(true);
    setDragStart({ x: event.clientX, y: event.clientY });
    setInitialPos({ x: positionX, y: positionY });
    document.body.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
  };

  const handleMouseMove = (event) => {
    if (!isDragging || !imgRef.current || !viewportRef.current) return;

    const viewport = viewportRef.current;
    const img = imgRef.current;

    const viewportRect = viewport.getBoundingClientRect();
    const imgRect = img.getBoundingClientRect();

    const scaleX = img.naturalWidth / imgRect.width;
    const scaleY = img.naturalHeight / imgRect.height;

    const deltaX = (event.clientX - dragStart.x) * scaleX;
    const deltaY = (event.clientY - dragStart.y) * scaleY;

    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;
    const viewportWidth = viewportRect.width;
    const viewportHeight = viewportRect.height;

    const maxPanX = Math.max(0, (imgWidth - viewportWidth) / 2);
    const maxPanY = Math.max(0, (imgHeight - viewportHeight) / 2);

    let newX = initialPos.x - (deltaX / imgWidth) * 100;
    let newY = initialPos.y - (deltaY / imgHeight) * 100;

    newX = Math.max(0, Math.min(100, newX));
    newY = Math.max(0, Math.min(100, newY));

    img.style.objectPosition = `${newX}% ${newY}%`;
    onPositionChange({ x: Math.round(newX), y: Math.round(newY) });
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  };

  const handleWheel = (event) => {
    if (!imgRef.current) return;
    event.preventDefault();

    const viewport = viewportRef.current;
    if (!viewport) return;

    const viewportRect = viewport.getBoundingClientRect();
    const img = imgRef.current;
    const imgRect = img.getBoundingClientRect();

    const scaleX = img.naturalWidth / imgRect.width;
    const scaleY = img.naturalHeight / imgRect.height;

    const deltaX = event.deltaX * scaleX;
    const deltaY = event.deltaY * scaleY;

    const imgWidth = img.naturalWidth;
    const imgHeight = img.naturalHeight;

    let newX = positionX - (deltaX / imgWidth) * 100;
    let newY = positionY - (deltaY / imgHeight) * 100;

    newX = Math.max(0, Math.min(100, newX));
    newY = Math.max(0, Math.min(100, newY));

    img.style.objectPosition = `${newX}% ${newY}%`;
    onPositionChange({ x: Math.round(newX), y: Math.round(newY) });
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragStart, initialPos, positionX, positionY]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      viewport.removeEventListener('wheel', handleWheel);
    };
  }, [handleWheel]);

  const handleKeyDown = (event) => {
    if (!imgRef.current) return;

    const step = event.shiftKey ? 10 : 1;
    let newX = positionX;
    let newY = positionY;

    switch (event.key) {
      case 'ArrowLeft':
        newX = Math.max(0, positionX - step);
        break;
      case 'ArrowRight':
        newX = Math.min(100, positionX + step);
        break;
      case 'ArrowUp':
        newY = Math.max(0, positionY - step);
        break;
      case 'ArrowDown':
        newY = Math.min(100, positionY + step);
        break;
      default:
        return;
    }

    event.preventDefault();
    imgRef.current.style.objectPosition = `${newX}% ${newY}%`;
    onPositionChange({ x: Math.round(newX), y: Math.round(newY) });
  };

  return (
    <div
      ref={viewportRef}
      className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-100"
      style={{
        width: viewportSize.width,
        height: viewportSize.height,
        aspectRatio,
      }}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      role="application"
      aria-label="Thumbnail cropper. Drag to pan, use arrow keys to adjust, scroll wheel to pan."
    >
      <img
        ref={imgRef}
        src={imageUrl}
        alt=""
        className="w-full h-full object-cover transition-all duration-75"
        style={{ objectPosition: `${positionX}% ${positionY}%` }}
        onMouseDown={handleMouseDown}
        onLoad={() => {
          imgRef.current.style.objectPosition = `${positionX}% ${positionY}%`;
        }}
      />
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-white/50" />
        <div className="absolute top-1/2 left-0 right-0 h-px -translate-y-1/2 bg-white/50" />
        <div className="absolute left-1/3 top-0 bottom-0 w-px -translate-x-1/3 bg-white/30" />
        <div className="absolute left-2/3 top-0 bottom-0 w-px -translate-x-2/3 bg-white/30" />
        <div className="absolute top-1/3 left-0 right-0 h-px -translate-y-1/3 bg-white/30" />
        <div className="absolute top-2/3 left-0 right-0 h-px -translate-y-2/3 bg-white/30" />
      </div>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-2 left-2 text-[10px] text-white/80">
          Drag to pan • Scroll to adjust • Arrow keys for fine control
        </div>
      </div>
      <div
        className="absolute inset-0 border-4 border-brand-500/50 pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
};

export default ThumbnailCropper;