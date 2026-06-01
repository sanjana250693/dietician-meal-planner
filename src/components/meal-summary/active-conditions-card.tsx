type Props = {
	conditions: string[];
	allergies: string[];
	getLabel: (key: string) => string;
};

export function ActiveConditionsCard({
	conditions,
	allergies,
	getLabel,
}: Props) {
	return (
		<div className=" bg-white border border-gray-200 rounded-xl p-6 flex flex-col gap-2">
			<h2 className="font-semibold text-lg mb-4">Active Conditions</h2>
			{conditions.length > 0 || allergies.length > 0 ? (
				<div className="flex flex-wrap gap-2 mt-1">
					{conditions?.map((condition) => (
						<span
							key={condition}
							className="bg-green-50 text-gray-700 rounded px-2 py-1 text-sm"
						>
							{getLabel(condition)}
						</span>
					))}
					{allergies?.map((allergy) => (
						<span
							key={allergy}
							className="bg-green-50 text-gray-700 rounded px-2 py-1 text-sm"
						>
							{getLabel(allergy)}
						</span>
					))}
				</div>
			) : (
				<p className="text-sm text-gray-500">
					No active conditions or allergies
				</p>
			)}
		</div>
	);
}
