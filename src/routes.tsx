import { createBrowserRouter } from "react-router-dom";
import App from "./App";
import AgoraVideo from "./components/AgoraVideo";

const router = createBrowserRouter([
    {
        path : "/",
        element : <App />,
        children:[
            {
                path : "/",
                element  : <AgoraVideo />
            }
        ]
    }
])

export default router