import {
  BufferGeometry,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Shape,
  SphereGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { journeySymbolStrokes, type JourneySymbol } from "./journey-symbols.ts";

export type Surface =
  "available" | "recommended" | "verified" | "unknown" | "unavailable" | "milestone" | "complete";

function bevel(points: readonly (readonly [number, number])[], depth: number, edge: number) {
  const shape = new Shape();
  points.forEach(([x, y], i) => (i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y)));
  shape.closePath();
  return new ExtrudeGeometry(shape, {
    depth,
    bevelThickness: edge,
    bevelSize: edge,
    bevelSegments: 2,
    steps: 1,
  });
}

const emblem: [number, number][] = [
  [-27, -28],
  [12, -31],
  [34, -19],
  [43, 5],
  [29, 26],
  [-12, 31],
  [-35, 18],
  [-42, -5],
];
const shield: [number, number][] = [
  [-25, 22],
  [0, 32],
  [25, 22],
  [25, -7],
  [15, -22],
  [0, -33],
  [-15, -22],
  [-25, -7],
];

function engraving(lines: number[][][]) {
  const pieces: BufferGeometry[] = [];
  const up = new Vector3(0, 1, 0);
  const rotation = new Quaternion();
  const matrix = new Matrix4();
  for (const line of lines) {
    line.forEach(([x = 0, y = 0], index) => {
      pieces.push(new SphereGeometry(1.65, 7, 5).translate(x, y, 0));
      const next = line[index + 1];
      if (!next) return;
      const direction = new Vector3(next[0]! - x, next[1]! - y, 0);
      rotation.setFromUnitVectors(up, direction.clone().normalize());
      matrix.makeRotationFromQuaternion(rotation);
      pieces.push(
        new CylinderGeometry(1.65, 1.65, direction.length(), 7)
          .applyMatrix4(matrix)
          .translate(x + direction.x / 2, y + direction.y / 2, 0),
      );
    });
  }
  const merged = mergeGeometries(pieces);
  pieces.forEach((geometry) => geometry.dispose());
  return merged;
}

const surfaces: Record<Surface, readonly [light: number, dark: number, side: number, ink: number]> =
  {
    available: [0xf6f8f4, 0x5f6660, 0x656e67, 0x1e2822],
    recommended: [0xc6f432, 0xc6f432, 0x728e28, 0x15210b],
    verified: [0xb7dc53, 0xb7dc53, 0x56772d, 0x172710],
    unknown: [0xd1d3cb, 0x454740, 0x50554c, 0x272e29],
    unavailable: [0xacaba6, 0x3e4140, 0x363836, 0x242823],
    milestone: [0xe1e7d8, 0x767e69, 0x596757, 0x262e1f],
    complete: [0xd3f878, 0xd3f878, 0x6f8c39, 0x202d11],
  };

export function createJourneyAssets(skin: "classic" | "studio" = "classic") {
  const base = bevel(emblem, 14, 3.2);
  const plate = bevel(
    emblem.map(([x, y]) => [x * 0.89, y * 0.86]),
    2.6,
    1.65,
  );
  const crest = bevel(shield, 9, 2.6);
  const crestInset = bevel(
    shield.map(([x, y]) => [x * 0.73, y * 0.76]),
    1.8,
    1,
  );
  const accent = engraving([
    [
      [-23, -19],
      [-16, -20],
      [-9, -21],
    ],
    [
      [14, 20],
      [22, 17],
    ],
  ]);
  const icons = Object.fromEntries(
    Object.entries(journeySymbolStrokes).map(([kind, lines]) => [kind, engraving(lines)]),
  ) as Record<JourneySymbol, BufferGeometry>;
  const studioShapes =
    skin === "studio"
      ? [
          [
            [-35, -27],
            [29, -27],
            [38, -17],
            [38, 20],
            [28, 30],
            [-29, 30],
            [-38, 21],
            [-38, -17],
          ],
          [
            [-39, -14],
            [-24, -31],
            [25, -31],
            [39, -13],
            [39, 15],
            [23, 32],
            [-23, 32],
            [-39, 16],
          ],
          [
            [-42, -10],
            [-17, -30],
            [20, -30],
            [42, -8],
            [28, 27],
            [0, 34],
            [-29, 25],
          ],
        ].map((points) => {
          const outline = points.map(([x, y]) => [x!, y!] as const);
          return {
            foot: bevel(outline, 10, 2.5),
            face: bevel(
              outline.map(([x, y]) => [x * 0.9, y * 0.87]),
              3,
              1.6,
            ),
          };
        })
      : [];
  // Layers are shared across all physical assets. Only the currently visible slots render.
  const highlight = new MeshStandardMaterial({ color: 0xccdfac, roughness: 0.48, metalness: 0.23 });
  const verifiedTrim = new MeshBasicMaterial({ color: 0xefffb5 });
  const materials = Object.fromEntries(
    Object.entries(surfaces).map(([key, [, , side, ink]]) => {
      return [
        key,
        {
          face: new MeshStandardMaterial({ roughness: 0.53, metalness: 0.16 }),
          side: new MeshStandardMaterial({ color: side, roughness: 0.53, metalness: 0.18 }),
          ink: new MeshBasicMaterial({ color: ink }),
        },
      ];
    }),
  ) as Record<
    Surface,
    { face: MeshStandardMaterial; side: MeshStandardMaterial; ink: MeshBasicMaterial }
  >;
  function theme(dark: boolean) {
    for (const [key, [light, night, side, ink]] of Object.entries(surfaces)) {
      const material = materials[key as Surface];
      material.face.color.setHex(dark ? night : light);
      material.side.color.setHex(
        dark && (key === "available" || key === "unknown") ? 0x38453c : side,
      );
      material.ink.color.setHex(
        dark && ["available", "unknown", "unavailable", "milestone"].includes(key) ? 0xe4eed5 : ink,
      );
    }
    highlight.color.setHex(dark ? 0xa5b993 : 0xe7f0d7);
  }
  function slot() {
    const holder = new Group();
    const model = new Group();
    const foot = new Mesh(base, materials.available.side);
    const face = new Mesh(plate, materials.available.face);
    const emblemCrest = new Mesh(crest, materials.milestone.side);
    const inset = new Mesh(crestInset, materials.milestone.face);
    const stamp = new Mesh(icons.concept, materials.available.ink);
    const trim = new Mesh<BufferGeometry, MeshStandardMaterial | MeshBasicMaterial>(
      accent,
      highlight,
    );
    foot.position.z = -8;
    face.position.z = 8;
    trim.position.z = 12.4;
    stamp.position.z = 14;
    emblemCrest.position.z = 8;
    inset.position.z = 18;
    emblemCrest.position.y = inset.position.y = 7;
    emblemCrest.scale.setScalar(1.11);
    inset.scale.setScalar(1.11);
    model.add(foot, face, trim, emblemCrest, inset, stamp);
    holder.add(model);
    holder.visible = false;
    function appearance(surface: Surface, symbol: JourneySymbol) {
      const trophy = surface === "milestone" || surface === "complete";
      const material = materials[surface];
      const shape =
        studioShapes[
          symbol === "project" || symbol === "crest"
            ? 2
            : symbol === "edit" || symbol === "layout" || symbol === "check"
              ? 1
              : 0
        ];
      foot.geometry = shape?.foot ?? base;
      face.geometry = shape?.face ?? plate;
      foot.material = material.side;
      face.material = material.face;
      emblemCrest.material = material.side;
      inset.material = material.face;
      stamp.geometry = icons[symbol];
      stamp.material = material.ink;
      stamp.position.z = trophy ? 22 : 14;
      stamp.position.y = trophy ? 7 : 0;
      stamp.scale.setScalar(surface === "verified" ? 1.22 : 1.06);
      emblemCrest.visible = inset.visible = trophy;
      trim.visible = !trophy;
      trim.material = surface === "verified" ? verifiedTrim : highlight;
      foot.scale.set(1, trophy ? 0.49 : 1, 1);
      face.scale.set(1, trophy ? 0.51 : 1, 1);
      foot.position.y = face.position.y = trophy ? -23 : 0;
      face.position.z = trophy ? 3 : 8;
    }
    return { holder, model, appearance };
  }
  return {
    theme,
    slot,
    dispose() {
      [
        base,
        plate,
        crest,
        crestInset,
        accent,
        ...Object.values(icons),
        ...studioShapes.flatMap((shape) => [shape.foot, shape.face]),
      ].forEach((item) => item.dispose());
      Object.values(materials).forEach(({ face, side, ink }) => {
        face.dispose();
        side.dispose();
        ink.dispose();
      });
      highlight.dispose();
      verifiedTrim.dispose();
    },
  };
}
