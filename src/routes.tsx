import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "./App";
import AgoraVideo from "./components/AgoraVideo";
import Lobby from "./components/Lobby";

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                index: true,
                element: <Navigate to="/lobby" replace />
            },
            {
                path: "lobby",
                element: <Lobby />
            },
            {
                path: "videoRoom/:channelName",
                element: <AgoraVideo />
            }
        ]
    }
]);

export default router;