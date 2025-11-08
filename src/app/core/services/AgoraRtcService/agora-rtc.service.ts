import { Injectable, OnDestroy } from '@angular/core';
import AgoraRTC, {
  IAgoraRTCClient,
  ILocalAudioTrack,
  ILocalVideoTrack,
  IRemoteAudioTrack,
  IRemoteVideoTrack,
  IAgoraRTCRemoteUser
} from 'agora-rtc-sdk-ng';
import { BehaviorSubject, Observable } from 'rxjs';
import { localUserState, VideoUser } from '../../models/apiResonse.model';

@Injectable({
  providedIn: 'root',
})
export class AgoraRtcService implements OnDestroy {
  private client: IAgoraRTCClient | null = null;
  private localAudioTrack: ILocalAudioTrack | null = null;
  private localVideoTrack: ILocalVideoTrack | null = null;
  private isLocalMuted = false;
  private isLocalVideoEnabled = true;

  private _localUserState : BehaviorSubject<localUserState> = new BehaviorSubject<localUserState>({
    isCameraOn : this.isLocalVideoEnabled,
    isMuted : this.isLocalMuted
  })

  public localUserState$ : Observable<localUserState> = this._localUserState.asObservable();

  readonly remoteUsers$ = new BehaviorSubject<VideoUser[]>([]);


  async join(appId: string, channelName: string, token: string | null, userId: string | number, userName: string) {
    if (!appId || !channelName || !userId) return;
    this.client = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });
    const addOrEnsure = (u: VideoUser) => {
      const cur = this.remoteUsers$.value;
      if (!cur.find(x => String(x.uid) === String(u.uid))) {
        this.remoteUsers$.next([...cur, u]);
      }
    };
    const updateUser = (uid: string | number, patch: Partial<VideoUser>) => {
      this.remoteUsers$.next(this.remoteUsers$.value.map(u => String(u.uid) === String(uid) ? { ...u, ...patch } : u));
    };
    const removeUser = (uid: string | number) => {
      this.remoteUsers$.next(this.remoteUsers$.value.filter(u => String(u.uid) !== String(uid)));
    };

    const onUserPublished = async (user: IAgoraRTCRemoteUser, mediaType: 'audio' | 'video') => {
      try {
        await this.client?.subscribe(user, mediaType);
        addOrEnsure({ uid: user.uid, name: (user as any).name as string });
        if (mediaType === 'video') {
          updateUser(user.uid, { videoTrack: user.videoTrack as IRemoteVideoTrack });
        } else {
          updateUser(user.uid, { audioTrack: user.audioTrack as IRemoteAudioTrack });
          try { await (user.audioTrack as IRemoteAudioTrack)?.play?.(); } catch { }
        }
      } catch (err) { console.error('Subscribe error', err); }
    };

    const onUserUnpublished = (user: IAgoraRTCRemoteUser, mediaType: 'audio' | 'video') => {
      if (mediaType === 'video') updateUser(user.uid, { videoTrack: undefined });
      else updateUser(user.uid, { audioTrack: undefined });
    };

    const onUserLeft = (user: IAgoraRTCRemoteUser) => removeUser(user.uid);

    this.client.on('user-published', onUserPublished);
    this.client.on('user-unpublished', onUserUnpublished);
    this.client.on('user-left', onUserLeft);

    try {
      await this.client.join(appId, channelName, token, String(userId));
      const [micTrack, camTrack] = await AgoraRTC.createMicrophoneAndCameraTracks();
      this.localAudioTrack = micTrack;
      this.localVideoTrack = camTrack;
      await this.client.publish([micTrack, camTrack]);

      // add local entry
      const cur = this.remoteUsers$.value.filter(u => String(u.uid) !== String(userId));
      this.remoteUsers$.next([{ uid: userId, name: userName, isLocal: true, videoTrack: camTrack, audioTrack: undefined }, ...cur]);
    } catch (err) {
      console.error('Agora join error', err);
    }
  }

  async toggleMute() {
    if (!this.localAudioTrack) return;
    this.isLocalMuted = !this.isLocalMuted;
    this.updateLocalState()
    await this.localAudioTrack.setEnabled(!this.isLocalMuted);
    this.remoteUsers$.next(this.remoteUsers$.value.map(u => u.isLocal ? { ...u, isMuted: this.isLocalMuted } : u));
  }

  async toggleVideo() {
    if (!this.localVideoTrack) return;
    this.isLocalVideoEnabled = !this.isLocalVideoEnabled;
    this.updateLocalState()
    await this.localVideoTrack.setEnabled(this.isLocalVideoEnabled);
    this.remoteUsers$.next(this.remoteUsers$.value.map(u => u.isLocal ? { ...u, videoTrack: this.isLocalVideoEnabled ? (this.localVideoTrack ?? undefined) : undefined } : u));
  }

  updateLocalState(){
    const state : localUserState= {
      isCameraOn: this.isLocalVideoEnabled,
      isMuted: this.isLocalMuted
    }
    this._localUserState.next(state);
  }

  async leave() {
    try {
      await this.client?.leave();
      this.localAudioTrack?.close();
      this.localVideoTrack?.close();
      this.remoteUsers$.next([]);
      this.client = null;
    } catch (err) {
      console.error('leave error', err);
    }
  }

  ngOnDestroy() {
    this.leave();
  }
}
