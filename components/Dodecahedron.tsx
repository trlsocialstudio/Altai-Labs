import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Dodecahedron as DodecahedronDrei, Html } from '@react-three/drei';
import * as THREE from 'three';
import { ColorInfo, Theme } from '../types';

interface DodecahedronProps {
  position: [number, number, number];
  colorInfo: ColorInfo;
  onSelect: (color: ColorInfo) => void;
  isFocused: boolean;
  theme: Theme;
  isMobile: boolean;
}

export const Dodecahedron: React.FC<DodecahedronProps> = ({ position, colorInfo, onSelect, isFocused, theme, isMobile }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const [hovered, setHovered] = useState(false);

  const defaultPositionVec = useMemo(() => new THREE.Vector3(...position), [position]);
  const targetPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const parent = meshRef.current.parent;
    if (!parent) return;

    const { camera } = state;

    if (isFocused) {
      let offset: THREE.Vector3;
      if (isMobile) {
        // Mobile: Center horizontally, position high above the bottom panel
        offset = new THREE.Vector3(0, 1.8, -7);
      } else {
        // Desktop: Position to the left of the side panel
        offset = new THREE.Vector3(-2.5, 0, -7);
      }
      
      const worldPosition = offset.applyMatrix4(camera.matrixWorld);
      const parentWorldMatrixInverse = parent.matrixWorld.clone().invert();
      targetPos.copy(worldPosition).applyMatrix4(parentWorldMatrixInverse);
    } else {
      targetPos.copy(defaultPositionVec);
    }
    meshRef.current.position.lerp(targetPos, delta * 5);

    if (isFocused) {
      const parentWorldQuaternion = new THREE.Quaternion();
      parent.getWorldQuaternion(parentWorldQuaternion);
      meshRef.current.quaternion.slerp(parentWorldQuaternion.invert(), delta * 5);
    } else {
      if (!hovered) {
         meshRef.current.rotation.x += delta * 0.1;
         meshRef.current.rotation.y += delta * 0.1;
      }
    }
    
    const targetScaleVal = isFocused ? (isMobile ? 1.0 : 1.5) : (hovered ? 1.2 : 1);
    meshRef.current.scale.lerp(new THREE.Vector3(targetScaleVal, targetScaleVal, targetScaleVal), delta * 10);
  });


  return (
    <DodecahedronDrei
      ref={meshRef}
      args={[0.8, 0]}
      onClick={() => onSelect(colorInfo)}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <meshPhysicalMaterial
        color={colorInfo.hex}
        transmission={1.0}
        roughness={0.01}
        metalness={0.1}
        thickness={0.8}
        ior={1.7}
        transparent
        emissive={theme === 'dark' ? colorInfo.hex : '#000000'}
        emissiveIntensity={theme === 'dark' ? 0.4 : 0}
      />
      {hovered && !isFocused && (
        <Html position={[0, 1, 0]} center>
          <div className="bg-gray-800 text-white text-xs px-2 py-1 rounded-md shadow-lg pointer-events-none">
            <p>{colorInfo.hex.toUpperCase()}</p>
            <p>{colorInfo.rgb}</p>
          </div>
        </Html>
      )}
    </DodecahedronDrei>
  );
};