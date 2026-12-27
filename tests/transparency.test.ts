import { expect, test } from "vitest";
import { projectPublicRegistry } from "../src/domain/publication";
import type { Incident } from "../src/domain/schemas/incident";
import { registrySchema } from "../src/domain/validation";
import { verifyIncident } from "../src/domain/verification";
import {
	incident,
	organization,
	publicCopy,
	registry,
	syntheticAuthorization,
} from "./fixtures/registry";

const claim = { date: "2026-01", sourceId: "report" };
const response = {
	...claim,
	organizationId: organization.id,
	kind: "announcement",
	detail: "Synthetic announcement",
} as const;
const request = {
	id: "inquiry",
	authority: "Synthetic regulator",
	date: "unknown",
	kind: "information_request",
	status: "issued",
	detail: "Synthetic request for information",
	sourceId: "request",
} as const;
const change = {
	date: publicCopy.publishedOn,
	kind: "correction",
	reason: "Synthetic reason",
	scope: "Synthetic scope",
} as const;
const edition = {
	...incident,
	publicCopy,
	timeline: [{ kind: "occurrence", claims: [claim] }],
	responses: [response],
	proceedings: [request],
	changes: [change],
} satisfies Incident;

test.each([
	{ timeline: [] },
	{ responses: [] },
	{ proceedings: [] },
	{ changes: [] },
	{
		timeline: [
			{ kind: "detection", claims: [{ ...claim, sourceId: "missing" }] },
		],
	},
	{
		timeline: [
			{ kind: "occurrence", claims: [{ ...claim, sourceId: "request" }] },
		],
	},
	{ responses: [{ ...response, sourceId: "missing" }] },
	{ responses: [{ ...response, organizationId: "unrelated" }] },
	{ responses: [{ ...response, date: "2026-01-13" }] },
	{ responses: [{ ...response, kind: "outcome" }] },
	{ responses: [{ ...response, sourceId: "request" }] },
	{ responses: [{ ...response, date: "unknown", approximate: true }] },
	{ proceedings: [{ ...request, sourceId: "notice" }] },
	{ proceedings: [{ ...request, approximate: true }] },
	{ proceedings: [{ ...request, status: "final" }] },
	{ proceedings: [{ ...request, status: "answered" }] },
	{ proceedings: [{ ...request, kind: "final_sanction", status: "final" }] },
	{ proceedings: [request, request] },
	{ proceedings: [{ ...request, relatedId: "inquiry" }] },
	{
		proceedings: [
			{ ...request, kind: "appeal", status: "pending", sourceId: "notice" },
		],
	},
	{
		proceedings: [
			request,
			{
				...request,
				id: "appeal",
				kind: "appeal",
				status: "pending",
				sourceId: "notice",
				relatedId: request.id,
			},
		],
	},
	{ changes: [{ ...change, date: "2026-01-23" }] },
	{ changes: [{ ...change, date: "2026-01" }] },
	{ changes: [{ ...change, requester: "synthetic" }] },
	{ changes: [{ ...change, scope: "" }] },
])(
	"rejects unsupported, inconsistent or private material (case %#)",
	(fields) => {
		const result = registrySchema.safeParse({
			...registry,
			organizations: [organization, { ...organization, id: "unrelated" }],
			incidents: [{ ...edition, ...fields }],
		});
		expect(result.success).toBe(false);
	},
);

function reviewed(items: Incident[], lateSource?: string) {
	const data = registrySchema.parse({ ...registry, incidents: items });
	for (const source of data.sources) {
		if (source.id === lateSource) source.publishedOn = "2026-01-21";
	}
	data.incidents = data.incidents.map((item) =>
		syntheticAuthorization(item, data),
	);
	return data;
}

test("adds citations once without changing the facts or risk", () => {
	const view = projectPublicRegistry(reviewed([edition]));
	const [before] = projectPublicRegistry(
		reviewed([{ ...incident, publicCopy }]),
	).incidents;
	expect(view.incidents[0]).toMatchObject({
		facts: before.facts,
		risk: before.risk,
		sourceIds: ["notice", "findings", "report", "request"],
		timeline: edition.timeline,
		responses: edition.responses,
		proceedings: edition.proceedings,
		changes: edition.changes,
	});
	expect(view.sources.map(({ id }) => id).sort()).toEqual([
		"findings",
		"notice",
		"report",
		"request",
	]);
});

test("a documented sanction cannot substitute for evidence of a breach", () => {
	const data = reviewed([
		{
			...edition,
			evidence: [],
			proceedings: [
				{
					...request,
					sourceId: "notice",
					kind: "final_sanction",
					status: "final",
				},
			],
		},
	]);
	expect(verifyIncident(data.incidents[0], data).status).toBe("unverified");
	expect(projectPublicRegistry(data).incidents).toEqual([]);
});

test.each(["timeline", "responses", "proceedings", "changes"] as const)(
	"removing %s requires all three decisions on the new revision",
	(field) => {
		const data = reviewed([edition]);
		const [item] = data.incidents;
		delete item[field];
		const renewed = syntheticAuthorization(item, data);
		expect(verifyIncident(item, data).review.decision).toBe("pending");
		item.editorialReview = renewed.editorialReview;
		expect(projectPublicRegistry(data).incidents).toEqual([]);
		item.privacyReview = renewed.privacyReview;
		expect(projectPublicRegistry(data).incidents).toEqual([]);
		item.publicationDecision = renewed.publicationDecision;
		expect(projectPublicRegistry(data).incidents).toHaveLength(1);
	},
);

const separateCitations = [
	{ ...incident, publicCopy, timeline: edition.timeline, id: "event-only" },
	{
		...incident,
		publicCopy,
		responses: edition.responses,
		id: "response-only",
	},
	{
		...incident,
		publicCopy,
		proceedings: edition.proceedings,
		id: "request-only",
	},
];

test.each([
	["report", ["request-only"]],
	["request", ["event-only", "response-only"]],
] as const)(
	"checks version and publication of %s even when only cited for transparency",
	(id, expected) => {
		const data = reviewed(separateCitations);
		expect(projectPublicRegistry(data).incidents).toHaveLength(3);
		for (const source of data.sources)
			if (source.id === id) source.documentVersion++;
		for (const snapshot of [data, reviewed(separateCitations, id)]) {
			expect(
				projectPublicRegistry(snapshot).incidents.map(({ id }) => id),
			).toEqual(expected);
		}
	},
);
