import { cities } from '../../config/conference-data';
import { isCfpDeadlinePassed } from '../../utils/cfp-deadline';
import { isExternalUrl, resolveCfpUrl } from '../../utils/pretalx';

const cfpCities = cities.filter((city) => resolveCfpUrl(city.cfp));

describe('CFP page', () => {
  beforeEach(() => {
    cy.visit('/cfp');
  });

  it('should list every city that has a CFP', () => {
    cy.get('[data-test^="cfp-card-"]').should('have.length', cfpCities.length);

    if (cfpCities.length === 0) {
      cy.contains('No CFPs are open right now.').should('be.visible');
    }

    cfpCities.forEach((city) => {
      cy.getTestData(`cfp-card-${city.name}`)
        .should('contain', city.name)
        .and('contain', city.date)
        .and('contain', `CFP deadline: ${city.cfpDate}`);
    });
  });

  it('should accept proposals only until the CFP deadline', () => {
    cfpCities.forEach((city) => {
      const cfpUrl = resolveCfpUrl(city.cfp) as string;

      cy.getTestData(`cfp-card-${city.name}`).within(() => {
        if (isCfpDeadlinePassed(city.cfpDate)) {
          cy.contains('button', 'CFP deadline has passed').should(
            'be.disabled'
          );
          cy.get('a').should('not.exist');
        } else {
          cy.contains('a', 'Submit a Proposal')
            .should('have.attr', 'href', cfpUrl)
            .and(
              isExternalUrl(cfpUrl) ? 'have.attr' : 'not.have.attr',
              'target',
              '_blank'
            );
        }
      });
    });
  });
});
