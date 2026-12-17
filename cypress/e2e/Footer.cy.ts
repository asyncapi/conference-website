const externalLinks = [
  {
    name: 'Code of Conduct',
    dataTest: 'code-of-conduct',
    href: 'https://github.com/asyncapi/community/blob/master/CODE_OF_CONDUCT.md',
  },
  {
    name: 'Github',
    dataTest: 'footer-Github',
    href: 'https://github.com/asyncapi',
  },
  {
    name: 'Linkedin',
    dataTest: 'footer-Linkedin',
    href: 'https://www.linkedin.com/company/asyncapi',
  },
  {
    name: 'Twitter(X)',
    dataTest: 'footer-Twitter(X)',
    href: 'https://x.com/asyncapispec',
  },
  {
    name: 'YouTube',
    dataTest: 'footer-youtube',
    href: 'https://www.youtube.com/asyncapi',
  },
];

describe('Footer links', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('Footer Should be visible', () => {
    cy.getTestData('footer').should('be.visible');
  });

  it('Footer Should contain Code of Conduct', () => {
    cy.getTestData('footer').contains('Code of Conduct');
  });

  // The links are checked by their attributes. Following them would make the
  // result depend on third-party sites answering the CI runner.
  externalLinks.forEach((link) => {
    it(`${link.name} should link to the correct page in a new tab`, () => {
      cy.getTestData(link.dataTest)
        .should('have.attr', 'href', link.href)
        .and('have.attr', 'target', '_blank')
        .and('have.attr', 'rel', 'noreferrer');
    });
  });

  it('Should Contain AsyncAPI Conference Logo', () => {
    cy.getTestData('footer-asyncAPI-logo').should('be.visible');
  });

  describe('Social Media Icons', () => {
    beforeEach(() => {
      cy.visit('/');
    });

    it('Should display social media icons', () => {
      cy.getTestData('social-wrapper').should('exist');
      cy.getTestData('footer-icon-linkedin').should('exist');
      cy.getTestData('footer-icon-github').should('exist');
      cy.getTestData('footer-icon-twitter').should('exist');
      cy.getTestData('footer-icon-youtube').should('exist');
    });

    const socialPlatforms = [
      { dataTest: 'footer-tooltip-linkedin', name: 'LinkedIn' },
      { dataTest: 'footer-tooltip-github', name: 'GitHub' },
      { dataTest: 'footer-tooltip-twitter', name: 'Twitter' },
      { dataTest: 'footer-tooltip-youtube', name: 'YouTube' },
    ];

    socialPlatforms.forEach((platform) => {
      it(`Should display tooltip when hovering over ${platform.name} icon`, () => {
        cy.getTestData(platform.dataTest)
          .invoke('css', 'opacity', '1')
          .invoke('css', 'pointer-events', 'auto');
        cy.getTestData(platform.dataTest).should('be.visible');
        cy.getTestData(platform.dataTest).should('contain', platform.name);
      });
    });
  });
});
