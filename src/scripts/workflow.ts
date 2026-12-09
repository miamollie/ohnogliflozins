import type { Flow } from '../data/flows.js';

function renderFlow<StateName extends string>(root: Element | null, flow: Flow<StateName>): void {
  if (!root) return;

  let state = flow.initial;

  function reset() {
    state = flow.initial;
    render();
  }

  function render() {
    const step = flow.states[state];

    if (!step) {
      root.innerHTML = '<p>Unknown workflow state.</p>';
      return;
    }

    if (step.final) {
      root.innerHTML = `
        <article class="flow-card">
          <h2>${step.title}</h2>
          <div class="result"><p>${step.detail}</p></div>
          <div class="actions single"><button type="button" data-reset>Start again</button></div>
        </article>
      `;
      root.querySelector<HTMLButtonElement>('[data-reset]')?.addEventListener('click', reset);
      return;
    }

    if ('next' in step) {
      root.innerHTML = `
        <article class="flow-card">
          <h2>${step.question}</h2>
          ${step.detail ? `<p class="detail">${step.detail}</p>` : ''}
          <div class="actions single"><button type="button" data-next>Next</button></div>
        </article>
      `;
      root.querySelector<HTMLButtonElement>('[data-next]')?.addEventListener('click', () => {
        state = step.next;
        render();
      });
      return;
    }

    root.innerHTML = `
      <article class="flow-card">
        <h2>${step.question}</h2>
        ${step.detail ? `<p class="detail">${step.detail}</p>` : ''}
        <div class="actions">
          <button type="button" data-answer="yes">${step.yesLabel || 'Yes'}</button>
          <button type="button" class="secondary" data-answer="no">${step.noLabel || 'No'}</button>
        </div>
      </article>
    `;

    root.querySelector<HTMLButtonElement>('[data-answer="yes"]')?.addEventListener('click', () => {
      state = step.yes;
      render();
    });
    root.querySelector<HTMLButtonElement>('[data-answer="no"]')?.addEventListener('click', () => {
      state = step.no;
      render();
    });
  }

  render();
}

export { renderFlow };
