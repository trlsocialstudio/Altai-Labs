
import React, { Suspense, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, Sky, Cloud, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { Dodecahedron } from './Dodecahedron';
import { Palette, ColorInfo, Theme } from '../types';

interface SceneProps {
  palette: Palette;
  selectedColor: ColorInfo | null;
  onSelectColor: (color: ColorInfo) => void;
  theme: Theme;
  isMobile: boolean;
  isPanelOpen: boolean;
}

interface DodecahedronGroupProps extends SceneProps {}

const DodecahedronGroup: React.FC<DodecahedronGroupProps> = ({ palette, selectedColor, onSelectColor, theme, isMobile, isPanelOpen }) => {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Continue rotating the group even when a crystal is focused
      groupRef.current.rotation.z += delta * 0.2;
    }
  });
  
  const getRadius = (count: number) => {
    if (isMobile) {
      if (count <= 4) return 1.6;
      if (count <= 6) return 1.9;
      return 2.2;
    }
    if (count <= 4) return 1.8;
    if (count <= 6) return 2.3;
    return 2.8;
  };
  
  const radius = getRadius(palette.length);
  const positions = Array.from({ length: palette.length }, (_, i) => {
    const angle = (i / palette.length) * Math.PI * 2 + Math.PI / 2; // Start from top
    return [radius * Math.cos(angle), radius * Math.sin(angle), 0] as [number, number, number];
  });

  return (
    <group ref={groupRef}>
      {palette.map((color, index) => (
        <Dodecahedron
          key={`${color.hex}-${index}`}
          position={positions[index]}
          colorInfo={color}
          onSelect={onSelectColor}
          isFocused={isPanelOpen && selectedColor?.hex === color.hex}
          theme={theme}
          isMobile={isMobile}
        />
      ))}
    </group>
  );
};

// --- Shooting Stars for Dark Mode ---
const ShootingStar: React.FC = () => {
  const ref = useRef<THREE.Mesh>(null!);

  const [position, speed] = useMemo(() => {
    const x = THREE.MathUtils.randFloatSpread(300);
    const y = THREE.MathUtils.randFloat(100, 200);
    const z = THREE.MathUtils.randFloat(-100, -50);
    const s = THREE.MathUtils.randFloat(40, 60);
    return [new THREE.Vector3(x, y, z), s];
  }, []);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.x -= speed * delta;
    ref.current.position.y -= (speed / 2) * delta;
    if (ref.current.position.y < -100) {
      ref.current.position.x = THREE.MathUtils.randFloatSpread(300);
      ref.current.position.y = THREE.MathUtils.randFloat(100, 200);
    }
  });

  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.15, 16, 16]} />
      <meshBasicMaterial color="#ffffff" toneMapped={false} />
    </mesh>
  );
};

const ShootingStars: React.FC<{ count?: number }> = ({ count = 10 }) => {
  return (
    <group>
      {Array.from({ length: count }).map((_, i) => (
        <ShootingStar key={i} />
      ))}
    </group>
  );
};

const NightSky = () => {
    return (
        <group>
            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={0} />
            <Stars radius={200} depth={50} count={5000} factor={6} saturation={0} fade speed={0} />
            <ShootingStars count={10} />
        </group>
    );
};


export const Scene: React.FC<SceneProps> = ({ palette, selectedColor, onSelectColor, theme, isMobile, isPanelOpen }) => {
  return (
    <Canvas 
      camera={{ position: [0, 0, 10], fov: 50 }}
      dpr={[1, 2]}
      className="w-full h-full"
      onCreated={({ camera }) => {
        // Ensure camera can see all layers, especially layer 1 for the clouds
        camera.layers.enableAll();
      }}
    >
      <Suspense fallback={null}>
        {theme === 'dark' ? (
          <>
            <color attach="background" args={['#101015']} />
            <ambientLight intensity={0.2} />
            <pointLight position={[10, 10, 10]} intensity={2.5} color="#ffffff" />
            <Environment preset="apartment" blur={0.8} />
            <NightSky />
          </>
        ) : (
          <>
            <ambientLight intensity={1.5} />
            {/* A strong directional light from the camera's perspective that only illuminates the clouds on layer 1 */}
            <directionalLight
              position={[0, 5, 10]}
              intensity={5}
              color="white"
              ref={light => light && light.layers.set(1)}
            />
            <Environment preset="city" />
            <Sky sunPosition={[0, 100, 0]} />
            
            {/* The clouds are placed on layer 1 so only the special directional light affects them */}
            <group ref={group => group && group.layers.set(1)}>
                <Cloud position={[-10, 2, -15]} opacity={0.9} speed={0.3} color="white" />
                <Cloud position={[10, 4, -10]} opacity={1.0} speed={0.2} color="white" />
                <Cloud position={[0, -4, -5]} opacity={0.8} speed={0.4} color="white" />
                <Cloud position={[15, -2, -25]} opacity={0.95} speed={0.25} color="white" />
            </group>
          </>
        )}

        {/* Dodecahedrons are on the default layer (0) and are not affected by the cloud-specific light */}
        <DodecahedronGroup 
          palette={palette}
          selectedColor={selectedColor}
          onSelectColor={onSelectColor}
          theme={theme}
          isMobile={isMobile}
          isPanelOpen={isPanelOpen}
        />
      </Suspense>
      <OrbitControls 
        autoRotate 
        autoRotateSpeed={0.3} 
        enableZoom={true} 
        enablePan={false}
        minDistance={5}
        maxDistance={20}
        minPolarAngle={0}
        maxPolarAngle={Math.PI}
      />
    </Canvas>
  );
};
