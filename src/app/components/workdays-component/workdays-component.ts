import { convertIsoTimeToHour, calculateTimeDifference } from './../../../utils/time';
import { Component, inject } from '@angular/core';
import { WorkdayStorage } from '../../services/workday-storage';

@Component({
  selector: 'app-workdays-component',
  imports: [],
  templateUrl: './workdays-component.html',
  styleUrl: './workdays-component.css',
})
export class WorkdaysComponent {
  // HAETAAN TYÖVUOROT
  workdayStorage = inject(WorkdayStorage);
  workdays = this.workdayStorage.workdays;
  convertIsoTimeToHour = convertIsoTimeToHour;
  calculateTimeDifference = calculateTimeDifference;
}
