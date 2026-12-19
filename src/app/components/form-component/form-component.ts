import { Component, computed, inject, signal } from '@angular/core';
import { NotificationService } from '../../services/notification-service';
import { PdfService } from '../../services/pdf-service';
import { WorkdayStorage } from '../../services/workday-storage';

@Component({
  selector: 'app-form-component',
  imports: [],
  templateUrl: './form-component.html',
  styleUrl: './form-component.css',
})
export class FormComponent {
  // HAETAAN NOTIFIKAATIOPALVELU
  notificationService = inject(NotificationService);
  // HAETAAN PDFPALVELU
  pdfService = inject(PdfService);
  // HAETAAN TYÖPÄIVÄSTORAGEPALVELU
  workdayStorage = inject(WorkdayStorage);

  // TARVITTAVAT MUUTTUJAT
  pdf = signal<File | null>(null);
  calendarId = signal<string | null>(null);
  formIsSubmitted = signal(false);

  // FUNKTIO VALITUN KALENTERIN MUUTTAMISELLE
  onCalendarChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.calendarId.set(value);
  }
  // FUNKTIO VALITUN TYÖVUOROLISTAN MUUTTAMISELLE
  async onFileChange(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.pdf.set(file);
    const workdays = await this.pdfService.parsePdf(file as File);
    this.workdayStorage.setWorkDays(workdays);
  }
  // FUNKTIO FORMIN LÄHETYKSEEN
  onSubmit(event: Event) {
    try {
      // SIIVOTAAN MAHDOLLISET AIEMMAT VIRHEET
      this.notificationService.clearNotification();
      // POISTETAAN PAINIKE KÄYTÖSTÄ
      this.formIsSubmitted.set(true);
      event.preventDefault();
      const pdf = this.pdf();
      const calendarId = this.calendarId();
      // TEHDÄÄN TARKISTUKSIA
      if (!pdf || !calendarId) throw new Error('Työvuorolista ja kalenteri vaaditaan');
      if (pdf.type != 'application/pdf') throw new Error('Vain Pdf-tiedostoja hyväksytään');
      if (pdf.size > 5 * 1024 * 1024) throw new Error('Valittu tiedosto liian suuri');
      // ETSITÄÄN PDF-TIEDOSTOSTA TYÖPÄIVÄT
      this.pdfService.parsePdf(pdf as File);
      // PALAUTETAAN PAINIKE KÄYTTÖÖN
      this.formIsSubmitted.set(false);
    } catch (error) {
      // PALAUTETAAN PAINIKE KÄYTTÖÖN
      this.formIsSubmitted.set(false);
      console.log('error', error);
      // NÄYTETÄÄN VIRHE KÄYTTÄJÄLLE
      if (error instanceof Error) {
        this.notificationService.setNotification('error', error.message);
      }
    }
  }
}
