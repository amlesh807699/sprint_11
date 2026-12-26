import { useEffect } from "react";
import "../src/index.css";

/**
 * Syncs Storybook's active theme with Cine-Stream's CSS custom property tokens
 * (`:root` = dark, `:root[data-theme="light"]` = light) without reading or
 * writing localStorage so the host application's saved preference stays intact.
 */
function ThemeFrame({ theme, children }) {
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  }, [theme]);

  return (
    <div
      data-storybook-theme={theme}
      style={{
        color: "var(--text-primary)",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {children}
    </div>
  );
}

const withTheme = (Story, context) => {
  const theme = context.globals.theme === "light" ? "light" : "dark";

  return (
    <ThemeFrame theme={theme}>
      <Story />
    </ThemeFrame>
  );
};

/** @type { import('@storybook/react-vite').Preview } */
const preview = {
  globalTypes: {
    theme: {
      name: "Theme",
      description: "Toggle Cine-Stream Light / Dark theme tokens",
      toolbar: {
        title: "Theme",
        icon: "contrast",
        items: [
          { value: "dark", title: "Dark (Default)", icon: "moon" },
          { value: "light", title: "Light", icon: "sun" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: "dark",
  },
  decorators: [withTheme],
  parameters: {
    layout: "centered",
    backgrounds: { disable: true },
    controls: {
      expanded: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    docs: {
      toc: true,
    },
    a11y: {
      test: "todo",
    },
    options: {
      storySort: {
        order: ["Design System", ["Overview", "Button", "Input", "ProductCard"], "*"],
      },
    },
  },
};

export default preview;
