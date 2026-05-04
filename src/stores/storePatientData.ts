import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Patient = {
	id: string;
	patientName: string;
	weightKg: number;
	heightCm: number;
	conditions: string[];
	allergies: string[];
};

type PatientStore = {
	currentPatient: Patient | null;
	setPatient: (patient: Patient) => void;
	clearPatient: () => void;
};

export const usePatientStore = create<PatientStore>()(
	persist(
		(set) => ({
			currentPatient: null,

			setPatient: (patient) =>
				set({
					currentPatient: patient,
				}),

			clearPatient: () =>
				set({
					currentPatient: null,
				}),
		}),
		{
			name: "patient-storage", // localStorage key
		},
	),
);
