import { IncomingMessage, ServerResponse } from 'http';
import { Socket } from 'net';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { ResponseContent } from './types.js';
import type { Response } from './response.js';
import { brotliCompressSync, gzipSync } from 'zlib';

vi.mock('./log.js', () => ({
	logImportant: vi.fn(),
}));
const { logImportant } = await import('./log.js');
const { Response: ResponseClass, getETag, matchesIfNoneMatch } = await import('./response.js');

type Compression = 'br' | 'gzip' | 'raw';

describe('Response Tests', () => {
	let mockRes: ServerResponse;
	let response: Response;

	beforeEach(() => {
		const mockSocket = new Socket();
		const mockedRequest = new IncomingMessage(mockSocket);
		mockRes = vi.mocked(new ServerResponse(mockedRequest));
		vi.spyOn(mockRes, 'setHeader');
		vi.spyOn(mockRes, 'end');
		vi.spyOn(console, 'error').mockImplementation(() => {
			return;
		});
		response = new ResponseClass(mockRes);
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	describe('respond with content', () => {
		it('should set correct headers and respond with content', async () => {
			const content = { buffer: Buffer.from('test'), mime: 'text/plain' };
			const config = { acceptGzip: true, acceptBr: false, optimalCompression: false, cacheControl: 'no-cache' };

			await response.sendContent(content, config);

			expect(mockRes.setHeader).toHaveBeenCalledWith('content-type', 'text/plain');
			expect(mockRes.setHeader).toHaveBeenCalledWith('vary', 'accept-encoding');
			expect(mockRes.setHeader).toHaveBeenCalledWith('x-content-type-options', 'nosniff');
			expect(mockRes.statusCode).toBe(200);
			expect(mockRes.end).toHaveBeenCalledWith(Buffer.from('test'));
		});

		it('should set correct mime if missing', async () => {
			const content = { buffer: Buffer.from('test') };
			const config = { acceptGzip: true, acceptBr: false, optimalCompression: false, cacheControl: 'no-cache' };

			await response.sendContent(content, config);

			expect(mockRes.setHeader).toHaveBeenCalledWith('content-type', 'application/octet-stream');
			expect(mockRes.statusCode).toBe(200);
			expect(mockRes.end).toHaveBeenCalledWith(Buffer.from('test'));
		});
	});

	describe('respond using different compressions', () => {
		const testBuffer = Buffer.from(
			'Governments of the Industrial World, you weary giants of flesh and steel, I come from Cyberspace, the new home of Mind.',
		);
		const buffers: Record<Compression, Buffer> = {
			raw: Buffer.from(testBuffer),
			gzip: gzipSync(testBuffer),
			br: brotliCompressSync(testBuffer),
		};

		const cases: { buffer: Compression; accept: Compression | 'gzip+br'; optimal: boolean; result: Compression }[] = [
			// Optimal
			{ buffer: 'raw', accept: 'raw', optimal: true, result: 'raw' },
			{ buffer: 'raw', accept: 'gzip', optimal: true, result: 'gzip' },
			{ buffer: 'raw', accept: 'br', optimal: true, result: 'br' },
			{ buffer: 'raw', accept: 'gzip+br', optimal: true, result: 'br' },

			{ buffer: 'gzip', accept: 'raw', optimal: true, result: 'raw' },
			{ buffer: 'gzip', accept: 'gzip', optimal: true, result: 'gzip' },
			{ buffer: 'gzip', accept: 'br', optimal: true, result: 'br' },
			{ buffer: 'gzip', accept: 'gzip+br', optimal: true, result: 'gzip' },

			{ buffer: 'br', accept: 'raw', optimal: true, result: 'raw' },
			{ buffer: 'br', accept: 'gzip', optimal: true, result: 'gzip' },
			{ buffer: 'br', accept: 'br', optimal: true, result: 'br' },
			{ buffer: 'br', accept: 'gzip+br', optimal: true, result: 'br' },

			// Fast
			{ buffer: 'raw', accept: 'raw', optimal: false, result: 'raw' },
			{ buffer: 'raw', accept: 'gzip', optimal: false, result: 'raw' },
			{ buffer: 'raw', accept: 'br', optimal: false, result: 'raw' },
			{ buffer: 'raw', accept: 'gzip+br', optimal: false, result: 'raw' },

			{ buffer: 'gzip', accept: 'raw', optimal: false, result: 'raw' },
			{ buffer: 'gzip', accept: 'gzip', optimal: false, result: 'gzip' },
			{ buffer: 'gzip', accept: 'br', optimal: false, result: 'raw' },
			{ buffer: 'gzip', accept: 'gzip+br', optimal: false, result: 'gzip' },

			{ buffer: 'br', accept: 'raw', optimal: false, result: 'raw' },
			{ buffer: 'br', accept: 'gzip', optimal: false, result: 'raw' },
			{ buffer: 'br', accept: 'br', optimal: false, result: 'br' },
			{ buffer: 'br', accept: 'gzip+br', optimal: false, result: 'br' },
		];

		for (const { buffer, accept, optimal, result } of cases) {
			it(`${buffer} -> ${accept} (${optimal ? 'optimal' : 'fast'})`, async () => {
				const content: ResponseContent = {
					buffer: buffers[buffer],
					mime: 'text/plain',
					compression: buffer,
				};
				const config = {
					acceptGzip: accept === 'gzip' || accept === 'gzip+br',
					acceptBr: accept === 'br' || accept === 'gzip+br',
					optimalCompression: optimal,
					cacheControl: 'no-cache',
				};

				await response.sendContent(content, config);

				switch (result) {
					case 'raw':
						expect(vi.mocked(mockRes.setHeader).mock.calls).toStrictEqual([
							['vary', 'accept-encoding'],
							['content-type', 'text/plain'],
							['cache-control', 'no-cache'],
							['etag', getETag(buffers[buffer])],
							['x-content-type-options', 'nosniff'],
						]);
						break;
					case 'gzip':
						expect(vi.mocked(mockRes.setHeader).mock.calls).toStrictEqual([
							['content-encoding', 'gzip'],
							['vary', 'accept-encoding'],
							['content-type', 'text/plain'],
							['cache-control', 'no-cache'],
							['etag', getETag(buffers[buffer])],
							['x-content-type-options', 'nosniff'],
						]);
						break;
					case 'br':
						expect(vi.mocked(mockRes.setHeader).mock.calls).toStrictEqual([
							['content-encoding', 'br'],
							['vary', 'accept-encoding'],
							['content-type', 'text/plain'],
							['cache-control', 'no-cache'],
							['etag', getETag(buffers[buffer])],
							['x-content-type-options', 'nosniff'],
						]);
						break;
				}

				expect(mockRes.statusCode).toBe(200);
				expect(mockRes.end).toHaveBeenCalledTimes(1);
			});
		}
	});

	describe('caching', () => {
		const content = { buffer: Buffer.from('test'), mime: 'text/plain' };
		const etag = getETag(content.buffer);
		const config = { acceptGzip: false, acceptBr: false, optimalCompression: false, cacheControl: 'max-age=60' };

		it('sends a weak ETag and the Cache-Control', async () => {
			await response.sendContent(content, config);

			expect(etag).toMatch(/^W\/"[0-9a-f]{32}"$/);
			expect(mockRes.setHeader).toHaveBeenCalledWith('etag', etag);
			expect(mockRes.setHeader).toHaveBeenCalledWith('cache-control', 'max-age=60');
			expect(mockRes.statusCode).toBe(200);
		});

		it('gives every compression of the same bytes the same ETag', async () => {
			const gzipped = { ...content, buffer: gzipSync(content.buffer), compression: 'gzip' as const };
			const send = async (acceptConfig: Partial<typeof config>): Promise<Record<string, unknown>> => {
				const res = new ServerResponse(new IncomingMessage(new Socket()));
				await new ResponseClass(res).sendContent(gzipped, { ...config, ...acceptConfig });
				return res.getHeaders();
			};
			const asGzip = await send({ acceptGzip: true });
			const asBrotli = await send({ acceptBr: true, optimalCompression: true });

			expect([asGzip['content-encoding'], asBrotli['content-encoding']]).toStrictEqual(['gzip', 'br']);
			expect(asGzip.etag).toBe(getETag(gzipped.buffer));
			expect(asBrotli.etag).toBe(getETag(gzipped.buffer));
		});

		it('answers a matching If-None-Match with an empty 304', async () => {
			await response.sendContent(content, { ...config, ifNoneMatch: etag });

			expect(mockRes.statusCode).toBe(304);
			expect(vi.mocked(mockRes.setHeader).mock.calls).toStrictEqual([
				['etag', etag],
				['cache-control', 'max-age=60'],
				['vary', 'accept-encoding'],
			]);
			expect(mockRes.end).toHaveBeenCalledWith();
		});

		it('sends the content when If-None-Match does not match', async () => {
			await response.sendContent(content, { ...config, ifNoneMatch: 'W/"other"' });

			expect(mockRes.statusCode).toBe(200);
			expect(mockRes.end).toHaveBeenCalledWith(Buffer.from('test'));
		});

		it('caches an empty response like the content it stands in for', () => {
			response.sendEmpty('max-age=60');

			expect(mockRes.statusCode).toBe(204);
			expect(mockRes.setHeader).toHaveBeenCalledWith('cache-control', 'max-age=60');
		});

		it('sends no Cache-Control or ETag with an error', () => {
			response.sendError('message', 404);

			expect(mockRes.getHeader('cache-control')).toBeUndefined();
			expect(mockRes.getHeader('etag')).toBeUndefined();
		});

		it('sends no Cache-Control or ETag with an internal error', () => {
			response.sendInternalError(new Error('x'));

			expect(mockRes.getHeader('cache-control')).toBeUndefined();
			expect(mockRes.getHeader('etag')).toBeUndefined();
		});
	});

	describe('matchesIfNoneMatch', () => {
		const etag = 'W/"abc"';

		it('compares weakly', () => {
			expect(matchesIfNoneMatch('W/"abc"', etag)).toBe(true);
			expect(matchesIfNoneMatch('"abc"', etag)).toBe(true);
			expect(matchesIfNoneMatch('W/"abd"', etag)).toBe(false);
		});

		it('handles lists, the wildcard and a missing header', () => {
			expect(matchesIfNoneMatch('"x", W/"abc" ,"y"', etag)).toBe(true);
			expect(matchesIfNoneMatch('*', etag)).toBe(true);
			expect(matchesIfNoneMatch('', etag)).toBe(false);
			expect(matchesIfNoneMatch(undefined, etag)).toBe(false);
		});
	});

	describe('respond with error', () => {
		it('should handle error responses', () => {
			const error = new Error('Test Error');
			response.sendInternalError(error, 500);

			expect(logImportant).toHaveBeenCalledWith('Error: Test Error');
			expect(mockRes.setHeader).toHaveBeenCalledWith('content-type', 'text/plain');
			expect(mockRes.setHeader).toHaveBeenCalledWith('x-content-type-options', 'nosniff');
			expect(mockRes.statusCode).toBe(500);
			expect(mockRes.end).toHaveBeenCalledWith('internal error');
		});

		it('should handle error messages', () => {
			response.sendError('message', 500);

			expect(logImportant).toHaveBeenCalledWith('message');
			expect(mockRes.setHeader).toHaveBeenCalledWith('content-type', 'text/plain');
			expect(mockRes.setHeader).toHaveBeenCalledWith('x-content-type-options', 'nosniff');
			expect(mockRes.statusCode).toBe(500);
			expect(mockRes.end).toHaveBeenCalledWith('message');
		});
	});
});
