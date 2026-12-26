import { fn } from "storybook/test";
import { Play, Trash2, ArrowRight } from "lucide-react";
import Button from "./Button";

const meta = {
  title: "Design System/Button",
  component: Button,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "A reusable, accessible action button aligned with Cine-Stream design tokens.",
          "",
          "### Accessibility",
          "- Uses native `<button>` semantics with an explicit `type` (defaults to `\"button\"`).",
          "- Keyboard operable via `Enter` and `Space` with high-contrast `:focus-visible` outlines.",
          "- Sets `disabled` and `aria-busy=\"true\"` during loading to prevent duplicate submissions.",
          "- Decorative icons and spinners are marked `aria-hidden=\"true\"`.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    children: {
      control: "text",
      description: "Visible button label content.",
    },
    variant: {
      control: "select",
      options: ["primary", "secondary", "outline", "danger"],
      description: "Visual hierarchy variant.",
      table: { defaultValue: { summary: "primary" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Button height and padding scale.",
      table: { defaultValue: { summary: "md" } },
    },
    disabled: {
      control: "boolean",
      description: "Disables click and keyboard activation.",
      table: { defaultValue: { summary: "false" } },
    },
    loading: {
      control: "boolean",
      description: "Displays spinner, disables interaction, and marks `aria-busy`.",
      table: { defaultValue: { summary: "false" } },
    },
    loadingText: {
      control: "text",
      description: "Optional replacement text shown while loading.",
    },
    fullWidth: {
      control: "boolean",
      description: "Expands button to fill its parent container width.",
      table: { defaultValue: { summary: "false" } },
    },
    type: {
      control: "inline-radio",
      options: ["button", "submit", "reset"],
      table: { defaultValue: { summary: "button" } },
    },
    leftIcon: { control: false },
    rightIcon: { control: false },
    onClick: { action: "clicked" },
  },
  args: {
    children: "Watch Now",
    variant: "primary",
    size: "md",
    disabled: false,
    loading: false,
    fullWidth: false,
    onClick: fn(),
  },
};

export default meta;

export const Default = {};

export const Primary = {
  args: {
    variant: "primary",
    children: "Primary Action",
  },
};

export const Secondary = {
  args: {
    variant: "secondary",
    children: "Secondary Action",
  },
};

export const Outline = {
  args: {
    variant: "outline",
    children: "Outline Action",
  },
};

export const Danger = {
  args: {
    variant: "danger",
    children: "Remove Item",
  },
};

export const Small = {
  args: {
    size: "sm",
    children: "Small Button",
  },
};

export const Medium = {
  args: {
    size: "md",
    children: "Medium Button",
  },
};

export const Large = {
  args: {
    size: "lg",
    children: "Large Button",
  },
};

export const Disabled = {
  args: {
    disabled: true,
    children: "Unavailable",
  },
};

export const Loading = {
  args: {
    loading: true,
    loadingText: "Saving changes...",
    children: "Save Changes",
  },
};

export const WithIcons = {
  args: {
    variant: "primary",
    children: "Start Streaming",
    leftIcon: <Play size={16} />,
    rightIcon: <ArrowRight size={16} />,
  },
};

export const DangerWithIcon = {
  args: {
    variant: "danger",
    children: "Delete Watchlist",
    leftIcon: <Trash2 size={16} />,
  },
};

export const FullWidth = {
  parameters: { layout: "padded" },
  args: {
    fullWidth: true,
    children: "Proceed to Checkout",
  },
};

export const AllVariants = {
  parameters: {
    docs: {
      description: {
        story: "Side-by-side matrix of all button variants and sizes for quick theme review.",
      },
    },
  },
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
        <Button {...args} variant="primary">Primary</Button>
        <Button {...args} variant="secondary">Secondary</Button>
        <Button {...args} variant="outline">Outline</Button>
        <Button {...args} variant="danger">Danger</Button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
        <Button {...args} size="sm">Small</Button>
        <Button {...args} size="md">Medium</Button>
        <Button {...args} size="lg">Large</Button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center" }}>
        <Button {...args} disabled>Disabled</Button>
        <Button {...args} loading loadingText="Loading...">Loading</Button>
      </div>
    </div>
  ),
};
