import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { WebGLShapeStyle } from '../../types';
import { Sparkles, Eye, Palette, Activity } from 'lucide-react';

interface HeroCanvas3DProps {
  styleName?: WebGLShapeStyle;
  onStyleChange?: (style: WebGLShapeStyle) => void;
}

export const HeroCanvas3D: React.FC<HeroCanvas3DProps> = ({
  styleName = 'Sweeping Fold',
  onStyleChange
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [currentStyle, setCurrentStyle] = useState<WebGLShapeStyle>(styleName);
  const [primaryColor, setPrimaryColor] = useState('#3b82f6'); // Electric Blue
  const [secondaryColor, setSecondaryColor] = useState('#8b5cf6'); // Purple
  const [speed, setSpeed] = useState(0.8);
  const [amplitude, setAmplitude] = useState(0.6);
  const [fps, setFps] = useState(60);
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    setCurrentStyle(styleName);
  }, [styleName]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const width = container.clientWidth;
    const height = container.clientHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Shader Material with custom GLSL for 3D Geometric Wave
    const vertexShader = `
      uniform float uTime;
      uniform float uSpeed;
      uniform float uAmplitude;
      uniform int uStyle;
      varying vec2 vUv;
      varying float vDisplacement;

      void main() {
        vUv = uv;
        vec3 pos = position;
        
        float t = uTime * uSpeed;
        float wave = 0.0;

        if (uStyle == 0) {
          // Diagonal
          wave = sin(pos.x * 2.0 + pos.y * 2.0 + t) * cos(pos.x * 1.5 - pos.y * 1.5 + t);
        } else if (uStyle == 1) {
          // Vertical
          wave = sin(pos.x * 4.0 + t) * cos(pos.x * 2.0 + t * 0.5);
        } else if (uStyle == 2) {
          // Corrugated
          wave = sin(pos.y * 6.0 + t) * 0.5 + cos((pos.x + pos.y) * 3.0 + t * 0.8) * 0.5;
        } else {
          // Sweeping Fold
          wave = sin(sqrt(pos.x * pos.x + pos.y * pos.y) * 4.0 - t) * cos(atan(pos.y, pos.x) * 3.0 + t * 0.5);
        }

        pos.z += wave * uAmplitude * 0.6;
        vDisplacement = wave;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `;

    const fragmentShader = `
      uniform vec3 uColorPrimary;
      uniform vec3 uColorSecondary;
      uniform float uTime;
      varying vec2 vUv;
      varying float vDisplacement;

      void main() {
        // Gradient interpolation based on UV and wave displacement
        float mixFactor = (vDisplacement + 1.0) * 0.5;
        vec3 baseColor = mix(uColorPrimary, uColorSecondary, mixFactor + vUv.x * 0.3);

        // Edge highlights & iridescent reflection
        float edge = smoothstep(0.4, 0.5, abs(vDisplacement));
        vec3 highlight = vec3(0.9, 0.95, 1.0) * edge * 0.4;

        // Subtle wireframe grid blend
        float grid = sin(vUv.x * 60.0) * sin(vUv.y * 30.0);
        float gridLine = smoothstep(0.95, 1.0, grid) * 0.15;

        vec3 finalColor = baseColor + highlight + vec3(gridLine);
        float alpha = 0.85 + vDisplacement * 0.15;

        gl_FragColor = vec4(finalColor, alpha);
      }
    `;

    const styleIndexMap: Record<WebGLShapeStyle, number> = {
      'Diagonal': 0,
      'Vertical': 1,
      'Corrugated': 2,
      'Sweeping Fold': 3,
    };

    const c1 = new THREE.Color(primaryColor);
    const c2 = new THREE.Color(secondaryColor);

    const uniforms = {
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uAmplitude: { value: amplitude },
      uStyle: { value: styleIndexMap[currentStyle] },
      uColorPrimary: { value: c1 },
      uColorSecondary: { value: c2 }
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
      side: THREE.DoubleSide,
      wireframe: false,
    });

    const geometry = new THREE.PlaneGeometry(6, 3.5, 90, 60);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI * 0.15;
    scene.add(mesh);

    // Light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    let animationFrameId: number;
    let isVisible = true;
    let lastTime = performance.now();
    let frameCount = 0;
    let lastFpsUpdate = performance.now();

    // Intersection Observer to auto-pause when out of view
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          isVisible = entry.isIntersecting;
        });
      },
      { threshold: 0.1 }
    );
    observer.observe(container);

    const animate = (now: number) => {
      animationFrameId = requestAnimationFrame(animate);

      if (!isVisible) return;

      const delta = (now - lastTime) * 0.001;
      lastTime = now;

      // Calculate FPS
      frameCount++;
      if (now - lastFpsUpdate >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastFpsUpdate)));
        frameCount = 0;
        lastFpsUpdate = now;
      }

      uniforms.uTime.value += delta;
      mesh.rotation.z = Math.sin(uniforms.uTime.value * 0.2) * 0.05;

      renderer.render(scene, camera);
    };

    animationFrameId = requestAnimationFrame(animate);

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [currentStyle, primaryColor, secondaryColor, speed, amplitude]);

  const shapes: WebGLShapeStyle[] = ['Diagonal', 'Vertical', 'Corrugated', 'Sweeping Fold'];

  return (
    <div className="relative w-full h-44 rounded-3xl glass-panel overflow-hidden border border-white/10 group shadow-2xl">
      {/* Three.js Canvas Container */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full pointer-events-none" />

      {/* Overlay Content */}
      <div className="relative z-10 h-full p-6 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold flex items-center gap-1.5 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
              <span>WebGL 3D Flow Engine</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-emerald-400 font-mono">
              <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
              <span>{fps} FPS • Optimized GLSL</span>
            </div>
          </div>

          <button
            onClick={() => setShowControls(!showControls)}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white/90 border border-white/15 flex items-center gap-2 transition-all active:scale-95 shadow-sm"
          >
            <Palette className="w-3.5 h-3.5 text-amber-300" />
            <span>Customize 3D Motion</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              Candidate Pipeline Engine
              <span className="text-xs px-2 py-0.5 rounded bg-white/10 font-normal text-white/60">Live DB</span>
            </h2>
            <p className="text-xs text-white/60 mt-1 max-w-xl">
              Track talent funnel health, schedule technical rounds, and advance high-caliber candidates through seamless 3D interactive controls.
            </p>
          </div>

          {/* Geometry Selector Pills */}
          <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-2xl border border-white/10 backdrop-blur-md self-start sm:self-auto overflow-x-auto max-w-full">
            {shapes.map((shape) => (
              <button
                key={shape}
                onClick={() => {
                  setCurrentStyle(shape);
                  if (onStyleChange) onStyleChange(shape);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap ${
                  currentStyle === shape
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg border border-blue-400/30 font-semibold'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {shape}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Control Panel */}
      {showControls && (
        <div className="absolute top-14 right-6 z-20 w-72 p-4 rounded-2xl glass-panel border border-white/20 shadow-2xl backdrop-blur-2xl space-y-3.5 text-xs animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-blue-400" />
              3D Shader Properties
            </span>
            <button
              onClick={() => setShowControls(false)}
              className="text-white/40 hover:text-white font-mono text-sm px-1.5 py-0.5 rounded hover:bg-white/10"
            >
              ✕
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-white/70">
              <span>Primary Hue</span>
              <span className="font-mono">{primaryColor}</span>
            </div>
            <div className="flex gap-2">
              {['#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#6366f1'].map((color) => (
                <button
                  key={color}
                  onClick={() => setPrimaryColor(color)}
                  className={`w-6 h-6 rounded-full border border-white/20 transition-transform ${
                    primaryColor === color ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-white/70">
              <span>Secondary Hue</span>
              <span className="font-mono">{secondaryColor}</span>
            </div>
            <div className="flex gap-2">
              {['#8b5cf6', '#06b6d4', '#f43f5e', '#84cc16', '#a855f7'].map((color) => (
                <button
                  key={color}
                  onClick={() => setSecondaryColor(color)}
                  className={`w-6 h-6 rounded-full border border-white/20 transition-transform ${
                    secondaryColor === color ? 'scale-125 ring-2 ring-white' : 'hover:scale-110'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-white/70">
              <span>Wave Speed</span>
              <span className="font-mono">{speed.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="2.5"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full accent-blue-500 bg-white/10 rounded-lg h-1.5 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-white/70">
              <span>Wave Amplitude</span>
              <span className="font-mono">{amplitude.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.5"
              step="0.1"
              value={amplitude}
              onChange={(e) => setAmplitude(parseFloat(e.target.value))}
              className="w-full accent-indigo-500 bg-white/10 rounded-lg h-1.5 cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};
