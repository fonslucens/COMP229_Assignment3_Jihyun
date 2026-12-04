// Runs before every test file (see "test.setupFiles" in vite.config.js).
import "@testing-library/jest-dom/vitest"; // adds toBeInTheDocument(), toHaveTextContent(), ...

// jsdom (the virtual browser) has no real scrolling, so replace window.scrollTo with a mock.
window.scrollTo = vi.fn();

afterEach(() => {
  sessionStorage.clear(); // start every test signed out
  vi.clearAllMocks();
});
