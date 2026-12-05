// Unit test of the Layout component (site header and navigation menu).
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Layout from "../../components/Layout.jsx";
import { AuthProvider } from "../lib/AuthContext.jsx";
import { signout } from "../api/api-auth.js";

vi.mock("../api/api-auth.js", () => ({ signin: vi.fn(), signout: vi.fn() }));

function renderLayout() {
  render(
    <AuthProvider>
      <MemoryRouter>
        <Layout />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("Layout navigation", () => {
  test("shows the six page links", () => {
    renderLayout();
    ["Home", "About Me", "Projects", "Education", "Services", "Contact Me"].forEach((label) => {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    });
  });

  test("a guest sees Sign In and Sign Up but not Messages", () => {
    renderLayout();
    expect(screen.getByRole("link", { name: "Sign In" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign Up" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Messages" })).not.toBeInTheDocument();
  });

  test("the admin sees their name, the Messages link and Sign Out", () => {
    sessionStorage.setItem("jwt", JSON.stringify({ token: "test-token", user: { _id: "a1", name: "Portfolio Admin", email: "admin@example.com", role: "admin" } }));
    renderLayout();

    expect(screen.getByText("Portfolio Admin")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Messages" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign Out" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Sign In" })).not.toBeInTheDocument();
  });

  test("an expired login (JWT exp in the past) is removed and the guest menu is shown", () => {
    const toBase64Url = (obj) => btoa(JSON.stringify(obj)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
    const expiredToken = `${toBase64Url({ alg: "HS256", typ: "JWT" })}.${toBase64Url({ _id: "a1", role: "admin", exp: Math.floor(Date.now() / 1000) - 60 })}.signature`;
    sessionStorage.setItem("jwt", JSON.stringify({ token: expiredToken, user: { _id: "a1", name: "Portfolio Admin", email: "admin@example.com", role: "admin" } }));
    renderLayout();

    expect(screen.getByRole("link", { name: "Sign In" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Messages" })).not.toBeInTheDocument();
    expect(sessionStorage.getItem("jwt")).toBeNull();
  });

  test("Sign Out clears the session and shows Sign In again", async () => {
    sessionStorage.setItem("jwt", JSON.stringify({ token: "test-token", user: { _id: "u1", name: "Test User", email: "user@example.com", role: "user" } }));
    signout.mockResolvedValue({ message: "signed out" });
    renderLayout();

    fireEvent.click(screen.getByRole("button", { name: "Sign Out" }));

    expect(await screen.findByRole("link", { name: "Sign In" })).toBeInTheDocument();
    expect(signout).toHaveBeenCalledTimes(1);
    expect(sessionStorage.getItem("jwt")).toBeNull();
  });
});
