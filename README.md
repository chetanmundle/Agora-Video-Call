# 🎥 Agora Video Call - Proof of Concept (POC)

## 🧩 Overview
This project is a **Proof of Concept (POC)** demonstrating the implementation of **real-time video calling** using the **Agora RTC SDK** across multiple frontend frameworks — **Angular 20** and **React 19** — with a **.NET 8 Web API** backend.

The objective of this POC is to validate seamless integration of **Agora’s Real-Time Communication (RTC)** capabilities, including token generation, secure channel joining, local/remote media handling, and user control over microphone and camera states.

---

## 🎯 Key Objectives
- Implement Agora’s **video calling features** using token-based authentication.  
- Integrate **Angular 20** and **React 19** clients with a common **ASP.NET Core 8** backend.  
- Explore cross-framework integration patterns with **Agora SDK**.  
- Test essential functionalities like:
  - Joining/leaving channels  
  - Mute/unmute  
  - Camera on/off  
  - Handling multiple participants  

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-------------|
| **Frontend 1** | Angular 20 (Standalone Components, RxJS, TypeScript) |
| **Frontend 2** | React 19 (Vite, Hooks, Functional Components) |
| **Backend** | ASP.NET Core 8 (Web API) |
| **Video SDK** | Agora RTC SDK |
| **Package Manager** | npm |
| **Language** | TypeScript / C# |

---

## 🏗️ Project Structure
```
/AgoraVideoPOC
│
├── /backend/AgoraVideoApi → ASP.NET Core 8 Web API for token generation
│   └── appsettings.json → Contains Agora App ID and App Certificate
│
├── /frontend-angular → Angular 20 client
│   └── src/environments/environment.ts → Contains Agora App ID
│
├── /frontend-react → React 19 client
│   └── .env → Contains Agora App ID
│
└── README.md → Project Documentation
```

---

## 🔐 Configuration

### 🖥️ Backend (`appsettings.json`)
```json
{
     "Agora": {
        "appId": "YOUR_AGORA_APP_ID",
        "appCertificate" : "YOUR_AGORA_APP_CERTIFICATE"
    }

}
```

### 💻 Angular (`src/environments/environment.ts`)
```typescript
export const environment = {
    production: false,
    apiUrl: 'YOUR_BACKEMD_DOMAIn,
    agoraAppId: 'YOUR_AGORA_APP_ID'
};
```

### ⚛️ React (`.env`)
```ini
VITE_AGORA_APP_ID=YOUR_AGORA_APP_ID
```

---

## 🚀 How It Works
1. The user joins a meeting room via the Angular or React frontend.  
2. The frontend requests a token from the ASP.NET Core 8 backend.  
3. The backend uses Agora’s RESTful API to generate a secure token based on:
   - AppId  
   - AppCertificate  
   - channelName  
   - userId  
4. The token is returned to the frontend.  
5. The frontend initializes the Agora SDK, joins the channel using the token, and starts the local/remote video streams.  
6. Users can toggle mute, camera, and leave the session dynamically.  

---

## 🧠 Features Implemented
- 🔹 Secure token-based authentication for joining rooms.  
- 🔹 Real-time video and audio streaming.  
- 🔹 Dynamic participant management (join/leave detection).  
- 🔹 User controls for mic and camera.  
- 🔹 Angular version uses RxJS Observables for live updates.  
- 🔹 Clean subscription management to prevent memory leaks.  
- 🔹 Cross-framework integration with consistent backend logic.  

---

## 🧰 Setup Instructions

### 1️⃣ Backend Setup
```bash
cd backend/AgoraVideoApi
dotnet restore
dotnet build
dotnet run
```

### 2️⃣ Angular Frontend
```bash
cd frontend-angular
npm install
ng serve
```

### 3️⃣ React Frontend
```bash
cd frontend-react
npm install
npm run dev
```

---

## 🧾 API Endpoint Example

| Method | Endpoint | Description |
|--------|-----------|-------------|
| **POST** | `/api/Agora/generate-token` | Generates Agora token for a given channelName and userId. |

### Request Body Example:
```json
{
  "roomName": "string",
  "uniqueId": "string"
}
```

### Response Example:
```json
{
  "isSuccess": true,
  "message": "",
  "statusCode": 200,
  "data": "AGORA_GENERATED_TOKEN"
}
```

---

## 🧩 Future Enhancements
- Screen sharing support.  
- Chat messaging during calls.  
- Call recording integration.  
- UI enhancements with user avatars and layout optimization.  
- Authentication-based meeting join (JWT or OAuth).  

---

## 📄 License
This project is created as a Proof of Concept (POC) for educational and demonstration purposes.  
Feel free to extend or adapt it for production-grade applications.

**Developed by:** Chetan Natthu Mundle  
**Backend:** ASP.NET Core 8  
**Frontend:** Angular 20 & React 19  
**Video SDK:** Agora RTC


---

## 📚 References
For more details and in-depth documentation about Agora SDKs and APIs, check out the following resources:

- [Agora RTC Client Interface (Web SDK v4.x)](https://api-ref.agora.io/en/video-sdk/web/4.x/interfaces/iagorartcclient.html)  
- [Agora Web Video SDK API Reference (v4.x)](https://api-ref.agora.io/en/video-sdk/web/4.x/index.html?utm_source=chatgpt.com)  
- [Official Agora Website](https://www.agora.io/en/)
