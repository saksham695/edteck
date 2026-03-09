import React from 'react';
import './StarRating.css';

interface StarRatingProps {
  rating: number;
  totalRatings?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function StarRating({ rating, totalRatings, size = 'md' }: StarRatingProps) {
  const clampedRating = Math.min(5, Math.max(0, rating));
  const fullStars = Math.floor(clampedRating);
  const hasHalfStar = clampedRating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className={`star-rating star-rating-${size}`}>
      <div className="star-rating-stars">
        {Array.from({ length: fullStars }, (_, i) => (
          <span key={`full-${i}`} className="star-rating-star filled" aria-hidden>
            ★
          </span>
        ))}
        {hasHalfStar && (
          <span className="star-rating-star half" aria-hidden>
            <span className="star-rating-half-fill">★</span>
            <span className="star-rating-half-bg">☆</span>
          </span>
        )}
        {Array.from({ length: emptyStars }, (_, i) => (
          <span key={`empty-${i}`} className="star-rating-star empty" aria-hidden>
            ☆
          </span>
        ))}
      </div>
      <span className="star-rating-value">{clampedRating.toFixed(1)}</span>
      {totalRatings !== undefined && (
        <span className="star-rating-count">({totalRatings})</span>
      )}
    </div>
  );
}
