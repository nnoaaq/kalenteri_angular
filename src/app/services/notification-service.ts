import { Injectable, signal } from '@angular/core';
import { MessageType } from '../../types/types';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  // NÄYTETTÄVÄ ILMOITUS
  notification = signal<MessageType>(null);

  // FUNKTIO ILMOITUKSEN ASETTAMISEEN
  setNotification(type: 'error' | 'success', text: string) {
    this.notification.set({
      text: text,
      type: type,
    });
  }
  // FUNKTIO ILMOITUKSEN POISTAMISEEN
  clearNotification() {
    console.log('ok');
    this.notification.set(null);
  }
}
