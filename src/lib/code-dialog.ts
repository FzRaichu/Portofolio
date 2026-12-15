// UI intent only. This cookie is never accepted as FER proof or an owner session.
export const CODE_DIALOG_COOKIE = "portfolio_open_code";
export const CODE_DIALOG_MAX_AGE = 60;

let requestId: string | null = null;
const listeners = new Set<() => void>();

export function subscribeCodeDialog(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export const getCodeDialogRequest = () => requestId;
export const getServerCodeDialogRequest = () => null;

export function clearCodeDialogRequest() {
  requestId = null;
  for (const listener of listeners) listener();
}

/** Consume before notifying, so Strict Mode, refresh and Skip cannot replay it. */
export function consumeCodeDialogMarker(marker: string | undefined, cookieDocument: Pick<Document, "cookie">) {
  if (!marker || !/^[a-f0-9-]{36}$/.test(marker) ||
    !cookieDocument.cookie.split(";").some((part) => part.trim() === `${CODE_DIALOG_COOKIE}=${marker}`)) return false;
  cookieDocument.cookie = `${CODE_DIALOG_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
  requestId = marker;
  for (const listener of listeners) listener();
  return true;
}
