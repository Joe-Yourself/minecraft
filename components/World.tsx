
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useThree, useFrame } from '@react-three/fiber';
import { WorldSettings, WorkerResult, ChunkMeshData } from '../types';
import { CHUNK_SIZE, WORLD_HEIGHT } from '../constants';
import { generateTextureAtlas } from '../utils/textures';

interface ChunkObject {
  id: string;
  cx: number;
  cz: number;
  mesh: THREE.Mesh;
}

const WORKER_CODE = `
import { createNoise2D, createNoise3D } from 'https://esm.sh/simplex-noise@^4.0.3';

const BlockType = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, BEDROCK: 4, LOG_OAK: 5, LEAVES_OAK: 6,
  WATER: 7, SAND: 8, COAL_ORE: 9, SNOW: 10, ICE: 11, CACTUS: 12, DEEPSLATE: 24
};

function mulberry32(seed) {
  let t = seed;
  return function() {
    t += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

let noiseContinental, noiseErosion, noiseDetail, noiseCave;
let currentSeed = -1;

function initNoise(seed) {
  if (currentSeed === seed) return;
  currentSeed = seed;
  const rng = mulberry32(seed);
  noiseContinental = createNoise2D(rng);
  noiseErosion = createNoise2D(rng);
  noiseDetail = createNoise2D(rng);
  noiseCave = createNoise3D(rng);
}

function getTerrainHeight(wx, wz, settings) {
  const c = noiseContinental(wx / 400, wz / 400);
  const e = noiseErosion(wx / 200, wz / 200);
  const d = noiseDetail(wx / 50, wz / 50) * 0.2;
  return Math.floor(settings.waterLevel + (c * 30) + (e * 15) + (d * 10));
}

function getBlock(wx, wy, wz, settings, surfaceY) {
  if (wy > surfaceY) return wy <= settings.waterLevel ? BlockType.WATER : BlockType.AIR;
  if (wy === 0) return BlockType.BEDROCK;
  const c = noiseCave(wx / 25, wy / 25, wz / 25);
  if (c > settings.caveThreshold && wy < surfaceY - 5) return BlockType.AIR;
  if (wy === surfaceY) return wy <= settings.waterLevel + 1 ? BlockType.SAND : BlockType.GRASS;
  if (wy > surfaceY - 4) return BlockType.DIRT;
  if (wy < 25) return BlockType.DEEPSLATE;
  return BlockType.STONE;
}

function getUV(block, face) {
  const map = {
    [BlockType.GRASS]: face === 2 ? [1, 0] : face === 3 ? [2, 0] : [1, 1],
    [BlockType.DIRT]: [2, 0],
    [BlockType.STONE]: [3, 0],
    [BlockType.BEDROCK]: [4, 0],
    [BlockType.SAND]: [8, 0],
    [BlockType.WATER]: [7, 0],
    [BlockType.DEEPSLATE]: face === 2 || face === 3 ? [1, 3] : [0, 3],
  };
  return map[block] || [0, 0];
}

self.onmessage = (e) => {
  const { cx, cz, settings } = e.data;
  initNoise(settings.seed);
  const worldX = cx * 16;
  const worldZ = cz * 16;
  const data = new Uint8Array(16 * 192 * 16);
  for (let x = 0; x < 16; x++) {
    for (let z = 0; z < 16; z++) {
      const surfaceY = getTerrainHeight(worldX + x, worldZ + z, settings);
      for (let y = 0; y < 192; y++) {
        data[x + y * 16 + z * 16 * 192] = getBlock(worldX + x, y, worldZ + z, settings, surfaceY);
      }
    }
  }
  const positions = [], normals = [], uvs = [], indices = [];
  let vCount = 0;
  for (let x = 0; x < 16; x++) {
    for (let y = 0; y < 192; y++) {
      for (let z = 0; z < 16; z++) {
        const block = data[x + y * 16 + z * 16 * 192];
        if (block === 0) continue;
        [[1,0,0], [-1,0,0], [0,1,0], [0,-1,0], [0,0,1], [0,0,-1]].forEach((f, fIdx) => {
          const nx = x + f[0], ny = y + f[1], nz = z + f[2];
          let draw = nx < 0 || nx >= 16 || ny < 0 || ny >= 192 || nz < 0 || nz >= 16 || data[nx + ny * 16 + nz * 16 * 192] === 0 || (block !== 7 && data[nx + ny * 16 + nz * 16 * 192] === 7);
          if (draw) {
            const [u, v] = getUV(block, fIdx);
            const s = 16 / 256;
            const uMin = u * s, vMin = 1 - (v + 1) * s, uMax = uMin + s, vMax = vMin + s;
            const verts = fIdx === 0 ? [[1,0,1],[1,0,0],[1,1,0],[1,1,1]] : fIdx === 1 ? [[0,0,0],[0,0,1],[0,1,1],[0,1,0]] : fIdx === 2 ? [[0,1,1],[1,1,1],[1,1,0],[0,1,0]] : fIdx === 3 ? [[0,0,0],[1,0,0],[1,0,1],[0,0,1]] : fIdx === 4 ? [[0,0,1],[1,0,1],[1,1,1],[0,1,1]] : [[1,0,0],[0,0,0],[0,1,0],[1,1,0]];
            verts.forEach(vp => positions.push(x + vp[0], y + vp[1], z + vp[2]));
            [...Array(4)].forEach(() => normals.push(...f));
            uvs.push(uMin, vMin, uMax, vMin, uMax, vMax, uMin, vMax);
            indices.push(vCount, vCount + 1, vCount + 2, vCount, vCount + 2, vCount + 3);
            vCount += 4;
          }
        });
      }
    }
  }
  self.postMessage({ type: 'CHUNK', id: cx + ',' + cz, meshData: { opaque: { positions: new Float32Array(positions), normals: new Float32Array(normals), uvs: new Float32Array(uvs), indices: new Uint32Array(indices) } } });
};
`;

const World: React.FC<{ settings: WorldSettings }> = ({ settings }) => {
  const { scene, camera } = useThree();
  const chunksRef = useRef<Map<string, ChunkObject>>(new Map());
  const workers = useRef<Worker[]>([]);
  const loadingCount = useRef(0);
  
  // Use a Ref for atlas to avoid closure issues in the worker callback
  const atlasRef = useRef<THREE.Texture | null>(null);
  const [atlasLoaded, setAtlasLoaded] = useState(false);

  useEffect(() => {
    // 1. Create a high-contrast placeholder texture immediately
    const placeholderCanvas = document.createElement('canvas');
    placeholderCanvas.width = 2; placeholderCanvas.height = 2;
    const pctx = placeholderCanvas.getContext('2d')!;
    pctx.fillStyle = '#ff00ff'; pctx.fillRect(0,0,1,1); pctx.fillRect(1,1,1,1);
    pctx.fillStyle = '#000000'; pctx.fillRect(1,0,1,1); pctx.fillRect(0,1,1,1);
    const placeholder = new THREE.CanvasTexture(placeholderCanvas);
    placeholder.magFilter = THREE.NearestFilter;
    atlasRef.current = placeholder;

    // 2. Load the actual atlas
    generateTextureAtlas().then(url => {
      const tex = new THREE.TextureLoader().load(url, () => {
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        atlasRef.current = tex;
        setAtlasLoaded(true);
        // Update existing chunks with the new texture
        chunksRef.current.forEach(c => {
          (c.mesh.material as THREE.MeshLambertMaterial).map = tex;
          (c.mesh.material as THREE.MeshLambertMaterial).needsUpdate = true;
        });
      });
    });

    const workerCount = Math.min(navigator.hardwareConcurrency || 4, 4);
    const blob = new Blob([WORKER_CODE], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    
    for (let i = 0; i < workerCount; i++) {
      const w = new Worker(workerUrl, { type: 'module' });
      w.onmessage = (e: MessageEvent<WorkerResult>) => {
        if (e.data.type === 'CHUNK') {
          const [cx, cz] = e.data.id.split(',').map(Number);
          const data = (e.data.meshData as ChunkMeshData).opaque;
          const geom = new THREE.BufferGeometry();
          geom.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
          geom.setAttribute('normal', new THREE.BufferAttribute(data.normals, 3));
          geom.setAttribute('uv', new THREE.BufferAttribute(data.uvs, 2));
          geom.setIndex(new THREE.BufferAttribute(data.indices, 1));
          
          const mesh = new THREE.Mesh(geom, new THREE.MeshLambertMaterial({ map: atlasRef.current }));
          mesh.position.set(cx * CHUNK_SIZE, 0, cz * CHUNK_SIZE);
          scene.add(mesh);
          chunksRef.current.set(e.data.id, { id: e.data.id, cx, cz, mesh });
        }
        loadingCount.current--;
      };
      workers.current.push(w);
    }

    return () => {
      workers.current.forEach(w => w.terminate());
      URL.revokeObjectURL(workerUrl);
      chunksRef.current.forEach(c => {
        scene.remove(c.mesh);
        c.mesh.geometry.dispose();
      });
    };
  }, []);

  useFrame(() => {
    const px = Math.floor(camera.position.x / CHUNK_SIZE);
    const pz = Math.floor(camera.position.z / CHUNK_SIZE);
    const r = settings.renderDistance;
    const keep = new Set<string>();

    for (let x = -r; x <= r; x++) {
      for (let z = -r; z <= r; z++) {
        const id = `${px + x},${pz + z}`;
        keep.add(id);
        if (!chunksRef.current.has(id) && loadingCount.current < workers.current.length * 4) {
          const w = workers.current[Math.abs(px + x + pz + z) % workers.current.length];
          w.postMessage({ cx: px + x, cz: pz + z, settings });
          // Temporarily mark as "loading" with an empty entry to prevent double-requests
          chunksRef.current.set(id, { id, cx: px+x, cz: pz+z, mesh: new THREE.Mesh() }); 
          loadingCount.current++;
        }
      }
    }

    chunksRef.current.forEach((c, id) => {
      if (!keep.has(id)) {
        scene.remove(c.mesh);
        if (c.mesh.geometry) c.mesh.geometry.dispose();
        chunksRef.current.delete(id);
      }
    });
  });

  return null;
};

export default World;
