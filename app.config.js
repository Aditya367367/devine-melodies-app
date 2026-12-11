// Dynamic layer over app.json (static settings stay there).
//
// Cleartext (plain HTTP) traffic is only allowed in development builds, which talk to
// a backend on the LAN (http://192.168.x.x:8000). Preview and production builds use
// https://api.divinemel.com only, so Android blocks any accidental http:// request.
const RELEASE_PROFILES = ['preview', 'production'];

module.exports = ({ config }) => {
  const profile = process.env.EAS_BUILD_PROFILE;
  const isRelease = RELEASE_PROFILES.includes(profile);

  const plugins = (config.plugins || []).map((plugin) => {
    if (Array.isArray(plugin) && plugin[0] === 'expo-build-properties') {
      const [name, options = {}] = plugin;
      return [name, { ...options, android: { ...options.android, usesCleartextTraffic: !isRelease } }];
    }
    return plugin;
  });

  return { ...config, plugins };
};
