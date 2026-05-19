import { constraintMeta } from "@/utils/constraintMeta";
import { formatNumber } from "@/utils/formatNumber";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { MealPlan } from "../meal-planner";
import { dietaryConstraints } from "@/lib/constraints";

type Violation = {
  key: string;
  nutrientKey: string;
  actual: number;
  limit: number;
  type: "max" | "min";
  meal?: string;
  conflict?: boolean;
};

export function evaluateConditionViolations(
  merged: Record<string, any>,
  dailyTotals: Record<string, number>,
  weightKg: number,
  meals: MealPlan,
): Violation[] {
  return Object.entries(merged).flatMap(([key, val]) => {
    const nutrientKey = key.split("_per_")[0];
    const meta = constraintMeta[key];
    const limit = meta?.perKg ? val.max * weightKg : val.max;
    const min = meta?.perKg ? val.min * weightKg : val.min;
    const isConflict = limit != null && min != null && min > limit;
    const violations: Violation[] = [];

    if (key.includes("_per_meal")) {
      for (const [mealName, items] of Object.entries(meals)) {
        const mealTotal = items.reduce((sum, item) => {
          return (
            sum +
            (((item.food[nutrientKey as keyof typeof item.food] as number) ??
              0) *
              item.grams) /
              100
          );
        }, 0);
        if (limit != null && mealTotal > limit) {
          violations.push({
            key,
            nutrientKey,
            actual: mealTotal,
            limit,
            type: "max",
            meal: mealName,
            conflict: isConflict,
          });
        }
      }
    } else {
      const actual = dailyTotals[nutrientKey];
      if (actual == null) return [];

      if (isConflict) {
        violations.push({
          key,
          nutrientKey,
          actual,
          limit,
          type: "max",
          conflict: true,
        });
      } else {
        if (limit != null && actual > limit) {
          violations.push({ key, nutrientKey, actual, limit, type: "max" });
        }
        if (min != null && actual < min) {
          violations.push({
            key,
            nutrientKey,
            actual,
            limit: min,
            type: "min",
          });
        }
      }
    }

    return violations;
  });
}

type AllergyViolation = {
  foodName: string;
  meal: string;
  reason: string;
};

function evaluateAllergyViolations(
  meals: MealPlan,
  allergies: string[],
): AllergyViolation[] {
  return Object.entries(meals).flatMap(([mealName, items]) =>
    items.flatMap((item) => {
      const searchText = item.food.name.toLowerCase();
      for (const allergyKey of allergies) {
        const allergy =
          dietaryConstraints.allergies[
            allergyKey as keyof typeof dietaryConstraints.allergies
          ];
        if (!allergy) continue;
        for (const term of allergy.exclude_terms) {
          if (searchText.includes(term.toLowerCase())) {
            return [
              {
                foodName: item.food.name,
                meal: mealName,
                reason: `Contains ${term}`,
              },
            ];
          }
        }
      }
      return [];
    }),
  );
}

type Props = {
  merged: Record<string, any>;
  dailyTotals: Record<string, number>;
  weightKg: number;
  meals: MealPlan;
  allergies: string[];
};

export function ViolationsCard({
  merged,
  dailyTotals,
  weightKg,
  meals,
  allergies,
}: Props) {
  const violations = evaluateConditionViolations(
    merged,
    dailyTotals,
    weightKg,
    meals,
  );
  const allergyViolations = evaluateAllergyViolations(meals, allergies);
  const totalCount = violations.length + allergyViolations.length;
  const allClear = totalCount === 0;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-2">
      <h2 className="font-semibold text-lg mb-2">Violations</h2>

      {allClear ? (
        <div className="flex items-center gap-2 text-green-600">
          <CheckCircle2 className="w-5 h-5" />
          <span className="font-medium">No violations</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-red-600">
            <XCircle className="w-5 h-5" />
            <span className="font-medium">
              {totalCount} violation{totalCount !== 1 ? "s" : ""}
            </span>
          </div>
          {violations.map((v) => (
            <div
              key={v.key}
              className={`flex items-start gap-2 p-2 rounded-md text-sm ${v.conflict ? "bg-yellow-50" : "bg-red-50"}`}
            >
              <AlertTriangle
                className={`w-4 h-4 mt-0.5 shrink-0 ${v.conflict ? "text-yellow-500" : "text-red-500"}`}
              />
              <span>
                {v.conflict
                  ? `${constraintMeta[v.key]?.label ?? v.nutrientKey}: conflicting constraints`
                  : `${constraintMeta[v.key]?.label ?? v.nutrientKey}: ${formatNumber(v.actual)} ${v.type === "max" ? "exceeds" : "below"} ${formatNumber(v.limit)}`}
              </span>
            </div>
          ))}
          {allergyViolations.map((v, i) => (
            <div
              key={i}
              className="flex items-start gap-2 p-2 rounded-md text-sm bg-red-50"
            >
              <AlertTriangle className="w-4 h-4 mt-0.5 text-red-500 shrink-0" />
              <span>
                {v.foodName}: {v.reason}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
