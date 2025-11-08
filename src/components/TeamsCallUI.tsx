import React, { useState, useEffect, useRef } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { Button } from "react-bootstrap";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  Share2,
  MessageSquare,
  PhoneOff,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { VideoUser } from "../models/Video";

interface TeamsLikeUIProps {
  users: VideoUser[];
  toggleMute: () => void;
  isLocalMuted: boolean;
  toggleVideo: () => void;
  isLocalVideoEnabled: boolean;
}

const TeamsLikeUI: React.FC<TeamsLikeUIProps> = ({ users, toggleMute, isLocalMuted, toggleVideo, isLocalVideoEnabled }) => {
  const [page, setPage] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);
  const usersPerPage = 6;
  const totalPages = Math.ceil(users.length / usersPerPage);

  // Ensure page stays in valid range when user count changes
  useEffect(() => {
    const tp = Math.max(1, Math.ceil(users.length / usersPerPage));
    if (page > tp - 1) {
      setPage(Math.max(0, tp - 1));
    }
    if (users.length === 0 && page !== 0) {
      setPage(0);
    }
  }, [users.length, page]);

  // refs to attach video into existing UI containers without changing layout
  const containerRefs = useRef<Record<string, HTMLDivElement | null>>({});
  // store both the track and the container element so we can detect remounts
  const playedTrackRefs = useRef<Record<string, { track: any; container: HTMLElement | null }>>({});

  useEffect(() => {
    const timer = setInterval(() => setSeconds((prev) => prev + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // When users change, attach/play their tracks into the corresponding container divs.
  useEffect(() => {
    const currentUids = users.map((u) => String(u.uid));
    console.log("[TeamsLikeUI] users changed:", users.map((u) => ({ uid: u.uid, hasVideo: !!u.videoTrack, hasAudio: !!u.audioTrack })));

    users.forEach((user) => {
      const key = String(user.uid);
      const container = containerRefs.current[key];

      // VIDEO handling: re-play when either the track changed or the container was remounted
      const videoTrack: any = user.videoTrack;
      if (videoTrack && container) {
        const prev = playedTrackRefs.current[key];
        const needReplay = !prev || prev.track !== videoTrack || prev.container !== container;
        if (needReplay) {
          try {
            console.log("[TeamsLikeUI] attach/play video for", key);
            // stop previous playback if any
            if (prev?.track) {
              try { prev.track.stop?.(); } catch {}
            }
            container.innerHTML = "";
            videoTrack.play(container);
            playedTrackRefs.current[key] = { track: videoTrack, container };
          } catch (err) {
            console.error("Video play error for", key, err);
          }
        }
      } else {
        // no videoTrack available for user (either remote muted/stopped or local disabled)
        if (playedTrackRefs.current[key]) {
          try {
            console.log("[TeamsLikeUI] stop previous video for", key);
            playedTrackRefs.current[key].track.stop?.();
          } catch {}
          delete playedTrackRefs.current[key];
        }
        if (container) {
          container.innerHTML = `<div class="fs-1 fw-bold">${(user.name?.charAt(0) || "?").toUpperCase()}</div>`;
        }
      }

      // AUDIO: just attempt to play audio when available; browser policy may block autoplay
      const audioTrack: any = user.audioTrack;
      if (audioTrack) {
        try {
          console.log("[TeamsLikeUI] play audio for", key);
          audioTrack.play?.();
        } catch (err) {
          console.error("Audio play error for", key, err);
        }
      }
    });

    // cleanup tracks for users who completely left the room
    Object.keys(playedTrackRefs.current).forEach((k) => {
      if (!currentUids.includes(k)) {
        try {
          console.log("[TeamsLikeUI] cleaning up playedTrackRefs for left user", k);
          playedTrackRefs.current[k].track.stop?.();
        } catch {}
        delete playedTrackRefs.current[k];
        const c = containerRefs.current[k];
        if (c) c.innerHTML = "";
      }
    });
  }, [users, page]);

  const formatTime = (time: number): string => {
    const mins = Math.floor(time / 60);
    const secs = time % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const displayedUsers = users.slice(page * usersPerPage, (page + 1) * usersPerPage);

  const getGridLayout = (count: number): string => {
    if (count === 1) return "justify-content-center align-items-center";
    if (count === 2) return "justify-content-around";
    if (count === 3) return "row-cols-2 row-cols-md-2 justify-content-center";
    if (count === 4) return "row-cols-2";
    if (count === 5) return "row-cols-3 justify-content-center";
    if (count === 6) return "row-cols-3";
    return "row-cols-3";
  };

  return (
    <div className="bg-dark text-white vh-100 d-flex flex-column px-2 py-2">
      {/* Top bar */}
      <div className="d-flex justify-content-between align-items-center mb-2">
        <div className="d-flex align-items-center gap-2">
          <Button variant="secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
            <ChevronLeft />
          </Button>
          <Button
            variant="secondary"
            disabled={page === totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
          >
            <ChevronRight />
          </Button>
          <div className="ms-3 text-light fw-bold">{formatTime(seconds)}</div>
        </div>
        <div className="d-flex align-items-center gap-2">
          <Button variant="secondary" onClick={toggleMute}>
            {isLocalMuted ? <MicOff /> : <Mic />}
          </Button>
          <Button variant="secondary" onClick={toggleVideo}>
            {isLocalVideoEnabled ? <Video /> : <VideoOff />}
          </Button>
          <Button variant="secondary">
            <Share2 />
          </Button>
          <Button variant="secondary">
            <MessageSquare />
          </Button>
          <Button variant="danger">
            <PhoneOff />
          </Button>
        </div>
      </div>

      {/* Main grid */}
      <div className="flex-grow-1 d-flex flex-column justify-content-center">
        <div className={`row g-2 ${getGridLayout(displayedUsers.length)} mx-0`}>
          {displayedUsers.map((user) => (
            <div key={user.uid} className="col d-flex justify-content-center">
              <div
                className="bg-secondary position-relative rounded-4 d-flex flex-column justify-content-center align-items-center"
                style={{ width: "100%", aspectRatio: "2 / 1", maxWidth: "500px", minHeight: "250px" }}
              >
                {/* mount point where Agora will insert the <video> element.
                    Do NOT set innerHTML from JSX — keep this element empty and let the SDK play into it. */}
                <div
                  ref={(el) => {
                    containerRefs.current[String(user.uid)] = el;
                  }}
                  style={{ width: "100%", height: "100%", display: "flex", justifyContent: "center", alignItems: "center", position: "relative" }}
                />

                {/* fallback overlay (separate sibling) — shown only when there is no videoTrack.
                    Since it's a sibling, React updates won't remove the SDK-inserted video inside the mount div. */}
                {!user.videoTrack && (
                  <div className="position-absolute d-flex justify-content-center align-items-center w-100 h-100">
                    <div className="fs-1 fw-bold text-light">
                      {(user.name?.charAt(0) || "?").toUpperCase()}
                    </div>
                  </div>
                )}

                <div className="position-absolute bottom-0 start-0 m-2 d-flex align-items-center gap-2">
                  <span>{user.name || `UID: ${user.uid}`}</span>
                  {(user.isLocal ? user.isMuted : !user.audioTrack) ? <MicOff size={16} /> : <Mic size={16} />}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TeamsLikeUI;
