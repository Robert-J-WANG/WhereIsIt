import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";

import { detectBarcode } from "@/lib/detect-barcode";

type BarcodeScannerProps = {
  onDetected: (barcode: string) => void;
};

// The four corners of the frame that shows where to hold the barcode.
const frameCorners = [
  "top-0 left-0 rounded-tl-lg border-t-4 border-l-4",
  "top-0 right-0 rounded-tr-lg border-t-4 border-r-4",
  "bottom-0 left-0 rounded-bl-lg border-b-4 border-l-4",
  "right-0 bottom-0 rounded-br-lg border-r-4 border-b-4",
];

// Shows the camera and reports the first barcode it reads.
// The camera is off after a scan, after an error and when the user leaves.
export function BarcodeScanner({ onDetected }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);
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
          setIsReady(true);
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
        instead.
      </p>
    );
  }

  return (
    <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-black text-white">
      <video
        className="size-full object-cover"
        // iPhone opens the video in full screen without playsInline.
        muted
        playsInline
        ref={videoRef}
      />

      {isReady ? (
        // Decoration only. The whole picture is checked, not just the frame.
        <div aria-hidden="true" className="absolute inset-x-10 inset-y-14">
          {frameCorners.map((corner) => (
            <span
              className={`absolute size-8 border-white ${corner}`}
              key={corner}
            />
          ))}
          <span className="absolute inset-x-4 top-1/2 h-0.5 animate-pulse bg-white motion-reduce:animate-none" />
        </div>
      ) : (
        <p className="absolute inset-0 grid place-content-center justify-items-center gap-2 text-sm">
          <Camera aria-hidden="true" className="size-8" />
          Starting the camera…
        </p>
      )}
    </div>
  );
}
