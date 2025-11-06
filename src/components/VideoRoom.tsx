import React, { useEffect, useRef, useState } from "react";
import AgoraRTC from "agora-rtc-sdk-ng";
import type {
  IAgoraRTCClient,
  ILocalAudioTrack,
  ILocalVideoTrack,
  IRemoteAudioTrack,
  IRemoteVideoTrack,
} from "agora-rtc-sdk-ng";
import { Mic, MicOff } from "lucide-react"; // ✅ use Lucide icons for mute/unmute

interface VideoRoomProps {
  token: string;
  userID: number;
  channelName: string;
}

const VideoRoom: React.FC<VideoRoomProps> = ({ token, userID, channelName }) => {
  const localVideoRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<IAgoraRTCClient | null>(null);

  const [remoteUsers, setRemoteUsers] = useState<
    {
      uid: string | number;
      videoTrack?: IRemoteVideoTrack;
      audioTrack?: IRemoteAudioTrack;
      isMuted?: boolean;
    }[]
  >([]);

  const [localAudioTrack, setLocalAudioTrack] = useState<ILocalAudioTrack | null>(null);
  const [localVideoTrack, setLocalVideoTrack] = useState<ILocalVideoTrack | null>(null);
  const [isLocalMuted, setIsLocalMuted] = useState(false);

  const appId = import.meta.env.VITE_AGORA_APP_ID;

  useEffect(() => {
    const initAgora = async () => {
      try {
        const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
        clientRef.current = client;

        // Handle user-published
        client.on("user-published", async (user, mediaType) => {
          await client.subscribe(user, mediaType);
          console.log("User published:", user.uid);

          setRemoteUsers((prev) => {
            const existing = prev.find((u) => u.uid === user.uid);
            if (existing) return prev;
            return [...prev, { uid: user.uid }];
          });

          if (mediaType === "video") {
            const remoteVideoTrack = user.videoTrack as IRemoteVideoTrack;
            setRemoteUsers((prev) =>
              prev.map((u) => (u.uid === user.uid ? { ...u, videoTrack: remoteVideoTrack } : u))
            );
          }

          if (mediaType === "audio") {
            const remoteAudioTrack = user.audioTrack as IRemoteAudioTrack;
            remoteAudioTrack?.play();
            setRemoteUsers((prev) =>
              prev.map((u) => (u.uid === user.uid ? { ...u, audioTrack: remoteAudioTrack, isMuted: false } : u))
            );
          }
        });

        // Handle user-unpublished
        client.on("user-unpublished", (user, mediaType) => {
          console.log("User unpublished:", user.uid, mediaType);
          if (mediaType === "audio") {
            setRemoteUsers((prev) =>
              prev.map((u) => (u.uid === user.uid ? { ...u, isMuted: true } : u))
            );
          }
          if (mediaType === "video") {
            setRemoteUsers((prev) =>
              prev.map((u) => (u.uid === user.uid ? { ...u, videoTrack: undefined } : u))
            );
          }
        });

        client.on("user-left", (user) => {
          console.log("User left:", user.uid);
          setRemoteUsers((prev) => prev.filter((u) => u.uid !== user.uid));
        });

        await client.join(appId, channelName, token, userID.toString());

        const [micTrack, camTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
        setLocalAudioTrack(micTrack);
        setLocalVideoTrack(camTrack);

        await client.publish([micTrack, camTrack]);

        if (localVideoRef.current) {
          camTrack.play(localVideoRef.current);
        }

        console.log("Joined channel successfully!");
      } catch (error) {
        console.error("Agora init error:", error);
      }
    };

    initAgora();

    return () => {
      (async () => {
        try {
          if (clientRef.current) await clientRef.current.leave();
          localAudioTrack?.close();
          localVideoTrack?.close();
          setRemoteUsers([]);
        } catch (error) {
          console.error("Cleanup error:", error);
        }
      })();
    };
  }, [appId, channelName, token, userID]);

  // ✅ Toggle mute/unmute for local audio
  const toggleMute = async () => {
    if (!localAudioTrack) return;
    if (isLocalMuted) {
      await localAudioTrack.setEnabled(true);
      setIsLocalMuted(false);
    } else {
      await localAudioTrack.setEnabled(false);
      setIsLocalMuted(true);
    }
  };

  // Combine local + remote users
  const allParticipants = [
    { uid: userID, videoTrack: localVideoTrack, isLocal: true, isMuted: isLocalMuted },
    ...remoteUsers.map((u) => ({ ...u, isLocal: false })),
  ];

  const participantCount = allParticipants.length;
  const gridColumns =
    participantCount <= 1 ? 1 : participantCount === 2 ? 2 : participantCount <= 4 ? 2 : 3;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        minHeight: "100vh",
        backgroundColor: "#111",
        color: "#fff",
        padding: "1rem",
      }}
    >
      <h2 style={{ textAlign: "center", color: "#00b4d8" }}>Agora Video Room</h2>

      {/* 🔘 Mute / Unmute Button */}
      <button
        onClick={toggleMute}
        style={{
          padding: "0.6rem 1.2rem",
          backgroundColor: isLocalMuted ? "#d00000" : "#00b4d8",
          border: "none",
          borderRadius: "8px",
          color: "#fff",
          cursor: "pointer",
          fontWeight: 600,
        }}
      >
        {isLocalMuted ? "Unmute Mic" : "Mute Mic"}
      </button>

      {/* 🧩 Video Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${gridColumns}, 1fr)`,
          gap: "1rem",
          width: "100%",
          maxWidth: "1200px",
          justifyItems: "center",
        }}
      >
        {allParticipants.map((user) => (
          <div
            key={user.uid}
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "360px",
              aspectRatio: "4 / 3",
              backgroundColor: "#000",
              borderRadius: 12,
              overflow: "hidden",
              border: user.isLocal ? "2px solid #00b4d8" : "1px solid #333",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            ref={(ref) => {
              if (ref) {
                if (user.isLocal && localVideoRef.current !== ref) {
                  localVideoRef.current = ref;
                } else if (!user.isLocal && user.videoTrack) {
                  user.videoTrack.play(ref);
                }
              }
            }}
          >
            {/* Overlay: UID + Mic Icon */}
            <div
              style={{
                position: "absolute",
                bottom: "8px",
                left: "8px",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                backgroundColor: "rgba(0,0,0,0.5)",
                borderRadius: "6px",
                padding: "2px 6px",
                fontSize: "0.8rem",
              }}
            >
              <span>{user.isLocal ? "You" : `UID: ${user.uid}`}</span>
              {user.isMuted ? (
                <MicOff size={16} color="#d00000" />
              ) : (
                <Mic size={16} color="#00ff88" />
              )}
            </div>

            {!user.videoTrack && (
              <span style={{ fontSize: "0.9rem", opacity: 0.7 }}>
                {user.isLocal ? "You" : `UID: ${user.uid} (No Video)`}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default VideoRoom;
