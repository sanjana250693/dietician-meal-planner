export const validateEmailAndPassword = (
	email: string,
	password: string,
	errors: { email: string; password: string },
) => {
	let isValid = true;
	// 📧 Email
	if (!email) {
		errors.email = "Email is required";
		isValid = false;
	} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		errors.email = "Enter a valid email";
		isValid = false;
	}

	// 📧 Email
	if (!email) {
		errors.email = "Email is required";
		isValid = false;
	} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
		errors.email = "Enter a valid email";
		isValid = false;
	}

	// 🔒 Password
	if (!password) {
		errors.password = "Password is required";
		isValid = false;
	} else if (password.length < 6) {
		errors.password = "Minimum 6 characters required";
		isValid = false;
	}
	return { errors, isValid };
};
