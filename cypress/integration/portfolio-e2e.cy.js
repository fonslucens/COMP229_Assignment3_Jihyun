// E2E test of the deployed portfolio (Assignment 4).
//
// 1. Recorded in Chrome DevTools > Recorder  -> cypress/recordings/portfolio-e2e.json
// 2. Converted with: npx @cypress/chrome-recorder cypress/recordings/portfolio-e2e.json
//    (raw output kept in cypress/recordings/portfolio-e2e.generated.js)
// 3. Edited so it runs reliably and safely:
//    - nav links are found by their text (the generated "a:nth-of-type(3)" matched several links)
//    - each field is cleared before typing (the recorder saved partial values such as "K" then "Kim")
//    - POST /api/contacts is intercepted, so running the test never saves a message in MongoDB
//    - assertions (should) check the URL and what the visitor sees after every step

describe("portfolio-e2e", () => {
  it("tests portfolio-e2e: visit every page, contact form and sign-in validation", () => {
    cy.viewport(1257, 827);
    cy.visit("/");
    cy.contains("h1", "Software, data, and the people who use them.").should("be.visible");

    // Pages from the main navigation
    cy.get("nav").contains("About Me").click();
    cy.location("pathname").should("eq", "/about");
    cy.contains("h1", "Jihyun Kim").should("be.visible");
    cy.get("img.portrait").should("be.visible").and(($img) => expect($img[0].naturalWidth).to.be.greaterThan(0));

    cy.get("nav").contains("Projects").click();
    cy.location("pathname").should("eq", "/project");
    cy.contains("h1", "Projects & coursework").should("be.visible");

    cy.get("nav").contains("Education").click();
    cy.location("pathname").should("eq", "/education");
    cy.get(".record").should("have.length.greaterThan", 0); // records loaded from the real API

    cy.get("nav").contains("Services").click();
    cy.location("pathname").should("eq", "/services");
    cy.contains("h1", "Ways I can contribute.").should("be.visible");

    // Contact form: empty submit shows validation errors
    cy.get("nav").contains("Contact Me").click();
    cy.location("pathname").should("eq", "/contact");
    cy.contains("button", "Send message").click();
    cy.contains("Please correct the fields below before continuing.").should("be.visible");
    cy.contains("Please enter your first name.").should("be.visible");

    // Contact form: valid message (the save request is answered by Cypress, not the database)
    cy.intercept("POST", "/api/contacts", { statusCode: 201, body: { _id: "e2e-test-message" } }).as("sendMessage");
    cy.get("#firstName").clear().type("Jihyun");
    cy.get("#lastName").clear().type("Kim");
    cy.get("#contactNumber").clear().type("123456789");
    cy.get("#email").clear().type("jihyun@example.com");
    cy.get("#message").clear().type("Hi, I'm Jihyun");
    cy.contains("button", "Send message").click();
    cy.wait("@sendMessage").its("request.body").should("deep.include", {
      firstname: "Jihyun",
      lastname: "Kim",
      email: "jihyun@example.com",
      message: "Hi, I'm Jihyun",
    });
    cy.location("pathname").should("eq", "/");
    cy.contains("Thank you! Your message was saved.").should("be.visible");

    // Sign in with empty fields shows an error and stays on /signin
    cy.get("nav").contains("Sign In").click();
    cy.location("pathname").should("eq", "/signin");
    cy.contains("button", "Sign in").click();
    cy.get("[role=alert]").should("contain", "Please enter your email and password.");
    cy.location("pathname").should("eq", "/signin");

    // Back to Home
    cy.get("nav").contains("Home").click();
    cy.location("pathname").should("eq", "/");
  });
});
