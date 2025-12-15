# 🎙️ Voice-Powered Real-Time Speech to text Web App

A full-stack, real-time application that captures user audio, streams it via WebSockets to a Spring Boot backend, processes it with **Deepgram's Nova-2 AI model**, and displays live transcriptions alongside a dynamic 3D visualizer.

![Status](https://img.shields.io/badge/Status-Active-success)
![Java](https://img.shields.io/badge/Backend-Spring%20Boot-green)
![React](https://img.shields.io/badge/Frontend-React%20v19-blue)

---

## 🏗️ System Architecture & Workflow

The application follows a **client-server streaming architecture** designed for ultra-low latency.

### The Data Flow
1.  **Audio Capture (Frontend)**: The user clicks the microphone button. The browser's `MediaRecorder` API captures raw audio data.
2.  **Streaming (WebSocket)**: Audio chunks are instantly streamed to the backend over a secure WebSocket connection (`ws://localhost:8080/audio`).
3.  **Proxy Processing (Backend)**: The Spring Boot server receives the audio stream and simultaneously forwards it to Deepgram's live transcription API.
4.  **AI Transcription (Deepgram)**: Deepgram's Neural Network (Nova-2) processes the audio stream in real-time and returns JSON transcription objects.
5.  **Broadcasting**: The backend parses the AI response and sends the transcribed text back to the frontend via the open WebSocket.
6.  **Visualization (Frontend)**: The React app updates the UI with the text and modulates the "Orb" visualizer based on audio amplitude.

---

## 🛠️ Technology Stack

We chose this stack to balance **performance**, **developer experience**, and **scalability**.

### Frontend (User Interface)

| Component | Technology | Why use it? |
| :--- | :--- | :--- |
| **Framework** | **React 19 (Vite)** | The latest version of React offers optimal rendering performance. Vite provides instant HMR (Hot Module Replacement) and fast builds. |
| **Styling** | **TailwindCSS v4** | Utility-first CSS allows for rapid UI development without context-switching to CSS files. |
| **Icons** | **Lucide React** | A clean, consistent, and lightweight icon library standard in modern web design. |
| **3D Graphics** | **OGL / React-OGL** | A minimal WebGL library (lighter than Three.js) used to create the performant, voice-reactive "Orb" visualizer. |
| **Audio Processing** | **Web Audio API** | Native browser API used to analyze audio frequency data for the visualizer animations. |

### Backend (Server)

| Component | Technology | Why use it? |
| :--- | :--- | :--- |
| **Framework** | **Spring Boot 3.2** | Enterprise-grade Java framework. It provides a robust container for dependency injection and simplifies WebSocket configuration. |
| **Protocol** | **WebSockets** | Essential for full-duplex communication. HTTP is too slow for real-time audio streaming; WebSockets keep the connection open. |
| **AI Service** | **Deepgram Nova-2** | Currently the fastest and most accurate Speech-to-Text API available, significantly outperforming OpenAI Whisper in streaming latency. |
| **Build Tool** | **Maven** | Standard dependency management and build automation for Java projects. |

---

## 📂 Project Structure

A high-level overview of the codebase architecture:

```plaintext
/ (Root)
│
├── 📂 backend  (Spring Boot Server)
│   ├── 📄 pom.xml                    # Maven dependencies (WebSocket, DotEnv)
│   ├── 📄 run_with_maven.ps1         # Helper script to auto-setup backend
│   └── 📂 src/main/java/com/example/speechtotext
│       ├── 📄 SpeechToTextApplication.java  # Main entry point
│       ├── 📂 config                 # WebSocket Configuration (Registry & Handlers)
│       └── 📂 handler                # SocketTextHandler (Manages incoming audio & Deepgram proxy)
│
└── 📂 my-audio-app  (React Client)
    ├── 📄 package.json               # NPM dependencies
    ├── 📄 vite.config.js             # Vite build configuration
    └── 📂 src
        ├── 📄 App.jsx                # Main layout structure
        ├── 📄 AudioVisualizer.jsx    # Core logic: Microphone handling & WebSocket streaming
        ├── 📄 InitiateButton.jsx     # UI Component for the visually appealing "Start" button
        └── 📂 components/ui          # Reusable UI elements (Buttons, Cards, Visualizers)
```

---

## 🚀 Setup & Installation

### Prerequisites
- **Node.js** (v18 or higher)
- **Java JDK** (17 or higher)
- **Deepgram API Key** (Get one at [console.deepgram.com](https://console.deepgram.com))

### 1. Backend Setup
The backend typically runs on port `8080`.

1.  **Configure Environment**:
    Inside `backend/`, create a `.env` file:
    ```env
    DEEPGRAM_API_KEY=your_key_here
    ```

2.  **Run the Server**:
    *(We included a script to automate Maven installation)*
    ```powershell
    cd backend
    ./run_with_maven.ps1
    ```

### 2. Frontend Setup
The frontend typically runs on port `5173`.

1.  **Install Dependencies**:
    ```bash
    cd my-audio-app
    npm install
    ```

2.  **Start Development Server**:
    ```bash
    npm run dev
    ```

3.  **Access the App**:
    Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📄 License
Released under the MIT License.
