'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import { motion } from 'framer-motion';
import { useRef } from 'react';
import type { Group, Mesh } from 'three';

function OrbitRing({ radius, color, tilt }: { radius: number; color: string; tilt: number }) {
  const ref = useRef<Group>(null);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * 0.4;
  });

  return (
    <group ref={ref} rotation={[tilt, 0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.015, 16, 120]} />
        <meshBasicMaterial color={color} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}

function Shapes() {
  const sphere = useRef<Mesh>(null);
  const icosa = useRef<Mesh>(null);
  const ring = useRef<Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (sphere.current) {
      sphere.current.rotation.y = t * 0.25;
      sphere.current.position.y = Math.sin(t * 0.6) * 0.15;
    }
    if (icosa.current) {
      icosa.current.rotation.x = t * 0.15;
      icosa.current.rotation.z = t * 0.2;
    }
    if (ring.current) {
      ring.current.rotation.x = t * 0.3;
      ring.current.rotation.z = t * 0.2;
    }
  });

  return (
    <group>
      <Float speed={1.6} rotationIntensity={0.5} floatIntensity={1.2}>
        <mesh ref={sphere} position={[0, 0.6, 0]}>
          <sphereGeometry args={[1.25, 64, 64]} />
          <MeshDistortMaterial
            color="#8b5cf6"
            distort={0.35}
            speed={1.6}
            roughness={0.12}
            metalness={0.65}
            emissive="#6d28d9"
            emissiveIntensity={0.12}
          />
        </mesh>
        <OrbitRing radius={1.7} color="#22d3ee" tilt={0.5} />
        <OrbitRing radius={2.05} color="#f0abfc" tilt={-0.3} />
      </Float>

      <Float speed={1.2} rotationIntensity={0.8} floatIntensity={1.5}>
        <mesh ref={icosa} position={[-2.7, -1.3, -1]}>
          <icosahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial color="#a78bfa" wireframe roughness={0.4} transparent opacity={0.9} />
        </mesh>
      </Float>

      <Float speed={1.4} rotationIntensity={0.6} floatIntensity={1.3}>
        <mesh ref={ring} position={[2.5, 1.5, -0.5]} rotation={[0.5, 0.2, 0]}>
          <torusGeometry args={[0.85, 0.26, 24, 64]} />
          <meshStandardMaterial color="#22d3ee" roughness={0.3} metalness={0.45} emissive="#0891b2" emissiveIntensity={0.25} />
        </mesh>
      </Float>

      <Sparkles count={45} scale={9} size={2.2} speed={0.35} color="#c4b5fd" opacity={0.55} />
    </group>
  );
}

function Scene() {
  useFrame((state) => {
    state.camera.position.x = Math.sin(state.clock.elapsedTime * 0.18) * 0.35;
    state.camera.position.y = Math.cos(state.clock.elapsedTime * 0.18) * 0.25;
    state.camera.lookAt(0, 0.2, 0);
  });

  return (
    <>
      <Shapes />
      <ContactShadows position={[0, -2.1, 0]} opacity={0.35} scale={7} blur={2.6} far={3} color="#4c1d95" />
    </>
  );
}

export default function Hero3D() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
      className="absolute right-[6%] sm:right-[8%] lg:right-[20%] xl:right-[22%] top-1/2 -translate-y-1/2 w-[220px] h-[220px] sm:w-[300px] sm:h-[300px] xl:w-[400px] xl:h-[400px] pointer-events-none z-0 opacity-90"
    >
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4, 6, 5]} intensity={1.6} />
        <directionalLight position={[-4, -2, 4]} intensity={0.6} color="#c4b5fd" />
        <pointLight position={[-4, -3, 3]} intensity={0.8} color="#a78bfa" />
        <pointLight position={[3, 3, 2]} intensity={0.7} color="#67e8f9" />
        <Scene />
      </Canvas>
    </motion.div>
  );
}
