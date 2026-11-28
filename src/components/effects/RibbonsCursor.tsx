/** @format */

'use client';

import Ribbons from './Ribbons';

export function RibbonsCursor() {
  return (
    <div className="ribbons-overlay" aria-hidden="true">
      <Ribbons
        colorHead="#f58a1f"
        colorTail="#df138a"
        thickness={8}
        maxAge={300}
        follow={45}
        pointCount={48}
        enableShaderEffect
        effectAmplitude={2}
      />
    </div>
  );
}
