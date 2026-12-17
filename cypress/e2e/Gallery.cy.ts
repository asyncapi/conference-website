describe('Gallery page', () => {
  it('should redirect to gallery from the navbar', () => {
    cy.visit('/');
    cy.getTestData('nav-Gallery').click();

    cy.location('pathname').should('eq', '/gallery');
  });
});
