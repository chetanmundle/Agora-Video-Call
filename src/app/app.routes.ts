import { Routes } from '@angular/router';
import { LobbyComponent } from './components/lobby.component/lobby.component';
import { VideoRoomComponent } from './components/video-room.component/video-room.component';

export const routes: Routes = [
     { path: '', redirectTo: '/lobby', pathMatch: 'full' },
  { path: 'lobby', component: LobbyComponent },
  { path: 'video/:channelName', component: VideoRoomComponent },
//   { path: '**', component: NotFoundComponent }
];
