import React from 'react';
import { ChevronsUpDown } from 'lucide-react';

const SortComponent = ({ field, onSort }) => {
  return (
    <div 
      className="flex items-center cursor-pointer" 
      onClick={onSort}
    >
      <span>{field}</span>
      <ChevronsUpDown className="ml-1 w-4 h-4" />
    </div>
  );
}

export default SortComponent;
