import type { Compression } from '@versatiles/container';
import type { ServerResponse } from 'http';
import { createHash } from 'crypto';
import { brotli, gzip, unbrotli, ungzip } from './compressors.js';
import type { ResponseConfig, ResponseContent } from './types.js';
import { logImportant } from './log.js';

/** Default Cache-Control for tiles and tiles.json: four weeks, the same as versatiles-rs. */
export const DEFAULT_CACHE_CONTROL = 'public, max-age=2419200, no-transform';

/** Cache-Control for static files, the viewer, styles and the layer list: their URLs stay the same when they change. */
export const STATIC_CACHE_CONTROL = 'no-cache';

/**
 * A weak validator, computed from the bytes as they are stored. Weak, because one tag stands for
 * every encoding the server may send them in; caches keep those apart through `Vary: accept-encoding`.
 * Hashing the stored bytes rather than the sent ones lets a match be answered before recompressing.
 */
export function getETag(buffer: Buffer): string {
	return `W/"${createHash('sha256').update(buffer).digest('hex').slice(0, 32)}"`;
}

/**
 * Whether an If-None-Match header names the ETag. It uses the weak comparison, so a `W/` prefix
 * on either side is ignored, and `*` matches any current representation.
 */
export function matchesIfNoneMatch(header: string | undefined, etag: string): boolean {
	if (header == null) return false;
	const opaque = (tag: string): string => tag.trim().replace(/^W\//, '');
	const target = opaque(etag);
	return header.split(',').some((tag) => tag.trim() === '*' || opaque(tag) === target);
}

export class Response {
	readonly #response: ServerResponse;

	public constructor(response: ServerResponse) {
		this.#response = response;
	}

	public sendJSONString(json: string, config: ResponseConfig): Promise<void> {
		return this.sendContent(
			{
				buffer: Buffer.from(json),
				compression: 'raw',
				mime: 'application/json; charset=utf-8',
			},
			config,
		);
	}

	public async sendContent(response: ResponseContent, config: ResponseConfig): Promise<void> {
		const mime: string = response.mime ?? 'application/octet-stream';
		let compression: Compression = response.compression ?? 'raw';

		const { acceptGzip, acceptBr, optimalCompression, cacheControl, ifNoneMatch } = config;

		let data = response.buffer;

		const etag = getETag(data);
		// The client holds these bytes already. Say so before spending time on recompression,
		// with the headers a 200 would have sent to describe how long the copy stays fresh.
		if (matchesIfNoneMatch(ifNoneMatch, etag)) {
			this.#response.statusCode = 304;
			this.#response.setHeader('etag', etag);
			this.#response.setHeader('cache-control', cacheControl);
			this.#response.setHeader('vary', 'accept-encoding');
			this.#response.end();
			return;
		}

		switch (compression) {
			case 'br':
				if (acceptBr) break;
				if (optimalCompression && acceptGzip) {
					data = await gzip(await unbrotli(data));
					compression = 'gzip';
					break;
				}
				data = await unbrotli(data);
				compression = 'raw';
				break;
			case 'gzip':
				if (acceptGzip) break;
				if (optimalCompression && acceptBr) {
					data = await brotli(await ungzip(data));
					compression = 'br';
					break;
				}
				data = await ungzip(data);
				compression = 'raw';
				break;
			default: // raw
				if (optimalCompression && acceptBr) {
					data = await brotli(data);
					compression = 'br';
					break;
				}
				if (optimalCompression && acceptGzip) {
					data = await gzip(data);
					compression = 'gzip';
					break;
				}
				compression = 'raw';
				break;
		}

		if (compression !== 'raw') this.#response.setHeader('content-encoding', compression);
		// The encoding depends on the request's Accept-Encoding, so caches must not mix them up.
		this.#response.setHeader('vary', 'accept-encoding');

		this.#response.statusCode = 200;
		this.#response.setHeader('content-type', mime);
		this.#response.setHeader('cache-control', cacheControl);
		this.#response.setHeader('etag', etag);
		this.#response.setHeader('x-content-type-options', 'nosniff');
		this.#response.end(data);
	}

	/**
	 * Sends an empty response (204), e.g. for a tile that has no content.
	 * It is cached like the content it stands in for.
	 */
	public sendEmpty(cacheControl: string): void {
		this.#response.statusCode = 204;
		this.#response.setHeader('cache-control', cacheControl);
		this.#response.end();
	}

	/**
	 * Sends a plain-text error message that the caller has explicitly chosen.
	 * Never pass a caught exception here - use {@link sendInternalError} instead,
	 * so that no exception details (message, stack trace) can reach the client.
	 */
	public sendError(message: string, code = 500): void {
		logImportant(message);
		this.#response.statusCode = code;
		this.#response.setHeader('content-type', 'text/plain');
		this.#response.setHeader('x-content-type-options', 'nosniff');
		this.#response.end(message);
	}

	/**
	 * Handles an unexpected exception: the details are logged on the server only,
	 * while the client receives a generic message.
	 */
	public sendInternalError(err: unknown, code = 500): void {
		logImportant(String(err));
		this.#response.statusCode = code;
		this.#response.setHeader('content-type', 'text/plain');
		this.#response.setHeader('x-content-type-options', 'nosniff');
		this.#response.end('internal error');
	}
}
