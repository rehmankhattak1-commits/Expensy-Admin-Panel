import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Category } from '../../types';
import { ChevronDown, Search, Check, Tag, Plus, X, Globe } from 'lucide-react';

interface CategorySelectProps {
  id?: string;
  categories: Category[];
  value: string;
  onChange: (categoryId: string) => void;
  onCreateCategory?: (name: string) => void;
  placeholder?: string;
}

export const CategorySelect: React.FC<CategorySelectProps> = ({
  id,
  categories,
  value,
  onChange,
  onCreateCategory,
  placeholder = 'Select a category...'
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      setQuery('');
    }
  }, [open]);

  const selectedCategory = useMemo(
    () => categories.find(c => c.id === value) || categories[0],
    [categories, value]
  );

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      c =>
        c.name.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
    );
  }, [categories, query]);

  const trimmedQuery = query.trim();
  const exactMatchExists = useMemo(
    () =>
      trimmedQuery.length > 0 &&
      categories.some(c => c.name.trim().toLowerCase() === trimmedQuery.toLowerCase()),
    [categories, trimmedQuery]
  );

  return (
    <div ref={wrapperRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white hover:border-slate-300 focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none flex items-center justify-between gap-2 text-left cursor-pointer"
      >
        <span className="flex items-center gap-2 min-w-0">
          <Tag className="w-4 h-4 text-[#2563EB] shrink-0" />
          <span className="truncate font-medium text-slate-900">
            {selectedCategory ? selectedCategory.name : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
          {/* Search Input Header */}
          <div className="p-2.5 border-b border-slate-100 bg-slate-50/80">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                id={`${id || 'category'}-search`}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search category..."
                className="w-full pl-9 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-900 focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="mt-1.5 px-1 text-[11px] text-slate-500">
              Showing {filteredCategories.length} of {categories.length} categories
            </div>
          </div>

          {/* Options List */}
          <ul
            role="listbox"
            aria-label="Categories"
            className="max-h-60 overflow-y-auto divide-y divide-slate-50"
          >
            {filteredCategories.length === 0 ? (
              <li className="p-4 text-center space-y-2">
                <p className="text-xs text-slate-500">
                  No category found matching &ldquo;{trimmedQuery}&rdquo;.
                </p>
                {onCreateCategory && trimmedQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      onCreateCategory(trimmedQuery);
                      setOpen(false);
                    }}
                    className="px-3.5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Create &ldquo;{trimmedQuery}&rdquo;
                  </button>
                )}
              </li>
            ) : (
              filteredCategories.map(cat => {
                const isSelected = selectedCategory?.id === cat.id;
                return (
                  <li key={cat.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(cat.id);
                        setOpen(false);
                      }}
                      className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                        isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Tag
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isSelected ? 'text-[#2563EB]' : 'text-slate-400'
                          }`}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {cat.name}
                          </div>
                          {cat.merchantId === 'global' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                              <Globe className="w-2.5 h-2.5" />
                              Global
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500">Custom</span>
                          )}
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#2563EB] shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}

            {onCreateCategory && trimmedQuery && !exactMatchExists && filteredCategories.length > 0 && (
              <li className="p-2 bg-slate-50/70">
                <button
                  type="button"
                  onClick={() => {
                    onCreateCategory(trimmedQuery);
                    setOpen(false);
                  }}
                  className="w-full px-3 py-2 bg-blue-50 hover:bg-blue-100 text-[#2563EB] border border-blue-200 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create &ldquo;{trimmedQuery}&rdquo;
                </button>
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};
