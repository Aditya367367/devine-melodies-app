/**
 * Build-time switches.
 *
 * The bundled sample catalogue (src/data/mockCatalog.ts) is placeholder content:
 * invented songs, artists and ISRCs. It may stand in for the API only in
 * development builds, so designers can work without a backend. Release builds
 * never show it: when the API is unreachable they show an error state instead.
 */
export const USE_SAMPLE_FALLBACK = __DEV__;
