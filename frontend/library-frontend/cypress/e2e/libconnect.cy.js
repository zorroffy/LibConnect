const stamp = Date.now();
const testEmail = `cypress${stamp}@example.com`;
const testPassword = "Cypress123!";

describe("LibConnect end-to-end", () => {
  it("shows the home page with the logo and nav links", () => {
    cy.visit("/");
    cy.contains("Welcome to LibConnect");
    cy.get("img.hero-logo").should("be.visible");
    cy.get("nav").contains("Sign In");
    cy.get("nav").contains("Sign Up");
    cy.contains("Not signed in");
  });

  it("lists books from the database on the home page", () => {
    cy.visit("/");
    cy.get(".book-card", { timeout: 90000 }).should("have.length.greaterThan", 0);
  });

  it("signs up a new member and lands on the books page", () => {
    cy.visit("/register");
    cy.get('input[type="text"]').type("Cypress Tester");
    cy.get('input[type="email"]').type(testEmail);
    cy.get('input[type="password"]').type(testPassword);
    cy.contains("button", "Register").click();
    cy.location("pathname", { timeout: 90000 }).should("eq", "/books");
    cy.contains("Available Books");
  });

  it("shows member links but no Users link after sign up", () => {
    cy.visit("/register");
    cy.get('input[type="text"]').type("Cypress Tester Two");
    cy.get('input[type="email"]').type(`two${testEmail}`);
    cy.get('input[type="password"]').type(testPassword);
    cy.contains("button", "Register").click();
    cy.location("pathname", { timeout: 90000 }).should("eq", "/books");
    cy.get("nav").contains("Loans");
    cy.get("nav").contains("My Profile");
    cy.get("nav").contains("Sign out");
    cy.get("nav").contains("Users").should("not.exist");
  });

  it("opens the profile page", () => {
    cy.visit("/login");
    cy.get('input[type="email"]').type(testEmail);
    cy.get('input[type="password"]').type(testPassword);
    cy.contains("button", "Login").click();
    cy.location("pathname", { timeout: 90000 }).should("eq", "/books");
    cy.get("nav").contains("My Profile").click();
    cy.contains("h2", "My Profile");
  });

  it("rejects a wrong password", () => {
    cy.visit("/login");
    cy.on("window:alert", (message) => {
      expect(message).to.be.a("string");
    });
    cy.get('input[type="email"]').type(testEmail);
    cy.get('input[type="password"]').type("wrong-password");
    cy.contains("button", "Login").click();
    cy.location("pathname").should("eq", "/login");
  });

  it("signs out", () => {
    cy.visit("/login");
    cy.get('input[type="email"]').type(testEmail);
    cy.get('input[type="password"]').type(testPassword);
    cy.contains("button", "Login").click();
    cy.location("pathname", { timeout: 90000 }).should("eq", "/books");
    cy.get("nav").contains("Sign out").click();
    cy.location("pathname").should("eq", "/login");
    cy.contains("Not signed in");
  });
});
