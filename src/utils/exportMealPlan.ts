import { calcDailyTotals } from "@/routes/meal-planner";
import { WEEK_DAYS, type WeekPlan } from "@/stores/storeMealPlans";

export function exportMealPlan(
	weekPlan: WeekPlan,
	patientName: string,
	today: string,
) {
	const mealSections = [
		{ key: "breakfast", label: "Breakfast" },
		{ key: "lunch", label: "Lunch" },
		{ key: "snack", label: "Snack" },
		{ key: "dinner", label: "Dinner" },
	] as const;

	const dayBlocks = WEEK_DAYS.map(({ key, label }) => {
		const meals = weekPlan[key];
		const hasFood = meals && Object.values(meals).some((m) => m.length > 0);

		if (!hasFood) {
			return `
				<div class="day-block empty">
					<h2 class="day-title">${label}</h2>
					<p class="no-meals">No meals planned</p>
				</div>`;
		}

		const sectionsHtml = mealSections
			.map(({ key: mKey, label: mLabel }) => {
				const items = meals[mKey] ?? [];
				if (items.length === 0) return "";
				const foodRows = items
					.map((food) => {
						const cal = ((food.food.calories_kcal * food.grams) / 100).toFixed(
							0,
						);
						return `
							<tr>
								<td class="food-name">${food.food.name}</td>
								<td class="food-detail">${food.grams}g</td>
								<td class="food-detail">${cal} kcal</td>
							</tr>`;
					})
					.join("");
				return `
					<div class="meal-section">
						<p class="meal-label">${mLabel}</p>
						<table class="food-table"><tbody>${foodRows}</tbody></table>
					</div>`;
			})
			.join("");

		const totals = calcDailyTotals(meals);
		const totalsHtml = `
			<div class="totals-row">
				<span class="badge badge-cal">${totals.calories_kcal.toFixed(0)} kcal</span>
				<span class="badge badge-protein">Protein ${totals.protein_g.toFixed(1)}g</span>
				<span class="badge badge-carbs">Carbs ${totals.carbs_g.toFixed(1)}g</span>
				<span class="badge badge-fat">Fat ${totals.fat_g.toFixed(1)}g</span>
			</div>`;

		return `
			<div class="day-block">
				<h2 class="day-title">${label}</h2>
				${sectionsHtml}
				${totalsHtml}
			</div>`;
	}).join("");

	const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Weekly Meal Plan – ${patientName} – ${today}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    @page { size: A4; margin: 10mm; }
	
    body {
      font-family: 'DM Sans', sans-serif;
      font-size: 11pt;
      color: #1a2e1a;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    /* Header */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding-bottom: 14px;
      border-bottom: 2px solid #2d6a2d;
      margin-bottom: 28px;
    }
    .header-left h1 {
      font-size: 22pt;
      font-weight: 600;
      letter-spacing: -0.5px;
      line-height: 1.1;
      color: #1a3d1a;
    }
    .header-left .subtitle {
      font-size: 10pt;
      color: #5a8a5a;
      margin-top: 4px;
      font-family: 'DM Mono', monospace;
    }
    .header-right {
      text-align: right;
      font-size: 9.5pt;
      color: #5a7a5a;
      line-height: 1.7;
    }
    .header-right strong {
      color: #1a3d1a;
      font-weight: 600;
      display: block;
      font-size: 11pt;
    }

    /* Day blocks */
    .day-block {
      margin-bottom: 22px;
      break-inside: avoid;
    }
    .day-title {
      font-size: 10pt;
      font-weight: 600;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #fff;
      background: #2d6a2d;
      display: inline-block;
      padding: 3px 10px;
      border-radius: 3px;
      margin-bottom: 10px;
    }
    .day-block.empty .day-title {
      background: #b2d8b2;
      color: #3a5a3a;
    }
    .no-meals {
      font-size: 10pt;
      color: #8aaa8a;
      padding-left: 2px;
      font-style: italic;
    }

    /* Meal sections */
    .meal-section { margin-bottom: 8px; }
    .meal-label {
      font-size: 8.5pt;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #5a8a5a;
      margin-bottom: 4px;
      padding-left: 2px;
    }
    .food-table {
      width: 100%;
      border-collapse: collapse;
    }
    .food-table td {
      padding: 3px 6px;
      font-size: 10.5pt;
      vertical-align: middle;
    }
    .food-table tr:nth-child(odd) td { background: #f2f8f2; }
    .food-name { width: 65%; color: #1a2e1a; }
    .food-detail {
      width: 17.5%;
      text-align: right;
      color: #5a7a5a;
      font-family: 'DM Mono', monospace;
      font-size: 9.5pt;
    }

    /* Totals badges */
    .totals-row {
      display: flex;
      gap: 6px;
      margin-top: 10px;
      flex-wrap: wrap;
    }
    .badge {
      font-size: 9pt;
      font-weight: 500;
      padding: 3px 9px;
      border-radius: 20px;
      font-family: 'DM Mono', monospace;
    }
    .badge-cal     { background: #2d6a2d; color: #fff; }
    .badge-protein { background: #dbeafe; color: #1e3a6e; }
    .badge-carbs   { background: #fef9c3; color: #713f12; }
    .badge-fat     { background: #fce7f3; color: #831843; }

    /* Footer */
    .footer {
      margin-top: 36px;
      padding-top: 10px;
      border-top: 1px solid #b2d8b2;
      display: flex;
      justify-content: space-between;
      font-size: 9pt;
      color: #8aaa8a;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="header-left">
      <h1>${patientName}</h1>
      <p class="subtitle">Weekly Meal Plan · ${today}</p>
    </div>
  </div>

  ${dayBlocks}

  <div class="footer">
    <span>Generated by Tech Warriors</span>
    <span>${today}</span>
  </div>
</body>
</html>`;

	const iframe = document.createElement("iframe");
	Object.assign(iframe.style, {
		position: "fixed",
		width: "0",
		height: "0",
		border: "none",
		opacity: "0",
	});
	document.body.appendChild(iframe);

	const doc = iframe.contentDocument;
	if (!doc) {
		console.error("Failed to create document for printing");
		document.body.removeChild(iframe);
		return;
	}

	doc.open();
	doc.write(html);
	doc.close();

	iframe.contentWindow?.document.fonts.ready.then(() => {
		iframe.contentWindow?.focus();
		iframe.contentWindow?.print();
		document.body.removeChild(iframe);
	});
}
