export type Patient = {
	id: string;
	patientName: string;
	weightKg: number;
	heightCm: number;
	conditions: string[];
	allergies: string[];
};

export function getPatients(): Patient[] {
	const data = localStorage.getItem("patients");
	return data ? JSON.parse(data) : [];
}

export function savePatient(newPatient: Patient) {
	const existing = getPatients();

	const updated = [...existing, newPatient];

	localStorage.setItem("patients", JSON.stringify(updated));
}

export function generateId() {
	return `p_${Date.now()}`;
}
