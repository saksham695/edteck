import React, { useState, useEffect } from 'react';
import './ProgressBar.css';

interface ProgressBarProps {
  percentage: number;
  height?: number;
  showLabel?: boolean;
  color?: string;
}

export function ProgressBar({
  percentage,
  height = 8,
  showLabel = false,
  color,
}: ProgressBarProps) {
  const [displayPercentage, setDisplayPercentage] = useState(0);
  const clampedPercentage = Math.min(100, Math.max(0, percentage));
  const isComplete = clampedPercentage >= 100;

  useEffect(() => {
    setDisplayPercentage(0);
    const id = setTimeout(() => setDisplayPercentage(clampedPercentage), 50);
    return () => clearTimeout(id);
  }, [clampedPercentage]);

  return (
    <div
      className="progress-bar"
      style={
        {
          '--progress-height': `${height}px`,
          '--progress-color': color,
        } as React.CSSProperties
      }
    >
      {showLabel && (
        <div className="progress-bar-label">
          <span>Progress</span>
          <span
            className={`progress-bar-percentage ${isComplete ? 'complete' : ''}`}
          >
            {Math.round(displayPercentage)}%
          </span>
        </div>
      )}
      <div className="progress-bar-track">
        <div
          className={`progress-bar-fill ${isComplete ? 'complete' : ''}`}
          style={{ width: `${displayPercentage}%` }}
        />
      </div>
    </div>
  );
}
