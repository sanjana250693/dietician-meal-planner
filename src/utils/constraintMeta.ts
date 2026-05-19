export const constraintMeta: Record<string, { label: string; perKg?: boolean }> = {
  carbs_g_per_meal:           { label: "Carbs/Meal" },
  carbs_g_per_day:            { label: "Carbs/Day" },
  protein_g_per_kg_per_day:   { label: "Protein/Day", perKg: true },
  fiber_g_per_day:            { label: "Fiber/Day" },
  sodium_mg_per_day:          { label: "Sodium/Day" },
  potassium_mg_per_day:       { label: "Potassium/Day" },
  phosphorus_mg_per_day:      { label: "Phosphorus/Day" },
  calcium_mg_per_day:         { label: "Calcium/Day" },
  fluid_ml_per_day:           { label: "Fluid/Day" },
  energy_kcal_per_kg_per_day: { label: "Energy/Day", perKg: true },
};