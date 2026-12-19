import { Injectable, signal } from '@angular/core';
import { WorkDayType } from '../../types/types';

@Injectable({
  providedIn: 'root',
})
export class WorkdayStorage {
  // TALLENNUSKOHDE TYÖPÄIVILLE
  workdays = signal<WorkDayType[]>([]);

  // FUNKTIO TYÖPÄIVIEN ASETTAMISELLE
  setWorkDays(foundWorkDays: WorkDayType[]) {
    this.workdays.set(foundWorkDays);
  }
}
