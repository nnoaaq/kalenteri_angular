import { Component, signal } from '@angular/core';
import { LoginComponent } from './components/login-component/login-component';
import { NotificationComponent } from './components/notification-component/notification-component';

@Component({
  selector: 'app-root',
  imports: [LoginComponent, NotificationComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
