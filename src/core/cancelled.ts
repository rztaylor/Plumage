/**
 * Whether something thrown means the person called the action off, as Escape does in the eyedropper.
 * It goes by the error's name, not its class: each window has its own `DOMException`, so one thrown
 * in the Settings window or a popout is not an instance of the one this code sees.
 */
export function isCancelled(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { name?: unknown }).name === "AbortError";
}
