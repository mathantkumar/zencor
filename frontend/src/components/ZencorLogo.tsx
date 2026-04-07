'use client';

import React from 'react';

export function ZencorLogo({ 
  collapsed = false, 
  className = "" 
}: { 
  collapsed?: boolean, 
  className?: string 
}) {
  return (
    <svg 
      width={collapsed ? "32" : "140"} 
      height="32" 
      viewBox={collapsed ? "0 0 32 32" : "0 0 140 32"} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={`transition-all duration-300 ${className}`}
    >
      {/* New zencor Icon: 4-part rounded quadrant system */}
      <g>
        {/* Top Segment */}
        <path 
          d="M16 13.5L8.5 6C7.5 5 8.5 3 10 3H22C23.5 3 24.5 5 23.5 6L16 13.5Z" 
          fill="currentColor" 
        />
        {/* Bottom Segment */}
        <path 
          d="M16 18.5L23.5 26C24.5 27 23.5 29 22 29H10C8.5 29 7.5 27 8.5 26L16 18.5Z" 
          fill="currentColor" 
        />
        {/* Left Segment */}
        <path 
          d="M13.5 16L6 23.5C5 24.5 3 23.5 3 22V10C3 8.5 5 7.5 6 8.5L13.5 16Z" 
          fill="currentColor" 
        />
        {/* Right Segment */}
        <path 
          d="M18.5 16L26 8.5C27 7.5 29 8.5 29 10V22C29 23.5 27 24.5 26 23.5L18.5 16Z" 
          fill="currentColor" 
        />
      </g>

      {!collapsed && (
        <text 
          x="42" 
          y="24.5" 
          fill="currentColor" 
          style={{ 
            fontFamily: "var(--font-inter), 'Inter', sans-serif", 
            fontWeight: 800, 
            fontSize: '22px', 
            letterSpacing: '-0.04em' 
          }}
        >
          zencor
        </text>
      )}
    </svg>
  );
}
