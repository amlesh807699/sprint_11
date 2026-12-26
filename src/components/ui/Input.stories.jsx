import { useState } from "react";
import { fn } from "storybook/test";
import Input from "./Input";

const meta = {
  title: "Design System/Input",
  component: Input,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: [
          "A reusable form input supporting labels, required indicators, helper text, inline validation errors, disabled styling, and accessible password visibility toggling.",
          "",
          "### Accessibility",
          "- Generates a stable `useId()` fallback so `<label htmlFor>` always links to the input.",
          "- Binds `aria-describedby` strictly to the rendered helper text or error message.",
          "- Sets `aria-invalid=\"true\"` and `role=\"alert\"` when displaying an error message.",
          "- Password visibility button exposes `aria-label` and `aria-pressed` state.",
        ].join("\n"),
      },
    },
  },
  argTypes: {
    label: {
      control: "text",
      description: "Visible label associated with the input.",
    },
    type: {
      control: "select",
      options: ["text", "email", "password", "number", "search", "tel", "url"],
      description: "Native HTML input type. `password` enables the visibility toggle.",
      table: { defaultValue: { summary: "text" } },
    },
    placeholder: {
      control: "text",
      description: "Placeholder text shown when the field is empty.",
    },
    helperText: {
      control: "text",
      description: "Supplemental hint text displayed beneath the input when no error is set.",
    },
    error: {
      control: "text",
      description: "Validation error message; enables error styling and `role=\"alert\"`.",
    },
    required: {
      control: "boolean",
      description: "Marks input as required and shows an asterisk indicator.",
      table: { defaultValue: { summary: "false" } },
    },
    disabled: {
      control: "boolean",
      description: "Disables editing and password toggle interaction.",
      table: { defaultValue: { summary: "false" } },
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "Input height and typography scale.",
      table: { defaultValue: { summary: "md" } },
    },
    onChange: { action: "changed" },
    onFocus: { action: "focused" },
    onBlur: { action: "blurred" },
  },
  args: {
    label: "Full Name",
    type: "text",
    placeholder: "Enter your name",
    helperText: "",
    error: "",
    required: false,
    disabled: false,
    size: "md",
    onChange: fn(),
    onFocus: fn(),
    onBlur: fn(),
  },
};

export default meta;

export const Default = {};

export const WithHelperText = {
  args: {
    label: "Email Address",
    type: "email",
    placeholder: "you@cinestream.dev",
    helperText: "We will only use this address for account notifications.",
  },
};

export const RequiredField = {
  args: {
    label: "Display Name",
    placeholder: "e.g. Jordan Lee",
    helperText: "Shown on your public watchlist profile.",
    required: true,
  },
};

export const ErrorState = {
  args: {
    label: "Email Address",
    type: "email",
    defaultValue: "invalid-email",
    required: true,
    error: "Please enter a valid email address.",
  },
};

export const Disabled = {
  args: {
    label: "Account ID",
    defaultValue: "CS-2026-00419",
    helperText: "Assigned automatically and cannot be changed.",
    disabled: true,
  },
};

export const Password = {
  args: {
    label: "Password",
    type: "password",
    placeholder: "Enter your password",
    helperText: "Use at least 8 characters with a number and symbol.",
    required: true,
  },
};

export const PasswordWithError = {
  args: {
    label: "Confirm Password",
    type: "password",
    defaultValue: "1234",
    required: true,
    error: "Password must be at least 8 characters long.",
  },
};

export const Sizes = {
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "18px", width: "320px" }}>
      <Input {...args} label="Small Input" size="sm" placeholder="Compact control" />
      <Input {...args} label="Medium Input" size="md" placeholder="Default control" />
      <Input {...args} label="Large Input" size="lg" placeholder="Prominent control" />
    </div>
  ),
};

export const InteractiveValidation = {
  parameters: {
    docs: {
      description: {
        story: "Controlled example demonstrating live validation feedback as the user types.",
      },
    },
  },
  render: function InteractiveValidationRender(args) {
    const [email, setEmail] = useState("");
    const hasError = email.length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    return (
      <div style={{ width: "320px" }}>
        <Input
          {...args}
          label="Work Email"
          type="email"
          required
          value={email}
          placeholder="alex@company.com"
          helperText="Enter a valid email to clear validation."
          error={hasError ? "That doesn't look like a valid email address." : ""}
          onChange={(e) => {
            setEmail(e.target.value);
            args.onChange?.(e);
          }}
        />
      </div>
    );
  },
};
