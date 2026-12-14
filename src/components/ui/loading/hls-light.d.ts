/** hls.js ships no types for its light build; it is the same API minus
    subtitles, alternate audio and DRM, none of which the intro uses. */
declare module 'hls.js/light' {
  export * from 'hls.js';
  export { default } from 'hls.js';
}
