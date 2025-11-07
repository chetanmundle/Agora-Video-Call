import type {
  ILocalAudioTrack,
  ILocalVideoTrack,
  IRemoteAudioTrack,
  IRemoteVideoTrack,
} from "agora-rtc-sdk-ng";

export interface VideoUser {
  uid: string | number;
  name?: string;
  videoTrack?: IRemoteVideoTrack | ILocalVideoTrack;
  audioTrack?: IRemoteAudioTrack | ILocalAudioTrack;
  isLocal?: boolean;
  isMuted?: boolean;
}