import { inject, Injectable } from '@angular/core';
import { extractText } from 'unpdf';
import { convertToIsoTime } from '../../utils/time';
import { LunchBreakType, WorkDayType } from '../../types/types';
import { WorkdayStorage } from './workday-storage';

@Injectable({
  providedIn: 'root',
})
export class PdfService {
  // FUNKTIO PDF-TIEDOSTON PROSESSOINNILLE
  async parsePdf(pdf: File) {
    try {
      // KERÄTÄÄN TYÖPÄIVÄT
      const workDays: WorkDayType[] = [];
      const { text } = await extractText(pdf, { mergePages: true });
      // ETSITÄÄN TYÖPÄIVIÄ TEKSTISTÄ
      const foundDaysInText = [...text.matchAll(/\d{1,2}\.\d{1,2}\.\d{4}/g)]; // LÖYTYNEET PÄIVÄMÄÄRÄT TAULUKOSSA
      // HAETAAN JOKAISELLE PÄIVÄLLE TEKSTISTÄ SILLE KUULUVA OSA
      const foundDayBlocks = foundDaysInText.map((currentDay, currentDayIndex, foundDaysInText) => {
        // LEIKKAUKSEN ALOITUSKOHTA ELI NYKYISEN OSUMAN INDEKSI
        const start = currentDay.index;
        // LEIKKAUKSEN LOPETUSKOHTA ELI SEURAAVAN OSUMAN INDEKSI TAI
        const end = foundDaysInText[currentDayIndex + 1]
          ? foundDaysInText[currentDayIndex + 1].index
          : text.lastIndexOf('Jakson työaika');
        return text.slice(start, end);
      });
      // KÄSITELLÄÄN YKSITTÄISTÄ PÄIVÄÄ
      foundDayBlocks.forEach((dayBlock) => {
        // PALAUTUSLAATIKKO RUOKATAUOLLE
        let lunchBreak: LunchBreakType | null = null;
        // HAETAAN KYSEINEN PÄIVÄPÄÄRÄ
        const date = dayBlock.match(/\d{1,2}\.\d{1,2}\.\d{4}/)?.[0];
        if (!date) return;
        // ETSITÄÄN RIVEJÄ JOTKA ALKAVAT hh:mm - hh:mm
        const rowsStartingWithTime = dayBlock
          .replace(/(\d{2}:\d{2}\s-\s\d{2}:\d{2})/g, '\n$1')
          .split('\n')
          .filter((line) => /^\d{2}:\d{2}\s-\s\d{2}:\d{2}/.test(line))
          .map((row) => {
            // SIISTITÄÄN HALUTTUUN MUOTOON
            return row
              .replace(/(.*)(Siirtymä kävellen).*/, '$1 [$2]')
              .replace(
                /(.*)(Aloitusaika ja siirtyminen muulla autolla).*/,
                '$1 [Siirtyminen pikku-autolla]',
              )
              .replace(/(.*)(Aloitusaika).*/, '$1 [$2]')
              .replace(/(.*)(Ptau muunnettu työajaksi).*/, '$1 [$2]')
              .replace(/(.*)(Lopetusaika).*/, '$1 [$2]')
              .replace(/(.*)(Siirtymän odotus \(p\)).*/, '$1 [Siirtymä odotus (p)]')
              .replace(/(.*)(Siirtymän odotus).*/, '$1 [$2]')
              .replace(/(.*)(Ruokatauko).*/, '$1 [$2]')
              .replace(/(.*)(Varallaoloaika).*/, '$1 [$2]')
              .replace(/(.*)(Koulutus).*/, '$1 [$2]')
              .replace(/(.*)(Auto varikolle).*/, '$1 [$2]')
              .replace(/(.*)(Auto varikolta).*/, '$1 [$2]')
              .replace(/(.*)(Siirtymä matkustajana).*/, '$1 [$2]')
              .replace(/(.*)(Siirtyminen muulla autolla).*/, '$1 [Siirtyminen pikku-autolla]')
              .replace(/(.*)(Matkustus vuorolla \d{3}).*/, '$1 [$2]')
              .replace(/CAR\s\d{3}\s/, '')
              .replace(/(.*)(\d{3})(.*)(?!.*\d{3})/, '$1[Vuoro : $2]$3')
              .replace(/(.*)(Linja-ajoa).*/, '$1 [$2]')
              .replace(/(.*)(Ptau).*/g, '$1 $2')
              .replaceAll('\t', '');
          });
        // ETSITÄÄN TYÖVUOROJEN TUNNISTE
        const shiftIdentifier =
          dayBlock.match(/([A-ZÅÄÖ]{3}-[A-Z0-9]{1,3}|TVP|VAP|PEV|VLA|TAV|[A-ZÅÄÖ]{3,5})/)?.[0] ??
          null;
        // EI KÄSITELLÄ PÄIVIÄ, JOTKA EI SISÄLLÄ MITÄÄN TUNNISTETTA
        if (!shiftIdentifier) return;
        // HAETAAN ALOITUS JA LOPETUS KELLONAJAT
        const startTime = rowsStartingWithTime?.[0]?.match(/\d{2}:\d{2}/)?.[0];
        const endTime = rowsStartingWithTime.at(-1)?.match(/.*(\d{2}:\d{2})/)?.[1];
        const times = {
          start: startTime ? convertToIsoTime(date, startTime) : null,
          end: endTime ? convertToIsoTime(date, endTime) : null,
        };
        // ETSITÄÄN SISÄLTÄÄKÖ TYÖPÄIVÄ RUOKATAUKOA
        const lunchBreakLine = rowsStartingWithTime.find((row) => row.includes('Ruokatauko'));
        if (lunchBreakLine) {
          const lunchBreakTimes = lunchBreakLine.match(/(\d{2}:\d{2}).*(\d{2}:\d{2})/);
          if (lunchBreakTimes) {
            lunchBreak = {
              start: convertToIsoTime(date, lunchBreakTimes?.[1]),
              end: convertToIsoTime(date, lunchBreakTimes?.[2]),
            };
          }
        }
        // HAETAAN AJETUT LINJAT
        const foundLines = [
          ...rowsStartingWithTime.flatMap(
            (row) => row.match(/(?<!:|\[.*|d)[345679]\d{1,2}?[ANVBK]?(?!\d)/g) ?? [],
          ),
        ];
        const workDay: WorkDayType = {
          day: date,
          identifier: shiftIdentifier,
          description: rowsStartingWithTime.join('\n\n'),
          summary: [...new Set(foundLines)].join(' | ') || shiftIdentifier || 'Työvuoro',
          times,
          lunchBreak,
        };
        workDays.push(workDay);
      });
      return workDays;
    } catch (error) {
      console.error('virhe pdf-parsinnassa', error);
      return [];
    }
  }
}
