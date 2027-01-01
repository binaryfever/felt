import { createRoot } from "react-dom/client";
import { CameraFlow } from "./felt/camera/CameraFlow.tsx";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(<CameraFlow />);
