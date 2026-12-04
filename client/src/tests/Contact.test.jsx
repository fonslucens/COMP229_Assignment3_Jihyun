// Unit test of the Contact page component.
// The API module is mocked (like jest.mock("axios") in the lecture), so no real
// message is sent to the backend or saved in MongoDB.
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import Contact from "../contact.jsx";
import contactApi from "../api/api-contact.js";

vi.mock("../api/api-contact.js", () => ({ default: { create: vi.fn() } }));

function renderContact(onCapture = vi.fn()) {
  render(
    <MemoryRouter initialEntries={["/contact"]}>
      <Routes>
        <Route path="/contact" element={<Contact onCapture={onCapture} />} />
        <Route path="/" element={<p>Home page</p>} />
      </Routes>
    </MemoryRouter>
  );
  return onCapture;
}

function fillForm() {
  fireEvent.change(screen.getByLabelText("First Name"), { target: { value: "  Jihyun " } });
  fireEvent.change(screen.getByLabelText("Last Name"), { target: { value: "Kim" } });
  fireEvent.change(screen.getByLabelText("Contact Number"), { target: { value: "416-555-0123" } });
  fireEvent.change(screen.getByLabelText("Email Address"), { target: { value: "jihyun@example.com" } });
  fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Hello from the unit test." } });
}

describe("Contact page", () => {
  test("shows the contact form with all five fields", () => {
    renderContact();
    expect(screen.getByRole("heading", { name: "Contact form" })).toBeInTheDocument();
    ["First Name", "Last Name", "Contact Number", "Email Address", "Message"].forEach((label) => {
      expect(screen.getByLabelText(label)).toBeInTheDocument();
    });
  });

  test("shows error messages and does not call the API when submitted empty", () => {
    renderContact();
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    expect(screen.getByText("Please correct the fields below before continuing.")).toBeInTheDocument();
    expect(screen.getByText("Please enter your first name.")).toBeInTheDocument();
    expect(screen.getByText("Please enter a message.")).toBeInTheDocument();
    expect(contactApi.create).not.toHaveBeenCalled();
  });

  test("sends trimmed data to POST /api/contacts and returns to Home", async () => {
    contactApi.create.mockResolvedValue({ _id: "abc123" });
    const onCapture = renderContact();

    fillForm();
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByText("Home page")).toBeInTheDocument();
    expect(contactApi.create).toHaveBeenCalledWith({
      firstname: "Jihyun",
      lastname: "Kim",
      email: "jihyun@example.com",
      contactNumber: "416-555-0123",
      message: "Hello from the unit test.",
    });
    expect(onCapture).toHaveBeenCalledWith(expect.objectContaining({ _id: "abc123", lastName: "Kim" }));
  });

  test("shows the server error and stays on the page when saving fails", async () => {
    contactApi.create.mockResolvedValue({ error: "Cannot reach the server. Make sure the backend is running." });
    const onCapture = renderContact();

    fillForm();
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByText(/Cannot reach the server/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: /send message/i })).toBeEnabled());
    expect(onCapture).not.toHaveBeenCalled();
  });
});
