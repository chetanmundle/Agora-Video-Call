import { useState } from "react";
import VideoRoom from "./VideoRoom";
import { generateAgoraToken } from "../services/agoraService";

const AgoraVideo = () => {
  const [channelName, setChannelName] = useState("");
  const [userId, setUserId] = useState<number>();
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleJoinRoom = async () => {
    setError("");
    if (!channelName || !userId) {
      setError("Please enter both Channel Name and User ID");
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

  return (
    <div style={{ padding: "20px" }}>
      {!token ? (
        <>
          <div style={{ marginBottom: "10px" }}>
            <label htmlFor="channel">Channel Name: </label>
            <input
              type="text"
              name="channel"
              value={channelName}
              onChange={(e) => setChannelName(e.target.value)}
            />
          </div>

          <div style={{ marginBottom: "10px" }}>
            <label htmlFor="userID">User ID: </label>
            <input
              type="number"
              name="userID"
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
        userId && token && <VideoRoom token={token} userID={userId} channelName={channelName} />
      )}
    </div>
  );
};

export default AgoraVideo;
