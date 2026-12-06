import React from 'react';

export default function Footer() {
  return (
    <footer className="h-10 bg-surface-container-lowest border-t border-outline-variant px-4 sm:px-6 flex items-center justify-between shrink-0">
      <span className="font-label-sm text-label-sm text-on-surface-variant opacity-60 truncate">Control Panel v2.4.1 - Industrial Monitor</span>
      <span className="hidden sm:inline font-label-sm text-label-sm text-on-surface-variant opacity-60">Alpha Station Main Bus 0x12F4</span>
    </footer>
  );
}
