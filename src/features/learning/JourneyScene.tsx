import { createRoot, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import {
  DirectionalLight,
  Group,
  HemisphereLight,
  MathUtils,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { createJourneyAssets, type Surface } from "./journey-assets";
import type { JourneySymbol } from "./journey-symbols";

const slotLimit = 18;
const visualSelector = "[data-journey-visual]";
type MapRef = RefObject<HTMLElement | null>;
type Visual = {
  element: HTMLElement;
  key: string;
  left: number;
  top: number;
  width: number;
  height: number;
  surface: Surface;
  symbol: JourneySymbol;
  pending: boolean;
};
type Slot = ReturnType<ReturnType<typeof createJourneyAssets>["slot"]> & {
  key: string;
  surface: Surface | undefined;
  symbol: JourneySymbol | undefined;
  pulse: number;
};

export default function JourneyScene({
  map,
  skin = "classic",
}: {
  map: MapRef;
  skin?: "classic" | "studio";
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = map.current;
    if (!canvas || !container) return;
    let stopped = false;
    let renderer: WebGLRenderer | undefined;
    let backend = "WebGL 2";
    const fallback = (reason: string) => {
      if (stopped) return;
      stopped = true;
      container.dataset["renderer"] = "css";
      container.dataset["rendererReason"] = reason;
      delete canvas.dataset["active"];
      clearVisuals(container);
      root?.unmount();
      root = undefined;
      renderer?.dispose();
      renderer = undefined;
    };
    const lost = () => fallback("context-lost");
    let root: ReturnType<typeof createRoot<HTMLCanvasElement>> | undefined;
    canvas.addEventListener("webglcontextlost", lost, { once: true });
    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      const context = renderer.getContext();
      const debug = context.getExtension("WEBGL_debug_renderer_info");
      if (debug) backend = String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL));
      renderer.setClearColor(0x000000, 0);
      const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1200);
      camera.position.z = 600;
      const scene = new Scene();
      const key = new DirectionalLight(0xfffff4, 2.95);
      key.position.set(-240, 300, 400);
      const rim = new DirectionalLight(0xe3f3ff, 1.0);
      rim.position.set(220, 20, 100);
      scene.add(new HemisphereLight(0xf0f6e7, 0x373b29, 1.65), key, rim);
      root = createRoot(canvas);
      void root
        .configure({
          gl: renderer,
          scene,
          camera,
          flat: true,
          frameloop: "demand",
          dpr: 1.25,
          size: { width: canvas.clientWidth, height: canvas.clientHeight, top: 0, left: 0 },
        })
        .then((configured) => {
          if (!stopped)
            configured.render(
              <SceneLayout
                map={container}
                canvas={canvas}
                backend={backend}
                fail={fallback}
                skin={skin}
              />,
            );
        })
        .catch(() => fallback("renderer-initialization"));
    } catch {
      fallback("context-unavailable");
    }
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      stopped = true;
      clearVisuals(container);
      root?.unmount();
      renderer?.dispose();
    };
  }, [map, skin]);

  return createPortal(
    <canvas
      ref={canvasRef}
      className={skin === "studio" ? "lv2-journey-scene" : "journey-scene"}
      aria-hidden="true"
    />,
    document.body,
  );
}

function clearVisuals(map: HTMLElement) {
  map.querySelectorAll<HTMLElement>("[data-webgl]").forEach((element) => {
    delete element.dataset["webgl"];
  });
}

function SceneLayout({
  map,
  canvas,
  backend,
  fail,
  skin,
}: {
  map: HTMLElement;
  canvas: HTMLCanvasElement;
  backend: string;
  fail: (reason: string) => void;
  skin: "classic" | "studio";
}) {
  const { scene, camera, invalidate, setSize, setDpr, gl } = useThree();
  const registry = useRef<ReturnType<typeof createJourneyAssets> | null>(null);
  const slots = useRef<Slot[]>([]);
  const history = useRef(new Map<string, Surface>());
  const layoutDirty = useRef(true);
  const targets = useRef<Visual[]>([]);
  const pointer = useRef<HTMLElement | null>(null);
  const reduced = useRef(false);
  const theme = useRef("");
  const rendered = useRef(new Set<HTMLElement>());
  const firstFrame = useRef(true);
  const sample = useRef({ frames: 0, maxMs: 0, sumMs: 0 });
  useEffect(() => {
    let active: ReturnType<typeof createJourneyAssets>;
    try {
      active = createJourneyAssets(skin);
    } catch {
      fail("renderer-assets");
      return;
    }
    const pool = new Group();
    registry.current = active;
    slots.current = Array.from({ length: slotLimit }, () => ({
      ...active.slot(),
      key: "",
      surface: undefined,
      symbol: undefined,
      pulse: 0,
    }));
    pool.add(...slots.current.map(({ holder }) => holder));
    scene.add(pool);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const invalidateLayout = () => {
      layoutDirty.current = true;
      invalidate();
    };
    const motionChanged = () => {
      reduced.current = motion.matches;
      invalidate();
    };
    const pointerChanged = (event: PointerEvent) => {
      pointer.current =
        event.type === "pointerout"
          ? null
          : ((event.target as HTMLElement | null)?.closest<HTMLElement>(visualSelector) ?? null);
      invalidate();
    };
    const size = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      setDpr(Math.min(1.25, Math.sqrt(3_000_000 / Math.max(width * height, 1))));
      setSize(width, height);
      invalidateLayout();
    };
    const seen = new ResizeObserver(invalidateLayout);
    seen.observe(map);
    const changes = new MutationObserver(invalidateLayout);
    changes.observe(map, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: [
        "data-surface",
        "data-symbol",
        "data-journey-theme",
        "data-state",
        "data-pending",
      ],
    });
    const repaint = () => invalidate();
    window.addEventListener("scroll", repaint, { passive: true, capture: true });
    window.addEventListener("resize", size, { passive: true });
    motion.addEventListener("change", motionChanged);
    map.addEventListener("pointerover", pointerChanged);
    map.addEventListener("pointerout", pointerChanged);
    map.addEventListener("pointerdown", pointerChanged);
    window.addEventListener("pointerup", repaint);
    window.addEventListener("pointercancel", repaint);
    map.addEventListener("focusin", repaint);
    map.addEventListener("focusout", repaint);
    motionChanged();
    size();
    return () => {
      scene.remove(pool);
      active.dispose();
      registry.current = null;
      seen.disconnect();
      changes.disconnect();
      window.removeEventListener("scroll", repaint, true);
      window.removeEventListener("resize", size);
      motion.removeEventListener("change", motionChanged);
      map.removeEventListener("pointerover", pointerChanged);
      map.removeEventListener("pointerout", pointerChanged);
      map.removeEventListener("pointerdown", pointerChanged);
      window.removeEventListener("pointerup", repaint);
      window.removeEventListener("pointercancel", repaint);
      map.removeEventListener("focusin", repaint);
      map.removeEventListener("focusout", repaint);
    };
  }, [canvas, map, invalidate, scene, setSize, setDpr, fail, skin]);

  useFrame((state, delta) => {
    if (!registry.current) return;
    try {
      const frameStarted = performance.now();
      const mapBox = map.getBoundingClientRect();
      if (layoutDirty.current) {
        targets.current = Array.from(
          map.querySelectorAll<HTMLElement>(visualSelector),
          (element) => {
            const rect = element.getBoundingClientRect();
            return {
              element,
              key: element.dataset["journeyVisual"]!,
              left: rect.left - mapBox.left,
              top: rect.top - mapBox.top,
              width: rect.width,
              height: rect.height,
              surface: element.dataset["surface"] as Surface,
              symbol: element.dataset["symbol"] as JourneySymbol,
              pending: element.dataset["pending"] === "true",
            };
          },
        );
        layoutDirty.current = false;
      }
      const currentTheme = map.dataset["journeyTheme"] ?? "light";
      if (theme.current !== currentTheme) {
        registry.current.theme(currentTheme === "dark");
        theme.current = currentTheme;
      }
      const nextRendered = new Set<HTMLElement>();
      const { width, height } = state.size;
      const ortho = camera as OrthographicCamera;
      if (ortho.right !== width / 2 || ortho.top !== height / 2) {
        ortho.left = -width / 2;
        ortho.right = width / 2;
        ortho.top = height / 2;
        ortho.bottom = -height / 2;
        ortho.updateProjectionMatrix();
      }
      const dock = document.querySelector<HTMLElement>(".peer-bottom-nav");
      const dockTop =
        dock && dock.getClientRects().length ? dock.getBoundingClientRect().top : height;
      let motion = false;
      let count = 0;
      const dt = Math.max(1 / 90, Math.min(delta, 0.04));
      for (const {
        element,
        key,
        surface,
        symbol,
        pending,
        left,
        top,
        width: nodeWidth,
        height: nodeHeight,
      } of targets.current) {
        const previous = history.current.get(key);
        const pulse =
          previous &&
          previous !== "unknown" &&
          previous !== surface &&
          ["complete", "verified", "recommended"].includes(surface);
        if (pending) history.current.delete(key);
        else history.current.set(key, surface);
        const y = top + mapBox.top;
        if (!nodeWidth || y + nodeHeight <= 0 || y >= dockTop || count >= slotLimit) continue;
        const slot = slots.current[count++]!;
        const changed = slot.key !== key;
        if (changed || slot.symbol !== symbol || slot.surface !== surface) {
          slot.appearance(surface, symbol);
          if (pulse && !reduced.current) slot.pulse = 0.43;
          else if (changed) slot.pulse = 0;
          slot.key = key;
          slot.surface = surface;
          slot.symbol = symbol;
        }
        const interactive =
          !reduced.current &&
          (pointer.current === element || element.matches(":focus-visible, [data-state='open']"));
        const pressed = interactive && element.matches(":active");
        const tilt = interactive ? 0.25 : 0.37;
        const yaw = interactive ? -0.2 : -0.1;
        const ratio = nodeWidth / 104;
        slot.pulse = reduced.current ? 0 : Math.max(0, slot.pulse - dt);
        const lift =
          (pressed ? -3 : interactive ? 5 : 0) + Math.sin((slot.pulse / 0.43) * Math.PI) * 7;
        const amount = changed || reduced.current ? 1 : 1 - Math.exp(-18 * dt);
        slot.model.rotation.x = MathUtils.lerp(slot.model.rotation.x, tilt, amount);
        slot.model.rotation.y = MathUtils.lerp(slot.model.rotation.y, yaw, amount);
        slot.model.position.y = MathUtils.lerp(slot.model.position.y, lift, amount);
        slot.model.scale.setScalar(MathUtils.lerp(slot.model.scale.x, pressed ? 0.94 : 1, amount));
        motion ||=
          slot.pulse > 0 ||
          Math.abs(slot.model.rotation.x - tilt) > 0.005 ||
          Math.abs(slot.model.position.y - lift) > 0.2 ||
          Math.abs(slot.model.scale.x - (pressed ? 0.94 : 1)) > 0.004;
        slot.holder.position.set(
          mapBox.left + left + nodeWidth / 2 - width / 2,
          height / 2 - y - nodeHeight / 2,
          0,
        );
        slot.holder.scale.setScalar(ratio);
        slot.holder.visible = true;
        nextRendered.add(element);
      }
      for (const slot of slots.current.slice(count)) slot.holder.visible = false;
      gl.render(scene, camera);
      rendered.current.forEach((element) => {
        if (!nextRendered.has(element)) delete element.dataset["webgl"];
      });
      nextRendered.forEach((element) => {
        if (!rendered.current.has(element)) element.dataset["webgl"] = "";
      });
      rendered.current = nextRendered;
      if (firstFrame.current && count && gl.info.render.calls) {
        firstFrame.current = false;
        map.dataset["renderer"] = "webgl";
        delete map.dataset["rendererReason"];
        canvas.dataset["active"] = "";
        canvas.dataset["backend"] = backend;
      }
      const elapsed = performance.now() - frameStarted;
      const stats = sample.current;
      stats.frames++;
      stats.sumMs += elapsed;
      stats.maxMs = Math.max(stats.maxMs, elapsed);
      canvas.dataset["frames"] = String(stats.frames);
      canvas.dataset["frameMeanMs"] = (stats.sumMs / stats.frames).toFixed(2);
      canvas.dataset["frameMaxMs"] = stats.maxMs.toFixed(2);
      canvas.dataset["activeSlots"] = String(count);
      canvas.dataset["drawCalls"] = String(gl.info.render.calls);
      canvas.dataset["geometries"] = String(gl.info.memory.geometries);
      canvas.dataset["textures"] = String(gl.info.memory.textures);
      canvas.dataset["dpr"] = gl.getPixelRatio().toFixed(2);
      if (motion) invalidate();
    } catch {
      fail("renderer-frame");
    }
  }, 1);
  return null;
}
