import React from 'react';

interface XamateLogoProps {
  className?: string;
  size?: number;
}

export const XamateLogo: React.FC<XamateLogoProps> = ({ className = 'w-10 h-10', size }) => {
  const style = size ? { width: size, height: size } : undefined;

  return (
    <img
      src="/assets/xamate-logo.png"
      alt="Xamate"
      className={`${className} shrink-0 rounded-full object-contain select-none`}
      style={style}
      draggable={false}
    />
  );
};
