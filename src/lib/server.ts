import { createServer, validateHeaderValue } from 'http';
import { fileURLToPath } from 'url';
import { Layer } from './layer.js';
import { DEFAULT_CACHE_CONTROL, Response, STATIC_CACHE_CONTROL } from './response.js';
import type { Reader } from '@versatiles/container';
import type { ResponseConfig, ServerOptions } from './types.js';
import type { Server as httpServer } from 'http';
import { getFileContent } from './file.js';
import { logDebug, logImportant, logInfo } from './log.js';

const STATIC_DIRNAME = fileURLToPath(new URL('../../static', import.meta.url));

/** A tile source together with the id it is served under (e.g. `/tiles/<id>/…`). */
export interface SourceSpec {
	id: string;
	source: Reader | string;
}

/**
 * Returns the encodings an Accept-Encoding header allows, honouring "q=0" (refused) and "*" (anything else).
 */
export function parseAcceptEncoding(header: string): Set<string> {
	const accepted = new Set<string>();
	const refused = new Set<string>();
	let wildcard = false;
	for (const entry of header.toLowerCase().split(',')) {
		const [name, ...params] = entry.split(';').map((part) => part.trim());
		if (!name) continue;
		const q = params.find((param) => param.startsWith('q='));
		const isRefused = q != null && !(parseFloat(q.slice(2)) > 0);
		if (name === '*') wildcard = !isRefused;
		else (isRefused ? refused : accepted).add(name);
	}
	if (wildcard) {
		for (const name of ['br', 'gzip']) if (!refused.has(name)) accepted.add(name);
	}
	return accepted;
}

export class Server {
	readonly #options: Omit<ServerOptions, 'tilesUrl'>;

	readonly #layers: Map<string, Layer>;

	/** The tile URL each layer's TileJSON names in its `tiles` field. */
	readonly #tileJsonUrls: Map<string, string>;

	/** The id of the lone layer that "/tiles/default/…" also serves, if it isn't named "default". */
	readonly #defaultAlias?: string;

	#server?: httpServer;

	/**
	 * @param sources A single source (served as layer "default") or a list of
	 *   `{ id, source }` specs, each served under `/tiles/<id>/…`. A lone layer is
	 *   also served under `/tiles/default/…`, so that older setups keep working.
	 */
	public constructor(sources: Reader | string | SourceSpec[], options: Partial<ServerOptions>) {
		if (sources == null) throw Error('source not defined');

		const specs: SourceSpec[] = Array.isArray(sources) ? sources : [{ id: 'default', source: sources }];
		if (specs.length === 0) throw Error('source not defined');

		const port = options.port ?? 8080;
		const baseUrl = options.baseUrl ?? `http://localhost:${port}/`;
		// @versatiles/style names its icons "base:…", so the sprite has to be served under the id "base".
		const sprites = urlJoin(options.sprites ?? [{ id: 'base', url: '/assets/sprites/base' }]);
		const glyphs = urlJoin(options.glyphs ?? 'assets/glyphs/{fontstack}/{range}.pbf');
		const compress = options.compress ?? false;
		const host = options.host ?? '127.0.0.1';
		const cacheControl = options.cacheControl ?? DEFAULT_CACHE_CONTROL;
		// Refuse a value Node can't send now, rather than failing every tile request later.
		try {
			validateHeaderValue('cache-control', cacheControl);
		} catch {
			throw Error(`invalid cache-control value: ${JSON.stringify(cacheControl)}`);
		}
		this.#options = { ...options, port, baseUrl, sprites, glyphs, compress, host, cacheControl };

		// An explicit tilesUrl only applies to a lone layer.
		const explicitTilesUrl = specs.length === 1 && options.tilesUrl != null ? urlJoin(options.tilesUrl) : undefined;

		// TileJSON names the tile URL relative to the server, as the Rust server does, so
		// it works under any host name. Only an explicit base or tiles URL makes it absolute.
		const absoluteTileJson = options.baseUrl != null || explicitTilesUrl != null;

		this.#layers = new Map();
		this.#tileJsonUrls = new Map();
		for (const { id, source } of specs) {
			if (source == null) throw Error('source not defined');
			if (this.#layers.has(id)) throw Error(`duplicate source id: "${id}"`);
			// Each layer points its style at its own tile endpoint.
			const layerTilesUrl = explicitTilesUrl ?? urlJoin(`/tiles/${id}/{z}/{x}/{y}`);
			this.#layers.set(id, new Layer(source, { ...this.#options, tilesUrl: layerTilesUrl }));
			this.#tileJsonUrls.set(id, absoluteTileJson ? layerTilesUrl : `/tiles/${id}/{z}/{x}/{y}`);
		}

		// Older setups load a lone source from "/tiles/default/…".
		if (specs.length === 1 && specs[0].id !== 'default') this.#defaultAlias = specs[0].id;

		function urlJoin<T extends string | { id: string; url: string }[]>(url: T): T {
			if (typeof url === 'string') {
				return new URL(url, baseUrl).href.replace(/%7B/g, '{').replace(/%7D/g, '}') as T;
			}
			if (Array.isArray(url)) {
				return url.map(({ id, url }) => ({ id, url: urlJoin(url) })) as T;
			}
			throw Error('invalid url');
		}
	}

	/** The id of the layer a request names, resolving the "default" alias. */
	#layerId(id: string): string {
		return id === 'default' && this.#defaultAlias != null ? this.#defaultAlias : id;
	}

	public getUrl(): string {
		return this.#options.baseUrl ?? `http://localhost:${this.#options.port}/`;
	}

	public async start(): Promise<void> {
		const getTiles = new Map<string, Awaited<ReturnType<Layer['getTileFunction']>>>();
		for (const [id, layer] of this.#layers) {
			getTiles.set(id, await layer.getTileFunction());
		}
		const recompress = this.#options.compress ?? false;
		const tileCacheControl = this.#options.cacheControl ?? DEFAULT_CACHE_CONTROL;

		const server = createServer((req, res) => {
			void (async (): Promise<void> => {
				const response = new Response(res);

				try {
					if (req.method !== 'GET') {
						logImportant(`Error 405: Method "${req.method}" not allowed`);
						response.sendError('Method not allowed', 405);
						return;
					}

					if (!(req.url ?? '')) {
						logImportant('Error 404: URL not found');
						response.sendError('URL not found', 404);
						return;
					}

					// check request
					const acceptedEncodings = parseAcceptEncoding(req.headers['accept-encoding'] ?? '');
					const ifNoneMatch = req.headers['if-none-match'];
					// Tiles and tiles.json keep their URLs only while their content stays the same,
					// so they may be cached. Everything else must be revalidated.
					const tileConfig: ResponseConfig = {
						acceptBr: acceptedEncodings.has('br'),
						acceptGzip: acceptedEncodings.has('gzip'),
						optimalCompression: recompress,
						cacheControl: tileCacheControl,
						ifNoneMatch,
					};
					const staticConfig: ResponseConfig = { ...tileConfig, cacheControl: STATIC_CACHE_CONTROL };

					const path = new URL(req.url ?? '', 'resolve://').pathname;
					logInfo('new request: ' + path);

					// check if tile request: /tiles/<id>/<z>/<x>/<y>
					const match = /^\/tiles\/([^/]+)\/([0-9]+)\/([0-9]+)\/([0-9]+)/.exec(path);

					if (match) {
						const [, id, z, x, y] = match;
						const coords: [number, number, number] = [parseInt(z, 10), parseInt(x, 10), parseInt(y, 10)];
						const layer = this.#layers.get(this.#layerId(id));
						const getTile = getTiles.get(this.#layerId(id));
						const tileResponse = getTile ? await getTile(...coords) : null;
						if (!tileResponse && (await layer?.isEmptyTile(coords[0]))) {
							logInfo('send empty tile: ' + coords.join('/'));
							response.sendEmpty(tileCacheControl);
							return;
						}
						if (!tileResponse) {
							logImportant('Error 404: tile not found: ' + path);
							response.sendError('tile not found: ' + path, 404);
							return;
						}
						logInfo('send tile: ' + coords.join('/'));
						await response.sendContent(tileResponse, tileConfig);
						return;
					}

					if (path == '/tiles/index.json') {
						return await response.sendJSONString(JSON.stringify([...this.#layers.keys()]), staticConfig);
					}

					// per-layer TileJSON: /tiles/<id>/tiles.json
					const metaMatch = /^\/tiles\/([^/]+)\/tiles\.json$/.exec(path);
					if (metaMatch) {
						const id = this.#layerId(metaMatch[1]);
						const layer = this.#layers.get(id);
						const tilesUrl = this.#tileJsonUrls.get(id);
						if (layer && tilesUrl != null) {
							return await response.sendJSONString(await layer.getTileJSON(tilesUrl), tileConfig);
						}
					}

					// per-layer style: /tiles/<id>/style.json
					const styleMatch = /^\/tiles\/([^/]+)\/style\.json$/.exec(path);
					if (styleMatch) {
						const layer = this.#layers.get(this.#layerId(styleMatch[1]));
						if (layer) {
							return await response.sendJSONString(await layer.getStyle(), staticConfig);
						}
					}

					// check if request for user defined static content
					if (this.#options.static != null) {
						const content = await getFileContent(this.#options.static, path);

						if (content != null) {
							logDebug('send user defined static file');
							return await response.sendContent(content, staticConfig);
						}
					}

					// check if request for standard static content
					const content = await getFileContent(STATIC_DIRNAME, path);
					if (content != null) {
						logDebug('send standard static file');
						return await response.sendContent(content, staticConfig);
					}

					// error 404
					logImportant('Error 404: file not found: ' + path);
					response.sendError('file not found: ' + path, 404);
					return;
				} catch (err) {
					logImportant('Error 500: internal error: ' + String(err));
					response.sendInternalError(err, 500);
					return;
				}
			})();
		});

		this.#server = server;

		const { host, port } = this.#options;

		await new Promise<void>((r) =>
			server.listen(port, host, () => {
				r();
			}),
		);

		logImportant(`listening on port ${port}`);
		for (const id of this.#layers.keys()) {
			logInfo(`serving layer "${id}" at ${this.#options.baseUrl}tiles/${id}/style.json`);
		}
	}

	public async stop(): Promise<void> {
		if (this.#server === undefined) return;

		await new Promise<void>((res, rej) => {
			logInfo('stop server');
			this.#server?.close((err) => {
				if (err) rej(err);
				else res();
			});
		});

		this.#server = undefined;
	}
}
