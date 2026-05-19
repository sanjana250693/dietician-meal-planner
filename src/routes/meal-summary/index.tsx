import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/header/page-header";
import { usePatientStore } from "@/stores/storePatientData";
import { useMealPlanStore } from "@/stores/storeMealPlans";
import { calcDailyTotals } from "../meal-planner";
import { mergePatientConstraints } from "@/utils/foodEvaluator";
import { constraintMeta } from "../../utils/constraintMeta";
import { ViolationsCard } from "./ViolationsCard";
import { formatNumber } from "@/utils/formatNumber";

export const Route = createFileRoute("/meal-summary/")({
  component: MealSummary,
});

function MealSummary() {
  const currentPatient = usePatientStore((state) => state.currentPatient)!;
  const today = new Date().toISOString().slice(0, 10);
  const formattedDate = new Date(today + "T00:00:00").toLocaleDateString(
    "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
    },
  );
  const currentPatientInfo = currentPatient
    ? `${currentPatient.patientName} · ${currentPatient.weightKg} kg · ${today}`
    : today;

  const currentMeals = useMealPlanStore((state) =>
    state.getMeals(currentPatient.id),
  )!;
  const dailyTotals = calcDailyTotals(currentMeals);
  const merged = mergePatientConstraints(currentPatient.conditions);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <PageHeader
        backLink={{ label: "Back to Meal Planner", to: "/meal-planner" }}
        title="Meal Plan Summary"
        subtitle={currentPatientInfo}
        action={{
          label: "Export Plan",
          icon: "export",
          onClick: () => {},
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        {/* Patient Profile */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-2">
          <h2 className="font-semibold text-lg mb-2">Patient Profile</h2>
          <div className="text-sm text-gray-500">Weight</div>
          <div className="font-bold text-xl">{currentPatient.weightKg} kg</div>
          {currentPatient.conditions.length > 0 ||
          currentPatient.allergies.length > 0 ? (
            <div>
              <div className="text-sm text-gray-500 mt-2">
                Active Conditions
              </div>
              <div className="flex flex-wrap gap-2 mt-1">
                {currentPatient.conditions?.map((condition) => (
                  <span
                    key={condition}
                    className="bg-gray-100 text-gray-700 rounded px-2 py-1 text-xs"
                  >
                    {condition}
                  </span>
                ))}
                {currentPatient.allergies?.map((allergy) => (
                  <span
                    key={allergy}
                    className="bg-gray-100 text-gray-700 rounded px-2 py-1 text-xs"
                  >
                    {allergy}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Plan Status */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-2">
          <h2 className="font-semibold text-lg mb-2">Plan Status</h2>
          <div className="flex flex-col gap-1">
            <div className="text-sm text-gray-500">Total Days</div>
            <div className="font-bold text-xl">1</div>
            <div className="text-sm text-gray-500 mt-2">Total Meals</div>
            <div className="font-bold text-xl">
              {Object.values(currentMeals).flat().length} items
            </div>
          </div>
        </div>

        {/* Violations */}
        <ViolationsCard
          merged={merged}
          dailyTotals={dailyTotals}
          weightKg={currentPatient.weightKg}
          meals={currentMeals}
          allergies={currentPatient.allergies}
        />
      </div>

      {/* Constraint Thresholds Row */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-2 mt-8">
        <h2 className="font-semibold text-lg mb-4">Constraint Thresholds</h2>
        {Object.entries(merged).filter(
          ([, val]) => val?.max != null || val?.min != null,
        ).length === 0 ? (
          <p className="text-sm text-gray-500">No constraints</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {Object.entries(merged)
              .filter(([, val]) => val?.max != null || val?.min != null)
              .map(([key, val]) => {
                const meta = constraintMeta[key];
                if (!meta) return null;
                const value =
                  val.max != null
                    ? meta.perKg
                      ? Math.round(val.max * currentPatient.weightKg)
                      : val.max
                    : null;
                const minValue =
                  val.min != null
                    ? meta.perKg
                      ? Math.round(val.min * currentPatient.weightKg)
                      : val.min
                    : null;
                const unit = meta.perKg
                  ? val.unit.replace("/kg", "")
                  : val.unit;

                const isConflict =
                  minValue != null && value != null && minValue > value;

                return (
                  <div
                    key={key}
                    className={`rounded-xl p-6 flex flex-col items-center ${isConflict ? "bg-yellow-100" : "bg-gray-50"}`}
                  >
                    <div className="text-gray-500 text-sm mb-1">
                      {meta.label}
                    </div>
                    <div className="font-bold text-2xl">
                      {minValue != null && value != null
                        ? `${minValue}–${value}`
                        : minValue != null
                          ? `≥${minValue}`
                          : `≤${value}`}
                      {unit}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Daily Breakdown Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-4 mt-8">
        {/* Date and Violations */}
        <div className="flex items-center justify-between mt-4">
          <div className="text-lg font-semibold">{formattedDate}</div>
        </div>

        {/* Nutrient Cards Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-start">
            <div className="text-slate-600 text-sm font-medium">Calories</div>
            <div className="font-bold text-2xl">
              {formatNumber(dailyTotals.calories_kcal)}
            </div>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 flex flex-col items-start">
            <div className="text-blue-900 text-sm font-medium">Carbs</div>
            <div className="font-bold text-2xl">
              {formatNumber(dailyTotals.carbs_g)}g
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4 flex flex-col items-start">
            <div className="text-purple-900 text-sm font-medium">Protein</div>
            <div className="font-bold text-2xl">
              {formatNumber(dailyTotals.protein_g)}g
            </div>
          </div>
          <div className="bg-red-50 rounded-xl p-4 flex flex-col items-start">
            <div className="text-red-900 text-sm font-medium">Fat</div>
            <div className="font-bold text-2xl">
              {formatNumber(dailyTotals.fat_g)}g
            </div>
          </div>
          <div className="bg-orange-50 rounded-xl p-4 flex flex-col items-start">
            <div className="text-orange-900 text-sm font-medium">Potassium</div>
            <div className="font-bold text-2xl">
              {formatNumber(dailyTotals.potassium_mg)}mg
            </div>
          </div>
          <div className="bg-pink-50 rounded-xl p-4 flex flex-col items-start">
            <div className="text-pink-900 text-sm font-medium">Sodium</div>
            <div className="font-bold text-2xl">
              {formatNumber(dailyTotals.sodium_mg)}mg
            </div>
          </div>
          <div className="bg-amber-50 rounded-xl p-4 flex flex-col items-start">
            <div className="text-amber-900 text-sm font-medium">Phosphorus</div>
            <div className="font-bold text-2xl">
              {formatNumber(dailyTotals.phosphorus_mg)}mg
            </div>
          </div>
          <div className="bg-green-50 rounded-xl p-4 flex flex-col items-start">
            <div className="text-green-900 text-sm font-medium">Fiber</div>
            <div className="font-bold text-2xl">
              {formatNumber(dailyTotals.fiber_g)}g
            </div>
          </div>
        </div>

        <hr className="my-4" />
        {/* Meals Breakdown */}
        <div className="space-y-6">
          {/* Breakfast */}
          <div>
            <div className="font-semibold text-md mb-2">Breakfast</div>
            <div className="space-y-2">
              {currentMeals.breakfast.length === 0 ? (
                <p className="text-sm text-gray-400">No foods added</p>
              ) : (
                currentMeals.breakfast.map((item, idx) => {
                  const food = item.food;
                  const f = item.grams / 100;

                  return (
                    <div
                      key={idx}
                      className="bg-gray-50 rounded-lg px-4 py-2 flex items-center justify-between"
                    >
                      <div className="flex flex-col items-start">
                        <span>{food.name}</span>
                        <span className="text-xs text-gray-500">
                          {item.grams}g
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 ml-4">
                        C: {formatNumber(food.carbs_g * f)}g
                        <br />
                        P: {formatNumber(food.protein_g * f)}g
                        <br />
                        F: {formatNumber(food.fat_g * f)}g
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          {/* Lunch */}
          <div>
            <div className="font-semibold text-md mb-2">Lunch</div>
            <div className="space-y-2">
              {currentMeals.lunch.length === 0 ? (
                <p className="text-sm text-gray-400">No foods added</p>
              ) : (
                currentMeals.lunch.map((item, idx) => {
                  const food = item.food;
                  const f = item.grams / 100;

                  return (
                    <div
                      key={idx}
                      className="bg-gray-50 rounded-lg px-4 py-2 flex items-center justify-between"
                    >
                      <div className="flex flex-col items-start">
                        <span>{food.name}</span>
                        <span className="text-xs text-gray-500">
                          {item.grams}g
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 ml-4">
                        C: {formatNumber(food.carbs_g * f)}g
                        <br />
                        P: {formatNumber(food.protein_g * f)}g
                        <br />
                        F: {formatNumber(food.fat_g * f)}g
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          {/* Dinner */}
          <div>
            <div className="font-semibold text-md mb-2">Dinner</div>
            <div className="space-y-2">
              {currentMeals.dinner.length === 0 ? (
                <p className="text-sm text-gray-400">No foods added</p>
              ) : (
                currentMeals.dinner.map((item, idx) => {
                  const food = item.food;
                  const f = item.grams / 100;

                  return (
                    <div
                      key={idx}
                      className="bg-gray-50 rounded-lg px-4 py-2 flex items-center justify-between"
                    >
                      <div className="flex flex-col items-start">
                        <span>{food.name}</span>
                        <span className="text-xs text-gray-500">
                          {item.grams}g
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 ml-4">
                        C: {formatNumber(food.carbs_g * f)}g
                        <br />
                        P: {formatNumber(food.protein_g * f)}g
                        <br />
                        F: {formatNumber(food.fat_g * f)}g
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          {/* Snack */}
          <div>
            <div className="font-semibold text-md mb-2">Snack</div>
            <div className="space-y-2">
              {currentMeals.snack.length === 0 ? (
                <p className="text-sm text-gray-400">No foods added</p>
              ) : (
                currentMeals.snack.map((item, idx) => {
                  const food = item.food;
                  const f = item.grams / 100;

                  return (
                    <div
                      key={idx}
                      className="bg-gray-50 rounded-lg px-4 py-2 flex items-center justify-between"
                    >
                      <div className="flex flex-col items-start">
                        <span>{food.name}</span>
                        <span className="text-xs text-gray-500">
                          {item.grams}g
                        </span>
                      </div>
                      <span className="text-xs text-gray-400 ml-4">
                        C: {formatNumber(food.carbs_g * f)}g
                        <br />
                        P: {formatNumber(food.protein_g * f)}g
                        <br />
                        F: {formatNumber(food.fat_g * f)}g
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
