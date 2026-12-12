import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "util";

if (typeof globalThis.TextEncoder === "undefined") {
  globalThis.TextEncoder = TextEncoder;
}

if (typeof globalThis.TextDecoder === "undefined") {
  globalThis.TextDecoder = TextDecoder;
}

// Keep tests isolated from real credentials
process.env.VITE_TMDB_ACCESS_TOKEN = "test-tmdb-token";

// Mock IntersectionObserver for jsdom (used by Home infinite scroll)
class MockIntersectionObserver {
  constructor(callback, options) {
    this.callback = callback;
    this.options = options;
    this.observe = jest.fn();
    this.unobserve = jest.fn();
    this.disconnect = jest.fn();
    this.takeRecords = jest.fn(() => []);
    MockIntersectionObserver.instances.push(this);
  }
}

MockIntersectionObserver.instances = [];
MockIntersectionObserver.triggerIntersect = (isIntersecting = true) => {
  MockIntersectionObserver.instances.forEach((instance) => {
    instance.callback([{ isIntersecting }]);
  });
};

Object.defineProperty(globalThis, "IntersectionObserver", {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

if (typeof window !== "undefined") {
  Object.defineProperty(window, "IntersectionObserver", {
    writable: true,
    configurable: true,
    value: MockIntersectionObserver,
  });

  if (!window.matchMedia) {
    window.matchMedia = jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    }));
  }
}

beforeEach(() => {
  MockIntersectionObserver.instances = [];
});
