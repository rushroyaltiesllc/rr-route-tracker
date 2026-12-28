(() => {
  'use strict';

  /* ==========================================================================
     Config & Pricing Model (Easy to edit in one place)
     ========================================================================== */

  const STORAGE_KEY = 'rush_royalties_leads_v1';

  const ZONE_SHORE_MAP = {
    Midtown: 'East Shore',
    Uptown: 'East Shore',
    Downtown: 'East Shore',
    'Allison Hill': 'East Shore',
    'Colonial Park': 'East Shore',
    Linglestown: 'East Shore',
    'Lower Paxton': 'East Shore',
    'Susquehanna Twp': 'East Shore',
    'Camp Hill': 'West Shore',
    Mechanicsburg: 'West Shore',
    'New Cumberland': 'West Shore',
    Lemoyne: 'West Shore',
    Other: 'Other',
  };

  const ZONE_ORDER = Object.keys(ZONE_SHORE_MAP);

  const DAY_ORDER = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
    'Flexible',
  ];

  const STATUS_ORDER = ['New Lead', 'Quoted', 'Scheduled', 'Completed'];

  const LOT_SIZES = {
    small: { label: 'Small', range: '< 1/4 acre', badge: 'Small (< 1/4 ac)' },
    medium: { label: 'Medium', range: '1/4–1/2 acre', badge: 'Medium (1/4–1/2 ac)' },
    large: { label: 'Large', range: '1/2–1 acre', badge: 'Large (1/2–1 ac)' },
    estate: { label: 'Estate', range: '> 1 acre', badge: 'Estate (> 1 ac)' },
  };

  const SERVICES = {
    mowing: { label: 'Mowing', rates: { small: 35, medium: 55, large: 80, estate: 125 } },
    weed_whacking: { label: 'Weed Whacking', rates: { small: 12, medium: 18, large: 25, estate: 40 } },
    edging: { label: 'Edging', rates: { small: 10, medium: 15, large: 22, estate: 35 } },
    cleanup: { label: 'Cleanup', rates: { small: 65, medium: 110, large: 165, estate: 240 } },
    mulching: { label: 'Mulching', rates: { small: 120, medium: 210, large: 340, estate: 500 } },
  };

  function getShore(zone) {
    return ZONE_SHORE_MAP[zone] || 'Other';
  }

  function calculateQuote(lotSize, serviceKeys) {
    const safeLot = LOT_SIZES[lotSize] ? lotSize : 'small';
    const items = [];
    let total = 0;

    serviceKeys.forEach((key) => {
      const service = SERVICES[key];
      if (!service) return;
      const price = service.rates[safeLot];
      items.push({ key, label: service.label, price });
      total += price;
    });

    return { items, total };
  }

  /* ==========================================================================
     Sample Harrisburg Placeholder Leads (seeded on first launch)
     ========================================================================== */

  function createSampleLeads() {
    const now = Date.now();
    const daysAgo = (d) => new Date(now - d * 86400000).toISOString();

    const raw = [
      {
        id: 'sample_midtown_1',
        name: 'Marcus Carter',
        contact: '(717) 555-0142',
        address: '1612 N 2nd St, Harrisburg, PA 17102',
        zone: 'Midtown',
        lotSize: 'small',
        services: ['mowing', 'weed_whacking', 'edging'],
        preferredDay: 'Monday',
        notes: 'Narrow side gate on Kelker side, latch is inside.',
        status: 'Scheduled',
        createdAt: daysAgo(6),
      },
      {
        id: 'sample_uptown_2',
        name: 'Denise Brooks',
        contact: 'denise.brooks@example.com',
        address: '2918 N 3rd St, Harrisburg, PA 17110',
        zone: 'Uptown',
        lotSize: 'medium',
        services: ['mowing', 'cleanup'],
        preferredDay: 'Monday',
        notes: 'Leaf buildup along back alley fence. Text 15 min before arrival.',
        status: 'Quoted',
        createdAt: daysAgo(5),
      },
      {
        id: 'sample_allison_3',
        name: 'Jordan Ortiz',
        contact: '(717) 555-0178',
        address: '1345 Derry St, Harrisburg, PA 17104',
        zone: 'Allison Hill',
        lotSize: 'small',
        services: ['mowing', 'edging'],
        preferredDay: 'Tuesday',
        notes: 'Front and small strip behind parking pad.',
        status: 'New Lead',
        createdAt: daysAgo(1),
      },
      {
        id: 'sample_colonial_4',
        name: 'Patricia Miller',
        contact: '(717) 555-0194',
        address: '4210 Jonestown Rd, Harrisburg, PA 17109',
        zone: 'Colonial Park',
        lotSize: 'large',
        services: ['mowing', 'weed_whacking', 'mulching'],
        preferredDay: 'Tuesday',
        notes: 'Black dyed mulch around front beds. Dog stays indoors.',
        finalPrice: 430,
        isPriceOverridden: true,
        status: 'Scheduled',
        createdAt: daysAgo(7),
      },
      {
        id: 'sample_linglestown_5',
        name: 'Kevin Patel',
        contact: 'k.patel@example.com',
        address: '5924 Linglestown Rd, Harrisburg, PA 17112',
        zone: 'Linglestown',
        lotSize: 'estate',
        services: ['mowing', 'cleanup', 'mulching'],
        preferredDay: 'Wednesday',
        notes: 'Long driveway with island bed. Wants bi-weekly quote too.',
        status: 'Quoted',
        createdAt: daysAgo(4),
      },
      {
        id: 'sample_susquehanna_6',
        name: 'Anthony Robinson',
        contact: '(717) 555-0126',
        address: '3608 Crooked Hill Rd, Harrisburg, PA 17110',
        zone: 'Susquehanna Twp',
        lotSize: 'medium',
        services: ['mowing', 'weed_whacking', 'edging'],
        preferredDay: 'Thursday',
        notes: 'Paid via Venmo last cut. Keep grass at 3.5 inches.',
        status: 'Completed',
        createdAt: daysAgo(10),
      },
      {
        id: 'sample_lowerpaxton_7',
        name: 'Rachel Bennett',
        contact: '(717) 555-0163',
        address: '4715 Devonshire Rd, Harrisburg, PA 17109',
        zone: 'Lower Paxton',
        lotSize: 'large',
        services: ['mowing', 'cleanup'],
        preferredDay: 'Thursday',
        notes: 'Storm branches piled near shed.',
        status: 'New Lead',
        createdAt: daysAgo(2),
      },
      {
        id: 'sample_camphill_8',
        name: 'Sarah Hoffman',
        contact: '(717) 555-0155',
        address: '214 Market St, Camp Hill, PA 17011',
        zone: 'Camp Hill',
        lotSize: 'large',
        services: ['mowing', 'mulching'],
        preferredDay: 'Friday',
        notes: 'Brown hardwood mulch. Park along side street.',
        status: 'Scheduled',
        createdAt: daysAgo(5),
      },
      {
        id: 'sample_newcumberland_9',
        name: 'David Kowalski',
        contact: 'dkowalski@example.com',
        address: '418 Bridge St, New Cumberland, PA 17070',
        zone: 'New Cumberland',
        lotSize: 'small',
        services: ['mowing', 'weed_whacking', 'edging'],
        preferredDay: 'Friday',
        notes: 'Corner lot — double check sidewalk edging.',
        status: 'Completed',
        createdAt: daysAgo(9),
      },
      {
        id: 'sample_lemoyne_10',
        name: 'Monique Grant',
        contact: '(717) 555-0118',
        address: '309 Herman Ave, Lemoyne, PA 17043',
        zone: 'Lemoyne',
        lotSize: 'small',
        services: ['mowing', 'cleanup'],
        preferredDay: 'Saturday',
        notes: 'Overgrown side yard along retaining wall.',
        status: 'Quoted',
        createdAt: daysAgo(3),
      },
      {
        id: 'sample_mechanicsburg_11',
        name: 'Trevor Hayes',
        contact: '(717) 555-0181',
        address: '512 E Main St, Mechanicsburg, PA 17055',
        zone: 'Mechanicsburg',
        lotSize: 'medium',
        services: ['cleanup', 'mulching'],
        preferredDay: 'Saturday',
        notes: 'Spring bed refresh before graduation party.',
        status: 'New Lead',
        createdAt: daysAgo(1),
      },
    ];

    return raw.map((item) => {
      const { total } = calculateQuote(item.lotSize, item.services);
      const isPriceOverridden = Boolean(item.isPriceOverridden);
      return {
        ...item,
        estimatedPrice: total,
        finalPrice: isPriceOverridden ? item.finalPrice : total,
        isPriceOverridden,
        updatedAt: item.createdAt,
      };
    });
  }

  /* ==========================================================================
     State & Persistence
     ========================================================================== */

  const state = {
    leads: [],
    groupBy: 'zone', // 'zone' | 'day' | 'day-zone'
    statusFilter: 'All',
    shoreFilter: 'All',
    searchQuery: '',
    editingId: null,
    isPriceOverridden: false,
    pendingConfirmAction: null,
    toastTimer: null,
  };

  function loadLeads() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === null) {
        const seeded = createSampleLeads();
        state.leads = seeded;
        persistLeads();
        return;
      }
      const parsed = JSON.parse(saved);
      state.leads = Array.isArray(parsed) ? parsed : [];
    } catch {
      state.leads = createSampleLeads();
    }
  }

  function persistLeads() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.leads));
    } catch {
      showToast('Could not save to device storage.');
    }
  }

  /* ==========================================================================
     DOM References
     ========================================================================== */

  const els = {
    routesView: document.getElementById('routesView'),
    formView: document.getElementById('formView'),
    brandHomeBtn: document.getElementById('brandHomeBtn'),
    headerNewLeadBtn: document.getElementById('headerNewLeadBtn'),
    headerExportBtn: document.getElementById('headerExportBtn'),
    toolsBtn: document.getElementById('toolsBtn'),
    navRoutesBtn: document.getElementById('navRoutesBtn'),
    navNewLeadBtn: document.getElementById('navNewLeadBtn'),
    navExportBtn: document.getElementById('navExportBtn'),

    kpiTotal: document.getElementById('kpiTotal'),
    kpiValue: document.getElementById('kpiValue'),
    kpiScheduled: document.getElementById('kpiScheduled'),
    kpiCompleted: document.getElementById('kpiCompleted'),

    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    groupToggle: document.querySelector('.group-toggle'),
    statusFilterGroup: document.getElementById('statusFilterGroup'),
    shoreFilterGroup: document.getElementById('shoreFilterGroup'),
    countAll: document.getElementById('countAll'),
    countNew: document.getElementById('countNew'),
    countQuoted: document.getElementById('countQuoted'),
    countScheduled: document.getElementById('countScheduled'),
    countCompleted: document.getElementById('countCompleted'),
    resultsMeta: document.getElementById('resultsMeta'),
    routeGroups: document.getElementById('routeGroups'),

    formEyebrow: document.getElementById('formEyebrow'),
    formTitle: document.getElementById('formTitle'),
    leadForm: document.getElementById('leadForm'),
    leadId: document.getElementById('leadId'),
    customerName: document.getElementById('customerName'),
    customerContact: document.getElementById('customerContact'),
    streetAddress: document.getElementById('streetAddress'),
    zoneSelect: document.getElementById('zoneSelect'),
    zoneShoreHint: document.getElementById('zoneShoreHint'),
    preferredDay: document.getElementById('preferredDay'),
    leadStatus: document.getElementById('leadStatus'),
    leadNotes: document.getElementById('leadNotes'),
    cancelFormBtn: document.getElementById('cancelFormBtn'),
    cancelFormBtnSecondary: document.getElementById('cancelFormBtnSecondary'),
    saveLeadBtn: document.getElementById('saveLeadBtn'),

    errName: document.getElementById('errName'),
    errContact: document.getElementById('errContact'),
    errAddress: document.getElementById('errAddress'),
    errZone: document.getElementById('errZone'),
    errServices: document.getElementById('errServices'),

    quoteLotBadge: document.getElementById('quoteLotBadge'),
    quoteBreakdown: document.getElementById('quoteBreakdown'),
    estimatedPriceDisplay: document.getElementById('estimatedPriceDisplay'),
    finalPriceInput: document.getElementById('finalPriceInput'),
    customPriceBadge: document.getElementById('customPriceBadge'),
    resetEstimateBtn: document.getElementById('resetEstimateBtn'),

    toolsModal: document.getElementById('toolsModal'),
    closeToolsBtn: document.getElementById('closeToolsBtn'),
    toolsLeadCount: document.getElementById('toolsLeadCount'),
    csvImportInput: document.getElementById('csvImportInput'),
    toolsExportBtn: document.getElementById('toolsExportBtn'),
    toolsImportBtn: document.getElementById('toolsImportBtn'),
    toolsRestoreSampleBtn: document.getElementById('toolsRestoreSampleBtn'),
    toolsClearAllBtn: document.getElementById('toolsClearAllBtn'),

    confirmModal: document.getElementById('confirmModal'),
    confirmTitle: document.getElementById('confirmTitle'),
    confirmMessage: document.getElementById('confirmMessage'),
    confirmCancelBtn: document.getElementById('confirmCancelBtn'),
    confirmOkBtn: document.getElementById('confirmOkBtn'),

    toast: document.getElementById('toast'),
  };

  /* ==========================================================================
     Formatting & Safety Helpers
     ========================================================================== */

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(amount) {
    const num = Number(amount);
    if (!Number.isFinite(num)) return '$0';
    return '$' + num.toLocaleString('en-US', {
      minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
      maximumFractionDigits: 2,
    });
  }

  function statusClass(status) {
    switch (status) {
      case 'New Lead':
        return 'status-new';
      case 'Quoted':
        return 'status-quoted';
      case 'Scheduled':
        return 'status-scheduled';
      case 'Completed':
        return 'status-completed';
      default:
        return 'status-new';
    }
  }

  function shoreClass(shore) {
    if (shore === 'East Shore') return 'shore-east';
    if (shore === 'West Shore') return 'shore-west';
    return 'shore-other';
  }

  function buildContactHref(contact) {
    const trimmed = String(contact || '').trim();
    if (!trimmed) return null;
    if (trimmed.includes('@') && !/\s/.test(trimmed)) {
      return `mailto:${trimmed}`;
    }
    const digits = trimmed.replace(/[^\d+]/g, '');
    if (digits.length >= 7) {
      return `tel:${digits}`;
    }
    return null;
  }

  function nextStatusLabel(status) {
    const idx = STATUS_ORDER.indexOf(status);
    if (idx === -1 || idx === STATUS_ORDER.length - 1) return null;
    return STATUS_ORDER[idx + 1];
  }

  function showToast(message) {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    els.toast.textContent = message;
    els.toast.classList.remove('hidden');
    state.toastTimer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 2400);
  }

  function openConfirm({ title, message, confirmText = 'Confirm', onConfirm }) {
    els.confirmTitle.textContent = title;
    els.confirmMessage.textContent = message;
    els.confirmOkBtn.textContent = confirmText;
    state.pendingConfirmAction = onConfirm;
    els.confirmModal.classList.remove('hidden');
  }

  function closeConfirm() {
    els.confirmModal.classList.add('hidden');
    state.pendingConfirmAction = null;
  }

  /* ==========================================================================
     Navigation & View Switching
     ========================================================================== */

  function showView(name) {
    const isForm = name === 'form';
    els.routesView.classList.toggle('active', !isForm);
    els.formView.classList.toggle('active', isForm);
    els.navRoutesBtn.classList.toggle('active', !isForm);
    els.navNewLeadBtn.classList.toggle('active', isForm);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openNewLeadForm() {
    state.editingId = null;
    state.isPriceOverridden = false;
    els.leadForm.reset();
    els.leadId.value = '';
    els.formEyebrow.textContent = 'Lead Intake';
    els.formTitle.textContent = 'Add New Lead';
    els.saveLeadBtn.textContent = 'Save Lead';
    clearFormErrors();
    updateZoneShoreHint();
    updateQuoteUI(true);
    showView('form');
  }

  function openEditLeadForm(id) {
    const lead = state.leads.find((l) => l.id === id);
    if (!lead) return;

    state.editingId = lead.id;
    state.isPriceOverridden = Boolean(lead.isPriceOverridden);
    els.leadId.value = lead.id;
    els.formEyebrow.textContent = 'Update Lead';
    els.formTitle.textContent = 'Edit Lead';
    els.saveLeadBtn.textContent = 'Update Lead';
    clearFormErrors();

    els.customerName.value = lead.name || '';
    els.customerContact.value = lead.contact || '';
    els.streetAddress.value = lead.address || '';
    els.zoneSelect.value = lead.zone || '';
    els.preferredDay.value = lead.preferredDay || 'Monday';
    els.leadStatus.value = lead.status || 'New Lead';
    els.leadNotes.value = lead.notes || '';

    const lotInput = els.leadForm.querySelector(`input[name="lotSize"][value="${lead.lotSize}"]`);
    if (lotInput) lotInput.checked = true;

    const selectedSet = new Set(lead.services || []);
    els.leadForm.querySelectorAll('input[name="services"]').forEach((cb) => {
      cb.checked = selectedSet.has(cb.value);
    });

    els.finalPriceInput.value = Number.isFinite(Number(lead.finalPrice)) ? String(lead.finalPrice) : '';

    updateZoneShoreHint();
    updateQuoteUI(false);
    showView('form');
  }

  function clearFormErrors() {
    els.errName.textContent = '';
    els.errContact.textContent = '';
    els.errAddress.textContent = '';
    els.errZone.textContent = '';
    els.errServices.textContent = '';
  }

  /* ==========================================================================
     Form Quote Calculator
     ========================================================================== */

  function getSelectedLotSize() {
    const checked = els.leadForm.querySelector('input[name="lotSize"]:checked');
    return checked ? checked.value : 'small';
  }

  function getSelectedServices() {
    return Array.from(els.leadForm.querySelectorAll('input[name="services"]:checked')).map(
      (cb) => cb.value
    );
  }

  function updateZoneShoreHint() {
    const zone = els.zoneSelect.value;
    if (!zone) {
      els.zoneShoreHint.innerHTML = '';
      return;
    }
    const shore = getShore(zone);
    els.zoneShoreHint.innerHTML = `<span class="shore-tag ${shoreClass(shore)}">${escapeHtml(shore)}</span>`;
  }

  function updateQuoteUI(syncFinalIfNotOverridden) {
    const lotSize = getSelectedLotSize();
    const serviceKeys = getSelectedServices();
    const lotMeta = LOT_SIZES[lotSize] || LOT_SIZES.small;

    // Update live price hint inside each service card
    Object.keys(SERVICES).forEach((key) => {
      const priceEl = els.leadForm.querySelector(`[data-service-price="${key}"]`);
      if (priceEl) {
        priceEl.textContent = `+$${SERVICES[key].rates[lotSize]}`;
      }
    });

    els.quoteLotBadge.textContent = `${lotMeta.label} (${lotMeta.range})`;

    const { items, total } = calculateQuote(lotSize, serviceKeys);

    if (items.length === 0) {
      els.quoteBreakdown.innerHTML =
        '<div class="quote-empty">Select at least one service to calculate an estimate.</div>';
    } else {
      els.quoteBreakdown.innerHTML = items
        .map(
          (item) => `
          <div class="quote-line">
            <span>${escapeHtml(item.label)}</span>
            <strong>${formatCurrency(item.price)}</strong>
          </div>`
        )
        .join('');
    }

    els.estimatedPriceDisplay.textContent = formatCurrency(total);
    els.resetEstimateBtn.textContent = `Use estimate (${formatCurrency(total)})`;

    if (syncFinalIfNotOverridden && !state.isPriceOverridden) {
      els.finalPriceInput.value = String(total);
    }

    const currentFinal = Number(els.finalPriceInput.value);
    const differsFromEstimate =
      els.finalPriceInput.value.trim() !== '' && Number.isFinite(currentFinal) && currentFinal !== total;

    const showCustom = state.isPriceOverridden && differsFromEstimate;
    els.customPriceBadge.classList.toggle('hidden', !showCustom);
    els.resetEstimateBtn.classList.toggle('hidden', !showCustom);
  }

  /* ==========================================================================
     Filtering & Grouping
     ========================================================================== */

  function getLeadShore(lead) {
    if (lead && lead.shore && (lead.shore === 'East Shore' || lead.shore === 'West Shore' || lead.shore === 'Other')) {
      return lead.shore;
    }
    return getShore(lead ? lead.zone : '');
  }

  function getFilteredLeads() {
    const q = state.searchQuery.trim().toLowerCase();

    return state.leads.filter((lead) => {
      if (state.statusFilter !== 'All' && lead.status !== state.statusFilter) return false;
      const shore = getLeadShore(lead);
      if (state.shoreFilter !== 'All' && shore !== state.shoreFilter) return false;

      if (q) {
        const servicesText = (lead.services || [])
          .map((key) => (SERVICES[key] ? SERVICES[key].label : key))
          .join(' ');
        const haystack = [
          lead.name,
          lead.contact,
          lead.address,
          lead.zone,
          shore,
          lead.preferredDay,
          lead.status,
          lead.notes,
          servicesText,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }

  function sortByZone(a, b) {
    const ia = ZONE_ORDER.indexOf(a);
    const ib = ZONE_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  }

  function sortByDay(a, b) {
    const ia = DAY_ORDER.indexOf(a);
    const ib = DAY_ORDER.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  }

  function groupLeadsBy(leads, keyFn, keySorter) {
    const map = new Map();
    leads.forEach((lead) => {
      const k = keyFn(lead);
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(lead);
    });
    return Array.from(map.entries()).sort((a, b) => keySorter(a[0], b[0]));
  }

  function sumPrices(leads) {
    return leads.reduce((sum, l) => sum + (Number(l.finalPrice) || 0), 0);
  }

  /* ==========================================================================
     Rendering
     ========================================================================== */

  function renderDashboard() {
    const all = state.leads;
    const totalPipeline = sumPrices(all);
    const scheduledCount = all.filter((l) => l.status === 'Scheduled').length;
    const completedCount = all.filter((l) => l.status === 'Completed').length;
    const newCount = all.filter((l) => l.status === 'New Lead').length;
    const quotedCount = all.filter((l) => l.status === 'Quoted').length;

    els.kpiTotal.textContent = String(all.length);
    els.kpiValue.textContent = formatCurrency(totalPipeline);
    els.kpiScheduled.textContent = String(scheduledCount);
    els.kpiCompleted.textContent = String(completedCount);

    els.countAll.textContent = String(all.length);
    els.countNew.textContent = String(newCount);
    els.countQuoted.textContent = String(quotedCount);
    els.countScheduled.textContent = String(scheduledCount);
    els.countCompleted.textContent = String(completedCount);
    els.toolsLeadCount.textContent = String(all.length);

    const filtered = getFilteredLeads();
    const filteredValue = sumPrices(filtered);

    if (all.length === 0) {
      els.resultsMeta.textContent = '';
      els.routeGroups.innerHTML = `
        <div class="empty-state">
          <h3>No leads saved yet</h3>
          <p>Add your first Rush Royalties LLC customer lead or reload the sample Harrisburg leads to test routing.</p>
          <div class="empty-actions">
            <button type="button" class="btn btn-gold" data-action="new-lead">+ Add New Lead</button>
            <button type="button" class="btn btn-outline-light" data-action="restore-sample">Load Sample Leads</button>
          </div>
        </div>`;
      return;
    }

    if (filtered.length === 0) {
      els.resultsMeta.textContent = '0 matching leads';
      els.routeGroups.innerHTML = `
        <div class="empty-state">
          <h3>No matching leads</h3>
          <p>Try clearing your search or switching your status/shore filter.</p>
          <div class="empty-actions">
            <button type="button" class="btn btn-gold" data-action="clear-filters">Reset Filters</button>
          </div>
        </div>`;
      return;
    }

    els.resultsMeta.innerHTML = `<span>Showing <strong>${filtered.length}</strong> of ${all.length} leads</span><span>Filtered total: <strong>${formatCurrency(filteredValue)}</strong></span>`;

    if (state.groupBy === 'zone') {
      const groups = groupLeadsBy(filtered, (l) => l.zone || 'Other', sortByZone);
      els.routeGroups.innerHTML = groups
        .map(([zone, items]) => {
          const shore = getShore(zone);
          const countLabel = items.length === 1 ? '1 stop' : `${items.length} stops`;
          return `
            <section class="route-group">
              <div class="group-header">
                <div class="group-title-wrap">
                  <h2 class="group-title">${escapeHtml(zone)}</h2>
                  <span class="shore-tag ${shoreClass(shore)}">${escapeHtml(shore)}</span>
                </div>
                <span class="group-meta">${countLabel} &bull; ${formatCurrency(sumPrices(items))}</span>
              </div>
              <div class="cards-grid">${items.map(renderLeadCard).join('')}</div>
            </section>`;
        })
        .join('');
      return;
    }

    if (state.groupBy === 'day') {
      const groups = groupLeadsBy(filtered, (l) => l.preferredDay || 'Flexible', sortByDay);
      els.routeGroups.innerHTML = groups
        .map(([day, items]) => {
          const countLabel = items.length === 1 ? '1 stop' : `${items.length} stops`;
          const shores = Array.from(new Set(items.map((l) => getShore(l.zone))));
          const shoreTags = shores
            .map((s) => `<span class="shore-tag ${shoreClass(s)}">${escapeHtml(s)}</span>`)
            .join('');
          return `
            <section class="route-group">
              <div class="group-header">
                <div class="group-title-wrap">
                  <h2 class="group-title">${escapeHtml(day)}</h2>
                  ${shoreTags}
                </div>
                <span class="group-meta">${countLabel} &bull; ${formatCurrency(sumPrices(items))}</span>
              </div>
              <div class="cards-grid">${items.map(renderLeadCard).join('')}</div>
            </section>`;
        })
        .join('');
      return;
    }

    // Nested Day -> Zone grouping
    const dayGroups = groupLeadsBy(filtered, (l) => l.preferredDay || 'Flexible', sortByDay);
    els.routeGroups.innerHTML = dayGroups
      .map(([day, dayItems]) => {
        const dayCount = dayItems.length === 1 ? '1 stop' : `${dayItems.length} stops`;
        const zoneGroups = groupLeadsBy(dayItems, (l) => l.zone || 'Other', sortByZone);
        const zoneHtml = zoneGroups
          .map(([zone, items]) => {
            const shore = getShore(zone);
            const zCount = items.length === 1 ? '1 stop' : `${items.length} stops`;
            return `
              <div class="subzone-block">
                <div class="subzone-header">
                  <div class="subzone-title-wrap">
                    <h3 class="subzone-title">${escapeHtml(zone)}</h3>
                    <span class="shore-tag ${shoreClass(shore)}">${escapeHtml(shore)}</span>
                  </div>
                  <span class="subzone-meta">${zCount} &bull; ${formatCurrency(sumPrices(items))}</span>
                </div>
                <div class="cards-grid">${items.map(renderLeadCard).join('')}</div>
              </div>`;
          })
          .join('');

        return `
          <section class="route-group">
            <div class="group-header">
              <div class="group-title-wrap">
                <h2 class="group-title">${escapeHtml(day)}</h2>
              </div>
              <span class="group-meta">${dayCount} &bull; ${formatCurrency(sumPrices(dayItems))}</span>
            </div>
            ${zoneHtml}
          </section>`;
      })
      .join('');
  }

  function renderLeadCard(lead) {
    const shore = getLeadShore(lead);
    const lotMeta = LOT_SIZES[lead.lotSize] || LOT_SIZES.small;
    const contactHref = buildContactHref(lead.contact);
    const encodedAddress = encodeURIComponent(lead.address || '');
    const mapsUrl = `https://maps.apple.com/?q=${encodedAddress}`;
    const nextStatus = nextStatusLabel(lead.status);
    const hasServices = Array.isArray(lead.services) && lead.services.length > 0;
    const isUnquoted = !hasServices && !(Number(lead.finalPrice) > 0) && !lead.isPriceOverridden;

    const servicesHtml = hasServices
      ? lead.services
          .map((key) => `<span class="service-tag">${escapeHtml(SERVICES[key] ? SERVICES[key].label : key)}</span>`)
          .join('')
      : '';

    const statusOptions = STATUS_ORDER.map(
      (st) => `<option value="${escapeHtml(st)}"${lead.status === st ? ' selected' : ''}>${escapeHtml(st)}</option>`
    ).join('');

    const contactHtml = lead.contact
      ? contactHref
        ? `<a class="lead-contact" href="${escapeHtml(contactHref)}">${escapeHtml(lead.contact)}</a>`
        : `<span class="lead-contact" style="text-decoration:none">${escapeHtml(lead.contact)}</span>`
      : '';

    const priceDisplay = isUnquoted ? 'TBD' : formatCurrency(lead.finalPrice);

    const advanceBtnHtml = nextStatus
      ? `<button type="button" class="advance-btn" data-action="advance-status" data-id="${escapeHtml(lead.id)}">${escapeHtml(nextStatus)} &rarr;</button>`
      : '';

    return `
      <article class="lead-card${lead.status === 'Completed' ? ' is-completed' : ''}" data-lead-id="${escapeHtml(lead.id)}">
        <div class="lead-top">
          <div class="lead-identity">
            <h3 class="lead-name">${escapeHtml(lead.name)}</h3>
            ${contactHtml}
          </div>
          <div class="lead-price-box">
            <div class="lead-price">${priceDisplay}</div>
            ${lead.isPriceOverridden ? '<span class="lead-custom-tag">Custom</span>' : ''}
          </div>
        </div>

        <div class="lead-badges">
          <span class="status-badge ${statusClass(lead.status)}">${lead.status === 'Completed' ? '&#10003; ' : ''}${escapeHtml(lead.status)}</span>
          <span class="meta-pill">${escapeHtml(lead.preferredDay)}</span>
          ${hasServices ? `<span class="meta-pill">${escapeHtml(lotMeta.badge)}</span>` : ''}
          <span class="shore-tag ${shoreClass(shore)}">${escapeHtml(shore)}</span>
        </div>

        <div class="lead-address-row">
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
            <path d="M10 18s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10z" stroke="#0A0A0C" stroke-width="2" fill="#F2C12E"/>
            <circle cx="10" cy="8" r="2" fill="#0A0A0C"/>
          </svg>
          <span>${escapeHtml(lead.address)}</span>
        </div>

        ${servicesHtml ? `<div class="service-tags">${servicesHtml}</div>` : ''}

        ${lead.notes ? `<p class="lead-notes">${escapeHtml(lead.notes)}</p>` : ''}

        <div class="lead-actions">
          <div class="status-control-row"${nextStatus ? '' : ' style="grid-template-columns:1fr"'}>
            <select class="status-select" aria-label="Status for ${escapeHtml(lead.name)}" data-action="change-status" data-id="${escapeHtml(lead.id)}">
              ${statusOptions}
            </select>
            ${advanceBtnHtml}
          </div>

          <div class="card-btn-row">
            <button type="button" class="card-action-btn is-copy" data-action="copy-address" data-id="${escapeHtml(lead.id)}">Copy Addr</button>
            <a class="card-action-btn" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">Maps</a>
            <button type="button" class="card-action-btn" data-action="edit-lead" data-id="${escapeHtml(lead.id)}">Edit</button>
            <button type="button" class="card-action-btn is-delete" data-action="delete-lead" data-id="${escapeHtml(lead.id)}">Delete</button>
          </div>
        </div>
      </article>
    `;
  }

  /* ==========================================================================
     Clipboard Copy (with Safari / file:// fallback)
     ========================================================================== */

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }

    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  /* ==========================================================================
     CSV Export (RFC 4180 escaped for Google Sheets)
     ========================================================================== */

  function csvCell(value) {
    const str = String(value ?? '');
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  function exportToCSV() {
    if (state.leads.length === 0) {
      showToast('No leads to export yet.');
      return;
    }

    const headers = [
      'ID',
      'Status',
      'Customer Name',
      'Phone / Email',
      'Street Address',
      'Neighborhood / Zone',
      'Shore',
      'Lot Size',
      'Services Needed',
      'Preferred Day',
      'Estimated Quote ($)',
      'Final Quote ($)',
      'Custom Quote',
      'Notes',
      'Created At',
    ];

    const rows = state.leads.map((lead) => {
      const lotMeta = LOT_SIZES[lead.lotSize] || LOT_SIZES.small;
      const serviceLabels = (lead.services || [])
        .map((key) => (SERVICES[key] ? SERVICES[key].label : key))
        .join('; ');
      return [
        lead.id,
        lead.status,
        lead.name,
        lead.contact,
        lead.address,
        lead.zone,
        getShore(lead.zone),
        `${lotMeta.label} (${lotMeta.range})`,
        serviceLabels,
        lead.preferredDay,
        lead.estimatedPrice,
        lead.finalPrice,
        lead.isPriceOverridden ? 'Yes' : 'No',
        lead.notes || '',
        lead.createdAt || '',
      ]
        .map(csvCell)
        .join(',');
    });

    // UTF-8 BOM helps spreadsheet apps open special characters cleanly
    const csvContent = '\uFEFF' + [headers.map(csvCell).join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const today = new Date().toISOString().slice(0, 10);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rush-royalties-leads-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast(`Exported ${state.leads.length} leads to CSV`);
  }

  /* ==========================================================================
     CSV Import (Exact 7-column Harrisburg Commercial Leads format)
     ========================================================================== */

  const EXPECTED_IMPORT_HEADERS = [
    'Customer Name',
    'Phone or Email',
    'Street Address',
    'Zone',
    'Shore',
    'Status',
    'Notes',
  ];

  function normalizeAddress(addr) {
    return String(addr || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function parseCSV(text) {
    const input = String(text || '').replace(/^\uFEFF/, '');
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      const next = input[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(field);
        field = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else {
        field += ch;
      }
    }

    if (field.length > 0 || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    return rows;
  }

  function importLeadsFromCSVText(csvText) {
    const rows = parseCSV(csvText);
    if (rows.length === 0) {
      showToast('CSV file is empty.');
      return { added: 0, skipped: 0, error: 'empty' };
    }

    const header = rows[0].map((col) => col.trim());
    const headerMatches =
      header.length === EXPECTED_IMPORT_HEADERS.length &&
      EXPECTED_IMPORT_HEADERS.every((expected, idx) => header[idx] === expected);

    if (!headerMatches) {
      showToast('CSV headers must match the 7 required columns.');
      return { added: 0, skipped: 0, error: 'header_mismatch' };
    }

    const existingAddresses = new Set(
      state.leads.map((lead) => normalizeAddress(lead.address)).filter(Boolean)
    );

    const newLeads = [];
    let skipped = 0;
    const nowBase = Date.now();
    const nowIso = new Date(nowBase).toISOString();

    for (let i = 1; i < rows.length; i++) {
      const cols = rows[i];
      if (!cols || cols.every((c) => !String(c || '').trim())) continue;

      const name = (cols[0] || '').trim();
      const contact = (cols[1] || '').trim();
      const address = (cols[2] || '').trim();
      const zone = (cols[3] || '').trim() || 'Other';
      const rawShore = (cols[4] || '').trim();
      const rawStatus = (cols[5] || '').trim();
      const notes = (cols[6] || '').trim();

      if (!name || !address) {
        skipped++;
        continue;
      }

      const normAddr = normalizeAddress(address);
      if (existingAddresses.has(normAddr)) {
        skipped++;
        continue;
      }
      existingAddresses.add(normAddr);

      const shore =
        rawShore === 'East Shore' || rawShore === 'West Shore' || rawShore === 'Other'
          ? rawShore
          : getShore(zone);
      const status = STATUS_ORDER.includes(rawStatus) ? rawStatus : 'New Lead';

      newLeads.push({
        id: `csv_${nowBase}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        name,
        contact,
        address,
        zone,
        shore,
        lotSize: 'small',
        services: [],
        preferredDay: 'Flexible',
        status,
        notes,
        estimatedPrice: 0,
        finalPrice: 0,
        isPriceOverridden: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    }

    if (newLeads.length > 0) {
      state.leads = [...state.leads, ...newLeads];
      persistLeads();
      renderDashboard();
      const dupMsg = skipped > 0 ? ` (${skipped} duplicate${skipped === 1 ? '' : 's'} skipped)` : '';
      showToast(`Imported ${newLeads.length} lead${newLeads.length === 1 ? '' : 's'}${dupMsg}`);
    } else if (skipped > 0) {
      showToast(`No new leads — ${skipped} duplicate${skipped === 1 ? '' : 's'} skipped`);
    } else {
      showToast('No lead rows found in CSV.');
    }

    return { added: newLeads.length, skipped, error: null };
  }

  function handleCSVFileSelected(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      importLeadsFromCSVText(String(reader.result || ''));
      els.csvImportInput.value = '';
    };
    reader.onerror = () => {
      showToast('Could not read the selected CSV file.');
      els.csvImportInput.value = '';
    };
    reader.readAsText(file, 'UTF-8');
  }

  /* ==========================================================================
     CRUD Actions
     ========================================================================== */

  function handleFormSubmit(e) {
    e.preventDefault();
    clearFormErrors();

    const name = els.customerName.value.trim();
    const contact = els.customerContact.value.trim();
    const address = els.streetAddress.value.trim();
    const zone = els.zoneSelect.value;
    const lotSize = getSelectedLotSize();
    const services = getSelectedServices();
    const preferredDay = els.preferredDay.value || 'Flexible';
    const status = els.leadStatus.value || 'New Lead';
    const notes = els.leadNotes.value.trim();

    let hasError = false;
    if (!name) {
      els.errName.textContent = 'Please enter the customer name.';
      hasError = true;
    }
    if (!contact) {
      els.errContact.textContent = 'Please enter a phone number or email.';
      hasError = true;
    }
    if (!address) {
      els.errAddress.textContent = 'Please enter the street address.';
      hasError = true;
    }
    if (!zone) {
      els.errZone.textContent = 'Please select a neighborhood or zone.';
      hasError = true;
    }
    if (services.length === 0) {
      els.errServices.textContent = 'Select at least one service.';
      hasError = true;
    }

    if (hasError) {
      showToast('Please check the highlighted fields.');
      return;
    }

    const { total: estimatedPrice } = calculateQuote(lotSize, services);
    const rawFinal = els.finalPriceInput.value.trim();
    const parsedFinal = rawFinal === '' ? estimatedPrice : Number(rawFinal);
    const finalPrice = Number.isFinite(parsedFinal) && parsedFinal >= 0 ? Math.round(parsedFinal * 100) / 100 : estimatedPrice;
    const isPriceOverridden = state.isPriceOverridden && finalPrice !== estimatedPrice;
    const nowIso = new Date().toISOString();

    if (state.editingId) {
      const idx = state.leads.findIndex((l) => l.id === state.editingId);
      if (idx !== -1) {
        state.leads[idx] = {
          ...state.leads[idx],
          name,
          contact,
          address,
          zone,
          lotSize,
          services,
          preferredDay,
          status,
          notes,
          estimatedPrice,
          finalPrice,
          isPriceOverridden,
          updatedAt: nowIso,
        };
      }
      persistLeads();
      renderDashboard();
      showView('routes');
      showToast(`Updated ${name}`);
    } else {
      const newLead = {
        id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name,
        contact,
        address,
        zone,
        lotSize,
        services,
        preferredDay,
        status,
        notes,
        estimatedPrice,
        finalPrice,
        isPriceOverridden,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      state.leads.unshift(newLead);
      persistLeads();
      renderDashboard();
      showView('routes');
      showToast(`Saved ${name} (${formatCurrency(finalPrice)})`);
    }
  }

  function updateLeadStatus(id, newStatus) {
    const lead = state.leads.find((l) => l.id === id);
    if (!lead || !STATUS_ORDER.includes(newStatus)) return;
    lead.status = newStatus;
    lead.updatedAt = new Date().toISOString();
    persistLeads();
    renderDashboard();
    showToast(`${lead.name} → ${newStatus}`);
  }

  function deleteLead(id) {
    const lead = state.leads.find((l) => l.id === id);
    if (!lead) return;
    openConfirm({
      title: 'Delete lead?',
      message: `Remove ${lead.name} (${lead.zone}) from your saved leads? This cannot be undone.`,
      confirmText: 'Delete',
      onConfirm: () => {
        state.leads = state.leads.filter((l) => l.id !== id);
        persistLeads();
        renderDashboard();
        showToast(`Deleted ${lead.name}`);
      },
    });
  }

  function restoreSampleLeads() {
    openConfirm({
      title: 'Restore sample leads?',
      message: 'This replaces your current list with the 11 Harrisburg-area placeholder leads.',
      confirmText: 'Restore',
      onConfirm: () => {
        state.leads = createSampleLeads();
        persistLeads();
        renderDashboard();
        showToast('Sample Harrisburg leads restored.');
      },
    });
  }

  function clearAllLeads() {
    openConfirm({
      title: 'Clear all leads?',
      message: 'This deletes every lead stored on this device. Export a CSV first if you want a backup.',
      confirmText: 'Clear All',
      onConfirm: () => {
        state.leads = [];
        persistLeads();
        renderDashboard();
        showToast('All leads cleared.');
      },
    });
  }

  /* ==========================================================================
     Event Listeners
     ========================================================================== */

  function bindEvents() {
    els.brandHomeBtn.addEventListener('click', () => showView('routes'));
    els.navRoutesBtn.addEventListener('click', () => showView('routes'));
    els.headerNewLeadBtn.addEventListener('click', openNewLeadForm);
    els.navNewLeadBtn.addEventListener('click', openNewLeadForm);
    els.headerExportBtn.addEventListener('click', exportToCSV);
    els.navExportBtn.addEventListener('click', exportToCSV);

    els.cancelFormBtn.addEventListener('click', () => showView('routes'));
    els.cancelFormBtnSecondary.addEventListener('click', () => showView('routes'));
    els.leadForm.addEventListener('submit', handleFormSubmit);

    // Search
    els.searchInput.addEventListener('input', () => {
      state.searchQuery = els.searchInput.value;
      els.clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
      renderDashboard();
    });

    els.clearSearchBtn.addEventListener('click', () => {
      state.searchQuery = '';
      els.searchInput.value = '';
      els.clearSearchBtn.classList.add('hidden');
      els.searchInput.focus();
      renderDashboard();
    });

    // Grouping toggle
    els.groupToggle.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-group]');
      if (!btn) return;
      state.groupBy = btn.dataset.group;
      els.groupToggle.querySelectorAll('.toggle-btn').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderDashboard();
    });

    // Status filter chips
    els.statusFilterGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-status]');
      if (!btn) return;
      state.statusFilter = btn.dataset.status;
      els.statusFilterGroup.querySelectorAll('.filter-chip').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderDashboard();
    });

    // Shore filter chips
    els.shoreFilterGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-shore]');
      if (!btn) return;
      state.shoreFilter = btn.dataset.shore;
      els.shoreFilterGroup.querySelectorAll('.shore-chip').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });
      renderDashboard();
    });

    // Delegated actions on lead cards & empty state
    els.routeGroups.addEventListener('click', async (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;
      const id = target.dataset.id;

      if (action === 'copy-address') {
        const lead = state.leads.find((l) => l.id === id);
        if (!lead) return;
        const ok = await copyText(lead.address);
        showToast(ok ? 'Address copied for Maps!' : 'Could not copy address.');
      } else if (action === 'edit-lead') {
        openEditLeadForm(id);
      } else if (action === 'delete-lead') {
        deleteLead(id);
      } else if (action === 'advance-status') {
        const lead = state.leads.find((l) => l.id === id);
        if (!lead) return;
        const next = nextStatusLabel(lead.status);
        if (next) updateLeadStatus(id, next);
      } else if (action === 'new-lead') {
        openNewLeadForm();
      } else if (action === 'restore-sample') {
        state.leads = createSampleLeads();
        persistLeads();
        renderDashboard();
        showToast('Sample Harrisburg leads loaded.');
      } else if (action === 'clear-filters') {
        state.statusFilter = 'All';
        state.shoreFilter = 'All';
        state.searchQuery = '';
        els.searchInput.value = '';
        els.clearSearchBtn.classList.add('hidden');
        els.statusFilterGroup.querySelectorAll('.filter-chip').forEach((b) => {
          b.classList.toggle('active', b.dataset.status === 'All');
        });
        els.shoreFilterGroup.querySelectorAll('.shore-chip').forEach((b) => {
          b.classList.toggle('active', b.dataset.shore === 'All');
        });
        renderDashboard();
      }
    });

    els.routeGroups.addEventListener('change', (e) => {
      const select = e.target.closest('[data-action="change-status"]');
      if (!select) return;
      updateLeadStatus(select.dataset.id, select.value);
    });

    // Form quote listeners
    els.zoneSelect.addEventListener('change', updateZoneShoreHint);
    els.leadForm.addEventListener('change', (e) => {
      if (e.target.name === 'lotSize' || e.target.name === 'services') {
        updateQuoteUI(true);
      }
    });

    els.finalPriceInput.addEventListener('input', () => {
      state.isPriceOverridden = els.finalPriceInput.value.trim() !== '';
      updateQuoteUI(false);
    });

    els.resetEstimateBtn.addEventListener('click', () => {
      state.isPriceOverridden = false;
      updateQuoteUI(true);
      showToast('Final quote reset to estimate.');
    });

    // Tools modal
    els.toolsBtn.addEventListener('click', () => {
      els.toolsLeadCount.textContent = String(state.leads.length);
      els.toolsModal.classList.remove('hidden');
    });
    els.closeToolsBtn.addEventListener('click', () => els.toolsModal.classList.add('hidden'));
    els.toolsModal.addEventListener('click', (e) => {
      if (e.target === els.toolsModal) els.toolsModal.classList.add('hidden');
    });
    els.toolsExportBtn.addEventListener('click', () => {
      els.toolsModal.classList.add('hidden');
      exportToCSV();
    });
    els.toolsImportBtn.addEventListener('click', () => {
      els.toolsModal.classList.add('hidden');
      els.csvImportInput.click();
    });
    els.csvImportInput.addEventListener('change', handleCSVFileSelected);
    els.toolsRestoreSampleBtn.addEventListener('click', () => {
      els.toolsModal.classList.add('hidden');
      restoreSampleLeads();
    });
    els.toolsClearAllBtn.addEventListener('click', () => {
      els.toolsModal.classList.add('hidden');
      clearAllLeads();
    });

    // Confirm modal
    els.confirmCancelBtn.addEventListener('click', closeConfirm);
    els.confirmModal.addEventListener('click', (e) => {
      if (e.target === els.confirmModal) closeConfirm();
    });
    els.confirmOkBtn.addEventListener('click', () => {
      const fn = state.pendingConfirmAction;
      closeConfirm();
      if (typeof fn === 'function') fn();
    });

    // Close modals with Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        els.toolsModal.classList.add('hidden');
        closeConfirm();
      }
    });
  }

  /* ==========================================================================
     Service Worker Registration (Offline Support)
     ========================================================================== */

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'https:' && window.location.protocol !== 'http:') return;

    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silently ignore registration issues on unsupported/restricted origins
      });
    });
  }

  /* ==========================================================================
     Boot
     ========================================================================== */

  loadLeads();
  bindEvents();
  updateQuoteUI(true);
  renderDashboard();
  registerServiceWorker();
})();
