/**
 * AnnouncementCard Component
 * Card display for announcement with image, category, and formatted date
 * Optimized with React.memo and lazy image loading
 * Requirements: 3.3, 3.9, 3.10, 12.2, 36.1
 */

import React, { memo } from 'react';
import { Calendar, User } from 'lucide-react';
import { formatDateTime } from '../../utils/dateFormatter.js';
import CategoryBadge from './CategoryBadge.jsx';
import LazyImage from '../common/LazyImage.jsx';

const AnnouncementCard = memo(({ announcement, onClick }) => {
  const {
    id,
    title,
    content,
    image_url,
    category,
    author,
    published_at,
    created_at
  } = announcement;

  // Use published_at if available, otherwise created_at
  const displayDate = published_at || created_at;

  // Truncate content for preview (first 150 characters)
  const contentPreview = content.length > 150 
    ? content.substring(0, 150) + '...' 
    : content;

  return (
    <article 
      className="bg-gray-800 rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow cursor-pointer border border-gray-700"
      onClick={() => onClick?.(announcement)}
    >
      {/* Image with optimized lazy loading for performance */}
      {image_url && (
        <LazyImage
          src={image_url}
          alt={title}
          className="w-full h-48 hover:scale-105 transition-transform duration-300"
          placeholderClassName="w-full h-48"
        />
      )}

      {/* Content */}
      <div className="p-6">
        {/* Category Badge */}
        {category && (
          <div className="mb-3">
            <CategoryBadge category={category} size="small" />
          </div>
        )}

        {/* Title */}
        <h3 className="text-xl font-semibold text-white mb-3 hover:text-blue-400 transition-colors">
          {title}
        </h3>

        {/* Content Preview */}
        <p className="text-gray-300 mb-4 line-clamp-3">
          {contentPreview}
        </p>

        {/* Meta Information */}
        <div className="flex items-center gap-4 text-sm text-gray-400">
          {/* Published Date */}
          <div className="flex items-center gap-1">
            <Calendar size={16} />
            <span>{formatDateTime(displayDate)}</span>
          </div>

          {/* Author */}
          {author && (
            <div className="flex items-center gap-1">
              <User size={16} />
              <span>
                {author.first_name && author.last_name 
                  ? `${author.first_name} ${author.last_name}`
                  : author.email}
              </span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
});

AnnouncementCard.displayName = 'AnnouncementCard';

export default AnnouncementCard;
