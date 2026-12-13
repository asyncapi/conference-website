import { cities, speakers } from '../../config/conference-data';

describe('Landing Page Tests', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Contains correct heading', () => {
    const Year = new Date().getFullYear();
    cy.getTestData('landing-heading').contains(
      new RegExp(`AsyncAPI Conference ${Year}`)
    );
  });

  it('Should contain About Section', () => {
    cy.getTestData('about-section').should('be.visible');
  });

  it('Should offer the sponsorship prospectus as a download', () => {
    const Year = new Date().getFullYear();

    cy.getTestData('prospectus-download')
      .should('be.visible')
      .and('have.attr', 'download', `conf ${Year}.pdf`)
      .invoke('attr', 'href')
      .then((href) => {
        cy.request(href as string)
          .its('status')
          .should('eq', 200);
      });
  });

  it('Should contain Speakers section', () => {
    cy.getTestData('speakers-section').should('be.visible');
    cy.getTestData('speaker-card').should('have.length', speakers.length);
  });

  it('Should contain Ticket section', () => {
    cy.getTestData('ticket-section').should('be.visible');
  });

  it('Should contain Sponsor component', () => {
    cy.getTestData('sponsor-section').should('be.visible');
  });

  it('Should contain logos in Sponsor component', () => {
    const eventSponsors = cities[0].sponsors.eventSponsors;

    eventSponsors.forEach((sponsor) => {
      cy.getTestData('sponsor-section')
        .find(`img[src="${sponsor.image}"]`)
        .should('be.visible');
      cy.get(`a[href="${sponsor.websiteUrl}"]`).should('exist');
    });
  });

  it('Subscribe Button is functional', () => {
    cy.getTestData('subscribe-button')
      .should('have.attr', 'href')
      .and('match', /https:\/\/www\.asyncapi\.com\/.*newsletter/);
  });
});
