import type { ILocalAudioTrack, ILocalVideoTrack, IRemoteAudioTrack, IRemoteVideoTrack } from 'agora-rtc-sdk-ng';

export interface VideoUser {
  uid: string | number;
  name?: string;
  videoTrack?: IRemoteVideoTrack | ILocalVideoTrack;
  audioTrack?: IRemoteAudioTrack | ILocalAudioTrack;
  isLocal?: boolean;
  isMuted?: boolean;
}

export interface AgoraVideoState {
  userId: number;
  name: string;
}

export interface AgoraTokenRequestDto {
  roomName: string;
  uniqueId: string;
}

export interface localUserState{
  isCameraOn : boolean,
  isMuted : boolean
}