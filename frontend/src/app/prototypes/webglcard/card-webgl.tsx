"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

const CARD_W = 148;
const CARD_H = 264;
const CARD_TOP = 34;
const HOLE_Y = 22;
const HOLE_R = 8.5;
const GROMMET_R = 12;
const RING_R = 13;
const RING_TUBE = 1.25;
const STRAP_W = 17;
const STRAP_H = 78;
const SLIDER_W = 24;
const SLIDER_H = 12;
const CANVAS_H = 315;
const ROOT_SLOT_Y = CARD_TOP + HOLE_Y;
const SLOT_X = CARD_W / 2;
const SLOT_CANVAS_Y = ROOT_SLOT_Y + 15;
const SLOT_Y = CANVAS_H / 2 - SLOT_CANVAS_Y;
const CARD_CENTER_OFFSET_Y = -(CARD_H / 2 - HOLE_Y);
const RING_OFFSET_Y = ROOT_SLOT_Y;
const SLIDER_OFFSET_Y = ROOT_SLOT_Y - (20 + SLIDER_H / 2);
const STRAP_CENTER_OFFSET_Y = ROOT_SLOT_Y - (-9 + STRAP_H / 2);
const LIMIT = 130;
const STEP = 1 / 120;

type Spring = { value: number; velocity: number; target: number };

function stepSpring(
  spring: Spring,
  stiffness: number,
  damping: number,
  dt: number,
): boolean {
  const force = -stiffness * (spring.value - spring.target) - damping * spring.velocity;
  spring.velocity += force * dt;
  spring.value += spring.velocity * dt;

  if (
    Math.abs(spring.velocity) < 0.002 &&
    Math.abs(spring.value - spring.target) < 0.002
  ) {
    spring.value = spring.target;
    spring.velocity = 0;
    return false;
  }

  return true;
}

function roundedRect(
  width: number,
  height: number,
  radius: number,
): THREE.Shape {
  const shape = new THREE.Shape();
  const left = -width / 2;
  const bottom = -height / 2;
  const right = width / 2;
  const top = height / 2;

  shape.moveTo(left + radius, bottom);
  shape.lineTo(right - radius, bottom);
  shape.quadraticCurveTo(right, bottom, right, bottom + radius);
  shape.lineTo(right, top - radius);
  shape.quadraticCurveTo(right, top, right - radius, top);
  shape.lineTo(left + radius, top);
  shape.quadraticCurveTo(left, top, left, top - radius);
  shape.lineTo(left, bottom + radius);
  shape.quadraticCurveTo(left, bottom, left + radius, bottom);
  shape.closePath();

  return shape;
}

function cardShape(): THREE.Shape {
  const shape = roundedRect(CARD_W, CARD_H, 9);
  const slot = new THREE.Path();
  slot.absellipse(0, CARD_H / 2 - HOLE_Y, HOLE_R, HOLE_R, 0, Math.PI * 2, true);
  shape.holes.push(slot);
  return shape;
}

function ringShape(): THREE.Shape {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, GROMMET_R, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, HOLE_R, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function drawSpacedText(
  context: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  top: number,
  spacing: number,
): void {
  const characters = Array.from(text);
  const widths = characters.map((character) => context.measureText(character).width);
  const total =
    widths.reduce((sum, width) => sum + width, 0) +
    spacing * Math.max(0, characters.length - 1);
  let x = centerX - total / 2;

  characters.forEach((character, index) => {
    context.fillText(character, x, top);
    x += widths[index] + spacing;
  });
}

function createPrintTexture(): THREE.CanvasTexture {
  const scale = 3;
  const canvas = document.createElement("canvas");
  canvas.width = CARD_W * scale;
  canvas.height = CARD_H * scale;

  const context = canvas.getContext("2d");
  if (!context) {
    return new THREE.CanvasTexture(canvas);
  }

  context.scale(scale, scale);
  context.fillStyle = "#17181a";
  context.fillRect(0, 0, CARD_W, CARD_H);

  context.strokeStyle = "rgba(255,255,255,0.028)";
  context.lineWidth = 1;
  for (let x = -CARD_H; x < CARD_W; x += 4) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x + CARD_H, CARD_H);
    context.stroke();
  }
  for (let x = 0; x < CARD_W + CARD_H; x += 4) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x - CARD_H, CARD_H);
    context.stroke();
  }

  context.textAlign = "left";
  context.textBaseline = "top";
  context.fillStyle = "#e9ebee";
  context.font = '700 25px system-ui, -apple-system, "Segoe UI", sans-serif';
  drawSpacedText(context, "HINAING", CARD_W / 2, 46, 0.5);

  context.fillStyle = "rgba(233,235,238,0.62)";
  context.font = "7px ui-monospace, SFMono-Regular, Menlo, monospace";
  drawSpacedText(context, "CIVIC INTELLIGENCE", CARD_W / 2, 83, 2.4);

  context.fillStyle = "rgba(233,235,238,0.3)";
  context.fillRect((CARD_W - 52) / 2, 99, 52, 1);

  context.fillStyle = "rgba(233,235,238,0.78)";
  for (let x = 0; x < 72; x += 4) {
    context.fillRect((CARD_W - 72) / 2 + x, 172, 2, 24);
  }

  context.fillStyle = "rgba(233,235,238,0.42)";
  context.font = "5px ui-monospace, SFMono-Regular, Menlo, monospace";
  drawSpacedText(
    context,
    "If found, return to hinaing.app - HNG-0142",
    CARD_W / 2,
    218,
    0.3,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function setCardFaceUv(geometry: THREE.ExtrudeGeometry): void {
  const positions = geometry.getAttribute("position");
  const uvs = geometry.getAttribute("uv");

  for (let index = 0; index < positions.count; index += 1) {
    const u = (positions.getX(index) + CARD_W / 2) / CARD_W;
    const v = (positions.getY(index) + HOLE_Y) / CARD_H;
    uvs.setXY(index, THREE.MathUtils.clamp(u, 0, 1), THREE.MathUtils.clamp(v, 0, 1));
  }

  uvs.needsUpdate = true;
}

export function CardWebgl() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<HTMLDivElement | null>(null);
  const [live, setLive] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = canvasHostRef.current;
    const gesture = gestureRef.current;
    if (!host || !gesture) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: false,
      });
    } catch {
      setFailed(true);
      return;
    }

    const canvas = renderer.domElement;
    canvas.style.width = `${CARD_W}px`;
    canvas.style.height = `${CANVAS_H}px`;
    canvas.style.pointerEvents = "none";
    canvas.style.display = "block";
    host.appendChild(canvas);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(CARD_W, CANVAS_H, false);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(
      -CARD_W / 2,
      CARD_W / 2,
      CANVAS_H / 2,
      -CANVAS_H / 2,
      0.1,
      200,
    );
    camera.position.set(0, 0, 100);
    camera.lookAt(0, 0, 0);

    const pivot = new THREE.Group();
    pivot.position.set(SLOT_X, SLOT_Y, 0);
    scene.add(pivot);

    const cardGeometry = new THREE.ExtrudeGeometry(cardShape(), {
      depth: 1.2,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.6,
      bevelThickness: 0.6,
      curveSegments: 16,
      steps: 1,
    });
    cardGeometry.translate(0, 0, -0.6);
    setCardFaceUv(cardGeometry);

    const printTexture = createPrintTexture();
    printTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const faceMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: printTexture,
      roughness: 0.64,
      metalness: 0.06,
      clearcoat: 0.32,
      clearcoatRoughness: 0.36,
      sheen: 0.42,
      sheenColor: new THREE.Color(0xfff4e6),
    });
    const edgeMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x111214,
      roughness: 0.7,
      metalness: 0.05,
      clearcoat: 0.22,
    });
    const card = new THREE.Mesh(cardGeometry, [faceMaterial, edgeMaterial]);
    card.position.set(0, CARD_CENTER_OFFSET_Y, 0);
    pivot.add(card);

    const strapMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x0b0c0d,
      roughness: 0.82,
      metalness: 0.02,
    });
    const strap = new THREE.Mesh(
      new THREE.PlaneGeometry(STRAP_W, STRAP_H),
      strapMaterial,
    );
    strap.position.set(0, STRAP_CENTER_OFFSET_Y, 0.15);
    pivot.add(strap);

    const metalMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xb8bcc4,
      roughness: 0.28,
      metalness: 0.92,
      clearcoat: 0.3,
      clearcoatRoughness: 0.22,
    });
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(RING_R, RING_TUBE, 16, 96),
      metalMaterial,
    );
    ring.position.set(0, RING_OFFSET_Y, 1.05);
    pivot.add(ring);

    const sliderGeometry = new THREE.ExtrudeGeometry(
      roundedRect(SLIDER_W, SLIDER_H, 3),
      {
        depth: 1,
        bevelEnabled: true,
        bevelSegments: 2,
        bevelSize: 0.25,
        bevelThickness: 0.25,
        curveSegments: 8,
        steps: 1,
      },
    );
    sliderGeometry.translate(0, 0, -0.25);
    const sliderMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xc4c8ce,
      roughness: 0.22,
      metalness: 0.95,
      clearcoat: 0.4,
      clearcoatRoughness: 0.18,
    });
    const slider = new THREE.Mesh(sliderGeometry, sliderMaterial);
    slider.position.set(0, SLIDER_OFFSET_Y, 1.4);
    pivot.add(slider);

    const grommetGeometry = new THREE.ExtrudeGeometry(ringShape(), {
      depth: 0.6,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.2,
      bevelThickness: 0.2,
      curveSegments: 24,
      steps: 1,
    });
    grommetGeometry.translate(0, 0, -0.2);
    const grommetMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xa7acb4,
      roughness: 0.26,
      metalness: 0.94,
      clearcoat: 0.36,
      clearcoatRoughness: 0.2,
    });
    const grommet = new THREE.Mesh(grommetGeometry, grommetMaterial);
    grommet.position.set(0, 0, 1.2);
    pivot.add(grommet);

    const lightTarget = new THREE.Object3D();
    lightTarget.position.set(SLOT_X, 120, 0);
    scene.add(lightTarget);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));

    const key = new THREE.DirectionalLight(0xfff4e6, 3.2);
    key.position.set(26, 184, 68);
    key.target = lightTarget;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xdbeafe, 1.1);
    fill.position.set(138, 132, 36);
    fill.target = lightTarget;
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffffff, 1.6);
    rim.position.set(82, 76, -64);
    rim.target = lightTarget;
    scene.add(rim);

    const endX: Spring = { value: 0, velocity: 0, target: 0 };
    const endY: Spring = { value: 0, velocity: 0, target: 0 };
    const cardX: Spring = { value: 0, velocity: 0, target: 0 };
    const cardY: Spring = { value: 0, velocity: 0, target: 0 };
    const twist: Spring = { value: 0, velocity: 0, target: 0 };

    let raf = 0;
    let last = 0;
    let accumulator = 0;
    let held = false;
    let pointerId = 0;
    let dragStartX = 0;
    let dragStartY = 0;
    let pointerX = 0;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
    };
    motionQuery.addEventListener("change", onMotionChange);

    const paint = () => {
      pivot.position.set(SLOT_X + cardX.value, SLOT_Y - cardY.value, 0);
      pivot.rotation.z = THREE.MathUtils.degToRad(-twist.value);
    };

    const render = () => {
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      const elapsed = Math.min((now - last) / 1000, 0.05);
      last = now;
      accumulator += elapsed;

      let moving = false;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const endMovingX = stepSpring(endX, 180, 22, STEP);
        const endMovingY = stepSpring(endY, 180, 22, STEP);
        cardX.target = endX.value;
        cardY.target = endY.value;
        twist.target = -cardX.value * 0.7;
        const cardMovingX = stepSpring(cardX, 120, 13, STEP);
        const cardMovingY = stepSpring(cardY, 120, 13, STEP);
        const twistMoving = stepSpring(twist, 90, 11, STEP);
        moving =
          endMovingX ||
          endMovingY ||
          cardMovingX ||
          cardMovingY ||
          twistMoving ||
          moving;
      }

      paint();
      render();

      if (moving || held) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      accumulator = 0;
      raf = requestAnimationFrame(tick);
    };

    const clamp = (value: number) =>
      Math.max(-LIMIT, Math.min(LIMIT, value));

    const trackPointer = (event: PointerEvent) => {
      const rect = gesture.getBoundingClientRect();
      pointerX = rect.width
        ? Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1))
        : 0;
      key.position.x = 26 + pointerX * 240;
      if (!held) render();
    };

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || held) return;
      held = true;
      pointerId = event.pointerId;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      setLive(true);
      gesture.setPointerCapture(event.pointerId);
      if (reducedMotion) {
        endX.target = 0;
        endY.target = 0;
      }
      wake();
    };

    const onMove = (event: PointerEvent) => {
      trackPointer(event);
      if (!held || event.pointerId !== pointerId) return;
      endX.target = reducedMotion ? 0 : clamp(event.clientX - dragStartX);
      endY.target = reducedMotion ? 0 : clamp(event.clientY - dragStartY);
      if (reducedMotion) {
        cardX.value = 0;
        cardY.value = 0;
        twist.value = 0;
        paint();
        render();
        return;
      }
      wake();
    };

    const onUp = (event: PointerEvent) => {
      if (!held || event.pointerId !== pointerId) return;
      held = false;
      setLive(false);
      endX.target = 0;
      endY.target = 0;
      wake();
    };

    const onLeave = () => {
      if (held) return;
      pointerX = 0;
      key.position.x = 26;
      render();
    };

    gesture.addEventListener("pointerdown", onDown);
    gesture.addEventListener("pointermove", onMove);
    gesture.addEventListener("pointerup", onUp);
    gesture.addEventListener("pointercancel", onUp);
    gesture.addEventListener("lostpointercapture", onUp);
    gesture.addEventListener("pointerleave", onLeave);

    paint();
    render();

    return () => {
      cancelAnimationFrame(raf);
      motionQuery.removeEventListener("change", onMotionChange);
      gesture.removeEventListener("pointerdown", onDown);
      gesture.removeEventListener("pointermove", onMove);
      gesture.removeEventListener("pointerup", onUp);
      gesture.removeEventListener("pointercancel", onUp);
      gesture.removeEventListener("lostpointercapture", onUp);
      gesture.removeEventListener("pointerleave", onLeave);

      if (gesture.hasPointerCapture(pointerId)) {
        gesture.releasePointerCapture(pointerId);
      }

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      const textures = new Set<THREE.Texture>();
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) geometries.add(mesh.geometry);
        if (mesh.material) {
          const meshMaterials = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          meshMaterials.forEach((material) => {
            materials.add(material);
            const map = (material as THREE.MeshStandardMaterial).map;
            if (map) textures.add(map);
          });
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      textures.forEach((texture) => texture.dispose());
      materials.forEach((material) => material.dispose());

      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, []);

  return (
    <div
      style={{
        position: "relative",
        width: 520,
        height: 430,
        background: "#f8fafc",
        fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
        overflow: "visible",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 520,
          height: 120,
          background: "#ffffff",
          border: "1px solid #cbd5e1",
          borderRadius: 8,
          boxSizing: "border-box",
        }}
      />

      {!failed && (
        <div
          style={{
            position: "absolute",
            top: 120,
            right: 16,
            width: CARD_W,
            height: 298,
            zIndex: 20,
            pointerEvents: "none",
          }}
        >
          <div
            ref={canvasHostRef}
            aria-hidden="true"
            style={{
              position: "absolute",
              top: -15,
              left: 0,
              width: CARD_W,
              height: 315,
              pointerEvents: "none",
            }}
          />
          <div
            ref={gestureRef}
            aria-label="HINAING civic intelligence access card"
            role="button"
            tabIndex={0}
            style={{
              position: "absolute",
              top: CARD_TOP,
              left: 0,
              width: CARD_W,
              height: CARD_H,
              pointerEvents: "auto",
              cursor: live ? "grabbing" : "grab",
              touchAction: "none",
              outline: "none",
            }}
          />
        </div>
      )}
    </div>
  );
}
