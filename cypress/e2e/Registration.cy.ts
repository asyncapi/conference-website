import { cities } from '../../config/conference-data';

// The only year-specific values of this spec.
const YEAR = 2026;
const REGISTER_PAGE = `/register/${YEAR}`;
const REGISTER_API = `/api/registration/${YEAR}`;

const attendee = {
  fullName: 'Ada Lovelace',
  email: 'ada@example.com',
  company: 'Analytical Engines',
  role: 'Engineer',
  preferredCity: cities[0].name,
  updatesOptIn: true,
  sponsorDataSharing: true,
  notes: 'Looking forward to it',
};

const submitted = '#registration-2026 [role="status"]';
const submitError = '#registration-2026 [role="alert"]';

const completeStepOne = () => {
  cy.getTestData('reg-step-one-name').type(attendee.fullName);
  cy.getTestData('reg-step-one-email').type(attendee.email);
  cy.getTestData('reg-step-one-next').click();
};

const completeStepTwo = () => {
  cy.getTestData('reg-step-two-company').type(attendee.company);
  cy.getTestData('reg-step-two-role').type(attendee.role);
  cy.getTestData('reg-step-two-city').select(attendee.preferredCity);
  cy.getTestData('reg-step-two-next').click();
};

const completeStepThree = () => {
  cy.getTestData('reg-step-three-updates').check();
  cy.getTestData('reg-step-three-sponsor').check();
  cy.getTestData('reg-step-three-notes').type(attendee.notes);
  cy.getTestData('reg-step-three-next').click();
};

const submitRegistration = () => {
  completeStepOne();
  completeStepTwo();
  completeStepThree();
  cy.getTestData('reg-step-four-next').click();
};

describe('Registration', { keystrokeDelay: 0 }, () => {
  it('should be reachable from the landing page', () => {
    cy.visit('/');
    cy.contains('a', 'Register Now').click();

    cy.location('pathname').should('eq', REGISTER_PAGE);
    cy.getTestData('reg-step-one').should('be.visible');
  });

  // The API is stubbed: these tests cover what the visitor sees in the
  // browser and never write to the registration database.
  describe('Form', () => {
    beforeEach(() => {
      cy.visit(REGISTER_PAGE);
    });

    it('should not leave step one without a name and a valid email', () => {
      cy.getTestData('reg-step-one-next').click();
      cy.get('input:invalid').should('have.length', 2);

      cy.getTestData('reg-step-one-name').type(attendee.fullName);
      cy.getTestData('reg-step-one-email').type('foo@');
      cy.getTestData('reg-step-one-next').click();

      cy.getTestData('reg-step-one-email').should('match', ':invalid');
      cy.getTestData('reg-step-two').should('not.exist');
    });

    it('should not leave step two without a preferred city', () => {
      completeStepOne();

      cy.getTestData('reg-step-two-company').type(attendee.company);
      cy.getTestData('reg-step-two-role').type(attendee.role);
      cy.getTestData('reg-step-two-next').click();

      cy.getTestData('reg-step-two-city').should('match', ':invalid');
      cy.getTestData('reg-step-three').should('not.exist');
    });

    it('should keep the entered details when going back', () => {
      completeStepOne();

      cy.getTestData('reg-step-two').contains('button', 'Back').click();

      cy.getTestData('reg-step-one-name').should(
        'have.value',
        attendee.fullName
      );
      cy.getTestData('reg-step-one-email').should('have.value', attendee.email);
    });

    it('should send the entered details and confirm the registration', () => {
      cy.intercept('POST', REGISTER_API, { body: { success: true } }).as(
        'register'
      );

      submitRegistration();

      cy.wait('@register').its('request.body').should('deep.equal', attendee);
      cy.get(submitted)
        .should('contain', 'Registration submitted successfully')
        .find('a')
        .should('have.attr', 'href', '/');
    });

    it('should block the form while the registration is being sent', () => {
      cy.intercept('POST', REGISTER_API, {
        delay: 1000,
        body: { success: true },
      }).as('register');

      submitRegistration();

      cy.getTestData('reg-step-four-next')
        .should('be.disabled')
        .and('contain', 'Submitting...');
      cy.get('form[aria-busy="true"]').should('exist');

      cy.wait('@register');
      cy.get(submitted).should('be.visible');
    });

    [
      {
        scenario: 'the message sent by the server',
        response: {
          statusCode: 500,
          body: {
            error: 'Failed to store registration. Please try again later.',
          },
        },
        message: 'Failed to store registration. Please try again later.',
      },
      {
        scenario: 'the status code when the server sends no message',
        response: { statusCode: 502, body: '' },
        message: 'Submission failed (502)',
      },
    ].forEach(({ scenario, response, message }) => {
      it(`should show ${scenario} when the registration fails`, () => {
        cy.intercept('POST', REGISTER_API, response).as('register');

        submitRegistration();

        cy.wait('@register');
        cy.get(submitError).should('have.text', message);
        cy.getTestData('reg-step-four-next')
          .should('be.enabled')
          .and('contain', 'Submit');
      });
    });

    it('should show an error when the request cannot be sent', () => {
      cy.intercept('POST', REGISTER_API, { forceNetworkError: true }).as(
        'register'
      );

      submitRegistration();

      cy.get(submitError).should('not.be.empty');
      cy.getTestData('reg-step-four-next').should('be.enabled');
    });
  });
});
