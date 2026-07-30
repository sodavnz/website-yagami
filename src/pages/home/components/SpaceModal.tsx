import { useState, useEffect } from 'react';

interface SpaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: Array<{
    id: number;
    image_url: string;
    title: string;
    description: string;
  }>;
}

type ViewMode = 'grid' | 'fullscreen';

export default function SpaceModal({ isOpen, onClose, images }: SpaceModalProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      setViewMode('grid');
      setCurrentIndex(0);
      setIsZoomed(false);
      setPosition({ x: 0, y: 0 });
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleImageClick = (index: number) => {
    setCurrentIndex(index);
    setViewMode('fullscreen');
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    setIsZoomed(false);
    setPosition({ x: 0, y: 0 });
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    setIsZoomed(false);
    setPosition({ x: 0, y: 0 });
  };

  const handleZoomToggle = () => {
    if (isZoomed) {
      setIsZoomed(false);
      setPosition({ x: 0, y: 0 });
    } else {
      setIsZoomed(true);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isZoomed) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && isZoomed) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isZoomed && e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging && isZoomed && e.touches.length === 1) {
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm">
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent p-6">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-white">
              {viewMode === 'grid' ? 'Album Không Gian' : images[currentIndex]?.title}
            </h2>
            {viewMode === 'fullscreen' && (
              <span className="text-white/60 text-sm">
                {currentIndex + 1} / {images.length}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            {viewMode === 'fullscreen' && (
              <>
                <button
                  onClick={() => setViewMode('grid')}
                  className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
                  title="Xem dạng lưới"
                >
                  <i className="ri-grid-line text-white text-xl"></i>
                </button>
                <button
                  onClick={handleZoomToggle}
                  className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
                  title={isZoomed ? 'Thu nhỏ' : 'Phóng to'}
                >
                  <i className={`${isZoomed ? 'ri-zoom-out-line' : 'ri-zoom-in-line'} text-white text-xl`}></i>
                </button>
              </>
            )}
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center bg-[#E84118] hover:bg-[#FF6B35] rounded-lg transition-colors cursor-pointer"
            >
              <i className="ri-close-line text-white text-2xl"></i>
            </button>
          </div>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="w-full h-full overflow-y-auto pt-24 pb-8 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((image, index) => (
                <div
                  key={image.id}
                  onClick={() => handleImageClick(index)}
                  className="group relative aspect-square rounded-xl overflow-hidden cursor-pointer transform hover:scale-105 transition-all duration-300"
                >
                  <img
                    src={image.image_url}
                    alt={image.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h3 className="text-white font-semibold text-sm mb-1">{image.title}</h3>
                      <p className="text-white/80 text-xs line-clamp-2">{image.description}</p>
                    </div>
                  </div>
                  <div className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <i className="ri-eye-line text-white text-sm"></i>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen View */}
      {viewMode === 'fullscreen' && (
        <div className="w-full h-full flex flex-col">
          {/* Main Image */}
          <div 
            className="flex-1 flex items-center justify-center relative overflow-hidden"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={images[currentIndex]?.image_url}
              alt={images[currentIndex]?.title}
              className={`max-w-full max-h-full object-contain transition-transform duration-300 ${
                isZoomed ? 'scale-200 cursor-move' : 'cursor-zoom-in'
              }`}
              style={
                isZoomed
                  ? {
                      transform: `scale(2) translate(${position.x / 2}px, ${position.y / 2}px)`,
                    }
                  : undefined
              }
              onClick={!isZoomed ? handleZoomToggle : undefined}
            />

            {/* Navigation Arrows */}
            {!isZoomed && (
              <>
                <button
                  onClick={handlePrevious}
                  className="absolute left-6 w-12 h-12 flex items-center justify-center bg-black/50 hover:bg-black/70 rounded-full transition-colors cursor-pointer"
                >
                  <i className="ri-arrow-left-s-line text-white text-2xl"></i>
                </button>
                <button
                  onClick={handleNext}
                  className="absolute right-6 w-12 h-12 flex items-center justify-center bg-black/50 hover:bg-black/70 rounded-full transition-colors cursor-pointer"
                >
                  <i className="ri-arrow-right-s-line text-white text-2xl"></i>
                </button>
              </>
            )}

            {/* Image Info */}
            {!isZoomed && (
              <div className="absolute bottom-6 left-6 right-6 bg-black/60 backdrop-blur-sm rounded-xl p-4">
                <h3 className="text-white font-semibold text-lg mb-1">
                  {images[currentIndex]?.title}
                </h3>
                <p className="text-white/80 text-sm">
                  {images[currentIndex]?.description}
                </p>
              </div>
            )}

            {/* Zoom Instructions */}
            {isZoomed && (
              <div className="absolute top-24 left-1/2 transform -translate-x-1/2 bg-black/70 backdrop-blur-sm rounded-full px-4 py-2">
                <p className="text-white/90 text-sm whitespace-nowrap">
                  <i className="ri-drag-move-line mr-2"></i>
                  Kéo để di chuyển ảnh
                </p>
              </div>
            )}
          </div>

          {/* Thumbnail Navigation */}
          {!isZoomed && (
            <div className="bg-gradient-to-t from-black/80 to-transparent pt-6 pb-8 px-6">
              <div className="max-w-7xl mx-auto">
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {images.map((image, index) => (
                    <button
                      key={image.id}
                      onClick={() => setCurrentIndex(index)}
                      className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        index === currentIndex
                          ? 'border-[#E84118] scale-110'
                          : 'border-white/20 hover:border-white/40'
                      }`}
                    >
                      <img
                        src={image.image_url}
                        alt={image.title}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      {viewMode === 'grid' && (
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-black/70 backdrop-blur-sm rounded-full px-6 py-3">
          <p className="text-white/90 text-sm whitespace-nowrap">
            <i className="ri-information-line mr-2"></i>
            Nhấn vào ảnh để xem toàn màn hình
          </p>
        </div>
      )}

      {viewMode === 'fullscreen' && !isZoomed && (
        <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 bg-black/70 backdrop-blur-sm rounded-full px-6 py-3">
          <p className="text-white/90 text-sm whitespace-nowrap">
            <i className="ri-arrow-left-right-line mr-2"></i>
            Vuốt hoặc nhấn mũi tên để chuyển ảnh
          </p>
        </div>
      )}
    </div>
  );
}
