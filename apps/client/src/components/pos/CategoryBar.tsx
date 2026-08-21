import React from 'react';
import { Layers, UtensilsCrossed } from 'lucide-react';
import type { CategoryItem } from '../../api/categories.api';

interface CategoryBarProps {
  categories: CategoryItem[];
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
  totalMenuCount?: number;
}

export const CategoryBar: React.FC<CategoryBarProps> = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  totalMenuCount = 0,
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-slate-200">
      {/* All Categories Button */}
      <button
        onClick={() => onSelectCategory('all')}
        className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
          selectedCategoryId === 'all'
            ? 'bg-blue-600 text-white shadow-xs'
            : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
        }`}
      >
        <Layers className="w-3.5 h-3.5" />
        <span>All Categories</span>
        <span
          className={`px-1.5 py-0.2 rounded-md text-[10px] ${
            selectedCategoryId === 'all' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'
          }`}
        >
          {totalMenuCount}
        </span>
      </button>

      {/* Category Pills */}
      {categories.map((cat) => {
        const id = cat._id || cat.id || '';
        const isSelected = selectedCategoryId === id;

        return (
          <button
            key={id}
            onClick={() => onSelectCategory(id)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              isSelected
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <UtensilsCrossed className="w-3.5 h-3.5" />
            <span>{cat.name}</span>
            {cat.menuCount !== undefined && (
              <span
                className={`px-1.5 py-0.2 rounded-md text-[10px] ${
                  isSelected ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {cat.menuCount}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
