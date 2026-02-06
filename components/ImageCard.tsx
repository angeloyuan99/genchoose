
import React from 'react';
import { ImageOption } from '../types';

interface ImageCardProps {
  image: ImageOption;
  onSelect: () => void;
  disabled?: boolean;
}

export const ImageCard: React.FC<ImageCardProps> = ({ image, onSelect, disabled }) => {
  return (
    <button
      onClick={onSelect}
      disabled={disabled}
      className={`group relative w-full aspect-[3/4] overflow-hidden rounded-lg transition-all duration-700 ease-in-out ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
    >
      <img
        src={image.url}
        alt="Aesthetic Choice"
        className="w-full h-full object-cover grayscale-[0.2] transition-all duration-1000 group-hover:grayscale-0 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-8 text-left">
        <p className="text-xs font-light tracking-wide text-slate-200 line-clamp-2 italic">
          "{image.prompt}"
        </p>
        <span className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-400">
          Capture Preference
        </span>
      </div>
      <div className="absolute inset-0 border border-white/5 group-hover:border-emerald-500/20 transition-all duration-500"></div>
    </button>
  );
};
