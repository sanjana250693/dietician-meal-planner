import { create } from "zustand";
import { persist } from "zustand/middleware";
import { getCurrentDietician } from "@/utils/signup";

export type Patient = {
	id: string;
	patientName: string;
	weightKg: number;
	heightCm: number;
	conditions: string[];
	allergies: string[];
	dieticianId: string;
	lastVisit?: string; // ISO date string e.g. "2026-04-16"
	role: "patient";
};

type PatientStore = {
	patients: Patient[];
	currentPatient: Patient | null;

	// Returns only patients belonging to the logged-in dietitian
	getPatientsForCurrentDietitian: () => Patient[];

	setPatient: (patient: Patient) => void;
	addPatient: (patient: Patient) => void;
	updatePatient: (patient: Patient) => void;
	deletePatient: (id: string) => void;
	clearPatient: () => void;
};

export const usePatientStore = create<PatientStore>()(
	persist(
		(set, get) => ({
			patients: [],
			currentPatient: null,

			getPatientsForCurrentDietitian: () => {
				const dietician = getCurrentDietician();
				if (!dietician) return [];
				return get().patients.filter((p) => p.dieticianId === dietician.email);
			},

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
