import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Button from "./Button";

describe("Button", () => {
  it("renders children with default primary variant and medium size", () => {
    render(<Button>Watch Now</Button>);

    const button = screen.getByRole("button", { name: "Watch Now" });
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveClass("ui-btn", "ui-btn--primary", "ui-btn--md");
    expect(button).not.toBeDisabled();
  });

  it.each(["primary", "secondary", "outline", "danger"])(
    "applies %s variant class",
    (variant) => {
      render(<Button variant={variant}>Action</Button>);
      expect(screen.getByRole("button", { name: "Action" })).toHaveClass(
        `ui-btn--${variant}`
      );
    }
  );

  it.each(["sm", "md", "lg"])("applies %s size class", (size) => {
    render(<Button size={size}>Sized</Button>);
    expect(screen.getByRole("button", { name: "Sized" })).toHaveClass(
      `ui-btn--${size}`
    );
  });

  it("calls onClick handler when clicked or activated via keyboard", async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    render(<Button onClick={handleClick}>Submit</Button>);
    const button = screen.getByRole("button", { name: "Submit" });

    await user.click(button);
    expect(handleClick).toHaveBeenCalledTimes(1);

    button.focus();
    await user.keyboard("{Enter}");
    expect(handleClick).toHaveBeenCalledTimes(2);

    await user.keyboard(" ");
    expect(handleClick).toHaveBeenCalledTimes(3);
  });

  it("disables interaction when disabled prop is true", async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    render(
      <Button disabled onClick={handleClick}>
        Disabled
      </Button>
    );

    const button = screen.getByRole("button", { name: "Disabled" });
    expect(button).toBeDisabled();

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("renders loading state with aria-busy and custom loadingText", async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();

    render(
      <Button loading loadingText="Saving..." onClick={handleClick}>
        Save
      </Button>
    );

    const button = screen.getByRole("button", { name: "Saving..." });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveClass("ui-btn--loading");

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("renders fullWidth and optional icons", () => {
    render(
      <Button
        fullWidth
        leftIcon={<span data-testid="left-icon">L</span>}
        rightIcon={<span data-testid="right-icon">R</span>}
      >
        Checkout
      </Button>
    );

    expect(screen.getByRole("button", { name: /Checkout/i })).toHaveClass(
      "ui-btn--full-width"
    );
    expect(screen.getByTestId("left-icon")).toBeInTheDocument();
    expect(screen.getByTestId("right-icon")).toBeInTheDocument();
  });
});
