import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { NotificationService } from './notification-service';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  // SIGNAL SISÄÄNKIRJAUTUMISELLE
  isAuthenticated = signal(false);

  // HAETAAN VIESTI-SERVICE
  notificationService = inject(NotificationService);

  // HTTPCLIENT VERKKOPYYNTÖJÄ VARTEN
  httpClient = inject(HttpClient);

  // FUNKTIO SISÄÄNKIRJAUTUMISEN KÄYNNISTÄMISEEN
  authenticate() {
    // HAETAAN BACKENDISTÄ LINKKI GOOGLEEN
    this.httpClient.post<{ url: string }>('/api/auth/url', {}).subscribe({
      next: (data) => {
        // SIIRRYTÄÄN VASTAANOTETTUUN LINKKIIN (PALAUTTAA /api/auth/callback)
        window.location.href = data.url;
      },
      error: (error: HttpErrorResponse) => {
        console.error('/api/auth/url', error);
        // NÄYTETÄÄN VIESTI SELAIMELLE
        this.notificationService.setNotification('error', error.message);
      },
    });
  }

  // HAETAAN SISÄÄNKIRJAUTUMINEN KUN SIVULLE TULLAAN
  // HTTP-ONLY-COOKIE > PYYNTÖ BACKENDILLE
  constructor() {
    // HAETAAN BACKENDISTÄ KIRJAUTUMISEN TILA
    this.httpClient
      .get<{ isAuthenticated: boolean }>('/api/auth/session', { credentials: 'include' })
      .subscribe({
        next: (data) => {
          this.isAuthenticated.set(data.isAuthenticated);
        },
        error: (error: HttpErrorResponse) => {
          console.error('/api/auth/session', error);
          // NÄYTETÄÄN VIESTI SELAIMELLE
          this.notificationService.setNotification('error', error.message);
        },
      });
  }
}
