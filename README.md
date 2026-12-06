# Giky catalog source plugin for Evidence

This source plugin imports a saved [Giky API](https://gikyapi.com/) catalog into one table per JSON snapshot in the configured source. It preserves every documented variant separately, including duration, resolution, revision, operation and the JSON conditions. Base USD rates and optional input-image charges remain decimal strings so reporting SQL can explicitly choose a decimal precision without converting to binary floating point.

## Run the verified Evidence npm release

Use Node.js 22 and the pinned Evidence 40.1.8 npm CLI:

    npm ci
    npm run sources

The fixture builds `giky.rates` with three synthetic entries including two audio variants and one image fee schedule. The test verifies the generated Parquet with DuckDB. The plugin is for the npm-based Evidence Core release specified here. Compatibility with the newer Evidence CLI distribution or hosted Studio is unverified.

For an existing compatible project, install the local `plugin/` directory, register its name in `plugins.datasources` in `evidence.config.yaml` and copy the example connection. Put only saved public Giky catalog JSON inside that source. Use the [Giky API docs](https://gikyapi.com/docs/) to retrieve or refresh the catalog separately. The plugin uses no credentials or network and the fixture carries no current quote or delivery guarantee.
