import { act, renderHook } from "@testing-library/react";
import useDebounce from "./useDebounce";

describe("useDebounce", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test("returns initial value immediately and updates after delay", () => {
    // Arrange
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: "initial", delay: 500 } }
    );

    expect(result.current).toBe("initial");

    // Act: update value before delay expires
    rerender({ value: "updated", delay: 500 });
    act(() => {
      jest.advanceTimersByTime(499);
    });
    expect(result.current).toBe("initial");

    // Act: complete delay
    act(() => {
      jest.advanceTimersByTime(1);
    });

    // Assert
    expect(result.current).toBe("updated");
  });
});
