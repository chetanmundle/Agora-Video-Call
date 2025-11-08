import React, { useEffect, useState } from "react";
import { generateAgoraToken } from "../services/agoraService";
import TeamsLikeUI from "./TeamsCallUI";
import { useVideoRoom } from "../Hooks/useVideoRoom";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import type { AgoraVideoState } from "../models/Video";

const AgoraVideo : React.FC = () => {
   const { channelName } = useParams<{ channelName: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const state : AgoraVideoState = location.state as AgoraVideoState;
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(false);

  const appId = import.meta.env.VITE_AGORA_APP_ID as string;

  useEffect(()=>{
    if(!channelName || !state) navigate("/lobby");

    handleJoinRoom();

  },[state, channelName]);

  const handleJoinRoom = async () => {
    if (!channelName || !state.userId || !state.name) {
      navigate("/lobby");
      return;
    }

    try {
      setLoading(true);
      const response = await generateAgoraToken({
        roomName: channelName,
        uniqueId: state.userId.toString(),
      });

      if (response.isSuccess) {
        setToken(response.data);
      } else {
        // setError(response.message || "Failed to generate token");
      }
    } catch (err: any) {
      // setError(err.message || "Something went wrong");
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
    channelName: channelName || '',
    token,
    userId: state.userId,
    userName: state.name,
  });

  return (
    <div>
        {loading && <div>Loading...</div>}
        <TeamsLikeUI
          users={remoteUsers}
          toggleMute={toggleMute}
          isLocalMuted={isLocalMuted}
          toggleVideo={toggleVideo}
          isLocalVideoEnabled={isLocalVideoEnabled}
        />
    </div>
  );
};

export default AgoraVideo;
