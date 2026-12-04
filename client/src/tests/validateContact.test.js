// Unit test of a plain function: the Contact form validation rules.
import { validateContact } from "../utils/validateContact.js";

const validForm = {
  firstName: "Jihyun",
  lastName: "Kim",
  contactNumber: "416-555-0123",
  email: "jihyun@example.com",
  message: "Hello, I would like to talk about a co-op position.",
};

describe("validateContact()", () => {
  test("returns no errors for a complete, valid form", () => {
    expect(validateContact(validForm)).toEqual({});
  });

  test("reports every required field that is empty", () => {
    const errors = validateContact({ firstName: " ", lastName: "", contactNumber: "", email: "", message: "" });
    expect(Object.keys(errors)).toEqual(["firstName", "lastName", "contactNumber", "email", "message"]);
    expect(errors.firstName).toBe("Please enter your first name.");
  });

  test("rejects an email address without a domain", () => {
    const errors = validateContact({ ...validForm, email: "jihyun@" });
    expect(errors.email).toBe("Please enter an email address such as name@example.com.");
  });

  test("rejects a phone number with letters or too few digits", () => {
    expect(validateContact({ ...validForm, contactNumber: "call me" }).contactNumber).toMatch(/7–15 digits/);
    expect(validateContact({ ...validForm, contactNumber: "12345" }).contactNumber).toMatch(/7–15 digits/);
    expect(validateContact({ ...validForm, contactNumber: "+1 (416) 555.0123" }).contactNumber).toBeUndefined();
  });

  test("requires a message of at least 5 characters", () => {
    expect(validateContact({ ...validForm, message: "Hi" }).message).toBe("Please use at least 5 characters.");
  });
});
