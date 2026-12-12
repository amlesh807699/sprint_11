import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MoodMatcher from "./MoodMatcher";

describe("MoodMatcher", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  test("renders heading, mood input, and disabled submit button initially", () => {
    // Arrange & Act
    render(<MoodMatcher onMovieSuggestion={jest.fn()} />);

    // Assert
    expect(
      screen.getByRole("heading", { name: "AI Mood Matcher" })
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("I'm feeling sad but want an action movie...")
    ).toHaveValue("");
    expect(
      screen.getByRole("button", { name: "Find My Movie" })
    ).toBeDisabled();
  });

  test("shows validation error when submitted with only whitespace", () => {
    // Arrange
    render(<MoodMatcher onMovieSuggestion={jest.fn()} />);
    const input = screen.getByPlaceholderText(
      "I'm feeling sad but want an action movie..."
    );
    fireEvent.change(input, { target: { value: "   " } });

    // Act
    fireEvent.submit(input.closest("form"));

    // Assert
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Please describe your mood first."
    );
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("submits mood, shows loading state, and invokes onMovieSuggestion on success", async () => {
    // Arrange
    const user = userEvent.setup();
    const onMovieSuggestion = jest.fn();

    let resolveFetch;
    global.fetch.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveFetch = resolve;
      })
    );

    render(<MoodMatcher onMovieSuggestion={onMovieSuggestion} />);

    const input = screen.getByPlaceholderText(
      "I'm feeling sad but want an action movie..."
    );

    // Act: type mood and submit
    await user.type(input, "I want a thrilling sci-fi");
    const submitBtn = screen.getByRole("button", { name: "Find My Movie" });
    expect(submitBtn).toBeEnabled();
    await user.click(submitBtn);

    // Assert: loading state
    expect(
      screen.getByRole("button", { name: "Finding..." })
    ).toBeDisabled();
    expect(input).toBeDisabled();
    expect(global.fetch).toHaveBeenCalledWith("/api/mood", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mood: "I want a thrilling sci-fi" }),
    });

    // Act: resolve API response
    resolveFetch({
      ok: true,
      json: async () => ({ success: true, title: "Edge of Tomorrow" }),
    });

    // Assert: callback invoked and loading state cleared
    await waitFor(() => {
      expect(onMovieSuggestion).toHaveBeenCalledWith("Edge of Tomorrow");
    });
    expect(
      screen.getByRole("button", { name: "Find My Movie" })
    ).toBeEnabled();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("displays error message when Gemini API returns a non-OK response", async () => {
    // Arrange
    const user = userEvent.setup();
    jest.spyOn(console, "error").mockImplementation(() => {});
    global.fetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        success: false,
        error: "Gemini API request failed",
      }),
    });

    render(<MoodMatcher onMovieSuggestion={jest.fn()} />);

    // Act
    await user.type(
      screen.getByPlaceholderText("I'm feeling sad but want an action movie..."),
      "hopeful"
    );
    await user.click(screen.getByRole("button", { name: "Find My Movie" }));

    // Assert
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Gemini API request failed");
  });

  test("displays error message when API returns empty recommendation or network fails", async () => {
    // Arrange
    const user = userEvent.setup();
    jest.spyOn(console, "error").mockImplementation(() => {});
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: false }),
      })
      .mockRejectedValueOnce(new Error("Network offline"));

    render(<MoodMatcher onMovieSuggestion={jest.fn()} />);
    const input = screen.getByPlaceholderText(
      "I'm feeling sad but want an action movie..."
    );

    // Act 1: missing title / success false
    await user.type(input, "calm");
    await user.click(screen.getByRole("button", { name: "Find My Movie" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No movie recommendation returned."
    );

    // Act 2: network rejection
    await user.click(screen.getByRole("button", { name: "Find My Movie" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Network offline"
    );
  });
});
