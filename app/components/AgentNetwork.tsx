'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { AgentEvent } from '@/types/events';

const AGENT_NAMES = ['Planner', 'Executor', 'Validator', 'Coder', 'Debugger', 'Optimist', 'Skeptik', 'Pragmatik'];

const AGENT_COLORS: Record<string, number> = {
  Planner: 0x534ab7,
  Executor: 0x0f6e56,
  Validator: 0x993c1d,
  Coder: 0x993556,
  Debugger: 0x5f5e5a,
  Optimist: 0x185fa5,
  Skeptik: 0x3b6d11,
  Pragmatik: 0x854f0b,
};

interface Props {
  events: AgentEvent[];
}

export default function AgentNetwork({ events }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const linesRef = useRef<THREE.Line[]>([]);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const kernelRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 3, 12);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    mountRef.current.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);
    const point = new THREE.PointLight(0xffffff, 1.5, 50);
    point.position.set(0, 5, 5);
    scene.add(point);

    const kernelGeo = new THREE.IcosahedronGeometry(0.6, 1);
    const kernelMat = new THREE.MeshStandardMaterial({
      color: 0x7f77dd,
      emissive: 0x534ab7,
      emissiveIntensity: 0.4,
    });
    const kernelMesh = new THREE.Mesh(kernelGeo, kernelMat);
    scene.add(kernelMesh);
    kernelRef.current = kernelMesh;

    const radius = 5;
    AGENT_NAMES.forEach((name, i) => {
      const angle = (i / AGENT_NAMES.length) * Math.PI * 2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      const geo = new THREE.SphereGeometry(0.35, 24, 24);
      const mat = new THREE.MeshStandardMaterial({
        color: AGENT_COLORS[name] || 0x888780,
        emissive: 0x000000,
        emissiveIntensity: 0,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, 0, z);
      mesh.userData = { name, baseColor: AGENT_COLORS[name] || 0x888780 };
      scene.add(mesh);
      nodesRef.current.set(name, mesh);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(x, 0, z),
      ]);
      const lineMat = new THREE.LineBasicMaterial({ color: 0x444441, transparent: true, opacity: 0.3 });
      const line = new THREE.Line(lineGeo, lineMat);
      scene.add(line);
      linesRef.current.push(line);
    });

    const starGeo = new THREE.BufferGeometry();
    const starCount = 400;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 60;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x444441, size: 0.05 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    let frameId: number;
    const clock = new THREE.Clock();

    function animate() {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (kernelRef.current) {
        kernelRef.current.rotation.y = t * 0.3;
        kernelRef.current.rotation.x = t * 0.15;
      }

      nodesRef.current.forEach((mesh) => {
        mesh.rotation.y = t * 0.5;
      });

      scene.rotation.y = Math.sin(t * 0.05) * 0.15;

      renderer.render(scene, camera);
    }
    animate();

    function handleResize() {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      mountRef.current?.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    if (events.length === 0) return;
    const lastEvent = events[events.length - 1];
    const mesh = nodesRef.current.get(lastEvent.agentName);
    if (!mesh) return;

    const mat = mesh.material as THREE.MeshStandardMaterial;

    if (lastEvent.type === 'agent_start') {
      mat.emissive.setHex(0xffffff);
      mat.emissiveIntensity = 0.8;
      mesh.scale.setScalar(1.4);
    } else if (lastEvent.type === 'agent_done' || lastEvent.type === 'consensus_vote') {
      mat.emissive.setHex(0x1d9e75);
      mat.emissiveIntensity = 0.6;
      mesh.scale.setScalar(1.1);
      setTimeout(() => {
        mat.emissiveIntensity = 0;
        mesh.scale.setScalar(1);
      }, 1500);
    } else if (lastEvent.type === 'agent_error') {
      mat.emissive.setHex(0xe24b4a);
      mat.emissiveIntensity = 0.8;
      mesh.scale.setScalar(1.3);
      setTimeout(() => {
        mat.emissiveIntensity = 0;
        mesh.scale.setScalar(1);
      }, 1500);
    }

    if (kernelRef.current) {
      const kMat = kernelRef.current.material as THREE.MeshStandardMaterial;
      kMat.emissiveIntensity = 1.0;
      setTimeout(() => {
        kMat.emissiveIntensity = 0.4;
      }, 400);
    }
  }, [events]);

  return <div ref={mountRef} className="w-full h-full" />;
}