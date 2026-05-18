import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { searchFoods, type USDAFood } from "@/api/usda";
import { evaluateFood, type PatientProfile } from "@/utils/foodEvaluator";

export const Route = createFileRoute("/learn/priya/food-search/")({
	component: FoodSearchPage,
});

const patientProfile: PatientProfile = {
	conditions: ["type_2_diabetes", "ckd_stage_3"],
	allergies: ["peanut"],
	weightKg: 70,
};

function FoodSearchPage() {
	const [search, setSearch] = useState("");

	const { data, isLoading, isError, error } = useQuery({
		queryKey: ["foods", search],

		queryFn: () => searchFoods(search),

		enabled: search.length >= 3,
	});

	return (
		<div className="max-w-3xl mx-auto p-6">
			<h1 className="text-2xl font-bold mb-4">Clinical Food Search</h1>

			<input
				type="text"
				value={search}
				onChange={(e) => setSearch(e.target.value)}
				placeholder="Search foods..."
				className="w-full border rounded-lg px-4 py-2 mb-4"
			/>

			{search.length > 0 && search.length < 3 && (
				<p className="text-sm text-gray-500">Type at least 3 letters</p>
			)}

			{isLoading && <p className="text-sm text-gray-500">Searching foods...</p>}

			{isError && (
				<div className="bg-red-100 text-red-700 p-4 rounded">
					{(error as Error).message}
				</div>
			)}

			{data && (
				<div className="space-y-4 max-h-[600px] overflow-y-auto">
					{data.foods.map((food: USDAFood) => {
						const evaluation = evaluateFood(food, patientProfile);

						return (
							<div key={food.fdcId} className="border rounded-lg p-4">
								<div className="flex items-center justify-between mb-2">
									<div>
										<h2 className="font-semibold">{food.description}</h2>

										{food.brandName && (
											<p className="text-xs text-gray-500">{food.brandName}</p>
										)}
									</div>

									<div>
										{evaluation.status === "safe" && (
											<span className="text-green-600 font-medium">
												✅ Safe
											</span>
										)}

										{evaluation.status === "warning" && (
											<span className="text-yellow-600 font-medium">
												⚠ Warning
											</span>
										)}

										{evaluation.status === "blocked" && (
											<span className="text-red-600 font-medium">❌ Avoid</span>
										)}
									</div>
								</div>

								{evaluation.warnings.length > 0 && (
									<div className="space-y-1">
										{evaluation.warnings.map((warning) => (
											<p key={warning} className="text-sm text-yellow-700">
												⚠ {warning}
											</p>
										))}
									</div>
								)}

								{evaluation.reasons.length > 0 && (
									<div className="space-y-1">
										{evaluation.reasons.map((reason) => (
											<p key={reason} className="text-sm text-red-700">
												❌ {reason}
											</p>
										))}
									</div>
								)}
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
}
