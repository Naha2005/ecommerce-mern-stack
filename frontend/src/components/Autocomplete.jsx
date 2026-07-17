import React, { useState, useEffect, useRef } from 'react';
import { Search } from 'lucide-react';

const Autocomplete = ({ value, onChange, onSelectSuggestion, API_URL }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const fetchSuggestions = async (val) => {
    if (!val.trim()) {
      setSuggestions([]);
      return;
    }
    try {
      const response = await fetch(`${API_URL}/products/autocomplete?query=${encodeURIComponent(val)}`);
      const data = await response.json();
      if (response.ok) {
        setSuggestions(data.suggestions || []);
      }
    } catch (error) {
      console.error('Failed to load autocomplete suggestions:', error);
    }
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounce API suggestions call
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (value) {
        fetchSuggestions(value);
      } else {
        setSuggestions([]);
      }
    }, 150);

    return () => clearTimeout(delayDebounceFn);
  }, [value]);

  const handleSelect = (item) => {
    onSelectSuggestion(item);
    setShowDropdown(false);
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
      {/* Search Input Box */}
      <div style={{ position: 'relative' }}>
        <Search 
          size={18} 
          color="var(--text-muted)" 
          style={{ 
            position: 'absolute', 
            left: '16px', 
            top: '50%', 
            transform: 'translateY(-50%)',
            pointerEvents: 'none'
          }} 
        />
        <input 
          type="text" 
          placeholder="Search peripherals, brands, or features..." 
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          style={{ paddingLeft: '48px' }}
        />
      </div>

      {/* Autocomplete Suggestions Dropdown */}
      {showDropdown && suggestions.length > 0 && (
        <div 
          className="glass-panel"
          style={{
            position: 'absolute',
            top: 'calc(100% + 8px)',
            left: 0,
            width: '100%',
            zIndex: 10,
            padding: '8px 0',
            maxHeight: '220px',
            overflowY: 'auto',
            border: '1px solid var(--border-glow)',
            boxShadow: '0 8px 32px 0 rgba(124, 77, 255, 0.25)'
          }}
        >
          {suggestions.map((item, idx) => (
            <div
              key={idx}
              onClick={() => handleSelect(item)}
              style={{
                padding: '12px 18px',
                fontSize: '0.9rem',
                cursor: 'pointer',
                color: 'var(--text-primary)',
                transition: 'var(--transition-smooth)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = 'rgba(124, 77, 255, 0.15)';
                e.currentTarget.style.color = 'var(--secondary)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = '';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
            >
              <Search size={14} color="var(--text-muted)" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Autocomplete;
