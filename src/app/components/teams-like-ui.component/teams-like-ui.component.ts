import { Component, Input, Output, EventEmitter, AfterViewInit, OnChanges, QueryList, ViewChildren, ElementRef, SimpleChanges } from '@angular/core';
import { VideoUser } from '../../core/models/apiResonse.model';
import { CommonModule } from '@angular/common';
import { Mic, MicOff, Video, VideoOff, Share2, MessageSquare, PhoneOff } from 'lucide-angular';
// import { VideoUser } from '../../models/video.model';

@Component({
  selector: 'app-teams-like-ui',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './teams-like-ui.component.html',
  styleUrls: ['./teams-like-ui.component.css'],
})
export class TeamsLikeUiComponent implements AfterViewInit, OnChanges {
  @Input() users: VideoUser[] = [];
  @Output() toggleMute = new EventEmitter<void>();
  @Output() toggleVideo = new EventEmitter<void>();

  @ViewChildren('videoContainer') containers!: QueryList<ElementRef<HTMLDivElement>>;

  ngAfterViewInit() {
    this.attachTracks();
  }

  ngOnChanges(changes: SimpleChanges) {
     if (changes['users']) {
      //? small timeout to allow container refs to update
      setTimeout(() => this.attachTracks(), 0);
    }
  }

  private attachTracks() {
    this.containers.forEach((elRef) => {
      const uid = elRef.nativeElement.dataset['uid'];
      const user = this.users.find(u => String(u.uid) === uid);
      const container = elRef.nativeElement;
      if (user?.videoTrack) {
        try {
          container.innerHTML = '';
          (user.videoTrack as any).play(container);
        } catch (err) { console.error('play video err', err); }
      } else {
        container.innerHTML = `<div class="fs-1 fw-bold">${(user?.name?.charAt(0) || '?').toUpperCase()}</div>`;
      }

      // audioTrack play attempt - browsers may block autoplay
      try { (user?.audioTrack as any)?.play?.(); } catch (e) {}
    });
  }
}