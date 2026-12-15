import React from 'react';
import ReactSlider from '../../components/Slider/slider';

const renderSlides = (count: number) =>
  Array.from({ length: count }, (_, idx) => (
    <div key={idx} style={{ width: '240px', height: '120px' }}>
      <button type="button">Venue {idx + 1}</button>
    </div>
  ));

describe('ReactSlider', () => {
  beforeEach(() => {
    cy.viewport(1280, 720);
  });

  it('pauses sliding immediately on hover and resumes on mouse leave', () => {
    cy.mount(<ReactSlider>{renderSlides(6)}</ReactSlider>);

    cy.getTestData('venue-slider')
      .find('.slick-track')
      .should('exist')
      .then(($track) => {
        const track = $track[0] as HTMLElement;
        const initialTransform = window.getComputedStyle(track).transform;

        cy.wait(250);
        cy.wrap(track).should(($el) => {
          const movingTransform = window.getComputedStyle($el[0]).transform;
          expect(movingTransform).to.not.equal(initialTransform);
        });

        cy.getTestData('venue-slider').trigger('mouseover');
        cy.getTestData('venue-slider').should(
          'have.attr',
          'data-paused',
          'true'
        );

        cy.wrap(track).then(($el) => {
          const pausedTransform = window.getComputedStyle($el[0]).transform;
          expect(window.getComputedStyle($el[0]).transitionDuration).to.equal(
            '0s'
          );

          cy.wait(300);
          cy.wrap($el[0]).should(($pausedEl) => {
            expect(window.getComputedStyle($pausedEl[0]).transform).to.equal(
              pausedTransform
            );
          });

          cy.getTestData('venue-slider').trigger('mouseout');
          cy.getTestData('venue-slider').should('not.have.attr', 'data-paused');

          cy.wait(300);
          cy.wrap($el[0]).should(($movedEl) => {
            const resumedTransform = window.getComputedStyle(
              $movedEl[0]
            ).transform;
            expect(resumedTransform).to.not.equal('none');
            expect(resumedTransform).to.not.equal(pausedTransform);
          });
        });
      });
  });

  it('pauses sliding on focus within the carousel and resumes on blur', () => {
    cy.mount(<ReactSlider>{renderSlides(6)}</ReactSlider>);

    cy.getTestData('venue-slider').find('button').first().focus();
    cy.getTestData('venue-slider').should('have.attr', 'data-paused', 'true');

    cy.getTestData('venue-slider')
      .find('.slick-track')
      .then(($track) => {
        const track = $track[0] as HTMLElement;
        const focusedTransform = window.getComputedStyle(track).transform;

        cy.wait(250);
        expect(window.getComputedStyle(track).transform).to.equal(
          focusedTransform
        );

        cy.getTestData('venue-slider').find('button').first().blur();
        cy.getTestData('venue-slider').should('not.have.attr', 'data-paused');

        cy.wait(300);
        cy.wrap(track).should(($movedEl) => {
          const resumedTransform = window.getComputedStyle(
            $movedEl[0]
          ).transform;
          expect(resumedTransform).to.not.equal('none');
          expect(resumedTransform).to.not.equal(focusedTransform);
        });
      });
  });

  it('renders a static flex container when four or fewer slides are provided on desktop', () => {
    cy.mount(<ReactSlider>{renderSlides(4)}</ReactSlider>);

    cy.getTestData('venue-slider').should('not.exist');
    cy.contains('button', 'Venue 1').should('be.visible');
  });
});
