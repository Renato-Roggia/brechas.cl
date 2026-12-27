import { expect, test } from "vitest";
import { timelineSchema } from "../src/domain/schemas/timeline";

const day = { sourceId: "synthetic-notice", date: "2024-02-29" };
const event = { kind: "occurrence", claims: [day] };

test.each([
	"occurrence",
	"detection",
	"authority_notification",
	"affected_people_communication",
	"public_disclosure",
])("preserves the authored event kind %s", (kind) => {
	const timeline = [{ ...event, kind }];
	expect(timelineSchema.parse(timeline)).toStrictEqual(timeline);
});

test.each(
	[
		[],
		[{ ...event, claims: [] }],
		[{ ...event, kind: "editorial_publication" }],
		[{ ...event, kind: "announced" }],
		[{ ...event, status: "planned" }],
		[{ ...event, id: "event-1" }],
		[{ ...event, disputed: false }],
		[{ ...event, claims: [{ date: day.date }] }],
		[{ ...event, claims: [{ ...day, sourceId: "Invalid ID" }] }],
		[{ ...event, claims: [{ sourceId: day.sourceId }] }],
		[{ ...event, claims: [{ ...day, kind: "original" }] }],
		[{ ...event, claims: [{ ...day, approximate: false }] }],
	].map((timeline) => ({ timeline })),
)(
	"rejects a timeline outside the strict event and claim shape: $timeline",
	({ timeline }) => {
		expect(timelineSchema.safeParse(timeline).success).toBe(false);
	},
);

test.each(["0001", "9999-12", "2000-02-29", day.date, "unknown"])(
	"preserves date precision without normalizing %s",
	(date) => {
		const timeline = [{ ...event, claims: [{ ...day, date }] }];
		expect(timelineSchema.parse(timeline)).toStrictEqual(timeline);
	},
);

test.each([
	"0000",
	"0000-02",
	"0000-02-29",
	"10000",
	"2024-00",
	"2024-13",
	"2024-2",
	"2024-02-9",
	"2024-02-00",
	"2024-02-30",
	"2024-04-31",
	"1900-02-29",
	"2023-02-29",
	" 2024",
	"2024\n",
	"2024-02-29T00:00:00Z",
	"2024-02/2024-03",
])("rejects an invalid or non-canonical date %j", (date) => {
	const result = timelineSchema.safeParse([
		{ ...event, claims: [{ ...day, date }] },
	]);
	expect(result.error?.issues.map(({ path }) => path)).toContainEqual([
		0,
		"claims",
		0,
		"date",
	]);
});

test.each(["2024", "2024-02", day.date])(
	"accepts approximation independently of the precision of %s",
	(date) => {
		const timeline = [
			{ ...event, claims: [{ ...day, date, approximate: true }] },
		];
		expect(timelineSchema.parse(timeline)).toStrictEqual(timeline);
	},
);

test("requires a date when a claim is approximate", () => {
	const result = timelineSchema.safeParse([
		{ ...event, claims: [{ ...day, date: "unknown", approximate: true }] },
	]);
	expect(result.error?.issues[0].path).toEqual([0, "claims", 0, "approximate"]);
});

test("preserves separate events with the same kind or date", () => {
	const timeline = [
		event,
		{ ...event, kind: "detection" },
		{ ...event, claims: [{ ...day, date: "2024-03-01" }] },
		event,
	];
	expect(timelineSchema.parse(timeline)).toStrictEqual(timeline);
});

const secondSource = { ...day, sourceId: "synthetic-bulletin" };
const nextDay = { ...secondSource, date: "2024-03-01" };
const thirdSource = { ...nextDay, sourceId: "synthetic-report" };

test.each([
	{ invalid: { ...day, date: "0000" }, field: "date" },
	{ invalid: { ...nextDay, date: "0000-02-29" }, field: "date" },
	{ invalid: { ...nextDay, sourceId: "Invalid ID" }, field: "sourceId" },
	{
		invalid: { ...day, sourceId: "Invalid ID" },
		field: "sourceId",
		disputed: true,
	},
])(
	"reports only the invalid $field in $invalid (disputed: $disputed)",
	({ invalid, field, disputed }) => {
		const result = timelineSchema.safeParse([
			{ ...event, claims: [day, invalid], disputed },
		]);
		expect(result.error?.issues.map(({ path }) => path)).toEqual([
			[0, "claims", 1, field],
		]);
	},
);

test("rejects a duplicate with no other sources or dispute", () => {
	const result = timelineSchema.safeParse([
		{ ...event, claims: [day, { ...day, approximate: undefined }] },
	]);
	expect(result.error?.issues.map(({ path }) => path)).toEqual([
		[0, "claims", 1],
	]);
});

test.each([
	{ ...day },
	{ ...day, date: "unknown" },
	{ ...day, approximate: true },
])(
	"rejects an exact duplicate even in a documented dispute: %j",
	(duplicate) => {
		const claims = [duplicate, secondSource, thirdSource, { ...duplicate }];
		const result = timelineSchema.safeParse([
			{ ...event, claims, disputed: true },
		]);
		expect(result.error?.issues.map(({ path }) => path)).toEqual([
			[0, "claims", 3],
		]);
	},
);

const year = { ...day, date: "2024" };

test.each([
	["compatible dates", [year, secondSource, day], [true, false]],
	["cross-source conflict", [year, day, nextDay], [false, true]],
	[
		"same-source conflict",
		[secondSource, day, { ...day, date: nextDay.date }],
		[false, false],
	],
	["duplicate claim", [secondSource, day, day], [false, false]],
] as const)(
	"keeps validation independent of claim order: %s",
	(_scenario, [a, b, c], expected) => {
		for (const claims of [
			[a, b, c],
			[a, c, b],
			[b, a, c],
			[b, c, a],
			[c, a, b],
			[c, b, a],
		]) {
			const reordered = { ...event, claims };
			expect([
				timelineSchema.safeParse([reordered]).success,
				timelineSchema.safeParse([{ ...reordered, disputed: true }]).success,
			]).toEqual(expected);
		}
	},
);

test.each(
	[
		[day, secondSource],
		[{ ...day, date: "2024" }, { ...secondSource, date: "2024-02" }, day],
		[
			day,
			{ ...day, date: "2024-03", approximate: true },
			{ ...day, date: "unknown" },
		],
		[day, { ...day, approximate: true }],
		[day, { ...nextDay, approximate: true }],
		[{ ...day, date: "unknown" }, nextDay],
	].map((claims) => ({ claims })),
)(
	"preserves compatible or indeterminate claims and rejects an unjustified dispute: $claims",
	({ claims }) => {
		const compatible = { ...event, claims };
		expect(timelineSchema.parse([compatible])).toStrictEqual([compatible]);
		const result = timelineSchema.safeParse([
			{ ...compatible, disputed: true },
		]);
		expect(result.error?.issues[0].path).toEqual([0, "disputed"]);
	},
);

test.each(
	[
		[day, nextDay],
		[{ ...day, date: "2024-02" }, nextDay],
		[
			{ ...day, date: "2023" },
			{ ...secondSource, date: "2024" },
		],
		[{ ...day, date: "2024" }, day, nextDay],
	].map((claims) => ({ claims })),
)(
	"requires a dispute for incompatible dates from distinct sources: $claims",
	({ claims }) => {
		const disputed = { ...event, claims };
		const result = timelineSchema.safeParse([disputed]);
		expect(result.error?.issues[0].path).toEqual([0, "disputed"]);
		const timeline = [{ ...disputed, disputed: true }];
		expect(timelineSchema.parse(timeline)).toStrictEqual(timeline);
	},
);

test.each(
	[[], [secondSource], [secondSource, thirdSource]].map((otherClaims) => ({
		otherClaims,
	})),
)(
	"rejects same-source contradictions regardless of dispute marker or additional sources: $otherClaims",
	({ otherClaims }) => {
		const claims = [
			{ ...day, date: "2024" },
			day,
			...otherClaims,
			{ ...day, date: nextDay.date },
		];
		for (const disputed of [undefined, true]) {
			const result = timelineSchema.safeParse([{ ...event, claims, disputed }]);
			expect(result.error?.issues.map(({ path }) => path)).toContainEqual([
				0,
				"claims",
				claims.length - 1,
				"date",
			]);
		}
	},
);
