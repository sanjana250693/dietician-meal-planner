import { usePatientStore } from "@/stores/storePatientData";
import { type Dietician, getDieticians, isAuthenticated } from "./signup";

// 🔹 Login
export function login(
	email: string,
	password: string,
): { success: boolean; user?: Dietician } {
	const dieticians = getDieticians();
	const user = dieticians.find(
		(d) => d.email === email && d.password === password,
	);

	if (!user) {
		return { success: false };
	}

	localStorage.setItem("currentDietician", JSON.stringify(user));
	return { success: true, user };
}

export const logout = () => {
	localStorage.removeItem("currentDietician");
	usePatientStore.getState().clearPatient();
	window.location.href = "/"; // redirect to login after logout
};

// 🔹 Redirect to Home page
export function redirectToHome() {
	if (!isAuthenticated()) {
		window.location.href = "/"; // redirect to login if not authenticated
	} else {
		window.location.href = "/home"; // redirect to home if authenticated
	}
}
