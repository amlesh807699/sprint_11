import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Input from "./Input";

describe("Input", () => {
  it("renders label, placeholder, helper text, and required indicator", () => {
    render(
      <Input
        id="email-field"
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        helperText="We never share your email."
        required
      />
    );

    const input = screen.getByLabelText(/Email Address/i);
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("placeholder", "you@example.com");
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("aria-describedby", "email-field-helper");
    expect(screen.getByText("We never share your email.")).toBeInTheDocument();
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
  });

  it("invokes onChange as the user types", async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();

    render(
      <Input
        label="Full Name"
        placeholder="Jane Doe"
        onChange={handleChange}
      />
    );

    const input = screen.getByLabelText("Full Name");
    await user.type(input, "Alex");

    expect(handleChange).toHaveBeenCalledTimes(4);
    expect(input).toHaveValue("Alex");
  });

  it("displays error message with alert role and aria-invalid", () => {
    render(
      <Input
        id="username"
        label="Username"
        helperText="Choose a unique handle"
        error="Username is already taken."
      />
    );

    const input = screen.getByLabelText("Username");
    const errorEl = screen.getByRole("alert");

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(errorEl).toHaveTextContent("Username is already taken.");
    expect(input).toHaveAttribute("aria-describedby", "username-error");
    expect(screen.queryByText("Choose a unique handle")).not.toBeInTheDocument();
  });

  it("disables input and password toggle when disabled", () => {
    render(
      <Input
        label="Password"
        type="password"
        disabled
        defaultValue="secret123"
      />
    );

    const input = screen.getByLabelText("Password");
    const toggle = screen.getByRole("button", { name: "Show password" });

    expect(input).toBeDisabled();
    expect(toggle).toBeDisabled();
  });

  it("toggles password visibility accessibly", async () => {
    const user = userEvent.setup();

    render(
      <Input
        label="Account Password"
        type="password"
        defaultValue="s3cr3t!"
      />
    );

    const input = screen.getByLabelText("Account Password");
    const showBtn = screen.getByRole("button", { name: "Show password" });

    expect(input).toHaveAttribute("type", "password");
    expect(showBtn).toHaveAttribute("aria-pressed", "false");

    await user.click(showBtn);
    expect(input).toHaveAttribute("type", "text");

    const hideBtn = screen.getByRole("button", { name: "Hide password" });
    expect(hideBtn).toHaveAttribute("aria-pressed", "true");

    await user.click(hideBtn);
    expect(input).toHaveAttribute("type", "password");
  });

  it.each(["sm", "md", "lg"])("applies %s wrapper size class", (size) => {
    const { container } = render(<Input label="Sized Input" size={size} />);
    expect(container.querySelector(`.ui-input-wrapper--${size}`)).toBeInTheDocument();
  });
});
