import {
  Lunar,
  Solar,
} from "https://esm.sh/lunar-typescript@1.8.6?target=deno";
import { FiveElement, Pillar, SajuData } from "./integratedReportXml.ts";

export interface BirthData {
  date: string;
  time?: string | null;
  location?: string | null;
  isLunar?: boolean;
}

// Map from Chinese characters to Elements (Five Elements)
const STEM_ELEMENTS: Record<string, FiveElement> = {
  甲: "wood",
  乙: "wood",
  丙: "fire",
  丁: "fire",
  戊: "earth",
  己: "earth",
  庚: "metal",
  辛: "metal",
  壬: "water",
  癸: "water",
};

const BRANCH_ELEMENTS: Record<string, FiveElement> = {
  寅: "wood",
  卯: "wood",
  巳: "fire",
  午: "fire",
  辰: "earth",
  戌: "earth",
  丑: "earth",
  未: "earth",
  申: "metal",
  酉: "metal",
  亥: "water",
  子: "water",
};

// Map Day Master (Stem) => Relation with other Stems (Ten Gods)
// Key: DayMaster_OtherStem
// Value: TenGod Code (friend, rob_wealth, etc.)
// Simplified for MVP logic - we will just calculate weights by element relationship for now
// Or implement a basic lookup if needed. For now, let's stick to Five Elements distribution which is the core request.

export function calculateSajuDataFromBirth(birthData: BirthData): SajuData {
  const dateParts = birthData.date.split("-").map(Number);
  if (dateParts.length !== 3) {
    throw new Error("Invalid date format. Expected YYYY-MM-DD");
  }
  const [year, month, day] = dateParts;

  // Handles time
  let hour = 12; // default
  let minute = 0;
  if (birthData.time) {
    const timeParts = birthData.time.split(":").map(Number);
    if (timeParts.length === 2) {
      hour = timeParts[0];
      minute = timeParts[1];
    }
  }

  let solar: Solar;

  if (birthData.isLunar) {
    // Note: lunar-typescript expects Lunar.fromYmd(year, month, day)
    // We assume non-leap month for MVP unless specified (input simplification)
    const lunar = Lunar.fromYmd(year, month, day);
    solar = lunar.getSolar();
  } else {
    solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  }

  // Get Lunar object from Solar to calculate GanZhi (Pillars) easily
  // lunar-typescript's Lunar object has .getYearGanZhi(), .getMonthGanZhi(), .getDayGanZhi(), .getTimeGanZhi()
  // Wait, Lunar object is better for GanZhi.
  const lunarForPillars = solar.getLunar();

  const yearGanZhi = lunarForPillars.getYearInGanZhi();
  const monthGanZhi = lunarForPillars.getMonthInGanZhi();
  const dayGanZhi = lunarForPillars.getDayInGanZhi();
  const timeGanZhi = lunarForPillars.getTimeInGanZhi();

  const getPillar = (ganZhi: string): Pillar => {
    const stem = ganZhi.charAt(0);
    const branch = ganZhi.charAt(1);
    return {
      heavenly_stem: stem,
      earthly_branch: branch,
      element: STEM_ELEMENTS[stem] || BRANCH_ELEMENTS[branch] || "earth", // Fallback
    };
  };

  const yearPillar = getPillar(yearGanZhi);
  const monthPillar = getPillar(monthGanZhi);
  const dayPillar = getPillar(dayGanZhi);
  const hourPillar = birthData.time ? getPillar(timeGanZhi) : null;

  // Calculate Five Elements Distribution
  const elements: Record<FiveElement, number> = {
    wood: 0,
    fire: 0,
    earth: 0,
    metal: 0,
    water: 0,
  };

  const addWeight = (p: Pillar, weightObj: Record<FiveElement, number>) => {
    // Simplified weighting: Stem = 1, Branch = 1
    // In advanced Saju, Month Branch has higher weight, etc.
    const stemEl = STEM_ELEMENTS[p.heavenly_stem];
    const branchEl = BRANCH_ELEMENTS[p.earthly_branch];
    if (stemEl) weightObj[stemEl] += 1;
    if (branchEl) weightObj[branchEl] += 1;
  };

  addWeight(yearPillar, elements);
  addWeight(monthPillar, elements);
  addWeight(dayPillar, elements);
  if (hourPillar) {
    addWeight(hourPillar, elements);
  }

  // Normalize to percentage
  const total = Object.values(elements).reduce((a, b) => a + b, 0);
  if (total > 0) {
    (Object.keys(elements) as FiveElement[]).forEach((k) => {
      elements[k] = Math.round((elements[k] / total) * 100);
    });
  }

  return {
    year_pillar: yearPillar,
    month_pillar: monthPillar,
    day_pillar: dayPillar,
    hour_pillar: hourPillar,
    five_elements: elements,
    day_master: dayPillar.heavenly_stem,
    day_master_element: STEM_ELEMENTS[dayPillar.heavenly_stem] ?? "wood",
  };
}
