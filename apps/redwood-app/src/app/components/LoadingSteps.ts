import { LitElement, html, css } from 'lit';
import { customElement, property, query } from 'lit/decorators.js';
import gsap from 'gsap';

@customElement('loading-steps')
export class LoadingSteps extends LitElement {
  static styles = css`
    :host {
      display: block;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .step-container {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 20px;
    }
    .step {
      opacity: 0.3;
      transform: translateX(-10px);
      padding: 10px 15px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .step.active {
      background: rgba(255, 255, 255, 0.1);
      border-color: rgba(255, 255, 255, 0.3);
    }
    .step.completed {
      opacity: 0.7;
    }
    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255,255,255,0.2);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    @keyframes spin { 
      to { transform: rotate(360deg); } 
    }
  `;

  @property({ type: Array }) steps: string[] = [];
  @property({ type: Number }) currentStep: number = 0;

  @query('.step-container') stepContainer!: HTMLElement;

  updated(changedProperties: Map<string, any>) {
    if (changedProperties.has('currentStep') || changedProperties.has('steps')) {
      this.animateStep();
    }
  }

  animateStep() {
    if (!this.shadowRoot) return;
    const stepElements = this.shadowRoot.querySelectorAll('.step');
    
    stepElements.forEach((el, index) => {
      if (index === this.currentStep) {
        gsap.to(el, {
          opacity: 1,
          x: 0,
          duration: 0.5,
          ease: "power2.out",
        });
      } else if (index < this.currentStep) {
        gsap.to(el, {
          opacity: 0.7,
          x: 0,
          duration: 0.3,
        });
      } else {
        gsap.to(el, {
          opacity: 0.3,
          x: -10,
          duration: 0.3,
        });
      }
    });
  }

  render() {
    return html`
      <div class="step-container">
        ${this.steps.map((step, index) => html`
          <div class="step ${index === this.currentStep ? 'active' : ''} ${index < this.currentStep ? 'completed' : ''}">
            ${index === this.currentStep ? html`<div class="spinner"></div>` : 
              index < this.currentStep ? html`<span>✓</span>` : html`<span>○</span>`}
            <span>${step}</span>
          </div>
        `)}
      </div>
    `;
  }
}

// Ensure TypeScript knows about this custom element for React usage
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'loading-steps': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement> & {
        steps?: string; // We'll pass it as JSON string from React
        'current-step'?: string;
      }, HTMLElement>;
    }
  }
}
