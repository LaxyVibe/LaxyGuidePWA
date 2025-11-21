import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { DisplayItem } from '../types/DisplayItem';
import { DisplayItemService } from '../services/DisplayItemService';
import './DisplayItemList.css';

const DisplayItemList: React.FC = () => {
  const [items, setItems] = useState<DisplayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    const loadItems = async () => {
      try {
        setLoading(true);
        console.log('Starting to load display items...');
        const displayItems = await DisplayItemService.getDisplayItems();
        console.log('Loaded display items:', displayItems);
        setItems(displayItems);
      } catch (err) {
        console.error('Error in loadItems:', err);
        setError('Failed to load display items');
      } finally {
        setLoading(false);
      }
    };

    loadItems();
  }, []);

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', ...Array.from(new Set(items.map(item => item.category)))];

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading display items...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="display-item-list">
      <div className="header">
        <h1>Laxy Guide Collection</h1>
        <p className="subtitle">Discover our museum's fascinating display items</p>
      </div>

      <div className="filters">
        <div className="search-container">
          <input
            type="text"
            placeholder="Search items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="category-filter">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-select"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="no-items">
          <p>No items found matching your criteria.</p>
        </div>
      ) : (
        <div className="items-grid">
          {filteredItems.map(item => (
            <Link key={item.slug} to={`/item/${item.slug}`} className="item-card">
              <div className="item-image">
                {item.images.length > 0 ? (
                  <img
                    src={DisplayItemService.getMediaUrl(item.images[0])}
                    alt={item.title}
                    loading="lazy"
                  />
                ) : (
                  <div className="no-image">📷</div>
                )}
              </div>
              
              <div className="item-content">
                <h3 className="item-title">{item.title}</h3>
                <p className="item-year">{item.year}</p>
                <p className="item-location">{item.location}</p>
                
                <div className="item-tags">
                  {item.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                  {item.tags.length > 3 && <span className="tag more">+{item.tags.length - 3}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default DisplayItemList;
