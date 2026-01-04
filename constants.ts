

export const CHUNK_SIZE = 16;
export const WORLD_HEIGHT = 192; 
export const TEXTURE_SIZE = 16;
export const ATLAS_SIZE = 256; 
export const LOD_SCALE = 4; // 1 LOD chunk = 4x4 standard chunks (64x64 blocks)

// Neighbors for vertical column meshing
export const DIRS = [
  { key: 'right', dir: [1, 0, 0] },
  { key: 'left', dir: [-1, 0, 0] },
  { key: 'top', dir: [0, 1, 0] },
  { key: 'bottom', dir: [0, -1, 0] },
  { key: 'front', dir: [0, 0, 1] },
  { key: 'back', dir: [0, 0, -1] },
];