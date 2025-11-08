import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-lobby.component',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './lobby.component.html',
  styleUrls: ['./lobby.component.css'],
})
export class LobbyComponent {
  channelName = '';
  userId?: number | string;
  name = '';

  constructor(private router: Router) { }

  join() {
    const channel = this.channelName?.trim();
    const uid = Number(this.userId);
    
    console.log('Channel:', channel);
    console.log('User ID:', uid);
    console.log('Name:', this.name.trim());

    if (!channel || !this.userId || isNaN(uid) || !this.name.trim()) {
      console.error('Invalid input. Please check your values.');
      return;
    }

    const state = { userId: uid, name: this.name.trim() };
    // navigate with path segments, NavigationExtras as second arg
    this.router.navigate(['video', encodeURIComponent(channel)], { state });
  }
}
