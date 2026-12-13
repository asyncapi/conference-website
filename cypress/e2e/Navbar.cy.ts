import { links as navData } from '../../config/navigation';
import { LinkItem } from '../../types/types';

const venueLinks: LinkItem[] =
  navData.find((link) => link.title === 'Venue')?.subMenu ?? [];

// Resolved against baseUrl so the suite does not depend on a fixed host.
const urlOf = (ref: string) =>
  new URL(ref, Cypress.config('baseUrl') as string).href;

describe('Navbar links', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('should redirect to about', () => {
    // Click on the navbar link that you want to test
    cy.getTestData('nav-About').click();

    // Assert that the current URL matches the expected URL
    cy.url().should('eq', urlOf('/#about'));
    cy.getTestData('about-section').should('be.visible');
  });

  it('should redirect to speakers', () => {
    cy.getTestData('nav-Speakers').click();

    cy.url().should('eq', urlOf('/#speakers'));
    cy.getTestData('speakers-section').should('be.visible');
  });

  it('should redirect to sponsors', () => {
    cy.getTestData('nav-Sponsors').click();

    cy.url().should('eq', urlOf('/#sponsors'));
    cy.getTestData('sponsor-section').should('be.visible');
  });

  it('should redirect to home', () => {
    cy.getTestData('nav-Home').click();

    cy.url().should('eq', urlOf('/'));
  });

  it('should redirect to tickets', () => {
    cy.getTestData('nav-Tickets').click();

    cy.url().should('eq', urlOf('/#tickets'));
  });

  it('should redirect to venues', () => {
    cy.wrap(venueLinks).each((val: LinkItem) => {
      cy.getTestData('nav-Venue').trigger('mouseover');
      cy.getTestData(`nav-sub-${val.title}`).click();
      cy.url().should('eq', urlOf(val.ref));
    });
  });

  // To check for mobile view

  it('should redirect to about mobile view', () => {
    cy.viewport(700, 800);
    cy.getTestData('nav-Hamberger').click();
    // Click on the navbar link that you want to test
    cy.getTestData('nav-About').click();

    // Assert that the current URL matches the expected URL
    cy.url().should('eq', urlOf('/#about'));
    cy.getTestData('about-section').should('be.visible');
  });

  it('should redirect to speakers mobile view', () => {
    cy.viewport(700, 800);
    cy.getTestData('nav-Hamberger').click();

    cy.getTestData('nav-Speakers').click();

    cy.url().should('eq', urlOf('/#speakers'));
    cy.getTestData('speakers-section').should('be.visible');
  });

  it('should redirect to sponsors mobile view', () => {
    cy.viewport(700, 800);
    cy.getTestData('nav-Hamberger').click();

    cy.getTestData('nav-Sponsors').click();

    cy.url().should('eq', urlOf('/#sponsors'));
    cy.getTestData('sponsor-section').should('be.visible');
  });

  it('should redirect to home mobile view', () => {
    cy.viewport(700, 800);

    cy.getTestData('nav-Home').find('a').click();

    cy.url().should('eq', urlOf('/'));
  });

  it('should redirect to tickets mobile view', () => {
    cy.viewport(700, 800);
    cy.getTestData('nav-Hamberger').click();

    cy.getTestData('nav-Tickets').should('be.visible').click();

    cy.url().should('eq', urlOf('/#tickets'));
  });

  it('should redirect to venues mobile view', () => {
    cy.viewport(700, 800);
    cy.wrap(venueLinks).each((val: LinkItem) => {
      cy.getTestData('nav-Hamberger').click();
      cy.getTestData('nav-Venue').click();
      cy.getTestData(`nav-sub-${val.title}`).click();
      cy.url().should('eq', urlOf(val.ref));
    });
  });
});
