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

test("the timeline preserves each source's precision and separates disputed dates from the sequence", {
	timeout: 60000,
}, () => {
	const site = createAstroSite();
	const day = { date: "2026-01-10", sourceId: "notice" };
	const data = registrySchema.parse({
		...registry,
		incidents: [
			{
				...incident,
				publicCopy,
				timeline: [
					{ kind: "public_disclosure", claims: [day] },
					{
						kind: "occurrence",
						claims: [
							{ date: "2025", sourceId: "notice" },
							{ date: "2025-12", approximate: true, sourceId: "findings" },
							{ date: "unknown", sourceId: "report" },
						],
					},
					{
						kind: "detection",
						disputed: true,
						claims: [
							{ date: "2026-01-02", sourceId: "notice" },
							{ date: "2026-01-03", sourceId: "findings" },
						],
					},
					{
						kind: "authority_notification",
						claims: [{ date: "2025-11-10", sourceId: "notice" }],
					},
					{
						kind: "affected_people_communication",
						claims: [{ date: "unknown", sourceId: "notice" }],
					},
				],
			},
			{ ...incident, id: "no-events", publicCopy },
		],
	});
	site.build({
		...data,
		incidents: data.incidents.map((item) => syntheticAuthorization(item, data)),
	});
	const page = (id: string) =>
		readFileSync(join(site.dist, "brechas", id, "index.html"), "utf8");
	expect(page("no-events")).not.toContain("Cronología");
	const html =
		page(incident.id).split("Cronología")[1]?.split("Fuentes públicas")[0] ??
		"";
	const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
	expect(text).toMatch(
		/Notificación a la autoridad 10 de noviembre de 2025 Fuente \d.*Ocurrencia de la brecha 2025 Fuente \d diciembre de 2025 \(aprox\.\) Fuente \d Fecha desconocida Fuente \d.*Divulgación pública/,
	);
	expect(html).toContain('href="#fuente-report"');
	expect(html).toContain('datetime="2025-12"');
	expect(text).toContain("Divulgación pública 10 de enero de 2026");
	expect(text).toMatch(
		/Divulgación pública.*Hechos sin fecha única o conocida.*Detección de la brecha.*Comunicación a las personas afectadas Fecha desconocida/,
	);
	expect(text).toContain(
		"Publicación de esta versión de la ficha 22 de enero de 2026",
	);
	expect(html).toMatch(
		/Detección.*?Fecha en disputa.*?2 de enero de 2026.*?href="#fuente-notice".*?3 de enero de 2026.*?href="#fuente-findings"/s,
	);
});
