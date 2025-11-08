\# 🎥 Agora Video Call - Proof of Concept (POC)



\## 🧩 Overview

This project is a \*\*Proof of Concept (POC)\*\* demonstrating the implementation of \*\*real-time video calling\*\* using the \*\*Agora RTC SDK\*\* across multiple frontend frameworks — \*\*Angular 20\*\* and \*\*React 19\*\* — with a \*\*.NET 8 Web API\*\* backend.



The objective of this POC is to validate seamless integration of \*\*Agora’s Real-Time Communication (RTC)\*\* capabilities, including token generation, secure channel joining, local/remote media handling, and user control over microphone and camera states.



---



\## 🎯 Key Objectives

\- Implement Agora’s \*\*video calling features\*\* using token-based authentication.  

\- Integrate \*\*Angular 20\*\* and \*\*React 19\*\* clients with a common \*\*ASP.NET Core 8\*\* backend.  

\- Explore cross-framework integration patterns with \*\*Agora SDK\*\*.  

\- Test essential functionalities like:

&nbsp; - Joining/leaving channels  

&nbsp; - Mute/unmute  

&nbsp; - Camera on/off  

&nbsp; - Handling multiple participants  



---



\## ⚙️ Tech Stack



| Layer | Technology |

|-------|-------------|

| \*\*Frontend 1\*\* | Angular 20 (Standalone Components, RxJS, TypeScript) |

| \*\*Frontend 2\*\* | React 19 (Vite, Hooks, Functional Components) |

| \*\*Backend\*\* | ASP.NET Core 8 (Web API) |

| \*\*Video SDK\*\* | Agora RTC SDK |

| \*\*Package Manager\*\* | npm |

| \*\*Language\*\* | TypeScript / C# |



---



\## 🏗️ Project Structure

/AgoraVideoPOC

│

├── /backend/AgoraVideoApi → ASP.NET Core 8 Web API for token generation

│ └── appsettings.json → Contains Agora App ID and App Certificate

│

├── /frontend-angular → Angular 20 client

│ └── src/environments/environment.ts → Contains Agora App ID

│

├── /frontend-react → React 19 client

│ └── .env → Contains Agora App ID

│

└── README.md → Project Documentation



yaml

Copy code



---



\## 🔐 Configuration



\### 🖥️ Backend (`appsettings.json`)

Update your \*\*Agora credentials\*\* in the backend configuration file:

```json

{

&nbsp; "AgoraSettings": {

&nbsp;   "AppId": "YOUR\_AGORA\_APP\_ID",

&nbsp;   "AppCertificate": "YOUR\_AGORA\_APP\_CERTIFICATE"

&nbsp; }

}

💻 Angular (src/environments/environment.ts)

typescript

Copy code

export const environment = {

&nbsp; production: false,

&nbsp; agoraAppId: 'YOUR\_AGORA\_APP\_ID'

};

⚛️ React (.env)

ini

Copy code

VITE\_AGORA\_APP\_ID=YOUR\_AGORA\_APP\_ID

🚀 How It Works

The user joins a meeting room via the Angular or React frontend.



The frontend requests a token from the ASP.NET Core 8 backend.



The backend uses Agora’s RESTful API to generate a secure token based on:



AppId



AppCertificate



channelName



userId



The token is returned to the frontend.



The frontend initializes the Agora SDK, joins the channel using the token, and starts the local/remote video streams.



Users can toggle mute, camera, and leave the session dynamically.



🧠 Features Implemented

🔹 Secure token-based authentication for joining rooms.



🔹 Real-time video and audio streaming.



🔹 Dynamic participant management (join/leave detection).



🔹 User controls for mic and camera.



🔹 Angular version uses RxJS Observables for live updates.



🔹 Clean subscription management to prevent memory leaks.



🔹 Cross-framework integration with consistent backend logic.



🧰 Setup Instructions

1️⃣ Backend Setup

bash

Copy code

cd backend/AgoraVideoApi

dotnet restore

dotnet build

dotnet run

2️⃣ Angular Frontend

bash

Copy code

cd frontend-angular

npm install

ng serve

3️⃣ React Frontend

bash

Copy code

cd frontend-react

npm install

npm run dev

🧾 API Endpoint Example

Method	Endpoint	Description

POST	/api/agora/generateToken	Generates Agora token for a given channelName and userId.



Request Body Example:



json

Copy code

{

&nbsp; "roomName": "test-room",

&nbsp; "uniqueId": "1234"

}

Response Example:



json

Copy code

{

&nbsp; "isSuccess": true,

&nbsp; "data": "AGORA\_GENERATED\_TOKEN"

}

🧩 Future Enhancements

Screen sharing support.



Chat messaging during calls.



Call recording integration.



UI enhancements with user avatars and layout optimization.



Authentication-based meeting join (JWT or OAuth).



📄 License

This project is created as a Proof of Concept (POC) for educational and demonstration purposes.

Feel free to extend or adapt it for production-grade applications.



Developed by: Chetan Natthu Mundle

Backend: ASP.NET Core 8

Frontend: Angular 20 \& React 19

Video SDK: Agora RTC



yaml

Copy code



---



✅ Just paste that into your `README.md` — it’s already styled for GitHub Markdown (tables, code blocks, icons, etc.).  

Would you like me to add a \*\*badge section\*\* (e.g., Angular, React, .NET, Agora, License badges) at the top for a more polished GitHub look?























ChatGPT ca

