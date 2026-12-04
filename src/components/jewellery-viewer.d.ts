export interface JewelleryViewerCleanup {
  (): void;
  resetView: () => void;
}

export function mountJewelleryViewer(
  container: HTMLElement,
  url: string,
  onReady?: () => void,
  onError?: () => void
): JewelleryViewerCleanup;
