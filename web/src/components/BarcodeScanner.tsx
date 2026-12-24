import { useEffect, useRef, useState } from "react";

import { detectBarcode } from "@/lib/detect-barcode";

type BarcodeScannerProps = {
  onDetected: (barcode: string) => void;
};

// Shows the camera and reports the first barcode it reads.
// The camera is off after a scan, after an error and when the user leaves.
export function BarcodeScanner({ onDetected }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    //————Shared state————
    // False once scanning has ended, so late results are ignored.
    let isActive = true;
    let stream: MediaStream | null = null;
    let timer: number | undefined;

    //————1. Open the camera————
    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          // Prefer the back camera on a phone.
          video: { facingMode: "environment" },
        });

        // The user may have left the page while the browser asked for access.
        if (!isActive || !videoRef.current) {
          stopCamera();
          return;
        }

        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        // The user may also have left while the video was starting.
        if (isActive) {
          timer = window.setInterval(scanFrame, 300);
        }
      } catch {
        showError();
      }
    }

    //————2. Read the video frames————
    // Runs every 300 ms until a barcode is found.
    async function scanFrame() {
      if (!videoRef.current) {
        return;
      }

      try {
        const barcode = await detectBarcode(videoRef.current);

        // Two frames can be checked at once. Only the first result counts.
        if (barcode && isActive) {
          stopCamera();
          onDetected(barcode);
        }
      } catch {
        showError();
      }
    }

    //————3. Stop on an error, a scan or when leaving————
    function showError() {
      if (isActive) {
        stopCamera();
        setHasError(true);
      }
    }

    function stopCamera() {
      isActive = false;
      window.clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
    }

    //————Start and clean up————
    startCamera();

    // React runs this when the user leaves the page.
    return stopCamera;
  }, [onDetected]);

  //————Page output————
  if (hasError) {
    return (
      <p className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">
        The camera is not available. Allow camera access, or type the number
        below.
      </p>
    );
  }

  return (
    <video
      className="aspect-4/3 w-full rounded-lg bg-black object-cover"
      // iPhone opens the video in full screen without playsInline.
      muted
      playsInline
      ref={videoRef}
    />
  );
}
