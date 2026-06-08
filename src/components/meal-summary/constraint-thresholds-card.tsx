import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";

export type MergedNutrient = {
	min: number;
	max: number;
	value: number;
	unit: string;
};

type Props = {
	merged: Record<string, MergedNutrient>;
	constraintMeta: Record<string, { label: string; perKg?: boolean }>;
	currentPatient: { weightKg: number };
};

export function ConstraintThresholdsCard({
	merged,
	constraintMeta,
	currentPatient,
}: Props) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Constraint Thresholds</CardTitle>
			</CardHeader>
			<CardContent>
				{Object.entries(merged).filter(
					([, val]) => val?.max != null || val?.min != null,
				).length === 0 ? (
					<p className="text-sm text-gray-500">No constraints</p>
				) : (
					<div className="grid grid-cols-2 gap-2">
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
										className={`rounded-lg p-3 flex flex-col items-center text-center ${isConflict ? "bg-yellow-100" : "bg-green-50"}`}
									>
										<div className="text-gray-500 text-sm mb-1 flex items-center gap-1">
											{isConflict && (
												<div className="relative group">
													<AlertTriangle className="w-3.5 h-3.5 text-yellow-600" />
													<div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 text-xs text-white bg-gray-800 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
														Conflicting constraints: minimum exceeds maximum
													</div>
												</div>
											)}
											{meta.label}
										</div>
										<div className="font-bold text-md">
											{minValue === 0
												? `≤${value}`
												: value === Infinity
													? `≥${minValue}`
													: minValue != null && value != null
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
			</CardContent>
		</Card>
	);
}
