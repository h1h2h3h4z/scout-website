import { useEffect, useCallback } from 'react';
import { FiChevronLeft, FiChevronRight, FiX } from 'react-icons/fi';
import { uploadUrl } from '../api/axios';

export default function ActivityGallery({
  photos = [],
  title,
  index,
  onIndexChange,
  lightboxOpen,
  onLightboxClose,
  onLightboxOpen,
  expandLabel = 'Full screen',
}) {
  const len = photos.length;

  const go = useCallback(
    (dir) => {
      if (!len) return;
      onIndexChange((index + dir + len) % len);
    },
    [index, len, onIndexChange]
  );

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onLightboxClose();
      if (e.key === 'ArrowLeft') go(1);
      if (e.key === 'ArrowRight') go(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightboxOpen, go, onLightboxClose]);

  if (!len) return null;

  return (
    <>
      <div className="activity-gallery-thumbs">
        {photos.map((p, i) => (
          <button
            key={p}
            type="button"
            className={`activity-gallery-thumb ${i === index ? 'is-active' : ''}`}
            onClick={() => onIndexChange(i)}
            aria-label={`Photo ${i + 1}`}
          >
            <img src={uploadUrl(p)} alt="" />
          </button>
        ))}
        <button
          type="button"
          className="activity-gallery-expand"
          onClick={onLightboxOpen}
        >
          {expandLabel}
        </button>
      </div>

      {lightboxOpen && (
        <div
          className="activity-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={onLightboxClose}
        >
          <button
            type="button"
            className="activity-lightbox__close"
            onClick={onLightboxClose}
            aria-label="Close"
          >
            <FiX size={24} />
          </button>
          {len > 1 && (
            <>
              <button
                type="button"
                className="activity-lightbox__nav activity-lightbox__nav--prev"
                onClick={(e) => {
                  e.stopPropagation();
                  go(-1);
                }}
              >
                <FiChevronRight size={28} />
              </button>
              <button
                type="button"
                className="activity-lightbox__nav activity-lightbox__nav--next"
                onClick={(e) => {
                  e.stopPropagation();
                  go(1);
                }}
              >
                <FiChevronLeft size={28} />
              </button>
            </>
          )}
          <img
            src={uploadUrl(photos[index])}
            alt={title}
            className="activity-lightbox__img"
            onClick={(e) => e.stopPropagation()}
          />
          <span className="activity-lightbox__counter">
            {index + 1} / {len}
          </span>
        </div>
      )}
    </>
  );
}
