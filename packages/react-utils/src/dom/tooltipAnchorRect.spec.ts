import tooltipAnchorRect from './tooltipAnchorRect';

const rect = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
  width,
  height,
});

describe('tooltipAnchorRect', () => {
  it('anchors horizontally at the pointer with zero width', () => {
    const result = tooltipAnchorRect({ x: 130, y: 120 }, rect(100, 100, 200, 24));
    expect(result.left).toBe(130);
    expect(result.right).toBe(130);
    expect(result.width).toBe(0);
  });

  it('keeps the trigger vertical edges for a short element', () => {
    const result = tooltipAnchorRect({ x: 130, y: 110 }, rect(100, 100, 200, 24));
    expect(result.top).toBe(100);
    expect(result.bottom).toBe(124);
    expect(result.height).toBe(24);
  });

  it('clamps a pointer outside the trigger', () => {
    expect(tooltipAnchorRect({ x: 50, y: 110 }, rect(100, 100, 200, 24)).left).toBe(100);
    expect(tooltipAnchorRect({ x: 999, y: 110 }, rect(100, 100, 200, 24)).left).toBe(300);
  });

  it('hangs from the cursor row on a tall element without leaving its bounds', () => {
    const middle = tooltipAnchorRect({ x: 150, y: 200 }, rect(100, 100, 280, 240));
    expect(middle.top).toBe(190);
    expect(middle.bottom).toBe(210);

    const topEdge = tooltipAnchorRect({ x: 150, y: 102 }, rect(100, 100, 280, 240));
    expect(topEdge.top).toBe(100);
    expect(topEdge.bottom).toBe(112);
  });

  it('swaps axes for left/right tooltips', () => {
    const result = tooltipAnchorRect({ x: 130, y: 112 }, rect(100, 100, 200, 24), 'left');
    expect(result.left).toBe(100);
    expect(result.right).toBe(300);
    expect(result.top).toBe(112);
    expect(result.height).toBe(0);
  });
});
