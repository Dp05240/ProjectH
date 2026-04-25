export const buildInspectUrl = (ploId: string): string => {
  const base = import.meta.env.VITE_APP_URL ?? window.location.origin
  return `${base}/inspect/${ploId}`
}
