// Unit test of the Education page (and the RecordManager component it uses).
// The qualifications API is mocked with dummy data, as in the lecture's "Mocking Data" example.
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Education from "../education.jsx";
import { AuthProvider } from "../lib/AuthContext.jsx";
import qualificationApi from "../api/api-qualification.js";

vi.mock("../api/api-qualification.js", () => ({ default: { list: vi.fn() } }));
vi.mock("../api/api-auth.js", () => ({ signin: vi.fn(), signout: vi.fn() }));

const dummyQualifications = [
  { _id: "q1", title: "Software Engineering Technology – AI", completion: "2099-12-01", description: "Centennial College" },
  { _id: "q2", title: "Associate Degree in Dental Hygiene", completion: "2021-02-28", description: "Hanyang Women's University" },
  { _id: "q3", title: "Dental Hygienist Licence", description: "South Korea, 2022" },
];

function renderEducation() {
  render(
    <AuthProvider>
      <MemoryRouter>
        <Education />
      </MemoryRouter>
    </AuthProvider>
  );
}

function signInAs(role) {
  sessionStorage.setItem("jwt", JSON.stringify({ token: "test-token", user: { _id: "u1", name: "Tester", email: "t@example.com", role } }));
}

describe("Education page", () => {
  test("loads qualifications from the API and shows each one", async () => {
    qualificationApi.list.mockResolvedValue(dummyQualifications);
    renderEducation();

    expect(screen.getByText("Loading qualifications…")).toBeInTheDocument();
    const titles = await screen.findAllByRole("heading", { level: 2 });
    expect(titles.map((h) => h.textContent)).toEqual(dummyQualifications.map((q) => q.title));
    expect(qualificationApi.list).toHaveBeenCalledTimes(1);
  });

  test("labels each record as Expected, Completed or Qualification", async () => {
    qualificationApi.list.mockResolvedValue(dummyQualifications);
    renderEducation();

    expect(await screen.findByText("Expected")).toBeInTheDocument();   // completion date in the future
    expect(screen.getByText("Completed")).toBeInTheDocument();         // completion date in the past
    expect(screen.getByText("Qualification")).toBeInTheDocument();     // no completion date
  });

  test("a guest can only view: no Add, Edit or Delete buttons", async () => {
    qualificationApi.list.mockResolvedValue(dummyQualifications);
    renderEducation();

    expect(await screen.findByText(/Viewing as a guest/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /add qualification/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  });

  test("a signed-in user (role: user) is still view only", async () => {
    signInAs("user");
    qualificationApi.list.mockResolvedValue(dummyQualifications);
    renderEducation();

    expect(await screen.findByText("You are signed in as a user (view only).")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  test("the admin sees Add, Edit and Delete buttons", async () => {
    signInAs("admin");
    qualificationApi.list.mockResolvedValue(dummyQualifications);
    renderEducation();

    expect(await screen.findByRole("button", { name: "+ Add qualification" })).toBeInTheDocument();
    expect(await screen.findAllByRole("button", { name: "Edit" })).toHaveLength(3);
    expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(3);
  });

  test("shows an error message when the API cannot be reached", async () => {
    qualificationApi.list.mockResolvedValue({ error: "Cannot reach the server. Make sure the backend is running." });
    renderEducation();

    expect(await screen.findByRole("alert")).toHaveTextContent("Cannot reach the server");
  });
});
