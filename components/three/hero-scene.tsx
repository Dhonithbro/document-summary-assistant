"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, RoundedBox } from "@react-three/drei";
import { useRef, useState, type ReactNode } from "react";
import * as THREE from "three";

const FRAGMENT_COLORS = ["#5e5ce6", "#64d2ff", "#bf5af2"];

interface FragmentSpec {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  color: string;
  floatSpeed: number;
  floatIntensity: number;
}

/**
 * Loosely fans the fragments like a spread, drifting deck of pages rather
 * than scattering them at pure random - the composition should read as
 * "documents" even before anything moves.
 *
 * The random layout is generated once via a useState lazy initializer
 * (React's sanctioned spot for one-time non-deterministic setup) rather than
 * useMemo, which the React Compiler expects to be pure/repeatable.
 */
function useFragmentField(count: number): FragmentSpec[] {
  const [specs] = useState<FragmentSpec[]>(() => {
    const result: FragmentSpec[] = [];
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const angle = t * Math.PI * 1.5 - Math.PI * 0.75;
      const radius = 3.3 + Math.sin(t * Math.PI * 2) * 0.7;
      result.push({
        position: [
          Math.sin(angle) * radius + (Math.random() - 0.5) * 1.1,
          (Math.random() - 0.5) * 3.6,
          Math.cos(angle) * radius * 0.45 - 2.2 - Math.random() * 2.2,
        ],
        rotation: [
          Math.random() * 0.6 - 0.3,
          angle * 0.6 + (Math.random() - 0.5) * 0.5,
          Math.random() * 0.3 - 0.15,
        ],
        scale: 0.75 + Math.random() * 0.85,
        color: FRAGMENT_COLORS[i % FRAGMENT_COLORS.length],
        floatSpeed: 0.6 + Math.random() * 0.8,
        floatIntensity: 0.6 + Math.random() * 0.9,
      });
    }
    return result;
  });
  return specs;
}

function PageFragment({ spec }: { spec: FragmentSpec }) {
  return (
    <Float speed={spec.floatSpeed} floatIntensity={spec.floatIntensity} rotationIntensity={0.4}>
      <RoundedBox
        args={[1.55, 2.1, 0.045]}
        radius={0.09}
        smoothness={4}
        position={spec.position}
        rotation={spec.rotation}
        scale={spec.scale}
      >
        <meshPhysicalMaterial
          color={spec.color}
          transmission={0.82}
          roughness={0.22}
          thickness={0.6}
          ior={1.3}
          transparent
          opacity={0.55}
          emissive={spec.color}
          emissiveIntensity={0.06}
        />
      </RoundedBox>
    </Float>
  );
}

function GlowSphere({
  position,
  color,
  size,
}: {
  position: [number, number, number];
  color: string;
  size: number;
}) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[size, 32, 32]} />
      <meshBasicMaterial color={color} transparent opacity={0.14} />
    </mesh>
  );
}

/** Rotates its children gently toward the pointer position for a parallax feel. */
function ParallaxGroup({ children }: { children: ReactNode }) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const targetY = state.pointer.x * 0.28;
    const targetX = -state.pointer.y * 0.16;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, targetY, 0.04);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetX, 0.04);
    group.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.05) * 0.02;
  });

  return <group ref={group}>{children}</group>;
}

export function HeroScene() {
  const fragments = useFragmentField(11);

  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true }}
      camera={{ position: [0, 0, 7.5], fov: 42 }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 5, 6]} intensity={1.1} color="#ffffff" />
      <pointLight position={[-4, -2, 2]} intensity={18} color="#5e5ce6" />
      <pointLight position={[4, 3, -2]} intensity={14} color="#64d2ff" />

      <ParallaxGroup>
        <GlowSphere position={[-3.2, 1.6, -6]} color="#5e5ce6" size={2.4} />
        <GlowSphere position={[3.4, -1.4, -7]} color="#bf5af2" size={2.1} />
        <GlowSphere position={[0.4, 2.4, -8]} color="#64d2ff" size={1.8} />
        {fragments.map((spec, i) => (
          <PageFragment key={i} spec={spec} />
        ))}
      </ParallaxGroup>
    </Canvas>
  );
}
