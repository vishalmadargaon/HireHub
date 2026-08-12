import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { AppTheme } from '../../types';

interface BackgroundCanvas3DProps {
  theme: AppTheme;
}

export const BackgroundCanvas3D: React.FC<BackgroundCanvas3DProps> = ({ theme }) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Scene setup
    const scene = new THREE.Scene();
    const width = window.innerWidth;
    const height = window.innerHeight;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const vertexShader = `
      uniform float uTime;
      varying vec2 vUv;
      varying float vDisplacement;

      void main() {
        vUv = uv;
        vec3 pos = position;
        float t = uTime * 0.4;

        // Organic sweeping fluid fold wave
        float wave = sin(sqrt(pos.x * pos.x + pos.y * pos.y) * 2.5 - t) * cos(atan(pos.y, pos.x) * 2.0 + t * 0.4);
        pos.z += wave * 0.45;
        vDisplacement = wave;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      uniform vec3 uColorPrimary;
      uniform vec3 uColorSecondary;
      uniform float uOpacity;
      varying vec2 vUv;
      varying float vDisplacement;

      void main() {
        float mixFactor = (vDisplacement + 1.0) * 0.5;
        vec3 baseColor = mix(uColorPrimary, uColorSecondary, mixFactor + vUv.x * 0.25);
        
        // Edge highlights & iridescent reflection
        float edge = smoothstep(0.3, 0.6, abs(vDisplacement));
        vec3 highlight = vec3(0.95, 0.98, 1.0) * edge * 0.3;

        vec3 finalColor = baseColor + highlight;
        float alpha = uOpacity * (0.6 + mixFactor * 0.4);

        gl_FragColor = vec4(finalColor, alpha);
      }
    `;

    // Colors according to theme
    const isDark = theme === 'dark';
    const primaryColor = isDark ? '#1d4ed8' : '#38bdf8';   // Blue
    const secondaryColor = isDark ? '#6d28d9' : '#c084fc'; // Violet
    const opacityVal = isDark ? 0.32 : 0.18;

    const uniforms = {
      uTime: { value: 0 },
      uColorPrimary: { value: new THREE.Color(primaryColor) },
      uColorSecondary: { value: new THREE.Color(secondaryColor) },
      uOpacity: { value: opacityVal }
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      side: THREE.DoubleSide,
    });

    const geometry = new THREE.PlaneGeometry(12, 8, 80, 50);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI * 0.15;
    scene.add(mesh);

    let animationFrameId: number;
    let lastTime = performance.now();

    const animate = (now: number) => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = (now - lastTime) * 0.001;
      lastTime = now;

      uniforms.uTime.value += delta;
      mesh.rotation.z = Math.sin(uniforms.uTime.value * 0.15) * 0.03;

      renderer.render(scene, camera);
    };

    animationFrameId = requestAnimationFrame(animate);

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [theme]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0 transition-opacity duration-700"
      aria-hidden="true"
    />
  );
};
