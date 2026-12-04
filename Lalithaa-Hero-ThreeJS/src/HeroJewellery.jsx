import { useEffect, useRef, useState } from "react";
import "./hero-jewellery.css";

const PRODUCTS = {
  earring: {
    name: "Diamond Drop Earring",
    file: "lalithaa-earring-open-gallery.glb",
  },
  necklace: {
    name: "Floral Diamond Choker",
    file: "lalithaa-necklace-open-gallery.glb",
  },
};

export default function HeroJewellery({ assetBase = "" }) {
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState("loading");
  const dialog = useRef(null);
  const stage = useRef(null);
  const trigger = useRef(null);

  function open(event, key) {
    trigger.current = event.currentTarget;
    setStatus("loading");
    setProduct(PRODUCTS[key]);
    dialog.current.showModal();
  }

  useEffect(() => {
    if (!product) return;
    let cancelled = false;
    let cleanup;
    import("./jewellery-viewer.mjs")
      .then(({ mountJewelleryViewer }) => {
        if (cancelled) return;
        cleanup = mountJewelleryViewer(
          stage.current,
          assetBase + "/models/" + product.file,
          () => {
            if (!cancelled) setStatus("ready");
          },
          () => {
            if (!cancelled) setStatus("error");
          },
        );
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [assetBase, product]);

  return (
    <div className="lj-portrait">
      <img
        src={assetBase + "/images/hero-woman-full-colour.png"}
        alt="Model wearing a floral diamond choker and drop earrings"
      />
      <button
        className="lj-hotspot lj-earring"
        onClick={(e) => open(e, "earring")}
        aria-label="View earring in 3D"
      >
        ◇
      </button>
      <button
        className="lj-hotspot lj-necklace"
        onClick={(e) => open(e, "necklace")}
        aria-label="View necklace in 3D"
      >
        ◇
      </button>
      <dialog
        className="lj-dialog"
        ref={dialog}
        aria-labelledby="lj-model-title"
        onClose={() => {
          setProduct(null);
          trigger.current?.focus();
        }}
      >
        <div className="lj-dialog-header">
          <h2 id="lj-model-title">{product?.name}</h2>
          <button
            autoFocus
            type="button"
            onClick={() => dialog.current.close()}
          >
            Close
          </button>
        </div>
        <div
          className="lj-stage"
          ref={stage}
          aria-label="Rotatable 3D jewellery preview"
        />
        <p role="status">
          {status === "loading"
            ? "Loading 3D preview…"
            : status === "error"
              ? "3D preview unavailable on this device."
              : "Drag to rotate. Scroll or pinch to zoom."}
        </p>
        <p>Illustrative model based on the hero photograph.</p>
      </dialog>
    </div>
  );
}
