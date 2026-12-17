import { links as navData } from '../../config/navigation';
import { LinkItem } from '../../types/types';

const venueLinks: LinkItem[] =
  navData.find((link) => link.title === 'Venue')?.subMenu ?? [];
const pageLinks = navData.filter((link) =>
  ['Meetups', 'Past Editions'].includes(link.title)
);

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

  pageLinks.forEach((link) => {
    it(`should redirect to ${link.title}`, () => {
      cy.getTestData(`nav-${link.title}`).find('a').click();

      cy.url().should('eq', urlOf(link.ref));
    });
  });

  describe('Venue submenu', () => {
    const trigger = () => cy.getTestData('nav-Venue').find('button');
    const item = (index: number) =>
      cy.getTestData(`nav-sub-${venueLinks[index].title}`);
    const lastIndex = venueLinks.length - 1;

    it('should open on hover and close on a click outside', () => {
      cy.getTestData('nav-Venue').trigger('mouseover');
      trigger().should('have.attr', 'aria-expanded', 'true');
      venueLinks.forEach((_, index) => item(index).should('be.visible'));

      cy.getTestData('about-section').trigger('mousedown');
      trigger().should('have.attr', 'aria-expanded', 'false');
      item(0).should('not.exist');
    });

    it('should be usable with the keyboard', () => {
      trigger().focus().trigger('keydown', { key: 'Enter' });
      item(0).should('have.focus');

      item(0).trigger('keydown', { key: 'ArrowDown' });
      item(1).should('have.focus');

      item(1).trigger('keydown', { key: 'ArrowUp' });
      item(0).should('have.focus');

      item(0).trigger('keydown', { key: 'ArrowUp' });
      item(lastIndex).should('have.focus');

      item(lastIndex).trigger('keydown', { key: 'Escape' });
      item(0).should('not.exist');
      trigger().should('have.focus');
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

  pageLinks.forEach((link) => {
    it(`should redirect to ${link.title} mobile view`, () => {
      cy.viewport(700, 800);
      cy.getTestData('nav-Hamberger').click();

      cy.getTestData(`nav-${link.title}`).should('be.visible').click();

      cy.url().should('eq', urlOf(link.ref));
    });
  });
});
