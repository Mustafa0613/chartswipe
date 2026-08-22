import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.tape.daily",
  appName: "TAPE",
  webDir: "www",
  backgroundColor: "#05060B",
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
  },
  ios: {
    contentInset: "never",
    preferredContentMode: "mobile",
  },
};

export default config;
