import { Config } from "@remotion/cli/config";

Config.setEntryPoint("./src/index.ts");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setConcurrency(null);
// Fonts are loaded per render tab; give them plenty of time so concurrent
// rendering never trips the default delayRender() timeout.
Config.setDelayRenderTimeoutInMilliseconds(120000);
