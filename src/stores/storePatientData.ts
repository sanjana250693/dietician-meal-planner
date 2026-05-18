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
	patients: Patient[];
	currentPatient: Patient | null;
	setPatient: (patient: Patient) => void;
	addPatient: (patient: Patient) => void;
	updatePatient: (patient: Patient) => void;
	deletePatient: (id: string) => void;
	clearPatient: () => void;
};

export const usePatientStore = create<PatientStore>()(
	persist(
		(set) => ({
			patients: [],
			currentPatient: null,

			setPatient: (patient) => set({ currentPatient: patient }),

			addPatient: (patient) =>
				set((state) => ({
					patients: [...state.patients, patient],
					currentPatient: patient,
				})),

			updatePatient: (patient) =>
				set((state) => ({
					patients: state.patients.map((p) =>
						p.id === patient.id ? patient : p,
					),
					currentPatient: patient,
				})),

			deletePatient: (id) =>
				set((state) => ({
					patients: state.patients.filter((p) => p.id !== id),
					currentPatient:
						state.currentPatient?.id === id ? null : state.currentPatient,
				})),

			clearPatient: () => set({ currentPatient: null }),
		}),
		{ name: "patient-storage" },
	),
);
