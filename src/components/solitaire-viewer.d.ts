export interface SolitaireViewerHandle {
  (): void;
  setProgress: (progress: number) => void;
  renderIfVisible: () => void;
}

export function mountSolitaireViewer(
  container: HTMLElement,
  url: string,
  initialProgress: number,
  onReady?: () => void,
  onError?: () => void
): SolitaireViewerHandle;
