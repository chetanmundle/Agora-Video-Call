import { useEffect, useRef, useState } from "react";
import AgoraRTC from "agora-rtc-sdk-ng";
import type {
  IAgoraRTCClient,
  ILocalAudioTrack,
  ILocalVideoTrack,
  IRemoteAudioTrack,
  IRemoteVideoTrack,
  IAgoraRTCRemoteUser, // added explicit remote user type
} from "agora-rtc-sdk-ng";
import type { VideoUser } from "../models/Video";

interface UseVideoRoomProps {
  appId: string;
  channelName: string;
  token: string;
  userId: number;
  userName: string;
}

export const useVideoRoom = ({
  appId,
  channelName,
  token,
  userId,
  userName,
}: UseVideoRoomProps) => {
  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const [localAudioTrack, setLocalAudioTrack] = useState<ILocalAudioTrack | null>(null);
  const [localVideoTrack, setLocalVideoTrack] = useState<ILocalVideoTrack | null>(null);
  const [remoteUsers, setRemoteUsers] = useState<VideoUser[]>([]);
  const [isLocalMuted, setIsLocalMuted] = useState(false);
  const [isLocalVideoEnabled, setIsLocalVideoEnabled] = useState(true);
  console.log("remote : ", remoteUsers);

  useEffect(() => {
    // guard: don't init until we have required params
    if (!appId || !channelName || !token || !userId) return;

    let mounted = true;
    const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    clientRef.current = client;

    const addOrEnsureUser = (uid: string | number, name?: string) => {
      setRemoteUsers((prev) => {
        const exists = prev.find((u) => String(u.uid) === String(uid));
        if (exists) return prev;
        return [...prev, { uid, name: name ?? `User ${uid}` }];
      });
    };

    const updateUserTracks = (uid: string | number, patch: Partial<VideoUser>) => {
      setRemoteUsers((prev) => prev.map((u) => (String(u.uid) === String(uid) ? { ...u, ...patch } : u)));
    };

    const removeUser = (uid: string | number) => {
      setRemoteUsers((prev) => prev.filter((u) => String(u.uid) !== String(uid)));
    };

    const onUserPublished = async (user: IAgoraRTCRemoteUser, mediaType: "audio" | "video") => {
      console.log("[useVideoRoom] user-published", user, "-", user.uid, mediaType);
      try {
        await client.subscribe(user, mediaType);
        addOrEnsureUser(user.uid as string | number);

        // DON'T play local user's audio back to themselves (prevents echo)
        if (String(user.uid) === String(userId) && mediaType === "audio") {
          // still record the presence of the track but do NOT call play()
          updateUserTracks(user.uid, { audioTrack: user.audioTrack as IRemoteAudioTrack });
          return;
        }

        if (mediaType === "video") {
          const remoteVideo = user.videoTrack as IRemoteVideoTrack;
          console.log("[useVideoRoom] subscribed videoTrack for", user.uid, remoteVideo);
          updateUserTracks(user.uid, { videoTrack: remoteVideo });
        }
        if (mediaType === "audio") {
          const remoteAudio = user.audioTrack as IRemoteAudioTrack;
          console.log("[useVideoRoom] subscribed audioTrack for", user.uid, remoteAudio);
          try {
            await remoteAudio?.play?.();
          } catch (e) {
            console.warn("[useVideoRoom] audio autoplay blocked", e);
          }
          updateUserTracks(user.uid, { audioTrack: remoteAudio });
        }
      } catch (err) {
        console.error("[useVideoRoom] Subscribe error", err);
      }
    };

    const onUserUnpublished = (user: IAgoraRTCRemoteUser, mediaType: "audio" | "video") => {
      console.log("[useVideoRoom] user-unpublished", user.uid, mediaType);
      if (mediaType === "video") {
        updateUserTracks(user.uid, { videoTrack: undefined });
      }
      if (mediaType === "audio") {
        updateUserTracks(user.uid, { audioTrack: undefined });
      }
    };

    const onUserLeft = (user: IAgoraRTCRemoteUser) => {
      console.log("[useVideoRoom] user-left", user.uid);
      removeUser(user.uid);
    };

    client.on("user-published", onUserPublished);
    client.on("user-unpublished", onUserUnpublished);
    client.on("user-left", onUserLeft);

    (async () => {
      try {
        console.log("[useVideoRoom] joining", { appId, channelName, userId });
        await client.join(appId, channelName, token, String(userId),);
        const [micTrack, camTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
        if (!mounted) {
          try { micTrack.close(); camTrack.close(); } catch {}
          return;
        }
        console.log("[useVideoRoom] created local tracks, publishing");
        setLocalAudioTrack(micTrack);
        setLocalVideoTrack(camTrack);

        await client.publish([micTrack, camTrack]);
        console.log("[useVideoRoom] published local tracks");
        // Add local user entry (avoid duplicates)
        setRemoteUsers((prev) => {
          const others = prev.filter((u) => String(u.uid) !== String(userId));
          const localEntry: VideoUser = {
            uid: userId,
            name: userName,
            isLocal: true,
            videoTrack: camTrack,
            // Do NOT attach local microphone track for playback in the UI.
            // This prevents playing the local mic back to the user (echo).
            audioTrack: undefined,
          };
          return [localEntry, ...others];
        });
      } catch (err) {
        console.error("[useVideoRoom] Agora init error:", err);
      }
    })();

    return () => {
      mounted = false;
      (async () => {
        try {
          console.log("[useVideoRoom] cleanup start");
          client.off("user-published", onUserPublished);
          client.off("user-unpublished", onUserUnpublished);
          client.off("user-left", onUserLeft);
          if (clientRef.current) {
            try { await clientRef.current.leave(); } catch {}
            clientRef.current = null;
          }
          try { localAudioTrack?.close(); } catch {}
          try { localVideoTrack?.close(); } catch {}
          setRemoteUsers([]);
          console.log("[useVideoRoom] cleanup done");
        } catch (error) {
          console.error("[useVideoRoom] Cleanup error:", error);
        }
      })();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appId, channelName, token, userId, userName]);

  const toggleMute = async () => {
    if (!localAudioTrack) return;
    try {
      const newState = !isLocalMuted;
      await localAudioTrack.setEnabled(newState === false); // setEnabled(true) => unmuted
      setIsLocalMuted(newState);
      // reflect in UI list
      setRemoteUsers((prev) =>
        prev.map((u) => (u.isLocal ? { ...u, isMuted: newState } : u))
      );
    } catch (err) {
      console.error("Toggle mute error", err);
    }
  };

  const toggleVideo = async () => {
    if (!localVideoTrack) return;
    try {
      const newState = !isLocalVideoEnabled;
      // setEnabled(true) => enable camera; false => disable camera
      await localVideoTrack.setEnabled(newState);
      setIsLocalVideoEnabled(newState);

      // update local user's videoTrack presence so UI shows fallback when disabled
      setRemoteUsers((prev) =>
        prev.map((u) =>
          u.isLocal
            ? { ...u, videoTrack: newState ? localVideoTrack : undefined }
            : u
        )
      );
    } catch (err) {
      console.error("Toggle video error", err);
    }
  };

  return { remoteUsers, toggleMute, isLocalMuted, toggleVideo, isLocalVideoEnabled };
};
