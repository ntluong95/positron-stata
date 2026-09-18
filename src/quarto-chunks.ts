export interface QuartoChunkBounds {
	startLine: number;
	endLine: number;
}

const STATA_FENCE_START_REGEX = /^\s*```+\s*\{stata[\s,}]/i;
const FENCE_REGEX = /^\s*```+/;

export function getQuartoStataChunkBounds(lines: readonly string[], activeLine: number): QuartoChunkBounds | undefined {
	if (lines.length === 0) {
		return undefined;
	}

	const safeActiveLine = Math.max(0, Math.min(activeLine, lines.length - 1));

	for (let fenceLine = safeActiveLine; fenceLine >= 0; fenceLine -= 1) {
		const line = lines[fenceLine];
		if (STATA_FENCE_START_REGEX.test(line)) {
			let closeLine = lines.length - 1;
			for (let candidate = fenceLine + 1; candidate < lines.length; candidate += 1) {
				if (FENCE_REGEX.test(lines[candidate])) {
					closeLine = candidate - 1;
					break;
				}
			}

			if (safeActiveLine > closeLine + 1 && closeLine < lines.length - 1) {
				continue;
			}

			const startLine = fenceLine + 1;
			if (startLine > closeLine) {
				return undefined;
			}

			return { startLine, endLine: closeLine };
		}

		if (fenceLine !== safeActiveLine && FENCE_REGEX.test(line)) {
			return undefined;
		}
	}

	return undefined;
}

export function getNextQuartoStataChunkStart(lines: readonly string[], afterLine: number): number | undefined {
	for (let lineNumber = Math.max(afterLine + 1, 0); lineNumber < lines.length; lineNumber += 1) {
		if (STATA_FENCE_START_REGEX.test(lines[lineNumber])) {
			return lineNumber + 1 <= lines.length - 1 ? lineNumber + 1 : undefined;
		}
	}

	return undefined;
}
