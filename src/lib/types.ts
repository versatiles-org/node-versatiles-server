import type { Compression } from '@versatiles/container';

export interface ResponseContent {
	buffer: Buffer;
	mime?: string;
	compression?: Compression;
}

export interface ResponseConfig {
	acceptGzip: boolean;
	acceptBr: boolean;
	optimalCompression: boolean;
	cacheControl: string; // Cache-Control header of a successful response
	ifNoneMatch?: string; // If-None-Match header of the request
}

export interface ServerOptions {
	baseUrl: string; // Base URL for the server (default: "http://localhost:<port>/")
	cacheControl?: string; // Cache-Control header for tiles and tiles.json (default: four weeks)
	compress?: boolean; // Reduces traffic by recompressing data, but responses take longer. Perfect if behind CDN.
	glyphs: string;
	host?: string; // Hostname or IP to bind the server to (default: "127.0.0.1")
	port?: number; // Port to bind the server to (default: 8080)
	sprites: { id: string; url: string }[];
	static?: string; // Path to a folder with static files
	tilesUrl: string;
	tms?: boolean; // Use TMS tile order (flip y axis)
}
