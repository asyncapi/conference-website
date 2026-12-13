import editions from '../../config/editions.json';

describe('Past editions page', () => {
  it('should link to the website of every past edition', () => {
    cy.visit('/editions');

    cy.get('[data-test^="edition-card-"]').should(
      'have.length',
      editions.length
    );

    editions.forEach((url) => {
      const year = url.split('.')[1];

      cy.getTestData(`edition-card-${year}`)
        .should('contain', year)
        .contains('a', 'View Website')
        .should('have.attr', 'href', url)
        .and('have.attr', 'target', '_blank');
    });
  });
});
