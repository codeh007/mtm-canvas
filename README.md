# MTM Canvas

MTM Canvas adds a read-only canvas to DeepSeek Harness Web. Opening **Canvas** requests the title, nodes and connections from your profile’s host. The host and the panel ship together in the `mtm-canvas` bundle for DSH `0.2.3-alpha.4`.

## Try the package

Build a tarball from this checkout with Node.js 26 and npm.

```sh
npm ci
npm run check
npm pack
```

Install the tarball in your DSH Web profile. Restart that profile and open **Canvas**.

```sh
dsh plugin --profile web add "$PWD/mtm-canvas-0.1.0.tgz"
```

To change the title, add this row to your profile’s `cordis.patch.yml`. Reopen the panel after the profile reloads.

```yaml
- id: mtm-canvas
  config:
    title: My project map
```

## Publish a version

Configure npm publishing for this repository and enable **GitHub Actions** as the repository’s Pages source. For the first release, supply an npm granular access token authorized to create the package through the `NPM_TOKEN` Actions secret. Once the package exists, npm trusted publishing can authorize this repository’s `canvas.yml` workflow.

Set the new package version and include it in the default canvas title in `cordis.patch.yml`. A user who opens the panel can then identify the host release from its reply. Push a `v` tag that matches the package version. The workflow checks and packs the plugin, publishes that tarball to npm, then runs the DSH reference generator over the published package. After Pages deploys the index, add this URL to **Plugins → Discover** and select the published version.

```text
https://codeh007.github.io/mtm-canvas/index.json
```

This is the native DSH Web installation flow. For gomtmui named instances, the platform operator must enable market integration and configure the index source.
