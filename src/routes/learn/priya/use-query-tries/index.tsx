import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type USDANutrient = {
	nutrientId: number;
	nutrientName: string;
	unitName: string;
	value: number;
};

type USDAFood = {
	fdcId: number;
	description: string;
	foodNutrients: USDANutrient[];
};

type USDASearchResponse = {
	foods: USDAFood[];
	totalHits: number;
};

// ─── Config ───────────────────────────────────────────────────────────────────

// Replace with your key from https://fdc.nal.usda.gov/api-key-signup.html
const API_KEY = "nuRhUVz1i1SImta7yCQxGCNHDTebNzBflw4KsNET";

// Nutrient IDs we care about (USDA standard nutrient IDs)
const NUTRIENT_IDS = {
	calories: 1008, // Energy (kcal)
	protein: 1003, // Protein
	carbs: 1005, // Carbohydrate
	fat: 1004, // Total fat
	fiber: 1079, // Fiber
	sodium: 1093, // Sodium
};

// ─── Helper ───────────────────────────────────────────────────────────────────

function getNutrient(food: USDAFood, nutrientId: number): number {
	return (
		food.foodNutrients.find((n) => n.nutrientId === nutrientId)?.value ?? 0
	);
}

// ─── Fetch function ───────────────────────────────────────────────────────────

const INCLUDE_BRANDED = false;

const dataTypes = INCLUDE_BRANDED
	? "Branded,Foundation,SR Legacy"
	: "Foundation,SR Legacy";

async function searchFoods(query: string): Promise<USDASearchResponse> {
	const url = `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&api_key=${API_KEY}&pageSize=10&dataType=${dataTypes}&sortOrder=asc`;
	const response = await fetch(url);

	if (!response.ok) {
		throw new Error(
			`USDA API error: ${response.status} ${response.statusText}`,
		);
	}

	return response.json();
}

// ─── Route ────────────────────────────────────────────────────────────────────

export const Route = createFileRoute("/learn/priya/use-query-tries/")({
	component: RouteComponent,
});

function RouteComponent() {
	// useQuery takes:
	// - queryKey: array that uniquely identifies this query + its dependencies
	// - queryFn: async function that fetches the data
	// It returns: { data, isLoading, isError, error, isFetching, ... }
	const [searchTerm, setSearchTerm] = useState("");
	const { data, isLoading, isError, error } = useQuery({
		queryKey: ["usda-foods", searchTerm],

		// query function
		queryFn: () => searchFoods(searchTerm),

		// only call API if search length >= 3
		enabled: searchTerm.length >= 3,

		// optional cache settings
		staleTime: 1000 * 60 * 5,
	});

	return (
		<div className="max-w-2xl mx-auto p-6">
			<h1 className="text-2xl font-bold mb-4">USDA Food Search</h1>

			{/* Search Input */}
			<div className="relative">
				<input
					type="text"
					placeholder="Search food..."
					value={searchTerm}
					onChange={(e) => setSearchTerm(e.target.value)}
					className="w-full border rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
				/>

				{/* Dropdown */}
				{searchTerm.length >= 3 && (
					<div className="absolute z-10 mt-2 w-full rounded-lg border bg-white shadow-lg">
						{/* Loading */}
						{isLoading && (
							<div className="p-4 text-sm text-gray-500">Searching...</div>
						)}

						{/* Error */}
						{isError && (
							<div className="p-4 text-sm text-red-500">
								{(error as Error).message}
							</div>
						)}

						{/* Results */}
						{data && (
							<div className="max-h-96 overflow-y-auto">
								{data.foods.length === 0 ? (
									<div className="p-4 text-sm text-gray-500">
										No foods found
									</div>
								) : (
									data.foods.map((food) => (
										<div
											key={food.fdcId}
											className="border-b p-4 hover:bg-gray-50 cursor-pointer"
										>
											<div className="mb-2">
												<p className="font-medium">{food.description}</p>
											</div>

											<div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
												<span>
													Calories:{" "}
													<strong>
														{getNutrient(food, NUTRIENT_IDS.calories).toFixed(
															0,
														)}{" "}
														kcal
													</strong>
												</span>

												<span>
													Protein:{" "}
													<strong>
														{getNutrient(food, NUTRIENT_IDS.protein).toFixed(1)}
														g
													</strong>
												</span>

												<span>
													Carbs:{" "}
													<strong>
														{getNutrient(food, NUTRIENT_IDS.carbs).toFixed(1)}g
													</strong>
												</span>

												<span>
													Fat:{" "}
													<strong>
														{getNutrient(food, NUTRIENT_IDS.fat).toFixed(1)}g
													</strong>
												</span>
											</div>
										</div>
									))
								)}
							</div>
						)}
					</div>
				)}
			</div>

			{/* Hint */}
			{searchTerm.length > 0 && searchTerm.length < 3 && (
				<p className="mt-2 text-sm text-gray-500">Type at least 3 letters...</p>
			)}
		</div>
	);
}
