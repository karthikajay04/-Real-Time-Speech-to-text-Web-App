package com.example.speechtotext.handler;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.java_websocket.client.WebSocketClient;
import org.java_websocket.handshake.ServerHandshake;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.BinaryMessage;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.AbstractWebSocketHandler;

import java.io.IOException;
import java.net.URI;
import java.nio.ByteBuffer;
import java.util.Map;
import java.util.Queue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedQueue;

@Component
public class TranscriptionHandler extends AbstractWebSocketHandler {

    private String getDeepgramApiKey() {
        // Try system env first (good for production/deployment)
        String key = System.getenv("DEEPGRAM_API_KEY");
        if (key == null || key.isEmpty()) {
            // Try loading from .env file (good for local dev)
            try {
                io.github.cdimascio.dotenv.Dotenv dotenv = io.github.cdimascio.dotenv.Dotenv.load();
                key = dotenv.get("DEEPGRAM_API_KEY");
            } catch (Exception e) {
                System.err.println("Could not load .env file: " + e.getMessage());
            }
        }
        return key;
    }

    // Map Front-End Session ID -> Deepgram Client
    private final Map<String, WebSocketClient> deepgramClients = new ConcurrentHashMap<>();
    // Buffer for audio packets arriving before Deepgram connection is ready
    private final Map<String, Queue<ByteBuffer>> audioBuffers = new ConcurrentHashMap<>();

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        System.out.println("Client connected: " + session.getId());

        // Initialize buffer for this session
        audioBuffers.put(session.getId(), new ConcurrentLinkedQueue<>());

        String apiKey = getDeepgramApiKey();
        if (apiKey != null && apiKey.length() > 5) {
            System.out.println("API Key loaded: " + apiKey.substring(0, 5) + "...");
        } else {
            System.err.println("API Key NOT loaded or invalid.");
        }

        if (apiKey == null || apiKey.isEmpty() || apiKey.equals("YOUR_DEEPGRAM_API_KEY_HERE")) {
            System.err.println("❌ ERROR: DEEPGRAM_API_KEY is missing. Please check your .env file.");
            try {
                session.sendMessage(new TextMessage("Error: Server configuration missing API Key."));
                session.close(CloseStatus.SERVER_ERROR);
            } catch (IOException e) {
                // ignore
            }
            return;
        }

        try {
            // Nova-2 Model, Smart Formatting, Low Latency, Auto-Detect Audio
            URI deepgramUri = new URI(
                    "wss://api.deepgram.com/v1/listen?model=nova-2&smart_format=true&interim_results=true");

            WebSocketClient deepgramClient = new WebSocketClient(deepgramUri) {
                @Override
                public void onOpen(ServerHandshake handshakedata) {
                    System.out.println("✅ Deepgram connected for session: " + session.getId() + " | Status: "
                            + handshakedata.getHttpStatus() + " " + handshakedata.getHttpStatusMessage());

                    // Flush buffered audio
                    Queue<ByteBuffer> buffer = audioBuffers.get(session.getId());
                    if (buffer != null) {
                        int bufferedCount = 0;
                        while (!buffer.isEmpty()) {
                            ByteBuffer payload = buffer.poll();
                            send(payload);
                            bufferedCount++;
                        }
                        if (bufferedCount > 0) {
                            System.out.println("⚡ Flushed " + bufferedCount + " buffered audio packets to Deepgram.");
                        }
                    }
                }

                @Override
                public void onMessage(String message) {
                    try {
                        // Keep connection alive or process message
                        if (session.isOpen()) {
                            // Extract transcript from JSON
                            JsonNode root = objectMapper.readTree(message);
                            JsonNode channel = root.path("channel");
                            JsonNode alternatives = channel.path("alternatives");

                            if (alternatives.isArray() && !alternatives.isEmpty()) {
                                String transcript = alternatives.get(0).path("transcript").asText();
                                boolean isFinal = root.path("is_final").asBoolean();

                                // Only send non-empty transcripts to reduce noise
                                if (isFinal && !transcript.trim().isEmpty()) {
                                    System.out.println("Transcript: " + transcript);
                                    session.sendMessage(new TextMessage(transcript));
                                }
                            }
                        }
                    } catch (Exception e) {
                        System.err.println("Error processing Deepgram message: " + e.getMessage());
                    }
                }

                @Override
                public void onClose(int code, String reason, boolean remote) {
                    System.out.println("⚠️ Deepgram connection closed. Code: " + code + ", Reason: " + reason);
                }

                @Override
                public void onError(Exception ex) {
                    System.err.println("❌ Deepgram error: " + ex.getMessage());
                    ex.printStackTrace();
                }
            };

            deepgramClient.addHeader("Authorization", "Token " + apiKey);
            deepgramClient.connect();

            deepgramClients.put(session.getId(), deepgramClient);

        } catch (Exception e) {
            System.err.println("Failed to initialize Deepgram client: " + e.getMessage());
            try {
                session.close(CloseStatus.SERVER_ERROR);
            } catch (IOException ex) {
                // ignore
            }
        }
    }

    @Override
    protected void handleBinaryMessage(WebSocketSession session, BinaryMessage message) {
        WebSocketClient deepgramClient = deepgramClients.get(session.getId());

        // If client exists and is fully open, send directly
        if (deepgramClient != null && deepgramClient.isOpen()) {
            ByteBuffer payload = message.getPayload();
            deepgramClient.send(payload);
        } else {
            // Otherwise buffer it
            Queue<ByteBuffer> buffer = audioBuffers.get(session.getId());
            if (buffer != null) {
                buffer.add(message.getPayload());
            } else {
                System.err.println("No buffer found for session: " + session.getId());
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        System.out.println("Client disconnected: " + session.getId());
        WebSocketClient client = deepgramClients.remove(session.getId());
        if (client != null) {
            client.close();
        }
        audioBuffers.remove(session.getId());
    }
}
