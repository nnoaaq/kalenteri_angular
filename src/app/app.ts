import { Component, signal } from '@angular/core';
import { LoginComponent } from './components/login-component/login-component';
import { NotificationComponent } from './components/notification-component/notification-component';
import { FormComponent } from './components/form-component/form-component';
import { WorkdaysComponent } from './components/workdays-component/workdays-component';

@Component({
  selector: 'app-root',
  imports: [LoginComponent, NotificationComponent, FormComponent, WorkdaysComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
