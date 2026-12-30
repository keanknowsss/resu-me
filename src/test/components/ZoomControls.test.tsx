import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import ZoomControls from "@/components/ZoomControls";

/** As App wires them. */
function Zoom() {
  const [zoom, setZoom] = useState(100);

  return <ZoomControls zoom={zoom} onChange={setZoom} />;
}

const zoomOut = () => screen.getByRole("button", { name: "Zoom out" });
const zoomIn = () => screen.getByRole("button", { name: "Zoom in" });
const level = () => screen.getByRole("button", { name: /reset Zoom to 100%/ });

describe("ZoomControls", () => {
  it("steps by 25 and resets to 100% from the percentage", async () => {
    const user = userEvent.setup();
    const { container } = render(<Zoom />);

    expect(level()).toHaveAccessibleName("100%, reset Zoom to 100%");
    await user.click(zoomIn());
    expect(level()).toHaveTextContent("125%");
    // What a screen reader says of the press.
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent("125%");
    await user.click(zoomOut());
    await user.click(zoomOut());
    expect(level()).toHaveTextContent("75%");
    await user.click(level());
    expect(level()).toHaveTextContent("100%");
  });

  it.each([
    ["50%", zoomOut],
    ["200%", zoomIn],
  ])("stops at %s, keeping the focus", async (limit, button) => {
    const user = userEvent.setup();
    render(<Zoom />);

    for (let press = 0; press < 6; press += 1) await user.click(button());

    expect(level()).toHaveTextContent(limit);
    expect(button()).toHaveAttribute("aria-disabled", "true");
    expect(button()).toBeEnabled();
    expect(button()).toHaveFocus();
  });
});
