import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.openbot.studio",
  appName: "OpenBot Studio",
  webDir: "../frontend/dist",
  server: {
    androidScheme: "https",
    cleartext: true
  }
};

export default config;
