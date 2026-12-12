'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeHeroCanvasProps {
  enabled?: boolean;
  intensity?: 'subtle' | 'medium' | 'high';
}

export function ThreeHeroCanvas({
  enabled = true,
  intensity = 'medium',
}: ThreeHeroCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.z = 11;

    // 3D Geometric centerpiece (wireframe torus knot + orbiting barbell-inspired rings)
    const knotGeo = new THREE.TorusKnotGeometry(2.1, 0.55, 110, 16);
    const knotMat = new THREE.MeshBasicMaterial({
      color: 0xf36100,
      wireframe: true,
      transparent: true,
      opacity: intensity === 'high' ? 0.24 : intensity === 'subtle' ? 0.1 : 0.16,
    });
    const knot = new THREE.Mesh(knotGeo, knotMat);
    knot.position.set(-2.8, 0.2, -1);
    scene.add(knot);

    const ringGeo = new THREE.TorusGeometry(3.4, 0.04, 16, 80);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: intensity === 'high' ? 0.22 : 0.12,
    });
    const outerRing = new THREE.Mesh(ringGeo, ringMat);
    outerRing.position.copy(knot.position);
    outerRing.rotation.x = Math.PI / 3;
    scene.add(outerRing);

    const ring2Geo = new THREE.TorusGeometry(4.1, 0.025, 12, 80);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xf36100,
      transparent: true,
      opacity: intensity === 'high' ? 0.3 : 0.18,
    });
    const outerRing2 = new THREE.Mesh(ring2Geo, ring2Mat);
    outerRing2.position.copy(knot.position);
    outerRing2.rotation.y = Math.PI / 4;
    scene.add(outerRing2);

    // Floating ember particles
    const particleCount = intensity === 'high' ? 280 : intensity === 'subtle' ? 90 : 170;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      speeds[i] = 0.004 + Math.random() * 0.012;
    }

    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMat = new THREE.PointsMaterial({
      color: 0xf36100,
      size: intensity === 'high' ? 0.09 : 0.065,
      transparent: true,
      opacity: intensity === 'high' ? 0.85 : 0.6,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;
    let scrollY = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      scrollY = window.scrollY;
    };

    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);

      knot.rotation.x += 0.003;
      knot.rotation.y += 0.0045;
      outerRing.rotation.z += 0.003;
      outerRing.rotation.y += 0.002;
      outerRing2.rotation.x -= 0.0025;
      outerRing2.rotation.z -= 0.002;

      // Mouse parallax + scroll depth
      const targetCamX = mouseX * 0.65;
      const targetCamY = -mouseY * 0.45 - scrollY * 0.0025;
      camera.position.x += (targetCamX - camera.position.x) * 0.04;
      camera.position.y += (targetCamY - camera.position.y) * 0.04;
      camera.lookAt(0, -scrollY * 0.001, 0);

      // Drift ember particles upward
      const posAttr = particlesGeo.getAttribute('position') as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        arr[i * 3 + 1] += speeds[i];
        if (arr[i * 3 + 1] > 7) {
          arr[i * 3 + 1] = -7;
        }
      }
      posAttr.needsUpdate = true;
      particles.rotation.y += 0.0007;

      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      knotGeo.dispose();
      knotMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      ring2Geo.dispose();
      ring2Mat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer?.dispose();
      if (renderer?.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled, intensity]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    />
  );
}
