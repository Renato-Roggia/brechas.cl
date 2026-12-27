import { z } from "astro/zod";
import { id, text } from "./common.ts";
import { datedClaim } from "./timeline.ts";

export const responseSchema = datedClaim.safeExtend({
	organizationId: id,
	kind: z.enum([
		"statement",
		"announcement",
		"implementation",
		"outcome",
		"update",
		"denial",
	]),
	detail: text,
});

const states = {
	information_request: ["issued"],
	investigation: ["open", "closed_without_sanction", "closed"],
	resolution: ["issued", "appealed", "final"],
	appeal: ["pending", "upheld", "dismissed"],
	final_sanction: ["final"],
	closure: ["closed", "closed_without_sanction"],
} as const;

export const proceedingSchema = datedClaim
	.safeExtend({
		id,
		authority: text,
		kind: z.enum(Object.keys(states) as (keyof typeof states)[]),
		status: z.enum(Object.values(states).flat()),
		detail: text,
		relatedId: id.optional(),
	})
	.refine(
		({ kind, status }) => states[kind].some((allowed) => allowed === status),
		{
			path: ["status"],
			message: "Incompatible proceeding status",
		},
	)
	.refine(
		({ kind, relatedId }) => (kind === "appeal") === (relatedId !== undefined),
		{
			path: ["relatedId"],
			message: "Only appeals must reference a resolution",
		},
	);

export const changeSchema = z.strictObject({
	date: z.iso.date().refine((date) => !date.startsWith("0000")),
	kind: z.enum(["correction", "update"]),
	reason: text,
	scope: text,
});
