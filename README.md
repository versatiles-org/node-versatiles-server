[![NPM version](https://img.shields.io/npm/v/%40versatiles%2Fserver)](https://www.npmjs.com/package/@versatiles/server)
[![NPM downloads](https://img.shields.io/npm/dt/%40versatiles%2Fserver)](https://www.npmjs.com/package/@versatiles/server)
[![Code coverage](https://codecov.io/gh/versatiles-org/node-versatiles-server/branch/main/graph/badge.svg?token=IDHAI13M0K)](https://codecov.io/gh/versatiles-org/node-versatiles-server)
[![CI status](https://img.shields.io/github/actions/workflow/status/versatiles-org/node-versatiles-server/ci.yml)](https://github.com/versatiles-org/node-versatiles-server/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Unlicense-green)](LICENSE.md)

# VersaTiles - Server

A Node.js server for [VersaTiles containers](https://github.com/versatiles-org/versatiles-spec).

## Install globally

```bash
npm i -g @versatiles/server
```

## Run

```bash
versatiles-server --help
```

This will show you how to use the server with all options and arguments.

For example:

```bash
versatiles-server planet.versatiles
```

## Endpoints

Each source is served as a layer, named after its filename (`planet.versatiles` → `planet`). A single source is also served under the name `default`.

| Path                         | Content                                                                                                                |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `/`                          | A map viewer with MapLibre GL JS. With several layers, a dropdown switches between them.                               |
| `/tiles/index.json`          | The names of all layers, as a JSON array                                                                               |
| `/tiles/<layer>/{z}/{x}/{y}` | The tiles. A missing vector tile inside the zoom range is answered with an empty response (204).                       |
| `/tiles/<layer>/tiles.json`  | The TileJSON of the layer                                                                                              |
| `/tiles/<layer>/style.json`  | A MapLibre style for the layer, generated with [@versatiles/style](https://github.com/versatiles-org/versatiles-style) |
| `/assets/…`                  | The fonts (Noto Sans regular and bold), the `base` sprite and MapLibre GL JS that the viewer and style use             |

Responses are compressed with Brotli or gzip, as the client's `Accept-Encoding` allows. Files in the folder given with `--static` take precedence over the built-in viewer and assets.

## Caching

The server caches like [`versatiles serve`](https://docs.versatiles.org/basics/caching):

- Every `200` response carries a weak `ETag`, the same for every compression of the content. A request whose `If-None-Match` names it is answered with `304 Not Modified` and no body.
- Tiles (including empty `204` tiles) and `tiles.json` are sent with `Cache-Control: public, max-age=2419200, no-transform`, so browsers and CDNs keep them for four weeks. Change this with `--cache-control`, e.g. `--cache-control no-cache` while the tiles still change.
- Everything else (the viewer, styles, `/tiles/index.json`, the assets and your `--static` files) is sent with `Cache-Control: no-cache`: clients keep it, but check with the `ETag` before using it again.
- Errors are not cached.

## Options

<!--- This chapter is generated automatically --->

```console
$ versatiles-server
Usage: versatiles-server [options] <sources...>

Simple VersaTiles server

Arguments:
  sources                   One or more VersaTiles containers (URL or
                            "*.versatiles" file). Each source is served under a
                            layer named after its filename (e.g.
                            "osm.versatiles" → /tiles/osm/…). A single source is
                            also served as /tiles/default/….

Options:
  -b, --base-url <url>      Base URL for the server (default:
                            "http://localhost:<port>/")
  --cache-control <header>  Cache-Control header for tiles and tiles.json
                            (default: "public, max-age=2419200, no-transform",
                            four weeks)
  -c, --compress            Reduces traffic by recompressing data, but responses
                            take longer. Perfect if behind CDN.
  -h, --host <hostnameip>   Hostname or IP to bind the server to (use "0.0.0.0"
                            to listen on all interfaces) (default: "127.0.0.1")
  -o, --open                Open map in web browser
  -p, --port <port>         Port to bind the server to (default: 8080)
  -q, --quiet               be quiet
  -s, --static <folder>     Path to a folder with static files
  -t, --tms                 Use TMS tile order (flip y axis)
  -v, --verbose             be verbose
  --help                    display help for command
```

## Dependency Graph

<!--- This chapter is generated automatically --->

```mermaid
---
config:
  layout: elk
---
flowchart TB

subgraph 0["src"]
1["index.ts"]
subgraph 2["lib"]
3["log.ts"]
4["server.ts"]
5["file.ts"]
6["mime_types.ts"]
7["layer.ts"]
8["style.ts"]
9["response.ts"]
A["compressors.ts"]
B["types.ts"]
end
end
1-->3
1-->4
4-->5
4-->7
4-->3
4-->9
5-->6
6-->3
7-->8
9-->A
9-->3

class 0,2 subgraphs;
classDef subgraphs fill-opacity:0.1, fill:#888, color:#888, stroke:#888;
```

## Sponsors

VersaTiles is free and open source, and its sponsors fund its servers and development. If you or your organisation rely on it, please support it through [GitHub Sponsors](https://github.com/sponsors/versatiles-org) or [Open Collective](https://opencollective.com/versatiles).

[![VersaTiles sponsors](https://versatiles.org/sponsors/sponsors-readme.png)](https://versatiles.org/sponsors/)

## License

[Unlicense](./LICENSE.md)
