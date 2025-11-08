import React, { useState } from "react";
import { generateAgoraToken } from "../services/agoraService";
import TeamsLikeUI from "./TeamsCallUI";
import { useVideoRoom } from "../Hooks/useVideoRoom";

const AgoraVideo = () => {
  const [channelName, setChannelName] = useState("1");
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState<number>();
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const appId = import.meta.env.VITE_AGORA_APP_ID as string;

  const handleJoinRoom = async () => {
    setError("");
    if (!channelName || !userId || !userName) {
      setError("Please enter Channel Name, User Name, and User ID");
      return;
    }

    try {
      setLoading(true);
      const response = await generateAgoraToken({
        roomName: channelName,
        uniqueId: userId.toString(),
      });

      if (response.isSuccess) {
        setToken(response.data);
      } else {
        setError(response.message || "Failed to generate token");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const {
    remoteUsers,
    toggleMute,
    isLocalMuted,
    toggleVideo,
    isLocalVideoEnabled,
  } = useVideoRoom({
    appId,
    channelName,
    token,
    userId: userId || 0,
    userName,
  });

  return (
    <div style={{ padding: "20px" }}>
      {!token ? (
        <>
          <div style={{ marginBottom: "10px" }}>
            <label>Channel Name: </label>
            <input
              type="text"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: "10px" }}>
            <label>User Name: </label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: "10px" }}>
            <label>User ID: </label>
            <input
              type="number"
              value={userId}
              onChange={(e) => setUserId(e.target.value ? Number(e.target.value) : undefined)}
            />
          </div>

          <button onClick={handleJoinRoom} disabled={loading}>
            {loading ? "Joining..." : "Join Room"}
          </button>

          {error && <p style={{ color: "red" }}>{error}</p>}
        </>
      ) : (
        <TeamsLikeUI
          users={remoteUsers}
          toggleMute={toggleMute}
          isLocalMuted={isLocalMuted}
          toggleVideo={toggleVideo}
          isLocalVideoEnabled={isLocalVideoEnabled}
        />
      )}
    </div>
  );
};

export default AgoraVideo;
