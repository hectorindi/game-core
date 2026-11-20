// globals.d.ts

export {};

declare global {
  interface Window {
    // Add custom properties you want tied to the window object
    gameCoreInstance?: any;
    
    // Example for vendor-prefixed properties like webkitAudioContext
    webkitAudioContext?: typeof AudioContext;
  }
}