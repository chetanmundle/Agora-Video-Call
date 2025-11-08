import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { AppResponse } from '../../models/video-user.model';
import { AgoraTokenRequestDto } from '../../models/apiResonse.model';

@Injectable({
  providedIn: 'root',
})
export class AgoraTokenService {
  private api = environment.apiUrl;
  constructor(private http: HttpClient) {}

  generateAgoraToken(payload: AgoraTokenRequestDto) {
    return this.http.post<AppResponse<string>>(`${this.api}/api/Agora/generate-token`, payload);
  } 
}
