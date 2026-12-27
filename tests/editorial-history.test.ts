import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { registrySchema } from "../src/domain/validation";
import {
	incident,
	publicCopy,
	registry,
	syntheticAuthorization,
} from "./fixtures/registry";
import { createAstroSite } from "./helpers/astro-site";

function authorize(item: unknown) {
	const data = registrySchema.parse({ ...registry, incidents: [item] });
	const authorized = syntheticAuthorization(data.incidents[0], data);
	return { ...data, incidents: [authorized] };
}

test("official proceedings distinguish a closure without sanction from an appealed resolution", () => {
	const { dist, build } = createAstroSite();
	const authority = "Autoridad fiscalizadora ficticia";
	const tribunal = "Tribunal ficticio de revisión";
	const action = { authority, date: "2026-01-10", sourceId: "findings" };
	build(
		authorize({
			...incident,
			publicCopy,
			proceedings: [
				{
					...action,
					id: "request",
					kind: "information_request",
					status: "issued",
					sourceId: "request",
					detail: "Se pidieron antecedentes técnicos.",
				},
				{
					...action,
					id: "investigation",
					kind: "investigation",
					status: "closed_without_sanction",
					detail: "Se cerró el expediente de fiscalización.",
				},
				{
					...action,
					id: "resolution",
					kind: "resolution",
					status: "appealed",
					detail: "Se dictó una resolución en un expediente distinto.",
				},
				{
					...action,
					id: "appeal",
					kind: "appeal",
					status: "pending",
					relatedId: "resolution",
					authority: tribunal,
					detail: "El recurso sigue en trámite.",
				},
			],
		}),
	);
	const html = readFileSync(
		join(dist, "brechas", incident.id, "index.html"),
		"utf8",
	);
	const row = (id: string) =>
		html.match(
			new RegExp(`<li\\b[^>]*id="actuacion-${id}"[^>]*>[\\s\\S]*?<\\/li>`),
		)?.[0] ?? "";
	const investigation = row("investigation");
	expect(investigation).toContain("Investigación");
	expect(investigation).toContain("Cerrada sin sanción");
	expect(investigation).toContain(authority);
	expect(investigation).toContain('datetime="2026-01-10"');
	expect(investigation).toContain('href="#fuente-findings"');
	expect(row("resolution")).toContain("Impugnada");
	expect(row("appeal")).toContain("Pendiente");
	expect(row("appeal")).toContain(tribunal);
	expect(row("appeal")).toContain('href="#actuacion-resolution"');
	expect(row("request")).toContain(
		"no confirma la brecha, no acredita una infracción ni implica una sanción",
	);
	expect(row("request")).toContain('href="#fuente-request"');
	expect(html).not.toContain("Sanción firme");
	expect(html).not.toContain('id="historial-editorial"');
}, 30_000);
