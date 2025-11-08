import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { firstValueFrom, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AgoraTokenService } from '../../core/services/AgoraTokenService/agora-token.service';
import { AgoraRtcService } from '../../core/services/AgoraRtcService/agora-rtc.service';
import { TeamsLikeUiComponent } from '../teams-like-ui.component/teams-like-ui.component';
import { localUserState, VideoUser } from '../../core/models/apiResonse.model';

interface VideoRoomState {
  userId: number;
  name: string;
}

@Component({
  selector: 'app-video-room',
  standalone: true,
  imports: [CommonModule, TeamsLikeUiComponent],
  templateUrl: './video-room.component.html',
  styleUrls: ['./video-room.component.css'],
})
export class VideoRoomComponent implements OnInit, OnDestroy {
  channelName!: string;
  state!: VideoRoomState;
  loading = false;
  remoteUsers$!: Observable<VideoUser[]>; // assigned in constructor (from AgoraRtcService)
  localUserState!:localUserState;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private tokenSvc: AgoraTokenService,
    private agoraSvc: AgoraRtcService
  ) {
    // assign after dependency injection to avoid using 'this.agora' before initialization
    this.remoteUsers$ = this.agoraSvc.remoteUsers$;
    
  }

  async ngOnInit() {
    this.channelName = decodeURIComponent(this.route.snapshot.paramMap.get('channelName') || '');
    this.state = history.state as VideoRoomState;

    if (!this.channelName || !this.state?.userId || !this.state?.name) {
      this.router.navigate(['/lobby']);
      return;
    }

    this.loading = true;

    try {
      // Modern approach: use firstValueFrom instead of deprecated toPromise()
      const resp = await firstValueFrom(
        this.tokenSvc.generateAgoraToken({
          roomName: this.channelName,
          uniqueId: String(this.state.userId),
        })
      );

      if (resp?.isSuccess) {
        const token = resp.data;
        await this.agoraSvc.join(
          environment.agoraAppId,
          this.channelName,
          token,
          this.state.userId,
          this.state.name
        );
      } else {
        console.error('Token generation failed', resp?.message);
        // fallback: AppID-only join (optional)
        // await this.agora.join(environment.agoraAppId, this.channelName, null, this.state.userId, this.state.name);
      }

      // subscription for mute unmute / localUSerState
      this.agoraSvc.localUserState$.subscribe((res)=>{
        this.localUserState = res;
      })

    } catch (err) {
      console.error('Error generating token', err);
    } finally {
      this.loading = false;
    }
  }

  ngOnDestroy() {
    this.agoraSvc.leave();
  }

  toggleMute() {
    this.agoraSvc.toggleMute();
  }

  toggleVideo() {
    this.agoraSvc.toggleVideo();
  }
}
