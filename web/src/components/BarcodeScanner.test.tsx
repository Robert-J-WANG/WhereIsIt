import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { BarcodeScanner } from "@/components/BarcodeScanner";

//————Replacements————
// The test environment has no camera, so the camera and detection are replaced.
const getUserMedia = vi.fn();
const stopTrack = vi.fn();

vi.mock("@/lib/detect-barcode", () => ({
  detectBarcode: async () => "2000000000077",
}));

// jsdom does not provide a camera or play video.
beforeEach(() => {
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia },
  });
  HTMLMediaElement.prototype.play = async () => undefined;
});

//————Tests————
describe("BarcodeScanner", () => {
  it("shows a message while the camera is starting", () => {
    // The request stays open, as it does while the user decides.
    getUserMedia.mockReturnValue(new Promise(() => undefined));

    render(<BarcodeScanner onDetected={vi.fn()} />);

    expect(screen.getByText("Starting the camera…")).toBeInTheDocument();
  });

  it("reports the barcode and stops the camera", async () => {
    getUserMedia.mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] });
    const onDetected = vi.fn();

    render(<BarcodeScanner onDetected={onDetected} />);

    await waitFor(() => {
      expect(onDetected).toHaveBeenCalledWith("2000000000077");
    });
    // The camera must not stay on after a scan.
    expect(stopTrack).toHaveBeenCalled();
  });

  it("shows a message when the camera is not available", async () => {
    // The browser rejects the request when the user blocks the camera.
    getUserMedia.mockRejectedValue(new Error("Camera blocked"));

    render(<BarcodeScanner onDetected={vi.fn()} />);

    expect(
      await screen.findByText(/The camera is not available/),
    ).toBeInTheDocument();
  });
});
