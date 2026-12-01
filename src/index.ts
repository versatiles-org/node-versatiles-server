#!/usr/bin/env node

import { Command } from 'commander';
import type { ServerOptions } from './lib/types.js';
import type { SourceSpec } from './lib/server.js';
import open from 'open';
import { Server } from './lib/server.js';
import { resolve } from 'path';
import { logImportant, setLogLevel } from './lib/log.js';

/**
 * Derives the layer id a source is served under from its URL or filename,
 * e.g. "https://…/osm.versatiles", "./data/osm.versatiles" or "C:\data\osm.versatiles" → "osm".
 */
export function sourceToId(source: string): string {
	// Splits on "\" too, the separator of Windows paths.
	// Trailing slashes are dropped by popping empty segments instead of with a
	// `/\/+$/` regex, which backtracks quadratically on slash-heavy input.
	const segments = source.split(/[?#]/)[0].split(/[\\/]/);
	while (segments.length > 1 && segments[segments.length - 1] === '') segments.pop();
	const base = segments[segments.length - 1];
	return base.replace(/\.versatiles$/i, '') || base;
}

/**
 * Entry script for the VersaTiles server command-line application.
 * Utilizes the commander.js library to parse command-line arguments and options,
 * sets up the server based on these options, and optionally opens the server URL in a web browser.
 */
export const program = new Command();

program
	.showHelpAfterError()
	.name('versatiles-server')
	.description('Simple VersaTiles server')
	.option('-b, --base-url <url>', 'Base URL for the server (default: "http://localhost:<port>/")')
	.option(
		'--cache-control <header>',
		'Cache-Control header for tiles and tiles.json (default: "public, max-age=2419200, no-transform", four weeks)',
	)
	.option('-c, --compress', 'Reduces traffic by recompressing data, but responses take longer. Perfect if behind CDN.')
	.option(
		'-h, --host <hostnameip>',
		'Hostname or IP to bind the server to (use "0.0.0.0" to listen on all interfaces)',
		'127.0.0.1',
	)
	.option('-o, --open', 'Open map in web browser')
	.option('-p, --port <port>', 'Port to bind the server to (default: 8080)')
	.option('-q, --quiet', 'be quiet')
	.option('-s, --static <folder>', 'Path to a folder with static files')
	.option('-t, --tms', 'Use TMS tile order (flip y axis)')
	.option('-v, --verbose', 'be verbose', (_, previous) => previous + 1, 0)
	.argument(
		'<sources...>',
		'One or more VersaTiles containers (URL or "*.versatiles" file). ' +
			'Each source is served under a layer named after its filename ' +
			'(e.g. "osm.versatiles" → /tiles/osm/…). A single source is also served as /tiles/default/….',
	)
	.action(async (sources: string[], cmdOptions: Record<string, unknown>) => {
		const srvOptions: Partial<ServerOptions> = {
			baseUrl: cmdOptions.baseUrl as string | undefined,
			cacheControl: cmdOptions.cacheControl as string | undefined,
			compress: Boolean(cmdOptions.compress),
			host: String(cmdOptions.host ?? '127.0.0.1'),
			port: Number(cmdOptions.port ?? 8080),
			static: cmdOptions.static != null ? resolve(process.cwd(), cmdOptions.static as string) : undefined,
			tms: Boolean(cmdOptions.tms),
		};

		setLogLevel(cmdOptions.quiet ? 0 : Number(cmdOptions.verbose ?? 0) + 1);

		if (!sources || sources.length === 0) throw Error('source not defined');

		// Every source becomes a layer named after its filename.
		const serverSource: SourceSpec[] = sources.map((source) => ({ id: sourceToId(source), source }));

		try {
			const server = new Server(serverSource, srvOptions);
			void server.start();

			if (cmdOptions.open) {
				console.log('Opening web browser...');
				await open(server.getUrl());
			}
		} catch (error: unknown) {
			const errorMessage = String(
				typeof error == 'object' && error != null && 'message' in error ? error.message : error,
			);
			logImportant(`Error starting the server: ${errorMessage}`);
			process.exit(1);
		}
	});

program.parse();
