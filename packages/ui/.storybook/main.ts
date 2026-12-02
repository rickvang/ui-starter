import tailwindcss from "@tailwindcss/vite";
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
    stories: ["../src/**/*.stories.tsx"],
    addons: ["@storybook/addon-docs", "@storybook/addon-mcp", "./manifest-preset.ts"],
    features: { componentsManifest: true },
    framework: "@storybook/react-vite",
    async viteFinal(config) {
        config.plugins = [...(config.plugins ?? []), tailwindcss()];
        return config;
    },
};

export default config;
