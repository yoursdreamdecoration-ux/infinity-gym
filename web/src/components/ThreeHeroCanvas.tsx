'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeHeroCanvasProps {
  enabled?: boolean;
  intensity?: 'subtle' | 'medium' | 'high';
  logoUrl?: string;
}

export function ThreeHeroCanvas({
  enabled = true,
  intensity = 'medium',
  logoUrl = '/infinity-logo.png',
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

    // Transparent 3D Floating Logo Emblem
    const logoOpacity = intensity === 'high' ? 0.55 : intensity === 'subtle' ? 0.26 : 0.4;
    const logoGeo = new THREE.PlaneGeometry(5.6, 5.6);
    const logoMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const logoMesh = new THREE.Mesh(logoGeo, logoMat);
    logoMesh.position.set(-2.9, 0.1, -0.5);
    scene.add(logoMesh);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      logoUrl || '/infinity-logo.png',
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        const img = texture.image as { width?: number; height?: number } | undefined;
        if (img?.width && img?.height) {
          const aspect = img.width / img.height;
          logoMesh.scale.set(aspect, 1, 1);
        }
        logoMat.map = texture;
        logoMat.opacity = logoOpacity;
        logoMat.needsUpdate = true;
      },
      undefined,
      () => {
        // Ignore texture load failures gracefully
      }
    );

    // Floating ember particles
    const particleCount = intensity === 'high' ? 240 : intensity === 'subtle' ? 80 : 150;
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
      opacity: intensity === 'high' ? 0.8 : 0.55,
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
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth 3D floating + tilt on the transparent logo
      logoMesh.position.y = 0.1 + Math.sin(elapsed * 1.1) * 0.22;
      const targetRotY = Math.sin(elapsed * 0.65) * 0.25 + mouseX * 0.22;
      const targetRotX = Math.cos(elapsed * 0.5) * 0.07 - mouseY * 0.14;
      logoMesh.rotation.y += (targetRotY - logoMesh.rotation.y) * 0.06;
      logoMesh.rotation.x += (targetRotX - logoMesh.rotation.x) * 0.06;

      // Mouse parallax + scroll depth
      const targetCamX = mouseX * 0.55;
      const targetCamY = -mouseY * 0.35 - scrollY * 0.0022;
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
      particles.rotation.y += 0.0006;

      renderer?.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      logoGeo.dispose();
      logoMat.map?.dispose();
      logoMat.dispose();
      particlesGeo.dispose();
      particlesMat.dispose();
      renderer?.dispose();
      if (renderer?.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enabled, intensity, logoUrl]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    />
  );
}
