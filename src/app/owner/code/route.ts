import { redirectToCodeDialog } from "@/lib/code-dialog-server";

// Server Component guards cannot set cookies during rendering. This fallback
// handler sets only UI intent and immediately returns to the clean home URL.
export function GET(request: Request) {
  return redirectToCodeDialog(request.url);
}
