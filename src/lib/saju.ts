import { SolarDate, LunarDate } from 'manseryeok';

export interface SajuData {
  solarDate: string;
  lunarDate: string;
  ganji: {
    year: string;
    month: string;
    day: string;
    time: string;
  };
  sibsin: {
    year: string;
    month: string;
    day: string;
    time: string;
  };
}

export const calculateSaju = (
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number = 0
): SajuData => {
  const solar = new SolarDate(year, month, day, hour, minute);
  const lunar = solar.getLunarDate();
  const saju = solar.getSaju();

  return {
    solarDate: `${year}-${month}-${day} ${hour}:${minute}`,
    lunarDate: `${lunar.year}-${lunar.month}-${lunar.day}`,
    ganji: {
      year: saju.yearGanJi,
      month: saju.monthGanJi,
      day: saju.dayGanJi,
      time: saju.timeGanJi,
    },
    // Sibsin calculation might need additional logic or library support depending on 'manseryeok' features
    // For now, returning basic pillars.
    sibsin: {
      year: '', // placeholder
      month: '',
      day: '',
      time: '',
    },
  };
};
