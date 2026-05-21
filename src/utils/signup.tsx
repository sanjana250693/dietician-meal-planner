export type User = {
	email: string;
	password: string;
};

// 🔹 Signup (register new user)
export function signupUsers(newUser: User): {
	success: boolean;
	message: string;
} {
	const users = getUsers();

	const exists = users.find((u) => u.email === newUser.email);

	if (exists) {
		return { success: false, message: "User already exists ❌" };
	}

	users.push(newUser);
	saveUsers(users);

	return { success: true, message: "Signup successful ✅" };
}

// 🔹 Get all users
export function getUsers(): User[] {
	return JSON.parse(localStorage.getItem("users") || "[]");
}

// 🔹 Save all users
function saveUsers(users: User[]) {
	localStorage.setItem("users", JSON.stringify(users));
}

// 🔹 Get current logged-in user
export function getCurrentUser(): User | null {
	return JSON.parse(localStorage.getItem("currentUser") || "null");
}

// 🔹 Check login status
export function isAuthenticated(): boolean {
	return !!localStorage.getItem("currentUser");
}
