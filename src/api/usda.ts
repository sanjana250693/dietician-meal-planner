export type USDANutrient = {
	nutrientId: number;
	nutrientName: string;
	unitName: string;
	value: number;
};

export type USDAFood = {
	fdcId: number;
	description: string;
	brandName?: string;
	foodCategory?: string;
	foodNutrients: USDANutrient[];
};

export type USDASearchResponse = {
	foods: USDAFood[];
	totalHits: number;
};

const API_KEY = "nuRhUVz1i1SImta7yCQxGCNHDTebNzBflw4KsNET";

export const USDA_NUTRIENT_MAP = {
	calories: 1008,
	protein: 1003,
	carbs: 1005,
	fat: 1004,
	fiber: 1079,
	sodium: 1093,
	potassium: 1092,
	phosphorus: 1091,
	calcium: 1087,
};

export function getNutrient(food: USDAFood, nutrientId: number): number {
	return (
		food.foodNutrients.find((n) => n.nutrientId === nutrientId)?.value ?? 0
	);
}

export async function searchFoods(query: string): Promise<USDASearchResponse> {
	const url = `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(
		query,
	)}&api_key=${API_KEY}&pageSize=10&dataType=Foundation,SR Legacy`;

	const response = await fetch(url);

	if (!response.ok) {
		throw new Error(
			`USDA API error: ${response.status} ${response.statusText}`,
		);
	}

	return response.json();
}
