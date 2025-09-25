'use client';

import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ViewControlsProps {
  onViewChange: (view: 'one' | 'two') => void;
  onFilterChange: (filter: string) => void;
}

export function ViewControls({ onViewChange, onFilterChange }: ViewControlsProps) {
  const [currentView, setCurrentView] = useState<'one' | 'two'>('two');
  const [currentFilter, setCurrentFilter] = useState('All');

  const handleViewChange = (view: 'one' | 'two') => {
    setCurrentView(view);
    onViewChange(view); // Call the parent callback
  };

  const handleFilterChange = (filter: string) => {
    setCurrentFilter(filter);
    onFilterChange(filter); // Call the parent callback
  };

  return (
    <div className="flex justify-between items-center mb-8">
      <div></div> {/* Empty div for spacing */}
      <div className="flex items-center gap-6 text-sm">
        {/* View Options */}
        <div className="flex items-center gap-2">
          <span className="text-neutral-600">View:</span>
          <button 
            className={`transition-all ${
              currentView === 'one' 
                ? 'text-black underline hover:no-underline' 
                : 'text-neutral-500 hover:text-black'
            }`}
            onClick={() => handleViewChange('one')}
          >
            One
          </button>
          <button 
            className={`transition-all ${
              currentView === 'two' 
                ? 'text-black underline hover:no-underline' 
                : 'text-neutral-500 hover:text-black'
            }`}
            onClick={() => handleViewChange('two')}
          >
            Two
          </button>
        </div>
        
        {/* Filter By */}
        <div className="flex items-center gap-2">
          <span className="text-neutral-600">Filter By</span>
          <DropdownMenu>
            <DropdownMenuTrigger className="text-black hover:text-neutral-600 transition-colors flex items-center gap-1">
              {currentFilter}
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 9l-7 7-7-7" />
              </svg>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuItem onClick={() => handleFilterChange('All')}>
                All Products
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilterChange('New Arrivals')}>
                New Arrivals
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilterChange('Best Sellers')}>
                Best Sellers
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFilterChange('Sale Items')}>
                Sale Items
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}
