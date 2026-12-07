import { useState, type ChangeEvent } from "react"
import { PiMouseLeftClickFill, PiMouseMiddleClickFill, PiMouseRightClickFill } from "react-icons/pi";
import "./App.css"
import { Canvas } from "./Canvas"
import { Layer } from "./types/Layer"
import { ExportSvgButton } from "./ExportSVGButton";

export default function App() {
  const [settingsIsOpen, setSettingsIsOpen] = useState(false);
  const [fillColor, setFillColor] = useState<string>("#000000");
  const [strokeColor, setStrokeColor] = useState<string>("#FFFFFF");
  const [lineWidth, setLineWidth] = useState<number>(2);
  const [layers] = useState<Layer[]>([new Layer("square", {rotation: 10, scaleX: 0.5, translateX: 20})])
  const [activeLayerIndex] = useState<number | null>(0)

  const HandleLineWidthChange = (e: ChangeEvent) => {
    const target = e.target as HTMLInputElement;
    let value = parseInt(target.value)
    if (value < 0) {
      value = 0
    }
    setLineWidth(value)
  }
  return <main>
    <Canvas CurrentSettings={{ fillColor, strokeColor, lineWidth }} layers={layers} activeLayerIndex={activeLayerIndex} />
    <div id="instruction-bar">
      <span><PiMouseLeftClickFill /> Draw</span>
      <span><PiMouseMiddleClickFill /> Pan / Zoom</span>
      <span><PiMouseRightClickFill /> Erase</span>
    </div>

    {!settingsIsOpen && <button title="Open settings" style={{ position: "fixed", top: "1rem", right: "1rem" }}
      onClick={() => { setSettingsIsOpen(true) }}>
      Settings
    </button>}

    <aside id="settings-panel" className={settingsIsOpen ? "open" : "close"}>
      <details>
        <summary>Paint Settings</summary>
        <form onSubmit={(e) => { e.preventDefault() }} id="paint-settings">
          <label>
            <span>Fill Color:</span>
            <input name="fill-color" type="color" value={fillColor} onChange={(e) => setFillColor(e.target.value)} />
          </label>
          <label>
            <span>Stroke Color:</span>
            <input name="stroke-color" type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} />
          </label>
          <label>
            <span>Stroke Width:</span>
            <input name="stroke-width" type="number" value={lineWidth} onChange={HandleLineWidthChange} />
          </label>
        </form>
      </details>
      {/* {activeLayerIndex != null &&
        <details>
          <summary>Layer Settings</summary>
          <form onSubmit={(e) => { e.preventDefault() }} id="layer-settings">
            <label>
              <span>Layer Name: </span>
              <input name="layer-name" type="text" value={layers[activeLayerIndex].name} />
            </label>
          </form>
        </details>
      } */}
      <details>
        <summary>Export</summary>
        <form onSubmit={(e) => { e.preventDefault() }} id="export">
          <ExportSvgButton
            layers={layers}
            filename="artwork.svg"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            Download SVG
          </ExportSvgButton>
        </form>
      </details>
      <button onClick={() => { setSettingsIsOpen(false) }} style={{ marginTop: "1rem", width: "100%" }}>Collapse</button>
    </aside>

  </main>
}