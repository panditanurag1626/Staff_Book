'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { Points, Sparkles } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import type { Group, Mesh } from 'three';

function ParticleField({ count }: { count: number }) {
  const groupRef = useRef<Group>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 12;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 8;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    return arr;
  }, [count]);

  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.03;
  });

  return (
    <group ref={groupRef}>
      <Points positions={positions} stride={3}>
        <pointsMaterial size={0.03} color="#8b5cf6" transparent opacity={0.5} sizeAttenuation depthWrite={false} />
      </Points>
    </group>
  );
}

function WireGlobe() {
  const ref = useRef<Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref.current) {
      ref.current.rotation.x = t * 0.05;
      ref.current.rotation.y = t * 0.07;
    }
  });

  return (
    <mesh ref={ref} position={[0, 0, -1.5]}>
      <icosahedronGeometry args={[1.7, 1]} />
      <meshBasicMaterial color="#7c3aed" wireframe transparent opacity={0.16} />
    </mesh>
  );
}

export default function NearbyMap3D() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-70">
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.6} />
        <ParticleField count={260} />
        <WireGlobe />
        <Sparkles count={45} scale={10} size={2} speed={0.3} color="#c4b5fd" opacity={0.4} />
      </Canvas>
    </div>
  );
}
