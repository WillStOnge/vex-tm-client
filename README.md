# Tournament Manager API

Community-maintained continuation of the original `vex-tm-client` package, published as `@willstonge/vex-tm-client`.

```bash
npm install @willstonge/vex-tm-client
deno install @willstonge/vex-tm-client
bun install @willstonge/vex-tm-client
```

## Migrating from `vex-tm-client`

The original `vex-tm-client` package is no longer maintained and its source repository was removed. This package continues from the last published release of the original package (**1.5.3**). The first release under the `@willstonge` scope is **1.7.0** (same code and API as 1.5.3).

1. **Replace the dependency** in your `package.json`:

   ```diff
   - "vex-tm-client": "^1.5.3"
   + "@willstonge/vex-tm-client": "^1.7.0"
   ```

2. **Reinstall**:

   ```bash
   npm uninstall vex-tm-client
   npm install @willstonge/vex-tm-client
   ```

3. **Update imports** everywhere you use the library:

   ```diff
   - import { Client } from "vex-tm-client";
   + import { Client } from "@willstonge/vex-tm-client";
   ```

   A project-wide find-and-replace from `"vex-tm-client"` to `"@willstonge/vex-tm-client"` is usually enough.

4. **If you were on 1.4.x or older**, also note these breaking changes already present in 1.5.x:
   - The package is **ESM-only** (`"type": "module"`). Use `import` syntax, or set `"type": "module"` in your own `package.json`.
   - Removed dependencies: `node-fetch`, `protobufjs`, and `@types/cheerio` are no longer required—the client uses native `fetch` and built-in WebSocket handling instead.

The public API surface is unchanged from `vex-tm-client@1.5.3`, so no other code changes should be required.

## Introduction

This package is a client library for the [Tournament Manager
API](https://docs.google.com/document/d/1LYMOsPlYzZF3SYyTNPe2b3fvlbFc5XvA_Dmd-JH7ieU/edit#heading=h.84iql6kq0cm)

- Automatically manages authorization process, and ensures a valid bearer token is present for every
  request

- Supports the full API surface

- Strongly typed

- Does not throw exceptions, which is very useful for preventing crashes in applications.

- Easy to use

## Developing An Integration

Developers need to obtain credentials from DWAB to create integrations.

## Example Usage

See `examples/basic.ts` for an example of basic functionality.

```javascript
import { Client, FieldsetQueueSkillsType, MatchRound } from "@willstonge/vex-tm-client";
import authorization from "./credentials.json";

const client = new Client({
  address: "http://localhost",
  authorization: {
    client_id: authorization.client_id,
    client_secret: authorization.client_secret,
    grant_type: "client_credentials",
    expiration_date: authorization.expiration_date,
  },
});

const result = await client.connect();
if (!result.success) {
  console.error("Could not connect to TM instance", result);
  return;
}

const divisions = await client.getDivisions();
if (!divisions.success) {
  console.error("divisions", divisions);
  return;
}

console.log(divisions);

const division = divisions.data[0];

const teams = await division.getTeams();
if (!teams.success) {
  console.error("teams", teams);
  return;
}

console.log(teams);

const matches = await division.getMatches();
if (!matches.success) {
  console.error("matches", matches);
  return;
}

for (const match of matches.data) {
  console.log(match);
}

const rankings = await division.getRankings(MatchRound.Qualification);
if (!rankings.success) {
  console.error("rankings", rankings);
  return;
}

console.log(rankings);

const fieldsets = await client.getFieldsets();
if (!fieldsets.success) {
  console.error("fieldsets", fieldsets);
  return;
}

console.log(fieldsets);

const fieldset = fieldsets.data[0];
const fields = await fieldset.getFields();
if (!fields.success) {
  console.error("fields", fields);
  return;
}

console.log(fields.data);

const connection = await fieldset.connect();
if (!connection.success) {
  console.error("connection", connection);
  return;
}

fieldset.addEventListener("matchStarted", (event) => console.log(event.detail));
fieldset.addEventListener("matchStopped", (event) => console.log(event.detail));
fieldset.addEventListener("fieldActivated", (event) =>
  console.log(event.detail)
);
fieldset.addEventListener("fieldMatchAssigned", (event) =>
  console.log(event.detail)
);
fieldset.addEventListener("audienceDisplayChanged", (event) =>
  console.log(event.detail)
);

await fieldset.queueSkills(FieldsetQueueSkillsType.Driver);
await fieldset.startMatch(1);

fieldset.on("matchStopped", async (event) => {
  await fieldset.setAudienceDisplay(FieldsetAudienceDisplay.SkillsRankings);
});

process.on("exit", () => {
  fieldset.disconnect();
});
```

## Use In the Browser

This library is was primarily designed for use in Node.js.
However, I have rewritten portions of this library that depended on built-in Node.js modules so it will work in browser and webviews (e.g. Tauri) without running into CORS problems.

## Disclaimer

This library is not developed or supported by DWAB, the GLobal Robotics & Science Foundation, or VEX Robotics. Developers
are responsible for adhering to the Tournament Manager API Usage Agreement when developing integrations
using this library.
