import React, { useState, useEffect, useRef } from 'react';

interface CustomSelectProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  onSelect: (val: string) => void;
  options: string[];
  placeholder?: string;
  id?: string;
}

export default function CustomSelect({
  label,
  value,
  onChange,
  onSelect,
  options,
  placeholder = '',
  id
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter options based on input value
  const filteredOptions = options.filter(option =>
    option.toLowerCase().includes(value.toLowerCase())
  );

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter') {
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < filteredOptions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev > 0 ? prev - 1 : filteredOptions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
          const selectedOption = filteredOptions[highlightedIndex];
          onSelect(selectedOption);
          setIsOpen(false);
        } else if (filteredOptions.length > 0) {
          onSelect(filteredOptions[0]);
          setIsOpen(false);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
      case 'Tab':
        setIsOpen(false);
        break;
    }
  };

  return (
    <div ref={containerRef} className="form-group" style={{ position: 'relative' }}>
      <label className="form-label" htmlFor={id}>{label}</label>
      <input
        type="text"
        id={id}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setIsOpen(true);
          setHighlightedIndex(-1);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="form-input"
        autoComplete="off"
        style={{ width: '100%' }}
      />
      
      {/* Dropdown list */}
      {isOpen && (
        <div style={styles.dropdown}>
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => {
              const isHighlighted = index === highlightedIndex;
              const isSelected = option.toLowerCase() === value.toLowerCase();
              return (
                <div
                  key={option}
                  onClick={() => {
                    onSelect(option);
                    setIsOpen(false);
                  }}
                  onMouseEnter={() => setHighlightedIndex(index)}
                  style={{
                    ...styles.option,
                    ...(isHighlighted ? styles.optionHighlighted : {}),
                    ...(isSelected ? styles.optionSelected : {})
                  }}
                >
                  {option}
                </div>
              );
            })
          ) : (
            <div style={styles.noOptions}>No matches found (type to add)</div>
          )}
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 4px)',
    left: 0,
    right: 0,
    maxHeight: '200px',
    overflowY: 'auto',
    backgroundColor: '#FFFFFF',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    zIndex: 9999,
  },
  option: {
    padding: '0.6rem 1rem',
    fontSize: '0.9rem',
    color: 'var(--text-primary)',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease, color 0.15s ease',
  },
  optionHighlighted: {
    backgroundColor: 'rgba(79, 70, 229, 0.08)',
    color: 'var(--primary)',
  },
  optionSelected: {
    backgroundColor: 'var(--primary)',
    color: '#FFFFFF',
    fontWeight: '600',
  },
  noOptions: {
    padding: '0.6rem 1rem',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
  }
};
