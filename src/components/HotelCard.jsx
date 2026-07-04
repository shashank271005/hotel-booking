import React from 'react';
import { Star, MapPin, Heart, ArrowRight } from 'lucide-react';

export default function HotelCard({ hotel, isWishlisted, onWishlistToggle, onViewDetails }) {
  // Format price as currency (INR symbol)
  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(parseFloat(hotel.price) || 0);

  // Parse rating
  const rating = parseFloat(hotel.rating) || 0;

  return (
    <article className="hotel-card-item">
      <div className="card-image-wrapper">
        <img 
          src={hotel.thumbnail || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500'} 
          alt={hotel.name} 
          loading="lazy" 
          className="card-thumbnail"
        />
        <button 
          className={`wishlist-card-btn ${isWishlisted ? 'wishlisted' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onWishlistToggle(hotel.id);
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
        {rating >= 4.5 && (
          <span className="featured-badge">Featured</span>
        )}
      </div>

      <div className="card-details">
        <div className="card-header-info">
          <span className="card-location">
            <MapPin size={12} className="location-pin" />
            {hotel.location}
          </span>
          <div className="card-rating-badge">
            <Star size={12} fill="currentColor" className="star-icon" />
            <span>{rating.toFixed(1)}</span>
          </div>
        </div>

        <h3 className="card-title" onClick={onViewDetails}>{hotel.name}</h3>
        
        <p className="card-description">
          {hotel.description ? (
            hotel.description.length > 120 
              ? `${hotel.description.substring(0, 115)}...` 
              : hotel.description
          ) : 'Enjoy a comfortable stay in a premium location with top class amenities.'}
        </p>

        <div className="card-footer-info">
          <div className="price-tag">
            <span className="price-val">{formattedPrice}</span>
            <span className="price-unit">/ night</span>
          </div>
          <button className="view-details-btn" onClick={onViewDetails}>
            <span>Details</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
