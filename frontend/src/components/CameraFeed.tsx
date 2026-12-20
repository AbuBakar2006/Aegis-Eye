import type { ReactNode } from 'react';

export function CameraFeed({ children }: { children?: ReactNode }) {
  return (
    <div className="camera-feed-placeholder">
      <span>Camera Feed</span>
      {children}
    </div>
  );
}
