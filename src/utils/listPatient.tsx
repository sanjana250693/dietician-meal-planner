import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { getPatients, type Patient } from "@/utils/savePatient";

export default function ListPatient() {
	const [patients, setPatients] = useState<Patient[]>([]);

	useEffect(() => {
		const data = getPatients();
		setPatients(data);
	}, []);

	return (
		<div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
			{patients.length === 0 ? (
				<p>No patients found</p>
			) : (
				patients.map((p) => (
					<Card key={p.id} className="shadow-md">
						<CardContent className="p-4 space-y-2">
							<h2 className="text-lg font-bold">{p.patientName}</h2>

							<p>Weight: {p.weightKg} kg</p>
							<p>Height: {p.heightCm} cm</p>

							<div>
								<p className="font-semibold">Conditions:</p>
								<p>{p.conditions.join(", ") || "None"}</p>
							</div>

							<div>
								<p className="font-semibold">Allergies:</p>
								<p>{p.allergies.join(", ") || "None"}</p>
							</div>
						</CardContent>
					</Card>
				))
			)}
		</div>
	);
}
