import { Suspense } from "react";
import PreviewContent from "./PreviewContent";

export default function PreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-white">
          Cargando...
        </div>
      }
    >
      <PreviewContent />
    </Suspense>
  );
}
