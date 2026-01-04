
import React, { useEffect, useRef } from 'react';
import { PointerLockControls } from '@react-three/drei';
import { useThree, useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';

interface PlayerProps {
  speed: number;
}

const Player: React.FC<PlayerProps> = ({ speed }) => {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const velocity = useRef(new Vector3());

  useEffect(() => {
    const down = (e: KeyboardEvent) => keys.current[e.code] = true;
    const up = (e: KeyboardEvent) => keys.current[e.code] = false;
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useFrame((_, delta) => {
    const dir = new Vector3();
    const front = new Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const right = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion);

    if (keys.current['KeyW']) dir.add(front);
    if (keys.current['KeyS']) dir.sub(front);
    if (keys.current['KeyD']) dir.add(right);
    if (keys.current['KeyA']) dir.sub(right);
    
    dir.normalize().multiplyScalar(speed * delta);
    
    if (keys.current['Space']) camera.position.y += speed * delta;
    if (keys.current['ShiftLeft']) camera.position.y -= speed * delta;

    camera.position.add(dir);
  });

  return <PointerLockControls />;
};

export default Player;
