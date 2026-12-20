export default {
  images: {
    // Keep resized images for 31 days. Each re-resize counts against the Vercel
    // transformation quota. Give a replaced image a new filename.
    minimumCacheTTL: 2_678_400,
  },
};
