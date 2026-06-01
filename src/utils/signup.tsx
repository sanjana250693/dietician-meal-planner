export type Dietician = {
	email: string;
	title: string;
	specialisation: string;
	license: string;
	clinic: string;
	password: string;
	fullname: string;
	phonenumber: string;
	role: "dietitian" | "patient";
};

// 🔹 Signup (register new user)
export function signupDieticians(newDietician: Dietician): {
	success: boolean;
	message: string;
} {
	const dieticians = getDieticians();

	const exists = dieticians.find((d) => d.email === newDietician.email);

	if (exists) {
		return {
			success: false,
			message:
				"An account with this email address already exists. Please log in using your existing account, or use a different email address to create a new account.",
		};
	}

	dieticians.push(newDietician);
	saveDieticians(dieticians);

	return { success: true, message: "Signup successful ✅" };
}

// 🔹 Get all dieticians
export function getDieticians(): Dietician[] {
	return JSON.parse(localStorage.getItem("dieticians") || "[]");
}

// 🔹 Save all dieticians
function saveDieticians(dieticians: Dietician[]) {
	localStorage.setItem("dieticians", JSON.stringify(dieticians));
	localStorage.setItem(
		"currentDietician",
		JSON.stringify(dieticians[dieticians.length - 1]),
	); // auto-login after signup
}

// 🔹 Get current logged-in dietician
export function getCurrentDietician(): Dietician | null {
	return JSON.parse(localStorage.getItem("currentDietician") || "null");
}

// 🔹 Check login status
export function isAuthenticated(): boolean {
	return !!localStorage.getItem("currentDietician");
}
