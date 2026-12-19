"use client";

import { useEffect } from "react";
import { consumeCodeDialogMarker } from "@/lib/code-dialog";

export function CodeDialogArrival({ marker }: { marker: string | undefined }) {
  useEffect(() => { consumeCodeDialogMarker(marker, document); }, [marker]);
  return null;
}
