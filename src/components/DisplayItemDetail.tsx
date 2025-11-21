import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { DisplayItem } from '../types/DisplayItem';
import { DisplayItemService } from '../services/DisplayItemService';
import './DisplayItemDetail.css';

const DisplayItemDetail: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<DisplayItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const loadItem = async () => {
      if (!slug) {
        setError('Item not found');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const displayItem = await DisplayItemService.getDisplayItem(slug);
        if (displayItem) {
          setItem(displayItem);
        } else {
          setError('Item not found');
        }
      } catch (err) {
        setError('Failed to load item');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadItem();
  }, [slug]);

  const nextImage = () => {
    if (item && item.images.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % item.images.length);
    }
  };

  const prevImage = () => {
    if (item && item.images.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + item.images.length) % item.images.length);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading item details...</p>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/')}>Back to Collection</button>
      </div>
    );
  }

  return (
    <div className="display-item-detail">
      <div className="detail-header">
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Collection
        </button>
      </div>

      <div className="detail-content">
        <div className="image-section">
          {item.images.length > 0 ? (
            <div className="image-carousel">
              <div className="main-image">
                <img
                  src={DisplayItemService.getMediaUrl(item.images[currentImageIndex])}
                  alt={item.title}
                />
                {item.images.length > 1 && (
                  <>
                    <button className="carousel-btn prev" onClick={prevImage}>‹</button>
                    <button className="carousel-btn next" onClick={nextImage}>›</button>
                  </>
                )}
              </div>
              {item.images.length > 1 && (
                <div className="image-thumbnails">
                  {item.images.map((image, index) => (
                    <button
                      key={index}
                      className={`thumbnail ${index === currentImageIndex ? 'active' : ''}`}
                      onClick={() => setCurrentImageIndex(index)}
                    >
                      <img
                        src={DisplayItemService.getMediaUrl(image)}
                        alt={`${item.title} ${index + 1}`}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="no-image-large">📷</div>
          )}
        </div>

        <div className="info-section">
          <div className="item-header">
            <h1 className="item-title">{item.title}</h1>
            <p className="item-year">{item.year}</p>
          </div>

          <div className="item-meta">
            <div className="meta-item">
              <strong>Category:</strong> {item.category}
            </div>
            <div className="meta-item">
              <strong>Location:</strong> {item.location}
            </div>
            {item.coordinates && (
              <div className="meta-item">
                <strong>Coordinates:</strong> {item.coordinates.lat.toFixed(4)}, {item.coordinates.lng.toFixed(4)}
              </div>
            )}
          </div>

          <div className="item-tags-section">
            <strong>Tags:</strong>
            <div className="tags-container">
              {item.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          </div>

          {item.audio && (
            <div className="audio-section">
              <strong>Audio Guide:</strong>
              <audio controls className="audio-player">
                <source src={DisplayItemService.getMediaUrl(item.audio)} type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            </div>
          )}

          <div className="item-description">
            <h3>Description</h3>
            <div 
              className="description-content"
              dangerouslySetInnerHTML={{ 
                __html: item.content.replace(/\n/g, '<br>') 
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DisplayItemDetail;
