import { TestBed } from '@angular/core/testing';

import { AgoraRtcServiceService } from './agora-rtc-service.service';

describe('AgoraRtcServiceService', () => {
  let service: AgoraRtcServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AgoraRtcServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
