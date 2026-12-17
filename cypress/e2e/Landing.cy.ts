import { cities, speakers } from '../../config/conference-data';
import tickets from '../../config/tickets.json';
import { City, Ticket } from '../../types/types';
import { getOpenCfpVenues, getVenuePageUrl } from '../../utils/open-cfp';
import { resolveCfpUrl } from '../../utils/pretalx';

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

  describe('Submit a Talk', () => {
    const openVenues = getOpenCfpVenues(cities);

    it('Should list the venues with an open CFP, or stay hidden when there are none', () => {
      if (openVenues.length === 0) {
        cy.getTestData('submit-talk-dropdown').should('not.exist');
        return;
      }

      cy.getTestData('submit-talk-dropdown').click();
      openVenues.forEach((city) => {
        cy.getTestData(`submit-talk-${city.name}`)
          .should('be.visible')
          .and('have.attr', 'href', getVenuePageUrl(city));
      });

      cy.getTestData('about-section').trigger('mousedown');
      cy.getTestData(`submit-talk-${openVenues[0].name}`).should('not.exist');
    });
  });

  describe('Speaker filter', () => {
    const shouldShowSpeakersOf = (city: City) => {
      const citySpeakers = speakers.filter((speaker) =>
        speaker.city.includes(city.name)
      );

      if (citySpeakers.length > 0) {
        cy.getTestData('speaker-card').should(
          'have.length',
          citySpeakers.length
        );
      } else if (resolveCfpUrl(city.cfp)) {
        cy.getTestData('speakers-section').should(
          'contain',
          'Apply as a speaker'
        );
      } else {
        cy.getTestData('speakers-section').should(
          'contain',
          `${city.name} Speakers Coming Soon`
        );
      }
    };

    it('Should show the speakers of the selected city and all of them again with All', () => {
      cities.forEach((city) => {
        cy.getTestData(`speaker-filter-${city.name}`).click();
        shouldShowSpeakersOf(city);
      });

      cy.getTestData('speaker-filter-All').click();
      cy.getTestData('speaker-card').should('have.length', speakers.length);
    });

    it('Should filter from the dropdown on smaller screens', () => {
      const city = cities[0];

      cy.viewport(1000, 800);
      cy.getTestData('speakers-section').find('#menu-button').click();
      cy.contains('[role="menuitem"]', city.name).click();
      shouldShowSpeakersOf(city);
    });
  });

  describe('Tickets', () => {
    const dot = (position: number) =>
      cy.get(`button[aria-label="Go to ticket ${position}"]`);

    it('Should show a card for every ticket', () => {
      cy.getTestData('ticket-card').should('have.length', tickets.length);

      (tickets as Ticket[]).forEach((ticket) => {
        const isEnded = new Date() > new Date(ticket.eventDate);

        cy.contains('[data-test="ticket-card"]', ticket.type).within(() => {
          if (isEnded) {
            cy.contains('Closed');
            cy.contains('button', 'Event Closed').should('be.disabled');
          } else if (ticket.url) {
            cy.contains('a', 'Get a Free Ticket').should(
              'have.attr',
              'href',
              ticket.url
            );
          } else {
            cy.contains('button', 'Get a Ticket').should('be.disabled');
          }
        });
      });
    });

    it('Should move between tickets with the arrows and wrap around', () => {
      dot(1).should('have.attr', 'aria-current', 'true');

      cy.get('button[aria-label="Previous ticket"]').click();
      dot(tickets.length).should('have.attr', 'aria-current', 'true');

      cy.get('button[aria-label="Next ticket"]').click();
      dot(1).should('have.attr', 'aria-current', 'true');
    });

    it('Should show the ticket picked from the dots', () => {
      tickets.forEach((_, index) => {
        dot(index + 1).click();
        dot(index + 1).should('have.attr', 'aria-current', 'true');
        cy.getTestData('ticket-card')
          .eq(index)
          .should('have.css', 'opacity', '1');
      });
    });
  });

  describe('Back to top', () => {
    const backToTop = 'button[aria-label="Back to top"]';

    it('Should appear after scrolling down and bring the page back to the top', () => {
      cy.get(backToTop).should('not.exist');

      cy.scrollTo(0, 1000);
      cy.get(backToTop).should('be.visible').click();

      cy.window().its('scrollY').should('eq', 0);
    });
  });
});
