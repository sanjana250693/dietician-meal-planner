export default function LeftIntroCard() {
	return (
		<div className="hidden md:flex w-1/2 bg-green-600 text-white flex-col justify-center items-center p-12">
			<span className="text-6xl mr-6">🥗</span>
			<h1 className="text-5xl font-bold text-white leading-tight text-center">
				Smart Dietitian
				<br />
				Meal Planner
			</h1>
			<p className="mt-4 text-xl text-white text-center">
				Plan meals based on medical conditions and allergies.
			</p>
		</div>
	);
}
