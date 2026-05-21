import { getUsers, isAuthenticated, type User } from "./signup";

// 🔹 Login
export function login(
	email: string,
	password: string,
): { success: boolean; user?: User } {
	const users = getUsers();

	const user = users.find((u) => u.email === email && u.password === password);

	if (!user) {
		return { success: false };
	}

	// save session
	localStorage.setItem("currentUser", JSON.stringify(user));

	return { success: true, user };
}

// 🔹 Logout
export function logout() {
	localStorage.removeItem("currentUser");
	window.location.href = "/"; // redirect to login after logout
}

// 🔹 Redirect to Home page
export function redirectToHome() {
	if (!isAuthenticated()) {
		window.location.href = "/"; // redirect to login if not authenticated
	} else {
		window.location.href = "/home"; // redirect to home if authenticated
	}
}
