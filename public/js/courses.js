/**
 * Un Dîner Presque Parfait — Shared Grocery List Logic
 */
(() => {
  let state = {
    teams: [],
    aisles: [],
    items: []
  };

  let activeTab = 'common'; // 'common' | 'team1' | 'team2' | 'team3'
  let manualAisleSelected = false;
  let manualCommonAisleSelected = false;
  let draggedItemId = null;

  // DOM elements
  const tabsBar = document.getElementById('tabs-bar');
  const viewCommon = document.getElementById('view-common');
  const viewTeam = document.getElementById('view-team');

  const commonAddForm = document.getElementById('common-add-form');
  const commonItemName = document.getElementById('common-item-name');
  const commonItemQty = document.getElementById('common-item-qty');
  const commonItemAisle = document.getElementById('common-item-aisle');
  const commonItemTeam = document.getElementById('common-item-team');

  const progressLabel = document.getElementById('courses-progress-label');
  const progressFill = document.getElementById('courses-progress-fill');
  const filterTeamSelect = document.getElementById('filter-team-select');
  const toggleHideChecked = document.getElementById('toggle-hide-checked');
  const btnCopyCommon = document.getElementById('btn-copy-common');
  const btnUncheckAll = document.getElementById('btn-uncheck-all');
  const commonAislesContainer = document.getElementById('common-aisles-container');

  // Team view elements
  const teamBannerSubtitle = document.getElementById('team-banner-subtitle');
  const teamBannerTitle = document.getElementById('team-banner-title');
  const teamBannerMembers = document.getElementById('team-banner-members');
  const addItemForm = document.getElementById('add-item-form');
  const itemNameInput = document.getElementById('item-name-input');
  const itemQtyInput = document.getElementById('item-qty-input');
  const itemAisleSelect = document.getElementById('item-aisle-select');
  const itemNoteInput = document.getElementById('item-note-input');
  const teamItemsSummary = document.getElementById('team-items-summary');
  const teamItemsContainer = document.getElementById('team-items-container');

  // Bulk paste elements
  const btnToggleBulk = document.getElementById('btn-toggle-bulk-courses');
  const bulkBox = document.getElementById('bulk-courses-box');
  const bulkTextarea = document.getElementById('bulk-courses-textarea');
  const btnConfirmBulk = document.getElementById('btn-confirm-bulk-courses');
  const btnCancelBulk = document.getElementById('btn-cancel-bulk-courses');

  // Duplicate modal elements
  const duplicateModal = document.getElementById('duplicate-modal');
  const dupModalDesc = document.getElementById('dup-modal-desc');
  const dupPreviewBox = document.getElementById('dup-preview-box');
  const btnDupMerge = document.getElementById('btn-dup-merge');
  const btnDupKeepOne = document.getElementById('btn-dup-keep-one');
  const btnDupAddSeparate = document.getElementById('btn-dup-add-separate');

  // Delete modal elements
  const deleteModal = document.getElementById('delete-modal');
  const delModalDesc = document.getElementById('del-modal-desc');
  const btnDelCancel = document.getElementById('btn-del-cancel');
  const btnDelConfirm = document.getElementById('btn-del-confirm');

  // Keyword dictionary for automatic French aisle detection
  const AISLE_KEYWORDS = {
    fruits_legumes: [
      'pomme', 'poire', 'banane', 'citron', 'orange', 'fraise', 'framboise', 'mangue', 'avocat',
      'tomate', 'carotte', 'oignon', 'ail', 'echalote', 'échalote', 'patate', 'pomme de terre',
      'salade', 'roquette', 'mache', 'mâche', 'epinard', 'épinard', 'courgette', 'aubergine',
      'poivron', 'champignon', 'brocoli', 'chou', 'poireau', 'celeri', 'céleri', 'radis',
      'concombre', 'persil', 'coriandre', 'basilic', 'ciboulette', 'menthe', 'thym', 'romarin',
      'fruit', 'legume', 'légume', 'herbe', 'gingembre', 'courge', 'potimarron', 'butternut',
      'endive', 'haricot vert', 'asperge', 'raisin', 'clémentine', 'mandarine', 'kiwi', 'grenade'
    ],
    boucherie: [
      'poulet', 'boeuf', 'bœuf', 'steak', 'entrecote', 'entrecôte', 'bavette', 'porc', 'veau',
      'agneau', 'canard', 'magret', 'foie gras', 'dinde', 'chapon', 'jambon', 'lardon', 'bacon',
      'saucisse', 'chipolata', 'merguez', 'chorizo', 'saucisson', 'pate', 'pâté', 'terrine',
      'rôti', 'roti', 'viande', 'escalope', 'cuisse', 'aiguillette', 'carpaccio', 'boudin', 'rillettes'
    ],
    poissonnerie: [
      'saumon', 'thon', 'cabillaud', 'colin', 'dorade', 'daurade', 'bar', 'loup', 'truite',
      'crevette', 'gambas', 'saint-jacques', 'st jacques', 'noix de saint', 'huitre', 'huître',
      'moule', 'calamar', 'poulpe', 'crabe', 'homard', 'langoustine', 'poisson', 'tarama',
      'oeuf de lump', 'œuf de lump', 'caviar', 'sardine', 'maquereau', 'anchois', 'bulot', 'bigorneau'
    ],
    cremerie: [
      'lait', 'beurre', 'creme', 'crème', 'mascarpone', 'ricotta', 'mozzarella', 'burrata',
      'parmesan', 'comte', 'comté', 'gruyere', 'gruyère', 'emmental', 'chevre', 'chèvre',
      'roquefort', 'brie', 'camembert', 'reblochon', 'raclette', 'fromage', 'yaourt', 'oeuf',
      'œuf', 'oeufs', 'œufs', 'chantilly', 'fromage blanc', 'faisselle', 'feta', 'fêta', 'cheddar'
    ],
    boulangerie: [
      'pain', 'baguette', 'brioche', 'croissant', 'pain de mie', 'blinis', 'toast', 'bun',
      'pate feuilletee', 'pâte feuilletée', 'pate brisee', 'pâte brisée', 'pate sablee', 'pâte sablée',
      'gateau', 'gâteau', 'tarte', 'buche', 'bûche', 'galette', 'macaron', 'viennoiserie', 'focaccia'
    ],
    epicerie_salee: [
      'pates', 'pâtes', 'riz', 'semoule', 'quinoa', 'lentille', 'pois chiche', 'farine', 'maizena',
      'huile', 'vinaigre', 'sel', 'poivre', 'epice', 'épice', 'curry', 'paprika', 'cumin', 'muscade',
      'moutarde', 'mayonnaise', 'ketchup', 'sauce soja', 'bouillon', 'conserve', 'olive', 'cornichon',
      'capre', 'câpre', 'chips', 'noix', 'noisette', 'amande', 'pistache', 'cajou', 'biscuit apéro',
      'apero', 'apéro', 'crackers', 'pesto', 'concentre de tomate', 'sauce tomate', 'miel', 'chapelure'
    ],
    epicerie_sucree: [
      'sucre', 'chocolat', 'cacao', 'nutella', 'confiture', 'cafe', 'café', 'the', 'thé', 'tisane',
      'infusion', 'biscuit', 'speculoos', 'spéculoos', 'boudoir', 'vanille', 'levure', 'pepites',
      'pépites', 'caramel', 'sirop', 'cereales', 'céréales', 'compote', 'praline', 'praliné', 'bonbon'
    ],
    surgeles: [
      'surgele', 'surgelé', 'glace', 'sorbet', 'frite', 'petits pois', 'picard', 'glacon', 'glaçon'
    ],
    boissons: [
      'eau', 'coca', 'soda', 'jus', 'limonade', 'tonic', 'schweppes', 'perrier', 'badoit',
      'vin', 'champagne', 'prosecco', 'cremant', 'crémant', 'biere', 'bière', 'cidre', 'rhum',
      'vodka', 'gin', 'whisky', 'ricard', 'pastis', 'aperol', 'spritz', 'liqueur', 'bouteille', 'alcool'
    ],
    divers: [
      'sopalin', 'essuie-tout', 'papier toilette', 'pq', 'serviette', 'nappe', 'sac poubelle',
      'aluminium', 'film alimentaire', 'papier cuisson', 'sulfuris', 'eponge', 'éponge',
      'liquide vaisselle', 'lave-vaisselle', 'bougie', 'charbon', 'allumette'
    ]
  };

  function normalizeText(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function detectAisle(name) {
    const clean = normalizeText(name);
    if (!clean) return 'divers';
    for (const [aisleId, keywords] of Object.entries(AISLE_KEYWORDS)) {
      for (const kw of keywords) {
        const cleanKw = normalizeText(kw);
        if (clean.includes(cleanKw)) {
          return aisleId;
        }
      }
    }
    return 'divers';
  }

  async function loadCourses() {
    try {
      const res = await fetch('/api/courses');
      if (!res.ok) throw new Error('Erreur de chargement');
      state = await res.json();
      populateAisleSelect();
      renderAll();
    } catch (err) {
      showToast(err.message || 'Impossible de charger les courses.');
    }
  }

  function populateAisleSelect() {
    [itemAisleSelect, commonItemAisle].forEach(selectEl => {
      if (!selectEl || selectEl.options.length > 0) return;
      state.aisles.forEach(a => {
        const opt = document.createElement('option');
        opt.value = a.id;
        opt.textContent = a.label;
        selectEl.appendChild(opt);
      });
    });
  }

  function renderAll() {
    updateTabCounts();
    if (activeTab === 'common') {
      viewCommon.style.display = 'block';
      viewTeam.style.display = 'none';
      renderCommonView();
    } else {
      viewCommon.style.display = 'none';
      viewTeam.style.display = 'block';
      renderTeamView(activeTab);
    }
  }

  function updateTabCounts() {
    const total = state.items.length;
    document.getElementById('tab-count-common').textContent = `${total} article${total > 1 ? 's' : ''}`;
    ['team1', 'team2', 'team3'].forEach(tid => {
      const count = state.items.filter(i => i.teamId === tid).length;
      const el = document.getElementById(`tab-count-${tid}`);
      if (el) el.textContent = `${count} article${count > 1 ? 's' : ''}`;
    });
  }

  function getTeamById(teamId) {
    if (teamId === 'common') {
      return { id: 'common', name: '🤝 Commun', members: [] };
    }
    return state.teams.find(t => t.id === teamId) || { id: teamId, name: teamId, members: [] };
  }

  function renderCommonView() {
    const filterTeam = filterTeamSelect.value;
    const hideChecked = toggleHideChecked.checked;

    const totalAll = state.items.length;
    const checkedAll = state.items.filter(i => i.checked).length;
    const pct = totalAll > 0 ? Math.round((checkedAll / totalAll) * 100) : 0;

    progressLabel.textContent = `${checkedAll} / ${totalAll} dans le caddie (${pct}%)`;
    progressFill.style.width = `${pct}%`;

    const visibleItems = state.items.filter(item => {
      if (filterTeam !== 'all' && item.teamId !== filterTeam) return false;
      if (hideChecked && item.checked) return false;
      return true;
    });

    commonAislesContainer.innerHTML = '';

    if (visibleItems.length === 0) {
      commonAislesContainer.innerHTML = `
        <div class="empty-state">
          <div style="font-size: 2.5rem; margin-bottom: 0.5rem;">🛒</div>
          <p style="font-weight: 600; color: #fff; margin-bottom: 0.25rem;">Aucun article à afficher</p>
          <p style="font-size: 0.88rem;">Sélectionnez une équipe ci-dessus pour commencer à ajouter des courses !</p>
        </div>
      `;
      return;
    }

    state.aisles.forEach(aisle => {
      const aisleItems = visibleItems
        .filter(i => i.aisle === aisle.id)
        .sort((a, b) => {
          if (a.checked !== b.checked) return a.checked ? 1 : -1;
          return a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' });
        });

      const group = document.createElement('div');
      group.className = `aisle-group ${aisleItems.length === 0 ? 'is-empty' : ''}`;
      group.dataset.aisleId = aisle.id;

      const header = document.createElement('div');
      header.className = 'aisle-header';
      header.innerHTML = `
        <span>${escapeHtml(aisle.label)}</span>
        <span class="aisle-count">${aisleItems.length}</span>
      `;
      group.appendChild(header);

      if (aisleItems.length === 0) {
        const hint = document.createElement('div');
        hint.className = 'aisle-drop-hint';
        hint.textContent = 'Déposer ici pour déplacer dans ce rayon';
        group.appendChild(hint);
      } else {
        aisleItems.forEach(item => {
          group.appendChild(createGroceryRow(item, true));
        });
      }

      attachAisleDropEvents(group, aisle.id);
      commonAislesContainer.appendChild(group);
    });
  }

  function renderTeamView(teamId) {
    const team = getTeamById(teamId);
    teamBannerSubtitle.textContent = team.subtitle || '';
    teamBannerTitle.textContent = team.name || '';
    teamBannerMembers.innerHTML = (team.members || [])
      .map(m => `<span class="member-chip">★ ${escapeHtml(m)}</span>`)
      .join('');

    const teamItems = state.items.filter(i => i.teamId === teamId);
    teamItemsSummary.textContent = `${teamItems.length} article${teamItems.length > 1 ? 's' : ''}`;

    teamItemsContainer.innerHTML = '';
    if (teamItems.length === 0) {
      teamItemsContainer.innerHTML = `
        <div class="empty-state" style="padding: 1.75rem 1rem; border: 1px dashed rgba(255,255,255,0.1); border-radius: var(--radius-md);">
          <p style="font-size: 0.9rem;">Votre équipe n'a encore rien ajouté. Utilisez le formulaire ci-dessus !</p>
        </div>
      `;
      return;
    }

    state.aisles.forEach(aisle => {
      const aisleItems = teamItems
        .filter(i => i.aisle === aisle.id)
        .sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));

      const group = document.createElement('div');
      group.className = `aisle-group ${aisleItems.length === 0 ? 'is-empty' : ''}`;
      group.dataset.aisleId = aisle.id;

      const header = document.createElement('div');
      header.className = 'aisle-header';
      header.innerHTML = `
        <span>${escapeHtml(aisle.label)}</span>
        <span class="aisle-count">${aisleItems.length}</span>
      `;
      group.appendChild(header);

      if (aisleItems.length === 0) {
        const hint = document.createElement('div');
        hint.className = 'aisle-drop-hint';
        hint.textContent = 'Déposer ici pour déplacer dans ce rayon';
        group.appendChild(hint);
      } else {
        aisleItems.forEach(item => {
          group.appendChild(createGroceryRow(item, false));
        });
      }

      attachAisleDropEvents(group, aisle.id);
      teamItemsContainer.appendChild(group);
    });
  }

  function attachAisleDropEvents(group, aisleId) {
    group.addEventListener('dragover', (e) => {
      if (!draggedItemId) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      group.classList.add('drag-over');
    });

    group.addEventListener('dragenter', (e) => {
      if (!draggedItemId) return;
      e.preventDefault();
      group.classList.add('drag-over');
    });

    group.addEventListener('dragleave', (e) => {
      if (!group.contains(e.relatedTarget)) {
        group.classList.remove('drag-over');
      }
    });

    group.addEventListener('drop', (e) => {
      e.preventDefault();
      group.classList.remove('drag-over');
      const itemId = e.dataTransfer.getData('text/plain') || draggedItemId;
      endDragVisuals();
      if (itemId) {
        moveItemToAisle(itemId, aisleId);
      }
    });
  }

  function endDragVisuals() {
    draggedItemId = null;
    document.body.classList.remove('is-dragging-grocery');
    document.querySelectorAll('.grocery-row.is-dragging').forEach(el => el.classList.remove('is-dragging'));
    document.querySelectorAll('.aisle-group.drag-over').forEach(el => el.classList.remove('drag-over'));
  }

  async function moveItemToAisle(itemId, targetAisleId) {
    const item = state.items.find(i => i.id === itemId);
    if (!item || item.aisle === targetAisleId) return;

    const prevAisle = item.aisle;
    item.aisle = targetAisleId;
    renderAll();

    const aisleObj = state.aisles.find(a => a.id === targetAisleId);
    const aisleLabel = aisleObj ? aisleObj.label : targetAisleId;

    try {
      const res = await fetch(`/api/courses/items/${itemId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aisle: targetAisleId })
      });
      if (!res.ok) throw new Error();
      showToast(`📦 "${item.name}" déplacé dans ${aisleLabel}`);
    } catch {
      item.aisle = prevAisle;
      renderAll();
      showToast('Erreur lors du déplacement.');
    }
  }

  function createGroceryRow(item, showTeamBadge) {
    const row = document.createElement('div');
    row.className = `grocery-row ${item.checked ? 'is-checked' : ''}`;
    row.draggable = true;
    row.dataset.itemId = item.id;

    const team = getTeamById(item.teamId);

    row.innerHTML = `
      <span class="drag-handle" title="Glisser pour changer de rayon">⋮⋮</span>
      <button type="button" class="check-btn ${item.checked ? 'checked' : ''}" title="${item.checked ? 'Décocher' : 'Marquer comme acheté'}">
        ${item.checked ? '✓' : ''}
      </button>
      <div class="item-main">
        <div class="item-title-line">
          <span class="item-name">${escapeHtml(item.name)}</span>
          ${item.quantity ? `<span class="item-qty">${escapeHtml(item.quantity)}</span>` : ''}
        </div>
        ${item.note ? `<div class="item-note">${escapeHtml(item.note)}</div>` : ''}
      </div>
      ${showTeamBadge ? `<span class="team-badge ${escapeHtml(item.teamId)}">${escapeHtml(team.name)}</span>` : ''}
      <button type="button" class="btn-icon-del" title="Supprimer cet article">&times;</button>
    `;

    row.querySelector('.check-btn').addEventListener('click', () => toggleItemChecked(item));
    row.querySelector('.btn-icon-del').addEventListener('click', () => confirmDeleteItem(item));

    // Desktop HTML5 Drag & Drop
    row.addEventListener('dragstart', (e) => {
      draggedItemId = item.id;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', item.id);
      requestAnimationFrame(() => {
        row.classList.add('is-dragging');
        document.body.classList.add('is-dragging-grocery');
      });
    });

    row.addEventListener('dragend', () => {
      endDragVisuals();
    });

    // Mobile Touch Drag & Drop on handle
    const handle = row.querySelector('.drag-handle');
    let touchTargetAisle = null;

    handle.addEventListener('touchstart', (e) => {
      draggedItemId = item.id;
      touchTargetAisle = null;
      row.classList.add('is-dragging');
      document.body.classList.add('is-dragging-grocery');
    }, { passive: true });

    handle.addEventListener('touchmove', (e) => {
      if (!draggedItemId) return;
      e.preventDefault();
      const touch = e.touches[0];
      const elUnder = document.elementFromPoint(touch.clientX, touch.clientY);
      const group = elUnder ? elUnder.closest('.aisle-group') : null;

      document.querySelectorAll('.aisle-group.drag-over').forEach(g => g.classList.remove('drag-over'));
      if (group && group.dataset.aisleId) {
        group.classList.add('drag-over');
        touchTargetAisle = group.dataset.aisleId;
      } else {
        touchTargetAisle = null;
      }
    }, { passive: false });

    handle.addEventListener('touchend', () => {
      const target = touchTargetAisle;
      const itemId = draggedItemId;
      endDragVisuals();
      touchTargetAisle = null;
      if (itemId && target) {
        moveItemToAisle(itemId, target);
      }
    });

    return row;
  }

  function confirmDeleteItem(item) {
    const qtyText = item.quantity ? ` (${escapeHtml(item.quantity)})` : '';
    delModalDesc.innerHTML = `Voulez-vous vraiment supprimer <strong style="color: #fff;">${escapeHtml(item.name)}${qtyText}</strong> de la liste ?`;

    btnDelCancel.onclick = () => {
      deleteModal.classList.remove('active');
    };

    btnDelConfirm.onclick = () => {
      deleteModal.classList.remove('active');
      deleteItem(item.id);
    };

    deleteModal.classList.add('active');
  }

  async function toggleItemChecked(item) {
    const nextVal = !item.checked;
    item.checked = nextVal;
    renderAll();

    try {
      const res = await fetch(`/api/courses/items/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checked: nextVal })
      });
      if (!res.ok) throw new Error();
    } catch {
      item.checked = !nextVal;
      renderAll();
      showToast('Erreur de synchronisation.');
    }
  }

  async function deleteItem(itemId) {
    const prev = [...state.items];
    state.items = state.items.filter(i => i.id !== itemId);
    renderAll();

    try {
      const res = await fetch(`/api/courses/items/${itemId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
    } catch {
      state.items = prev;
      renderAll();
      showToast('Impossible de supprimer cet article.');
    }
  }

  // Tab switching
  tabsBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    activeTab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderAll();
  });

  // Auto-detect aisle while typing product name
  itemNameInput.addEventListener('input', () => {
    if (!manualAisleSelected) {
      itemAisleSelect.value = detectAisle(itemNameInput.value);
    }
  });

  itemAisleSelect.addEventListener('change', () => {
    manualAisleSelected = true;
  });

  // Auto-detect aisle for common add form
  commonItemName.addEventListener('input', () => {
    if (!manualCommonAisleSelected) {
      commonItemAisle.value = detectAisle(commonItemName.value);
    }
  });

  commonItemAisle.addEventListener('change', () => {
    manualCommonAisleSelected = true;
  });

  function parseQty(q) {
    const clean = (q || '').trim();
    if (!clean) return null;
    const match = clean.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
    if (!match) return null;
    return {
      num: parseFloat(match[1].replace(',', '.')),
      unit: match[2].trim()
    };
  }

  function mergeQuantities(q1, q2) {
    const a = (q1 || '').trim();
    const b = (q2 || '').trim();
    if (!a && !b) return '2';
    if (!a) return b;
    if (!b) return a;

    const p1 = parseQty(a);
    const p2 = parseQty(b);
    if (p1 && p2) {
      const u1 = normalizeText(p1.unit).replace(/s$/, '');
      const u2 = normalizeText(p2.unit).replace(/s$/, '');
      if (u1 === u2) {
        const sum = Math.round((p1.num + p2.num) * 100) / 100;
        const unit = p1.unit || p2.unit;
        return unit ? `${sum} ${unit}` : `${sum}`;
      }
    }
    return `${a} + ${b}`;
  }

  async function postSingleItem(payload, onClear) {
    try {
      const res = await fetch('/api/courses/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur lors de l'ajout");

      state.items.push(...data.items);
      onClear();
      renderAll();
      showToast(`✅ "${payload.name}" ajouté !`);
    } catch (err) {
      showToast(err.message);
    }
  }

  function submitWithDuplicateCheck(payload, onClear) {
    const normNew = normalizeText(payload.name);
    const existing = state.items.find(i => normalizeText(i.name) === normNew);

    if (!existing) {
      return postSingleItem(payload, onClear);
    }

    const existingTeam = getTeamById(existing.teamId);
    const newTeam = getTeamById(payload.teamId);
    const mergedQty = mergeQuantities(existing.quantity, payload.quantity);

    dupModalDesc.innerHTML = `<strong>${escapeHtml(existing.name)}</strong> est déjà présent dans la liste.`;
    dupPreviewBox.innerHTML = `
      <div style="margin-bottom: 0.45rem;">
        <span style="color: var(--text-muted);">Déjà dans la liste :</span>
        <strong style="color: #fff;">${escapeHtml(existing.quantity || '1')}</strong>
        <span style="color: var(--text-secondary);">(${escapeHtml(existingTeam.name)})</span>
      </div>
      <div style="margin-bottom: 0.45rem;">
        <span style="color: var(--text-muted);">Nouvel ajout :</span>
        <strong style="color: #fff;">${escapeHtml(payload.quantity || '1')}</strong>
        <span style="color: var(--text-secondary);">(${escapeHtml(newTeam.name)})</span>
      </div>
      <div style="padding-top: 0.45rem; border-top: 1px solid rgba(255,255,255,0.08); color: var(--gold-300);">
        Si vous additionnez : <strong>${escapeHtml(mergedQty)}</strong>
      </div>
    `;

    btnDupMerge.onclick = async () => {
      duplicateModal.classList.remove('active');
      let mergedNote = existing.note || '';
      if (payload.note && !mergedNote.includes(payload.note)) {
        mergedNote = mergedNote ? `${mergedNote} • ${payload.note}` : payload.note;
      }
      if (existing.teamId !== payload.teamId) {
        const tag = `${newTeam.name}`;
        if (!mergedNote.includes(tag)) {
          mergedNote = mergedNote ? `${mergedNote} • + ${tag}` : `+ ${tag}`;
        }
      }

      try {
        const res = await fetch(`/api/courses/items/${existing.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            quantity: mergedQty,
            note: mergedNote,
            checked: false
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Erreur lors de la fusion');

        const idx = state.items.findIndex(i => i.id === existing.id);
        if (idx !== -1) state.items[idx] = data.item;
        onClear();
        renderAll();
        showToast(`➕ Quantité mise à jour : ${existing.name} (${mergedQty})`);
      } catch (err) {
        showToast(err.message);
      }
    };

    btnDupKeepOne.onclick = () => {
      duplicateModal.classList.remove('active');
      onClear();
      showToast(`👍 Un seul "${existing.name}" conservé.`);
    };

    btnDupAddSeparate.onclick = () => {
      duplicateModal.classList.remove('active');
      postSingleItem(payload, onClear);
    };

    duplicateModal.classList.add('active');
  }

  // Direct add from common list
  commonAddForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = commonItemName.value.trim();
    if (!name) return;

    const payload = {
      teamId: commonItemTeam.value || 'common',
      name,
      quantity: commonItemQty.value.trim(),
      aisle: commonItemAisle.value,
      note: ''
    };

    submitWithDuplicateCheck(payload, () => {
      commonItemName.value = '';
      commonItemQty.value = '';
      manualCommonAisleSelected = false;
      commonItemName.focus();
    });
  });

  // Single item submit
  addItemForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = itemNameInput.value.trim();
    if (!name) return;

    const payload = {
      teamId: activeTab,
      name,
      quantity: itemQtyInput.value.trim(),
      aisle: itemAisleSelect.value,
      note: itemNoteInput.value.trim()
    };

    submitWithDuplicateCheck(payload, () => {
      itemNameInput.value = '';
      itemQtyInput.value = '';
      itemNoteInput.value = '';
      manualAisleSelected = false;
      itemNameInput.focus();
    });
  });

  // Bulk paste handlers
  btnToggleBulk.addEventListener('click', () => {
    bulkBox.style.display = bulkBox.style.display === 'none' ? 'block' : 'none';
    if (bulkBox.style.display === 'block') bulkTextarea.focus();
  });

  btnCancelBulk.addEventListener('click', () => {
    bulkBox.style.display = 'none';
  });

  btnConfirmBulk.addEventListener('click', async () => {
    const lines = bulkTextarea.value
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);

    if (lines.length === 0) {
      showToast('Collez au moins un article.');
      return;
    }

    const items = lines.map(line => {
      // Support formats: "Saumon fumé - 400g" or "Saumon fumé : 400g"
      let name = line;
      let quantity = '';
      const sepMatch = line.match(/^(.+?)\s*[-:]\s*(.+)$/);
      if (sepMatch) {
        name = sepMatch[1].trim();
        quantity = sepMatch[2].trim();
      }
      return {
        teamId: activeTab,
        name,
        quantity,
        aisle: detectAisle(name),
        note: ''
      };
    });

    try {
      btnConfirmBulk.disabled = true;
      const res = await fetch('/api/courses/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items })
      });
      const data = await res.json();
      btnConfirmBulk.disabled = false;
      if (!res.ok) throw new Error(data.error || "Erreur lors de l'ajout");

      state.items.push(...data.items);
      bulkTextarea.value = '';
      bulkBox.style.display = 'none';
      renderAll();
      showToast(`✅ ${data.items.length} article${data.items.length > 1 ? 's' : ''} ajouté${data.items.length > 1 ? 's' : ''} et triés par rayon !`);
    } catch (err) {
      btnConfirmBulk.disabled = false;
      showToast(err.message);
    }
  });

  // Filters
  filterTeamSelect.addEventListener('change', renderCommonView);
  toggleHideChecked.addEventListener('change', renderCommonView);

  // Copy common list sorted by aisle
  btnCopyCommon.addEventListener('click', () => {
    const filterTeam = filterTeamSelect.value;
    const hideChecked = toggleHideChecked.checked;
    const visibleItems = state.items.filter(item => {
      if (filterTeam !== 'all' && item.teamId !== filterTeam) return false;
      if (hideChecked && item.checked) return false;
      return true;
    });

    if (visibleItems.length === 0) {
      showToast('Aucun article à copier.');
      return;
    }

    const lines = ['🍽️ LISTE DE COURSES — UN DÎNER PRESQUE PARFAIT', ''];
    state.aisles.forEach(aisle => {
      const aisleItems = visibleItems
        .filter(i => i.aisle === aisle.id)
        .sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));

      if (aisleItems.length === 0) return;

      lines.push(aisle.label.toUpperCase());
      aisleItems.forEach(item => {
        const team = getTeamById(item.teamId);
        const qty = item.quantity ? ` (${item.quantity})` : '';
        const note = item.note ? ` - ${item.note}` : '';
        const check = item.checked ? '✅' : '⬜';
        lines.push(`${check} ${item.name}${qty}${note} [${team.name}]`);
      });
      lines.push('');
    });

    navigator.clipboard.writeText(lines.join('\n'));
    showToast('📋 Liste triée par rayon copiée !');
  });

  // Uncheck all
  btnUncheckAll.addEventListener('click', async () => {
    if (!state.items.some(i => i.checked)) {
      showToast('Aucun article coché.');
      return;
    }
    if (!confirm('Tout décocher pour recommencer les courses ?')) return;

    try {
      const res = await fetch('/api/courses/uncheck-all', { method: 'POST' });
      if (!res.ok) throw new Error();
      state.items.forEach(i => { i.checked = false; });
      renderAll();
      showToast('↩️ Tous les articles ont été décochés.');
    } catch {
      showToast('Erreur lors de la réinitialisation.');
    }
  });

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function showToast(message) {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  // Periodic sync while shopping
  setInterval(() => {
    if (document.visibilityState === 'visible' && !draggedItemId) {
      loadCourses();
    }
  }, 10000);

  loadCourses();
})();
