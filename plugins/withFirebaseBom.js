// Expo SDK 58 builds with Kotlin 2.2, but the Firebase Android libraries that React Native Firebase 27
// picks need Kotlin 2.4. This pins the last set that works. Remove it once Expo moves to Kotlin 2.4.
// https://github.com/invertase/react-native-firebase/issues/9418
const { withProjectBuildGradle } = require('expo/config-plugins');

module.exports = (config, { bom }) =>
  withProjectBuildGradle(config, (config) => {
    const line = `project.ext.set('react-native', [versions: [firebase: [bom: '${bom}']]])`;
    if (!config.modResults.contents.includes(line)) config.modResults.contents += `\n${line}\n`;
    return config;
  });
