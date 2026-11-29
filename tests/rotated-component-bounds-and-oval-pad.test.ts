import { expect, test } from "bun:test"
import { extractPadsBoardGeometry, parsePads } from "padsts"
import { getComponentBounds } from "../lib/internal/geometry"
import { getPlatedHoleShape } from "../lib/internal/plated-hole-shape"

test("getComponentBounds rotates pad and hole extents and getPlatedHoleShape preserves pill shape for rotated oval pads with circular drills", async () => {
  const fixtureUrl = new URL("./fixtures/thermal-vias.asc", import.meta.url)
  const baseGeometry = extractPadsBoardGeometry(
    parsePads(await Bun.file(fixtureUrl).bytes()),
  )
  const geometry = {
    ...baseGeometry,
    pads: [
      {
        reference: "J1",
        pinNumber: "1",
        decalName: "HDR1",
        layer: 1,
        center: { x: 0, y: 0 },
        width: 1_000_000,
        height: 4_000_000,
        rotation: 90,
        shape: "oval" as const,
      },
    ],
    holes: [
      {
        reference: "J1",
        pinNumber: "1",
        decalName: "HDR1",
        startLayer: 1,
        endLayer: 2,
        center: { x: 0, y: 0 },
        width: 800_000,
        height: 800_000,
        rotation: 0,
        plated: true,
      },
    ],
    paths: [],
    circles: [],
    texts: [],
  }

  const bounds = getComponentBounds(geometry, "J1")
  expect(bounds).toBeDefined()
  expect(bounds!.minimumX).toBeCloseTo(-2_000_000, 3)
  expect(bounds!.maximumX).toBeCloseTo(2_000_000, 3)
  expect(bounds!.minimumY).toBeCloseTo(-500_000, 3)
  expect(bounds!.maximumY).toBeCloseTo(500_000, 3)

  const platedHoleShape = getPlatedHoleShape({
    hole: geometry.holes[0]!,
    pad: geometry.pads[0]!,
  })
  expect(platedHoleShape.shape).toBe("pill")
  expect(platedHoleShape.ccw_rotation).toBe(90)
  expect(platedHoleShape.hole_width).toBeCloseTo(0.8, 6)
  expect(platedHoleShape.outer_width).toBeCloseTo(1, 6)
  expect(platedHoleShape.outer_height).toBeCloseTo(4, 6)
})
