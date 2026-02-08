
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { calculateSajuDataFromBirth } from "../_shared/saju_calculator.ts";

Deno.test("Calculate Saju Data - Solar Date", () => {
  const birthData = {
    date: "1996-07-12", // Solar
    time: "14:30",
    isLunar: false
  };

  const result = calculateSajuDataFromBirth(birthData);

  console.log("Saju Result:", JSON.stringify(result, null, 2));

  // Verify structure
  assertEquals(typeof result.year_pillar.heavenly_stem, "string");
  assertEquals(typeof result.year_pillar.earthly_branch, "string");
  assertEquals(typeof result.five_elements.wood, "number");
  
  // 1996 is Rat year (子), Fire Rat (丙子)? No, 1996 is 丙子 (Byeong-Ja) -> Fire Rat
  // 1996-07-12
  // Let's rely on the library correctness but check basic sanity
  assertEquals(result.year_pillar.heavenly_stem, "丙");
  assertEquals(result.year_pillar.earthly_branch, "子");
});

Deno.test("Calculate Saju Data - Elements Sum 100", () => {
    const birthData = {
      date: "2024-01-01",
      time: "00:00",
      isLunar: false
    };
  
    const result = calculateSajuDataFromBirth(birthData);
    const sum = Object.values(result.five_elements).reduce((a, b) => a + b, 0);
    assertEquals(sum, 100);
});
