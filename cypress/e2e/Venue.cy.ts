import { agenda, cities } from '../../config/conference-data';
import { hasOpenCfp } from '../../utils/open-cfp';

describe('Venue pages', () => {
  cities.forEach((city) => {
    describe(city.name, () => {
      beforeEach(() => {
        cy.visit(`/venue/${encodeURIComponent(city.name)}`);
      });

      it('should show the name and the date of the event', () => {
        cy.getTestData(`venue-${city.name}`)
          .should('contain', city.name)
          .and('contain', city.date);
      });

      it('should render guideline if cfp is open, and agenda otherwise', () => {
        const hasAgenda = agenda.some((item) => item.city === city.name);

        if (!hasAgenda && hasOpenCfp(city)) {
          cy.getTestData('guideline-com').should('be.visible');
        } else {
          cy.getTestData('agenda-com').should('be.visible');
        }
      });

      it('should show the sponsors of the event', () => {
        city.sponsors.eventSponsors.forEach((sponsor) => {
          cy.getTestData('sponsor-section')
            .find(`a[href="${sponsor.websiteUrl}"]`)
            .find(`img[src="${sponsor.image}"]`)
            .should('exist');
        });
      });
    });
  });
});
