/** @format */

'use client';

import Ribbons from './Ribbons';

export function RibbonsCursor() {
  return (
    <div className="ribbons-overlay" aria-hidden="true">
      <Ribbons
        baseThickness={8}
        colors={['#f58a1f']}
        colorHead="#f58a1f"
        colorTail="#df138a"
        speedMultiplier={1}
        maxAge={300}
        pointCount={12}
        baseSpring={0.03}
        baseFriction={0.9}
        enableFade={false}
        enableShaderEffect={true}
        effectAmplitude={2}
      />
    </div>
  );
}
