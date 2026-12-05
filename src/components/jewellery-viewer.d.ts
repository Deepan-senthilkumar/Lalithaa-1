export interface JewelleryViewerCleanup {
  (): void;
  resetView: () => void;
  setMetalFinish?: (metalLabel: string) => void;
}

export function mountJewelleryViewer(
  container: HTMLElement,
  url: string,
  onReady?: () => void,
  onError?: () => void,
  initialMetalFinish?: string
): JewelleryViewerCleanup;
