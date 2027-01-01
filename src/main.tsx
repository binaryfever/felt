import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import StudioApp from "./felt/studio/StudioApp.tsx";
import "./styles/index.css";

const path = window.location.pathname.replace(/\/+$/, "") || "/";
const Root = path === "/studio" || path.startsWith("/studio/") ? StudioApp : App;

createRoot(document.getElementById("root")!).render(<Root />);
