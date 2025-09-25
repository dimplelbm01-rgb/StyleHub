import React from 'react';
import { Link } from 'wouter';
import { Category } from '@shared/schema';

type CategoryCardProps = {
  category: Category;
};

const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  return (
    <div className="relative rounded-lg overflow-hidden shadow-md group">
      <img 
        src={category.image || 'https://placehold.co/400x500/png?text=Category'} 
        alt={category.name} 
        className="w-full h-60 object-cover transition duration-300 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-black bg-opacity-30 flex items-end transition duration-300 group-hover:bg-opacity-50">
        <div className="p-4 w-full">
          <h3 className="text-white font-bold text-xl">{category.name}</h3>
          <Link 
            href={`/category/${category.slug}`} 
            className="text-white text-sm underline mt-1 opacity-0 group-hover:opacity-100 transition duration-300"
          >
            Shop Now
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CategoryCard;
