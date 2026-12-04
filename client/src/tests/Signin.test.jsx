// Unit test of the Sign In page. The sign-in API call is mocked.
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Signin from "../user/Signin.jsx";
import { AuthProvider } from "../lib/AuthContext.jsx";
import { signin } from "../api/api-auth.js";

vi.mock("../api/api-auth.js", () => ({ signin: vi.fn(), signout: vi.fn() }));

function renderSignin() {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/signin"]}>
        <Routes>
          <Route path="/signin" element={<Signin />} />
          <Route path="/" element={<p>Home page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

function typeCredentials(email, password) {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
}

describe("Sign In page", () => {
  test("asks for both fields and does not call the API when they are empty", () => {
    renderSignin();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Please enter your email and password.");
    expect(signin).not.toHaveBeenCalled();
  });

  test("shows the server message when the password is wrong", async () => {
    signin.mockResolvedValue({ error: "Email and password don't match." });
    renderSignin();

    typeCredentials("user@example.com", "wrong-password");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email and password don't match.");
    expect(sessionStorage.getItem("jwt")).toBeNull();
  });

  test("saves the session and goes to Home after a successful sign-in", async () => {
    const session = { token: "test-token", user: { _id: "u1", name: "Test User", email: "user@example.com", role: "user" } };
    signin.mockResolvedValue(session);
    renderSignin();

    typeCredentials("  user@example.com ", "test-password");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Home page")).toBeInTheDocument();
    expect(signin).toHaveBeenCalledWith({ email: "user@example.com", password: "test-password" });
    expect(JSON.parse(sessionStorage.getItem("jwt"))).toEqual(session);
  });
});
