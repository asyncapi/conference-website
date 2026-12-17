import meetups from '../../config/meetups.json';
import type { Venue } from '../../app/meetups/types';

const venues: Venue[] = meetups;

describe('Meetups page', () => {
  beforeEach(() => {
    cy.visit('/meetups');
  });

  it('should list every country', () => {
    venues.forEach((venue) => {
      cy.getTestData(`meetup-country-${venue.country}`).should(
        'contain',
        venue.country
      );
    });
  });

  it('should show the meetups of the selected country and go back to the list', () => {
    venues.forEach((venue) => {
      cy.getTestData(`meetup-country-${venue.country}`).click();

      if (venue.cities.length > 0) {
        venue.cities.forEach((city) => {
          cy.getTestData(`meetup-city-${city.name}`).should('be.visible');
        });
      } else {
        cy.contains('No meetups in this country yet. Stay tuned!').should(
          'be.visible'
        );
      }

      cy.getTestData('meetup-back').should('contain', venue.country).click();
      cy.getTestData(`meetup-country-${venue.country}`).should('be.visible');
    });
  });
});
