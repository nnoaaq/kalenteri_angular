import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../services/auth-service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-login-component',
  imports: [],
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent {
  // HAETAAN SISÄÄNKIRJAUTUMIS-SERVICE
  authService = inject(AuthService);
  // PAINIKKEEN TILA
  verifyButtonIsClicked = signal(false);
  // PAINIKKEEN PAINALLUS
  handleVerifyButtonClick() {
    // ASETETAAN PAINIKE DISABLED
    this.verifyButtonIsClicked.set(true);
    // HAETAAN JA SIIRRYTÄÄN AUTH-URLIIN
    this.authService.authenticate();
  }
}
