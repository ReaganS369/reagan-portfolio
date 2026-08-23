/** @format */

'use client';

import Ribbons from './Ribbons';

export function RibbonsCursor() {
  return (
    <div className="ribbons-overlay" aria-hidden="true">
      <Ribbons
        baseThickness={30}
        colors={['#f58a1f']}
        colorHead="#f58a1f"
        colorTail="#df138a"
        speedMultiplier={0.5}
        maxAge={500}
        enableFade={false}
        enableShaderEffect={true}
      />
    </div>
  );
}
