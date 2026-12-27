import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, onTestFinished } from "vitest";
import { prepareIsolatedSite } from "../../scripts/isolated-site";
import type { Registry } from "../../src/domain/validation";

// Rebuild within one test's disposable site to exercise its Astro cache.
export function createAstroSite() {
	const root = mkdtempSync(join(tmpdir(), "brechas-pages-"));
	onTestFinished(() => rmSync(root, { recursive: true, force: true }));
	prepareIsolatedSite(root);

	function build(registry: Registry) {
		writeFileSync(
			join(root, "src/content/registry.json"),
			JSON.stringify(registry),
		);
		const result = spawnSync(process.execPath, ["src/registry/build-site.ts"], {
			cwd: root,
			stdio: "ignore",
		});
		expect(result.status).toBe(0);
	}

	return { dist: join(root, "dist"), build };
}
