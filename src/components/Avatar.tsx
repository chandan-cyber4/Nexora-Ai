import { useState } from 'react';

interface AvatarProps {
  src: string;
  name: string;
  sizeClass?: string;
}

export function Avatar({ src, name, sizeClass = 'w-9 h-9' }: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  if (imgFailed || !src) {
    return (
      <div
        aria-label={name}
        className={`${sizeClass} rounded-full shrink-0 bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container flex items-center justify-center font-label text-label-md font-semibold`}
      >
        {initials || 'AS'}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${sizeClass} rounded-full object-cover shrink-0 border border-light-outline-variant dark:border-dark-outline-variant`}
    />
  );
}
