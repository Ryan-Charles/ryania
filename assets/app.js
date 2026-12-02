/* ryania.fr — parcours des scénarios, activité n8n et prise de contact */
(() => {
  'use strict';

  const english = document.documentElement.lang === 'en';

  for (const workflow of document.querySelectorAll('[data-workflow]')) {
    const list = workflow.querySelector('.workflow-steps');
    const steps = Array.from(list.children);
    const controls = workflow.querySelector('.workflow-controls');
    const previous = workflow.querySelector('[data-step="previous"]');
    const next = workflow.querySelector('[data-step="next"]');
    let active = 0;
    let tracked = false;

    function showStep() {
      steps.forEach((step, index) => { step.hidden = index !== active; });
      previous.disabled = active === 0;
      next.disabled = active === steps.length - 1;
    }

    function navigate(direction) {
      if (!tracked) {
        window.umami?.track('scenario-exploration', { scenario: workflow.closest('article').id });
        tracked = true;
      }
      active += direction;
      showStep();
      if (previous.disabled) next.focus();
      if (next.disabled) previous.focus();
    }

    previous.addEventListener('click', () => navigate(-1));
    next.addEventListener('click', () => navigate(1));
    list.setAttribute('aria-live', 'polite');
    list.setAttribute('aria-atomic', 'true');
    workflow.dataset.ready = '';
    showStep();
    controls.hidden = false;
  }

  const activity = document.querySelector('#activite details');
  const activityStatus = activity.querySelector('[data-activity-status]');
  const activityTable = activity.querySelector('.activity-scroll');
  const timezone = 'America/Martinique';
  const dateFormat = new Intl.DateTimeFormat(english ? 'en-GB' : 'fr-FR', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: timezone,
  });
  const statusLabels = english
    ? { actif: 'Active', veille: 'Standby', pause: 'Paused' }
    : { actif: 'En service', veille: 'En veille', pause: 'En pause' };
  const roleLabels = {
    'Service client': 'Customer support',
    'Recherche commandes': 'Order lookup',
    'Éditorial SEO': 'SEO content',
    'Posts LinkedIn': 'LinkedIn posts',
    'Carrousels Instagram': 'Instagram carousels',
    'Préparation Instagram': 'Instagram preparation',
    'Publication Facebook': 'Facebook publishing',
  };

  function dateLabel(raw) {
    const date = new Date(raw);
    return raw && Number.isFinite(date.getTime()) ? dateFormat.format(date) : '—';
  }

  async function loadActivity() {
    if (!activity.open || !activityTable.hidden) return;
    activity.removeEventListener('toggle', loadActivity);
    try {
      const response = await fetch('/data/agents.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error('Agent activity unavailable');
      const data = await response.json();
      const rows = document.createDocumentFragment();
      for (const agent of data.agents) {
        const row = document.createElement('tr');
        const name = document.createElement('th');
        const role = document.createElement('small');
        name.scope = 'row';
        name.textContent = agent.nom;
        role.textContent = (english && roleLabels[agent.role]) || agent.role;
        name.append(role);
        row.append(name);
        const values = [statusLabels[agent.statut] ?? '—', dateLabel(agent.dernier_run), Number.isFinite(agent.runs_7j) ? agent.runs_7j : '—'];
        for (const value of values) {
          const cell = document.createElement('td');
          cell.textContent = value;
          row.append(cell);
        }
        rows.append(row);
      }
      activityTable.querySelector('tbody').replaceChildren(rows);
      activityStatus.textContent = (english ? 'Updated ' : 'Mis à jour le ') + dateLabel(data.maj) + (english ? ' (Martinique time)' : ' (heure de Martinique)');
      activityTable.hidden = false;
    } catch (error) {
      activityStatus.textContent = english ? 'Activity is temporarily unavailable.' : 'L’activité est momentanément indisponible.';
      activity.addEventListener('toggle', loadActivity);
    }
  }

  activity.addEventListener('toggle', loadActivity);

  const dialog = document.getElementById('rappel');
  for (const button of document.querySelectorAll('[data-rappel]')) {
    button.addEventListener('click', () => {
      dialog.showModal();
      dialog.querySelector('input[autocomplete="given-name"]').focus();
    });
  }
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  document.getElementById('yr').textContent = new Date().getFullYear();
})();
