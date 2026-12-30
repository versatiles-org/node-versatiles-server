# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.10.0] - 2026-12-30

### Features

- add thank-partners job to release workflow for acknowledging sponsors ([a1d404a](https://github.com/versatiles-org/node-versatiles-server/commit/a1d404a064276c40482a948a5326b87504a19a30))

### Documentation

- show the README sponsor graphic (Sustainer and up) ([843a4d7](https://github.com/versatiles-org/node-versatiles-server/commit/843a4d70801ff0d99715893292e090dade5879a6))

### CI/CD

- test only one Node version on macOS to need fewer runners ([a3f8aca](https://github.com/versatiles-org/node-versatiles-server/commit/a3f8aca49ff968222385a0f478ffc576de2dc46a))

### Chores

- update dependencies and devDependencies in package.json ([e92ea49](https://github.com/versatiles-org/node-versatiles-server/commit/e92ea4986086d909286317984eeefd2140b93884))

## [1.9.0] - 2026-12-01

### Features

- **server:** send Cache-Control and ETag with the same defaults as versatiles-rs, closes #50 ([99b81d4](https://github.com/versatiles-org/node-versatiles-server/commit/99b81d4446b50b8f101d0a0a4c626cb4563343f7))

### CI/CD

- add monthly workflow that updates the bundled frontend ([60d97e8](https://github.com/versatiles-org/node-versatiles-server/commit/60d97e83d9c17ef6662c75ff2c578bb440fc5dec))

### Chores

- update @versatiles/release-tool to 2.23.1 and eslint to 10.16.0 ([2bc02b8](https://github.com/versatiles-org/node-versatiles-server/commit/2bc02b80c472bf028046f39691e7955c64a78e68))
- update release workflow to use version 2.23.1 ([46d2288](https://github.com/versatiles-org/node-versatiles-server/commit/46d2288011cb7682662f729d49ffc36e51bc19a9))
- update bundled MapLibre GL JS to 6.20.0, closes #51 ([977f2e0](https://github.com/versatiles-org/node-versatiles-server/commit/977f2e0b3e81ddb10cef0c095f304b4603c8ae3e))
- update check script to include format-check ([892efb8](https://github.com/versatiles-org/node-versatiles-server/commit/892efb8c845dc1961942f63360d78544a2d2a081))

### Styles

- fix format ([d4c51c3](https://github.com/versatiles-org/node-versatiles-server/commit/d4c51c3d9dd42d165bbbd8bf87be8dbbf156f580))

## [1.8.4] - 2026-11-26

### Chores

- update dependencies, @versatiles/style to 9.1.3 ([6727d91](https://github.com/versatiles-org/node-versatiles-server/commit/6727d91cb03ec63f295d5098d3714478d6514bad))

## [1.8.3] - 2026-11-24

### Chores

- update dependencies ([4a55a69](https://github.com/versatiles-org/node-versatiles-server/commit/4a55a6947a19d6009ff7a7b5783a23c3c2a0be59))

## [1.8.2] - 2026-11-21

### Bug Fixes

- **server:** serve the base sprite that @versatiles/style names its icons after ([7fa19cc](https://github.com/versatiles-org/node-versatiles-server/commit/7fa19cc356fbde65a60fe763d34de632e16bd6d7))
- **scripts:** refresh whole library folders in update-frontend, so MapLibre's worker modules come along ([b85d006](https://github.com/versatiles-org/node-versatiles-server/commit/b85d006912e4c964e7c512c58ca1fa98d5a85949))

### Documentation

- document the endpoints and fix the license badge ([d658d88](https://github.com/versatiles-org/node-versatiles-server/commit/d658d8836ae4bda741e113060f69ddd0b28b226e))

### Chores

- update dependencies ([f348f55](https://github.com/versatiles-org/node-versatiles-server/commit/f348f55ceb42e5d37ce2951a61d9e15dc901e8aa))

## [1.8.1] - 2026-11-10

### Bug Fixes

- update Node.js engine requirement to >= 22.15 and correct repository URL in package.json ([06d199b](https://github.com/versatiles-org/node-versatiles-server/commit/06d199b9cf5c221f09eec2f8dbbf27ec1adf970c))

### CI/CD

- **release:** publish to npm from a GitHub workflow with trusted publishing, closes #49 ([46730b7](https://github.com/versatiles-org/node-versatiles-server/commit/46730b79b9f3032b7effb123a70e9fe8cdc7d0ca))

### Chores

- update @versatiles/container and @versatiles/release-tool to latest versions ([cc44c77](https://github.com/versatiles-org/node-versatiles-server/commit/cc44c772faca921c5041457d40477ecb8ce8c12d))

## [1.8.0] - 2026-11-09

### Features

- **server:** implement empty tile response for missing vector tiles and update TileJSON with zoom range and bounds ([309bcda](https://github.com/versatiles-org/node-versatiles/commit/309bcda16229edaca9cc7ed5e35027c7f97fc1e8))

### Bug Fixes

- **server:** add the tile URL to TileJSON, closes #47 ([cdcb9ba](https://github.com/versatiles-org/node-versatiles/commit/cdcb9ba1d07598b14df20bba295610fea176503f))
- **server:** name a single source after its file, closes #48 ([806f81e](https://github.com/versatiles-org/node-versatiles/commit/806f81eb9c6c2fae888e358a93a394a739a461b1))
- **server:** serve .mjs, .map, .txt and .ico with their MIME types ([12c207e](https://github.com/versatiles-org/node-versatiles/commit/12c207e7c13b923037d565bccf446574128413ca))
- **server:** name a source after its file on Windows too ([66e980c](https://github.com/versatiles-org/node-versatiles/commit/66e980c48fa619bb47782876f97736219a8da84f))

### Documentation

- add sponsors section to README ([bfd5b1e](https://github.com/versatiles-org/node-versatiles/commit/bfd5b1eb8f740ad1635a7a60bd595406f895ada9))
- add funding section to package.json ([5807339](https://github.com/versatiles-org/node-versatiles/commit/58073391029abe1e616094c84e1953ac64109047))

### Tests

- expect the file-named layer in the smoke test ([eb013b3](https://github.com/versatiles-org/node-versatiles/commit/eb013b38297836ee61dcbbca9a6bb1d6f7b30728))

### Chores

- update dependencies to latest versions ([ee1fb72](https://github.com/versatiles-org/node-versatiles/commit/ee1fb72b18389018dd094ddaa93a03ab9ebca1de))
- use the renamed tilesets in the dev script, closes #46 ([660e6e7](https://github.com/versatiles-org/node-versatiles/commit/660e6e70f546ae1324d9426e7b73c937e9216c1a))
- override minimatch to fix the npm audit failure ([ab9c992](https://github.com/versatiles-org/node-versatiles/commit/ab9c992a9ca3cfea8dd8b9eca88c3f664a0f5494))

## [1.7.6] - 2026-11-03

### Tests

- remove tileSize property from raster sources in style generation tests ([e96c96f](https://github.com/versatiles-org/node-versatiles/commit/e96c96f8bd2ab9d330a29478d485c4e62ec233b9))

### Chores

- update dependencies to latest versions ([b5fdae4](https://github.com/versatiles-org/node-versatiles/commit/b5fdae43e9e5809b1196d6baff6c9d4b3228e927))

## [1.7.5] - 2026-10-29

### Bug Fixes

- prevent static file access outside the static folder via sibling prefixes or backslashes ([26c64b6](https://github.com/versatiles-org/node-versatiles/commit/26c64b67673e69856ddac7578880187e0d0e9e62))
- send Vary: Accept-Encoding so caches keep differently encoded responses apart ([e246d5c](https://github.com/versatiles-org/node-versatiles/commit/e246d5c6a6c7b77e6aa9c2d46957a79f236de8a8))
- disable recompression by default in the Server class to match the CLI and avoid CPU exhaustion ([5fc8ad8](https://github.com/versatiles-org/node-versatiles/commit/5fc8ad8295af67ff3e1103d721a3f8fd8e4f98ed))
- bind to 127.0.0.1 by default instead of all interfaces ([f17f60e](https://github.com/versatiles-org/node-versatiles/commit/f17f60e8d481b0712e17b810ab594a9ddb99a219))
- refuse to serve hidden files and folders from static directories ([930d4cc](https://github.com/versatiles-org/node-versatiles/commit/930d4cca01243db31597ef7ea81954deab82cca9))
- parse Accept-Encoding properly so encodings refused with q=0 are not sent ([5b6be83](https://github.com/versatiles-org/node-versatiles/commit/5b6be83bed99edb97ce481cbfd5b5bf5b2e01fb9))
- locate bundled static files with fileURLToPath so paths with spaces and Windows paths work ([b1a73e3](https://github.com/versatiles-org/node-versatiles/commit/b1a73e377530d743c2e54543c1eca8b1f92e956e))
- send X-Content-Type-Options: nosniff on all responses ([5ad289b](https://github.com/versatiles-org/node-versatiles/commit/5ad289b46043be09cf8d926a34935c8fbfc9b386))

### Tests

- build file paths with platform path functions so tests pass on Windows ([be317da](https://github.com/versatiles-org/node-versatiles/commit/be317da054f21c2d147e2eb8d87fdd3cd406b504))
- expect the vector tile MIME type reported by @versatiles/container 2.1 ([ccfd9b7](https://github.com/versatiles-org/node-versatiles/commit/ccfd9b7e0e243e26a3ed797cdd610b9bc9a028be))
- cover static folder traversal with real files, raw requests and Windows path semantics ([8b50de3](https://github.com/versatiles-org/node-versatiles/commit/8b50de36c5a1782fd0b67421619cb2beaea74255))
- add smoke test that installs the packed package into a path with spaces and runs the CLI ([d629e09](https://github.com/versatiles-org/node-versatiles/commit/d629e09b63bb41455b02d845a8637f8d8b9ce0c4))
- wait for the server to exit before removing the smoke test folder on Windows ([2d13692](https://github.com/versatiles-org/node-versatiles/commit/2d13692c65e04f222111865d22278e935669709c))

### Build System

- replace rm and chmod in build-node with Node calls so it runs on Windows ([7d97b2f](https://github.com/versatiles-org/node-versatiles/commit/7d97b2f961a16c8033d98fbe401ad5f541e8b123))

### CI/CD

- test on Linux, Windows and macOS with Node 22, 24 and 26, plus a smoke test of the packed CLI ([e073f0c](https://github.com/versatiles-org/node-versatiles/commit/e073f0c068ea105832ae20c21a59e0f3957ba4aa))

### Chores

- update dependencies to latest versions ([9f800be](https://github.com/versatiles-org/node-versatiles/commit/9f800bef07f361d8617b5b51e91078a70b97b3fe))

## [1.7.4] - 2026-10-16

### Chores

- update dependencies to latest versions ([22fbc5e](https://github.com/versatiles-org/node-versatiles/commit/22fbc5e7c014747e00b6185d3cc530779620271d))

## [1.7.3] - 2026-10-12

### Chores

- update dependencies to latest versions ([0aadff9](https://github.com/versatiles-org/node-versatiles/commit/0aadff9bbbb809be420a61a15dfe5048b2084143))

## [1.7.2] - 2026-10-03

### Bug Fixes

- update eslint configuration to use typescript-eslint parser and plugin ([2705360](https://github.com/versatiles-org/node-versatiles/commit/270536033f77a315ddd423774768108fbc48644b))
- update generateStyle function to be asynchronous and adjust style generation logic ([2abfd4b](https://github.com/versatiles-org/node-versatiles/commit/2abfd4b3e54b2ccb419c084dd6c6c2319e3b9340))

### Chores

- add ignore rule for typescript dependency in dependabot configuration ([1e875a3](https://github.com/versatiles-org/node-versatiles/commit/1e875a347ed11626b95d79dd6730a1b386135a20))
- update dependencies to latest versions ([8a99a77](https://github.com/versatiles-org/node-versatiles/commit/8a99a775f167c916fac99901df853bb288680819))
- update brace-expansion and markdown-it packages to latest versions ([3c2df9b](https://github.com/versatiles-org/node-versatiles/commit/3c2df9b0315d53c0ef8aabdda84042850396ffb6))

## [1.7.1] - 2026-08-18

### Bug Fixes

- update funding information in FUNDING.yml ([1ae1934](https://github.com/versatiles-org/node-versatiles/commit/1ae1934f7e48c15fdf28f808c0151f1980cb6926))
- ensure errors do not expose trace information ([c8699b1](https://github.com/versatiles-org/node-versatiles/commit/c8699b1feda1e96d094ebfc5058635f73eaec32f))
- improve sourceToId function to handle trailing slashes more efficiently ([6956f75](https://github.com/versatiles-org/node-versatiles/commit/6956f75f508182737c18d7ee04853bbf7af01961))

### Build System

- **deps:** bump actions/setup-node ([60ac36c](https://github.com/versatiles-org/node-versatiles/commit/60ac36c06d53071206936d39300a90b1b9d8f4a7))

### Chores

- add security update groups for GitHub Actions and npm in dependabot configuration ([c80a5f3](https://github.com/versatiles-org/node-versatiles/commit/c80a5f3501157a0637182bd278b60ef414391e6b))
- update dependencies and devDependencies in package.json ([372081d](https://github.com/versatiles-org/node-versatiles/commit/372081d24b02af30dc8aa6365b71d4a6e866ca26))

## [1.7.0] - 2026-07-08

### Features

- add script to update bundled frontend from latest release ([2f1c009](https://github.com/versatiles-org/node-versatiles/commit/2f1c0092b1df4ef5c1f86e1ffaeef19e867b7202))
- support multiple sources as named layers and update client-side layer selection ([245397e](https://github.com/versatiles-org/node-versatiles/commit/245397effc2e894333d4ff85d4f2faa7e4971434))
- add dev script for local development with specified output layers ([cf99345](https://github.com/versatiles-org/node-versatiles/commit/cf99345af46a3daabcad5fd700988d7140eaae05))

### Bug Fixes

- remove *.js.map files from static frontend ([3312d20](https://github.com/versatiles-org/node-versatiles/commit/3312d207276bf733a36e3b42056fe0c2f4a6ce41))

### Tests

- update tile function test to check for non-existent tiles with correct coordinates ([2fd4aee](https://github.com/versatiles-org/node-versatiles/commit/2fd4aee98ecee69660f8c9e948c181f924ab52d2))

### Build System

- **deps:** bump the npm group with 10 updates ([efc55bf](https://github.com/versatiles-org/node-versatiles/commit/efc55bfe635b60f5fd9315a5e978594d3d619e7e))
- **deps:** bump the npm group with 9 updates ([c05fbc1](https://github.com/versatiles-org/node-versatiles/commit/c05fbc13768672f94ec8b7dd1a5bbc24fae0d0a1))
- **deps:** bump the action group with 2 updates ([98dca44](https://github.com/versatiles-org/node-versatiles/commit/98dca442d57337874bfaa2ec56b35faea807a679))
- **deps:** add Prettier for code formatting and create configuration files ([1aac8c0](https://github.com/versatiles-org/node-versatiles/commit/1aac8c0082be1c5ca3a1aa5e4e7f56a62ab49466))
- **deps:** remove .vscode/settings.json from version control ([cf973e3](https://github.com/versatiles-org/node-versatiles/commit/cf973e3596ac2b521257a94e928bf6f730c174d3))
- **ci:** standardize quotes in CI configuration and add formatting check step ([48ca847](https://github.com/versatiles-org/node-versatiles/commit/48ca84705d49709e52dc56c448b5239fe42f2328))

### Chores

- update dependencies to latest versions ([aaec54d](https://github.com/versatiles-org/node-versatiles/commit/aaec54dda73a994a474d0162323aad330354a6e7))

### Styles

- update format ([15abedd](https://github.com/versatiles-org/node-versatiles/commit/15abedde565dee1c6977dd7e504dd5c4e84ad697))
- update .prettierignore to include and exclude specific files ([668c63d](https://github.com/versatiles-org/node-versatiles/commit/668c63d4fc4bba093a168608a9901e8698d0aa4b))
- update .prettierignore to include static assets while excluding specific files ([1897658](https://github.com/versatiles-org/node-versatiles/commit/1897658b8900fb77cfdf6f6df92927ee107de3db))

### Other Changes

- Update sprite JSON files and corresponding PNG assets ([3509936](https://github.com/versatiles-org/node-versatiles/commit/3509936d0a6bcf8cd56ef1eb59568ab83bb57a6e))

## [1.6.8] - 2026-05-15

### Bug Fixes

- add rootDir and types options to TypeScript configuration ([c1ddc7f](https://github.com/versatiles-org/node-versatiles/commit/c1ddc7f7f8f85ee5ce04884f769f3bc32b196ee1))

### Build System

- **deps:** bump codecov/codecov-action from 5 to 6 in the action group ([3d7b427](https://github.com/versatiles-org/node-versatiles/commit/3d7b4275ea59ed579780e247c5fbe2f9efee75a9))

### Chores

- update dependencies to latest versions ([94201a5](https://github.com/versatiles-org/node-versatiles/commit/94201a5ec83659452733133ae9e9b05e068ec18f))

## [1.6.7] - 2026-03-01

### Bug Fixes

- improve error handling in generateStyle function for invalid metadata

### Chores

- update dependencies and devDependencies in package.json
- remove ts-node from dependencies in package.json

## [1.6.6] - 2026-02-15

### Chores

- update badge links in README.md for NPM version, downloads, code coverage, CI status, and license
- update dependencies to latest versions

