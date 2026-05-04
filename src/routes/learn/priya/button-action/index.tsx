import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/learn/priya/button-action/")({
	component: RouteComponent,
});

function RouteComponent() {
	const [counter, setCounter] = useState(99);

	const inc = () => {
		setCounter(counter + 1);
	};
	const dec = () => {
		setCounter(counter - 1);
	};

	return (
		<div className="p-8">
			<div>{counter}</div>
			<Button onClick={inc}>+</Button>
			<Button onClick={dec}>-</Button>

			{counter >= 100 ? <div>Greater than 100</div> : <div>Less than 100</div>}
		</div>
	);
}
