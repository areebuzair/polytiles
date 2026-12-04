import { useState, type ChangeEvent } from "react"
import { PiMouseLeftClickFill, PiMouseMiddleClickFill, PiMouseRightClickFill } from "react-icons/pi";
import "./App.css"
import { Canvas } from "./Canvas"
import { Layer } from "./types/Layer"

export default function App() {
  const [fillColor, setFillColor] = useState<string>("#000000");
  const [strokeColor, setStrokeColor] = useState<string>("#FFFFFF");
  const [lineWidth, setLineWidth] = useState<number>(2);
  const [layers, setLayers] = useState<Layer[]>([new Layer()])
  const [activeLayerIndex, setActiveLayerIndex] = useState<number | null>(0)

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

    <aside id="settings-panel">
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
    </aside>

  </main>
}