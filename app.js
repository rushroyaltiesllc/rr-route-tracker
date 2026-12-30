(() => {
  'use strict';

  /* ==========================================================================
     Config & Pricing Model (Easy to edit in one place)
     ========================================================================== */

  const STORAGE_KEY = 'rush_royalties_leads_v1';
  const SYNC_CONFIG_KEY = 'rush_royalties_sync_config_v1';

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

  const CORE_STATUS_ORDER = ['New Lead', 'Quoted', 'Scheduled', 'Completed'];

  const OUTREACH_STATUS_ORDER = [
    'Hot Lead - RFP Pending',
    'Contacted - Email',
    'Follow-Up - Mar 2027',
    'Follow-Up - Aug 2027',
    'Follow-Up - Future / 2028',
    'Email Bounced - Call/Form',
    'Phone / Form Only',
    'Not a Fit',
    'Declined - Do Not Follow Up',
  ];

  const STATUS_ORDER = [...CORE_STATUS_ORDER, ...OUTREACH_STATUS_ORDER];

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

  const defaultSyncConfig = () => ({
    csvUrl: '',
    appsScriptUrl: '',
    autoSync: true,
    lastSyncedAt: '',
    lastSyncMode: 'none',
    lastSyncError: '',
  });

  const state = {
    leads: [],
    sync: defaultSyncConfig(),
    isSyncing: false,
    activeView: 'routes', // 'routes' | 'status' | 'form'
    groupBy: 'zone', // 'zone' | 'day' | 'day-zone'
    statusFilter: 'All',
    shoreFilter: 'All',
    searchQuery: '',
    statusBucketFilter: 'all', // 'all' | 'hot' | 'emailed' | 'calltext' | 'future' | 'new' | 'notfit'
    statusShoreFilter: 'All',
    statusSearchQuery: '',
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

  function loadSyncConfig() {
    try {
      const raw = localStorage.getItem(SYNC_CONFIG_KEY);
      if (!raw) {
        state.sync = defaultSyncConfig();
        return;
      }
      const parsed = JSON.parse(raw);
      state.sync = { ...defaultSyncConfig(), ...(parsed && typeof parsed === 'object' ? parsed : {}) };
    } catch {
      state.sync = defaultSyncConfig();
    }
  }

  function persistSyncConfig() {
    try {
      localStorage.setItem(SYNC_CONFIG_KEY, JSON.stringify(state.sync));
    } catch {
      // Ignore storage errors
    }
  }

  function getActiveSyncMode() {
    if (state.sync.appsScriptUrl && state.sync.appsScriptUrl.trim()) return 'apps-script';
    if (state.sync.csvUrl && state.sync.csvUrl.trim()) return 'csv';
    return 'none';
  }

  /* ==========================================================================
     DOM References
     ========================================================================== */

  const els = {
    routesView: document.getElementById('routesView'),
    statusView: document.getElementById('statusView'),
    formView: document.getElementById('formView'),
    brandHomeBtn: document.getElementById('brandHomeBtn'),
    headerRoutesTab: document.getElementById('headerRoutesTab'),
    headerStatusTab: document.getElementById('headerStatusTab'),
    headerSyncBtn: document.getElementById('headerSyncBtn'),
    headerNewLeadBtn: document.getElementById('headerNewLeadBtn'),
    headerExportBtn: document.getElementById('headerExportBtn'),
    toolsBtn: document.getElementById('toolsBtn'),
    navRoutesBtn: document.getElementById('navRoutesBtn'),
    navStatusBtn: document.getElementById('navStatusBtn'),
    navNewLeadBtn: document.getElementById('navNewLeadBtn'),
    navExportBtn: document.getElementById('navExportBtn'),

    kpiTotalCard: document.getElementById('kpiTotalCard'),
    kpiScheduledCard: document.getElementById('kpiScheduledCard'),
    kpiCompletedCard: document.getElementById('kpiCompletedCard'),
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
    countHot: document.getElementById('countHot'),
    countContacted: document.getElementById('countContacted'),
    countFollowUpMar: document.getElementById('countFollowUpMar'),
    countFollowUp: document.getElementById('countFollowUp'),
    countFollowUpFuture: document.getElementById('countFollowUpFuture'),
    countBounced: document.getElementById('countBounced'),
    countPhoneOnly: document.getElementById('countPhoneOnly'),
    countNotFit: document.getElementById('countNotFit'),
    countDeclined: document.getElementById('countDeclined'),

    statusTotalPill: document.getElementById('statusTotalPill'),
    statusBucketGrid: document.getElementById('statusBucketGrid'),
    bucketCountHot: document.getElementById('bucketCountHot'),
    bucketCountEmailed: document.getElementById('bucketCountEmailed'),
    bucketCountCallText: document.getElementById('bucketCountCallText'),
    bucketCountFuture: document.getElementById('bucketCountFuture'),
    bucketCountNew: document.getElementById('bucketCountNew'),
    bucketCountNotFit: document.getElementById('bucketCountNotFit'),
    statusSearchInput: document.getElementById('statusSearchInput'),
    clearStatusSearchBtn: document.getElementById('clearStatusSearchBtn'),
    statusBucketPills: document.getElementById('statusBucketPills'),
    pillCountAll: document.getElementById('pillCountAll'),
    pillCountHot: document.getElementById('pillCountHot'),
    pillCountEmailed: document.getElementById('pillCountEmailed'),
    pillCountCallText: document.getElementById('pillCountCallText'),
    pillCountFuture: document.getElementById('pillCountFuture'),
    pillCountNew: document.getElementById('pillCountNew'),
    pillCountNotFit: document.getElementById('pillCountNotFit'),
    statusShoreFilterGroup: document.getElementById('statusShoreFilterGroup'),
    statusSyncStatusBar: document.getElementById('statusSyncStatusBar'),
    statusSyncStatusText: document.getElementById('statusSyncStatusText'),
    openSyncSettingsStatusBtn: document.getElementById('openSyncSettingsStatusBtn'),
    statusResultsMeta: document.getElementById('statusResultsMeta'),
    statusLeadGroups: document.getElementById('statusLeadGroups'),

    syncStatusBar: document.getElementById('syncStatusBar'),
    syncStatusText: document.getElementById('syncStatusText'),
    openSyncSettingsInlineBtn: document.getElementById('openSyncSettingsInlineBtn'),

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
    toolsLastSyncedText: document.getElementById('toolsLastSyncedText'),
    toolsSyncNowBtn: document.getElementById('toolsSyncNowBtn'),
    toolsSyncSettingsBtn: document.getElementById('toolsSyncSettingsBtn'),
    csvImportInput: document.getElementById('csvImportInput'),
    toolsExportBtn: document.getElementById('toolsExportBtn'),
    toolsImportBtn: document.getElementById('toolsImportBtn'),
    toolsRestoreSampleBtn: document.getElementById('toolsRestoreSampleBtn'),
    toolsClearAllBtn: document.getElementById('toolsClearAllBtn'),

    syncModal: document.getElementById('syncModal'),
    closeSyncBtn: document.getElementById('closeSyncBtn'),
    syncCsvUrlInput: document.getElementById('syncCsvUrlInput'),
    syncAppsScriptUrlInput: document.getElementById('syncAppsScriptUrlInput'),
    syncAutoToggle: document.getElementById('syncAutoToggle'),
    syncModeBadge: document.getElementById('syncModeBadge'),
    syncLastInfo: document.getElementById('syncLastInfo'),
    saveSyncSettingsBtn: document.getElementById('saveSyncSettingsBtn'),
    pushAllToSheetBtn: document.getElementById('pushAllToSheetBtn'),
    clearSyncSettingsBtn: document.getElementById('clearSyncSettingsBtn'),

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

  function formatRelativeTime(iso) {
    if (!iso) return 'Never';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Never';
    const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diffSec < 60) return 'just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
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
      case 'Hot Lead - RFP Pending':
        return 'status-hot';
      case 'Contacted - Email':
        return 'status-contacted';
      case 'Follow-Up - Mar 2027':
        return 'status-followup-mar';
      case 'Follow-Up - Aug 2027':
        return 'status-followup';
      case 'Follow-Up - Future / 2028':
        return 'status-followup-future';
      case 'Email Bounced - Call/Form':
        return 'status-bounced';
      case 'Phone / Form Only':
        return 'status-phone';
      case 'Not a Fit':
        return 'status-notfit';
      case 'Declined - Do Not Follow Up':
        return 'status-declined';
      default:
        return 'status-custom';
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
    const coreIdx = CORE_STATUS_ORDER.indexOf(status);
    if (coreIdx !== -1) {
      return coreIdx < CORE_STATUS_ORDER.length - 1 ? CORE_STATUS_ORDER[coreIdx + 1] : null;
    }
    if (status === 'Email Bounced - Call/Form') return 'Phone / Form Only';
    if (status === 'Not a Fit' || status === 'Declined - Do Not Follow Up') {
      return null;
    }
    if (
      status === 'Hot Lead - RFP Pending' ||
      status === 'Contacted - Email' ||
      status === 'Phone / Form Only' ||
      status === 'Follow-Up - Mar 2027' ||
      status === 'Follow-Up - Aug 2027' ||
      status === 'Follow-Up - Future / 2028'
    ) {
      return 'Quoted';
    }
    return 'Quoted';
  }

  function showToast(message) {
    if (state.toastTimer) clearTimeout(state.toastTimer);
    els.toast.textContent = message;
    els.toast.classList.remove('hidden');
    state.toastTimer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 2600);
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
     Sync UI & Google Sheet Auto-Sync
     ========================================================================== */

  function updateSyncStatusUI() {
    const mode = getActiveSyncMode();
    const lastText = state.sync.lastSyncedAt ? formatRelativeTime(state.sync.lastSyncedAt) : '';

    els.headerSyncBtn.classList.toggle('is-syncing', state.isSyncing);
    const bars = [els.syncStatusBar, els.statusSyncStatusBar].filter(Boolean);
    bars.forEach((b) => b.classList.remove('is-ok', 'is-error'));

    let statusMessage = '';
    if (state.isSyncing) {
      statusMessage = 'Syncing with Google Sheet...';
    } else if (state.sync.lastSyncError && mode !== 'none') {
      bars.forEach((b) => b.classList.add('is-error'));
      statusMessage = `Offline cache (${state.sync.lastSyncError})`;
    } else if (mode === 'apps-script') {
      bars.forEach((b) => b.classList.add('is-ok'));
      statusMessage = lastText
        ? `Two-way Sheet sync • Last synced ${lastText}`
        : 'Two-way Sheet sync ready • Tap Sync Now';
    } else if (mode === 'csv') {
      bars.forEach((b) => b.classList.add('is-ok'));
      statusMessage = lastText
        ? `Sheet CSV sync • Last synced ${lastText}`
        : 'Sheet CSV sync ready • Tap Sync Now';
    } else {
      statusMessage = lastText
        ? `Offline cache • Last synced ${lastText}`
        : 'Offline cache only • Connect Google Sheet for live sync';
    }
    if (els.syncStatusText) els.syncStatusText.textContent = statusMessage;
    if (els.statusSyncStatusText) els.statusSyncStatusText.textContent = statusMessage;

    const summaryText =
      mode === 'none'
        ? 'Last synced: Not configured'
        : `Last synced: ${state.sync.lastSyncedAt ? new Date(state.sync.lastSyncedAt).toLocaleString() : 'Never'}`;
    if (els.toolsLastSyncedText) els.toolsLastSyncedText.textContent = summaryText;
    if (els.syncLastInfo) els.syncLastInfo.textContent = summaryText;

    if (els.syncModeBadge) {
      els.syncModeBadge.classList.remove('is-twoway', 'is-csv');
      if (mode === 'apps-script') {
        els.syncModeBadge.textContent = 'Two-Way (Apps Script)';
        els.syncModeBadge.classList.add('is-twoway');
      } else if (mode === 'csv') {
        els.syncModeBadge.textContent = 'Read-Only (CSV)';
        els.syncModeBadge.classList.add('is-csv');
      } else {
        els.syncModeBadge.textContent = 'Offline Only';
      }
    }

    if (els.pushAllToSheetBtn) {
      els.pushAllToSheetBtn.disabled = mode !== 'apps-script';
      els.pushAllToSheetBtn.style.opacity = mode === 'apps-script' ? '1' : '0.5';
    }
  }

  function openSyncModal() {
    els.syncCsvUrlInput.value = state.sync.csvUrl || '';
    els.syncAppsScriptUrlInput.value = state.sync.appsScriptUrl || '';
    els.syncAutoToggle.checked = state.sync.autoSync !== false;
    updateSyncStatusUI();
    els.syncModal.classList.remove('hidden');
  }

  function closeSyncModal() {
    els.syncModal.classList.add('hidden');
  }

  function normalizeAddress(addr) {
    return String(addr || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function normalizeHeaderKey(key) {
    return String(key || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function pickField(rowObj, aliases) {
    for (let i = 0; i < aliases.length; i++) {
      const k = normalizeHeaderKey(aliases[i]);
      if (rowObj[k] !== undefined && rowObj[k] !== null) {
        return String(rowObj[k]).trim();
      }
    }
    return '';
  }

  function mergeExternalRows(rawRowObjects, sourceLabel) {
    const byAddr = new Map();
    const byName = new Map();

    state.leads.forEach((lead, idx) => {
      const normA = normalizeAddress(lead.address);
      const normN = normalizeAddress(lead.name);
      if (normA) byAddr.set(normA, idx);
      if (normN) byName.set(normN, idx);
    });

    const nowBase = Date.now();
    const nowIso = new Date(nowBase).toISOString();
    let added = 0;
    let updated = 0;
    const newLeads = [];

    rawRowObjects.forEach((rowObj, i) => {
      const name = pickField(rowObj, ['Customer Name', 'Name']);
      const contact = pickField(rowObj, ['Phone or Email', 'Phone / Email', 'Contact']);
      const address = pickField(rowObj, ['Street Address', 'Address']);
      const zone = pickField(rowObj, ['Zone', 'Neighborhood / Zone', 'Neighborhood']) || 'Other';
      const rawShore = pickField(rowObj, ['Shore']);
      const rawStatus = pickField(rowObj, ['Status']);
      const notes = pickField(rowObj, ['Notes']);
      const rawDay = pickField(rowObj, ['Preferred Day', 'Day']);
      const rawLot = pickField(rowObj, ['Lot Size']).toLowerCase();
      const rawPrice = pickField(rowObj, ['Final Quote ($)', 'Final Quote', 'Price']);
      const followUpAction = pickField(rowObj, ['Follow-Up Action', 'Follow Up Action', 'Action', 'Next Action']);
      const nextStep = pickField(rowObj, ['Next Step', 'Next Steps']);
      const lastContacted = pickField(rowObj, ['Last Contacted', 'Last Contact', 'Email Sent Date', 'Sent Date']);
      const followUpDate = pickField(rowObj, ['Follow-Up Date', 'Follow Up Date', 'Next Follow-Up', 'Due Date']);

      if (!name && !address) return;

      const shore =
        rawShore === 'East Shore' || rawShore === 'West Shore' || rawShore === 'Other'
          ? rawShore
          : getShore(zone);
      const status = rawStatus || 'New Lead';

      const normA = normalizeAddress(address);
      const normN = normalizeAddress(name);
      const existingIdx =
        normA && byAddr.has(normA)
          ? byAddr.get(normA)
          : normN && byName.has(normN)
          ? byName.get(normN)
          : undefined;

      if (existingIdx !== undefined) {
        const existing = state.leads[existingIdx];
        let changed = false;

        if (name && existing.name !== name) { existing.name = name; changed = true; }
        if (contact !== undefined && existing.contact !== contact) { existing.contact = contact; changed = true; }
        if (address && existing.address !== address) { existing.address = address; changed = true; }
        if (zone && existing.zone !== zone) { existing.zone = zone; changed = true; }
        if (shore && existing.shore !== shore) { existing.shore = shore; changed = true; }
        if (status && existing.status !== status) { existing.status = status; changed = true; }
        if (notes !== undefined && existing.notes !== notes) { existing.notes = notes; changed = true; }
        if (rawDay && DAY_ORDER.includes(rawDay) && existing.preferredDay !== rawDay) {
          existing.preferredDay = rawDay;
          changed = true;
        }
        if (rawPrice !== '') {
          const parsedP = Number(rawPrice.replace(/[^0-9.]/g, ''));
          if (Number.isFinite(parsedP) && parsedP >= 0 && existing.finalPrice !== parsedP) {
            existing.finalPrice = parsedP;
            changed = true;
          }
        }
        if (followUpAction !== '' && existing.followUpAction !== followUpAction) { existing.followUpAction = followUpAction; changed = true; }
        if (nextStep !== '' && existing.nextStep !== nextStep) { existing.nextStep = nextStep; changed = true; }
        if (lastContacted !== '' && existing.lastContacted !== lastContacted) { existing.lastContacted = lastContacted; changed = true; }
        if (followUpDate !== '' && existing.followUpDate !== followUpDate) { existing.followUpDate = followUpDate; changed = true; }

        if (changed) {
          existing.updatedAt = nowIso;
          updated++;
        }
      } else {
        const lotSize = LOT_SIZES[rawLot] ? rawLot : 'small';
        const parsedP = rawPrice ? Number(rawPrice.replace(/[^0-9.]/g, '')) : 0;
        const finalPrice = Number.isFinite(parsedP) && parsedP >= 0 ? parsedP : 0;

        newLeads.push({
          id: `${sourceLabel}_${nowBase}_${i}_${Math.random().toString(36).slice(2, 6)}`,
          name: name || address,
          contact,
          address,
          zone,
          shore,
          lotSize,
          services: [],
          preferredDay: DAY_ORDER.includes(rawDay) ? rawDay : 'Flexible',
          status,
          notes,
          estimatedPrice: finalPrice,
          finalPrice,
          isPriceOverridden: finalPrice > 0,
          followUpAction,
          nextStep,
          lastContacted,
          followUpDate,
          createdAt: nowIso,
          updatedAt: nowIso,
        });
        if (normA) byAddr.set(normA, state.leads.length + newLeads.length - 1);
        added++;
      }
    });

    if (newLeads.length > 0) {
      state.leads = [...state.leads, ...newLeads];
    }

    if (added > 0 || updated > 0) {
      persistLeads();
      renderDashboard();
    }

    return { added, updated, totalSheetRows: rawRowObjects.length };
  }

  function csvRowsToObjects(csvText) {
    const rows = parseCSV(csvText);
    if (rows.length < 2) return [];
    const headers = rows[0].map(normalizeHeaderKey);
    const objs = [];
    for (let i = 1; i < rows.length; i++) {
      const cols = rows[i];
      if (!cols || cols.every((c) => !String(c || '').trim())) continue;
      const obj = {};
      headers.forEach((h, idx) => {
        if (h) obj[h] = cols[idx] !== undefined ? String(cols[idx]).trim() : '';
      });
      objs.push(obj);
    }
    return objs;
  }

  function sheetJsonRowsToObjects(rows) {
    if (!Array.isArray(rows)) return [];
    return rows.map((row) => {
      const normalized = {};
      Object.keys(row || {}).forEach((k) => {
        normalized[normalizeHeaderKey(k)] = row[k] !== undefined && row[k] !== null ? String(row[k]).trim() : '';
      });
      return normalized;
    });
  }

  async function syncFromSheet({ silent = false } = {}) {
    const mode = getActiveSyncMode();
    if (mode === 'none') {
      if (!silent) {
        openSyncModal();
        showToast('Paste your Google Sheet URL to enable sync.');
      }
      return;
    }

    if (state.isSyncing) return;
    state.isSyncing = true;
    state.sync.lastSyncError = '';
    updateSyncStatusUI();

    try {
      let rowObjects = [];
      if (mode === 'apps-script') {
        const sep = state.sync.appsScriptUrl.includes('?') ? '&' : '?';
        const res = await fetch(`${state.sync.appsScriptUrl}${sep}_t=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!data || !data.ok) throw new Error(data && data.error ? data.error : 'Apps Script error');
        rowObjects = sheetJsonRowsToObjects(data.rows);
      } else {
        const sep = state.sync.csvUrl.includes('?') ? '&' : '?';
        const res = await fetch(`${state.sync.csvUrl}${sep}_t=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
        });
        if (!res.ok) {
          throw new Error(
            res.status === 401 || res.status === 403
              ? `HTTP ${res.status} — Use Publish to web CSV URL`
              : `HTTP ${res.status}`
          );
        }
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        const csvText = await res.text();
        const looksLikeHtml =
          contentType.includes('text/html') ||
          /^\s*(<!doctype\s+html|<html|<script|<style)/i.test(csvText);
        if (looksLikeHtml) {
          throw new Error('Sheet returned HTML/login page — use Publish to web (.csv) URL');
        }
        rowObjects = csvRowsToObjects(csvText);
        if (rowObjects.length === 0) {
          throw new Error('No lead rows found in CSV response');
        }
        const firstKeys = Object.keys(rowObjects[0]);
        const hasLeadHeaders = firstKeys.some(
          (k) => k === 'customer name' || k === 'name' || k === 'street address' || k === 'address'
        );
        if (!hasLeadHeaders) {
          throw new Error('CSV headers mismatch — expected Customer Name & Street Address');
        }
      }

      const result = mergeExternalRows(rowObjects, 'sheet');
      state.sync.lastSyncedAt = new Date().toISOString();
      state.sync.lastSyncMode = mode;
      state.sync.lastSyncError = '';
      persistSyncConfig();
      renderDashboard();

      if (!silent) {
        showToast(
          `Synced ${result.totalSheetRows} rows (${result.added} added, ${result.updated} updated)`
        );
      }
    } catch (err) {
      const msg = err && err.message ? err.message : 'Network error';
      state.sync.lastSyncError = msg;
      persistSyncConfig();
      if (!silent) {
        showToast(`Sync failed — using offline cache (${msg})`);
      }
    } finally {
      state.isSyncing = false;
      updateSyncStatusUI();
    }
  }

  async function pushToSheet(payload) {
    if (getActiveSyncMode() !== 'apps-script') return;
    try {
      const res = await fetch(state.sync.appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && data.ok) {
        state.sync.lastSyncedAt = data.updatedAt || new Date().toISOString();
        state.sync.lastSyncError = '';
        persistSyncConfig();
        updateSyncStatusUI();
      }
    } catch {
      state.sync.lastSyncError = 'Push pending';
      updateSyncStatusUI();
      showToast('Saved locally — Sheet push pending');
    }
  }

  async function pushAllLeadsToSheet() {
    if (getActiveSyncMode() !== 'apps-script') {
      showToast('Configure Apps Script Web App URL for two-way sync.');
      return;
    }
    if (state.leads.length === 0) {
      showToast('No local leads to push.');
      return;
    }

    state.isSyncing = true;
    updateSyncStatusUI();
    try {
      const res = await fetch(state.sync.appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'bulk_upsert', leads: state.leads }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!data || !data.ok) throw new Error(data && data.error ? data.error : 'Push failed');
      state.sync.lastSyncedAt = data.updatedAt || new Date().toISOString();
      state.sync.lastSyncError = '';
      persistSyncConfig();
      showToast(`Pushed to Sheet (${data.inserted || 0} added, ${data.updated || 0} updated)`);
    } catch (err) {
      state.sync.lastSyncError = err && err.message ? err.message : 'Push failed';
      showToast(`Push failed: ${state.sync.lastSyncError}`);
    } finally {
      state.isSyncing = false;
      updateSyncStatusUI();
    }
  }

  /* ==========================================================================
     Navigation & View Switching
     ========================================================================== */

  function showView(name) {
    const target = name === 'status' || name === 'form' ? name : 'routes';
    state.activeView = target;

    els.routesView.classList.toggle('active', target === 'routes');
    if (els.statusView) els.statusView.classList.toggle('active', target === 'status');
    els.formView.classList.toggle('active', target === 'form');

    els.navRoutesBtn.classList.toggle('active', target === 'routes');
    if (els.navStatusBtn) els.navStatusBtn.classList.toggle('active', target === 'status');
    els.navNewLeadBtn.classList.toggle('active', target === 'form');

    if (els.headerRoutesTab) {
      els.headerRoutesTab.classList.toggle('active', target === 'routes');
      els.headerRoutesTab.setAttribute('aria-selected', target === 'routes' ? 'true' : 'false');
    }
    if (els.headerStatusTab) {
      els.headerStatusTab.classList.toggle('active', target === 'status');
      els.headerStatusTab.setAttribute('aria-selected', target === 'status' ? 'true' : 'false');
    }

    if (target === 'status') {
      renderStatusView();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function ensureSelectOption(selectEl, value) {
    if (!value) return;
    const exists = Array.from(selectEl.options).some((opt) => opt.value === value);
    if (!exists) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = value;
      selectEl.appendChild(opt);
    }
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
    ensureSelectOption(els.leadStatus, lead.status || 'New Lead');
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
    if (lead && (lead.shore === 'East Shore' || lead.shore === 'West Shore' || lead.shore === 'Other')) {
      return lead.shore;
    }
    return getShore(lead ? lead.zone : '');
  }

  function setStatusFilter(nextStatus) {
    state.statusFilter = nextStatus || 'All';
    syncFilterUI();
    renderDashboard();
  }

  function syncFilterUI() {
    els.statusFilterGroup.querySelectorAll('.filter-chip').forEach((btn) => {
      const isActive = btn.dataset.status === state.statusFilter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    const kpiCards = [
      { el: els.kpiTotalCard, status: 'All' },
      { el: els.kpiScheduledCard, status: 'Scheduled' },
      { el: els.kpiCompletedCard, status: 'Completed' },
    ];
    kpiCards.forEach(({ el, status }) => {
      if (!el) return;
      const isActive = state.statusFilter === status;
      el.classList.toggle('active', isActive);
      el.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function syncDynamicStatusPills(allLeads) {
    // Remove previously injected dynamic chips
    els.statusFilterGroup.querySelectorAll('[data-dynamic-status="true"]').forEach((n) => n.remove());

    const known = new Set(['All', ...STATUS_ORDER]);
    const customCounts = new Map();
    allLeads.forEach((lead) => {
      const st = String(lead.status || 'New Lead').trim();
      if (!known.has(st)) {
        customCounts.set(st, (customCounts.get(st) || 0) + 1);
      }
    });

    customCounts.forEach((count, st) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-chip filter-chip-outreach';
      btn.dataset.status = st;
      btn.dataset.dynamicStatus = 'true';
      btn.innerHTML = `${escapeHtml(st)} <span class="chip-count">${count}</span>`;
      els.statusFilterGroup.appendChild(btn);
    });
  }

  function getFilteredLeads() {
    const q = state.searchQuery.trim().toLowerCase();

    return state.leads.filter((lead) => {
      if (state.statusFilter !== 'All' && (lead.status || 'New Lead') !== state.statusFilter) return false;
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

    const statusCounts = {};
    all.forEach((l) => {
      const st = String(l.status || 'New Lead').trim();
      statusCounts[st] = (statusCounts[st] || 0) + 1;
    });

    const scheduledCount = statusCounts['Scheduled'] || 0;
    const completedCount = statusCounts['Completed'] || 0;
    const newCount = statusCounts['New Lead'] || 0;
    const quotedCount = statusCounts['Quoted'] || 0;
    const hotCount = statusCounts['Hot Lead - RFP Pending'] || 0;
    const contactedCount = statusCounts['Contacted - Email'] || 0;
    const followUpMarCount = statusCounts['Follow-Up - Mar 2027'] || 0;
    const followUpCount = statusCounts['Follow-Up - Aug 2027'] || 0;
    const followUpFutureCount = statusCounts['Follow-Up - Future / 2028'] || 0;
    const bouncedCount = statusCounts['Email Bounced - Call/Form'] || 0;
    const phoneOnlyCount = statusCounts['Phone / Form Only'] || 0;
    const notFitCount = statusCounts['Not a Fit'] || 0;
    const declinedCount = statusCounts['Declined - Do Not Follow Up'] || 0;

    els.kpiTotal.textContent = String(all.length);
    els.kpiValue.textContent = formatCurrency(totalPipeline);
    els.kpiScheduled.textContent = String(scheduledCount);
    els.kpiCompleted.textContent = String(completedCount);

    els.countAll.textContent = String(all.length);
    els.countNew.textContent = String(newCount);
    els.countQuoted.textContent = String(quotedCount);
    els.countScheduled.textContent = String(scheduledCount);
    els.countCompleted.textContent = String(completedCount);
    if (els.countHot) els.countHot.textContent = String(hotCount);
    if (els.countContacted) els.countContacted.textContent = String(contactedCount);
    if (els.countFollowUpMar) els.countFollowUpMar.textContent = String(followUpMarCount);
    if (els.countFollowUp) els.countFollowUp.textContent = String(followUpCount);
    if (els.countFollowUpFuture) els.countFollowUpFuture.textContent = String(followUpFutureCount);
    if (els.countBounced) els.countBounced.textContent = String(bouncedCount);
    if (els.countPhoneOnly) els.countPhoneOnly.textContent = String(phoneOnlyCount);
    if (els.countNotFit) els.countNotFit.textContent = String(notFitCount);
    if (els.countDeclined) els.countDeclined.textContent = String(declinedCount);

    syncDynamicStatusPills(all);
    syncFilterUI();
    updateSyncStatusUI();
    if (typeof renderStatusView === 'function') {
      renderStatusView();
    }

    els.toolsLeadCount.textContent = String(all.length);

    const filtered = getFilteredLeads();
    const filteredValue = sumPrices(filtered);

    if (all.length === 0) {
      els.resultsMeta.textContent = '';
      els.routeGroups.innerHTML = `
        <div class="empty-state">
          <h3>No leads saved yet</h3>
          <p>Connect your Google Sheet, import a CSV, or add your first Rush Royalties LLC customer lead.</p>
          <div class="empty-actions">
            <button type="button" class="btn btn-gold" data-action="new-lead">+ Add New Lead</button>
            <button type="button" class="btn btn-outline-light" data-action="open-sync">Connect Google Sheet</button>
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

    const filterLabel = state.statusFilter === 'All' ? '' : ` &bull; Filter: <strong>${escapeHtml(state.statusFilter)}</strong>`;
    els.resultsMeta.innerHTML = `<span>Showing <strong>${filtered.length}</strong> of ${all.length} leads${filterLabel}</span><span>Filtered total: <strong>${formatCurrency(filteredValue)}</strong></span>`;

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
          const shores = Array.from(new Set(items.map((l) => getLeadShore(l))));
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
    const currentStatus = lead.status || 'New Lead';
    const nextStatus = nextStatusLabel(currentStatus);
    const hasServices = Array.isArray(lead.services) && lead.services.length > 0;
    const isUnquoted = !hasServices && !(Number(lead.finalPrice) > 0) && !lead.isPriceOverridden;

    const servicesHtml = hasServices
      ? lead.services
          .map((key) => `<span class="service-tag">${escapeHtml(SERVICES[key] ? SERVICES[key].label : key)}</span>`)
          .join('')
      : '';

    const coreOptions = CORE_STATUS_ORDER.map(
      (st) => `<option value="${escapeHtml(st)}"${currentStatus === st ? ' selected' : ''}>${escapeHtml(st)}</option>`
    ).join('');
    const outreachOptions = OUTREACH_STATUS_ORDER.map(
      (st) => `<option value="${escapeHtml(st)}"${currentStatus === st ? ' selected' : ''}>${escapeHtml(st)}</option>`
    ).join('');
    const customOption =
      !STATUS_ORDER.includes(currentStatus)
        ? `<option value="${escapeHtml(currentStatus)}" selected>${escapeHtml(currentStatus)}</option>`
        : '';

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
      <article class="lead-card${currentStatus === 'Completed' ? ' is-completed' : ''}" data-lead-id="${escapeHtml(lead.id)}">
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
          <span class="status-badge ${statusClass(currentStatus)}">${currentStatus === 'Completed' ? '&#10003; ' : ''}${escapeHtml(currentStatus)}</span>
          <span class="meta-pill">${escapeHtml(lead.preferredDay || 'Flexible')}</span>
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
              <optgroup label="Core Pipeline">${coreOptions}</optgroup>
              <optgroup label="Outreach">${outreachOptions}</optgroup>
              ${customOption}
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
     Status Tab: Follow-Up Buckets, Contact Extraction & Quick Actions
     ========================================================================== */

  const STATUS_BUCKETS = [
    { key: 'hot', label: 'Hot Leads & Replies', order: 1 },
    { key: 'emailed', label: 'Emailed / No Response', order: 2 },
    { key: 'calltext', label: 'Follow Up: Call / Text', order: 3 },
    { key: 'future', label: 'Future Follow-Up', order: 4 },
    { key: 'new', label: 'New Leads', order: 5 },
    { key: 'notfit', label: 'Not a Fit', order: 6 },
  ];

  const BUCKET_META = Object.fromEntries(STATUS_BUCKETS.map((b) => [b.key, b]));

  function extractLeadEmails(lead) {
    const found = [];
    const seen = new Set();
    const pushEmail = (raw) => {
      const cleaned = String(raw || '').trim().replace(/[),.;:]+$/g, '');
      if (!cleaned || !cleaned.includes('@')) return;
      const lower = cleaned.toLowerCase();
      if (lower === 'rushjustin55@gmail.com' || lower === 'landscaping@rushroyalties.com') return;
      if (seen.has(lower)) return;
      seen.add(lower);
      found.push(cleaned);
    };

    const contact = String(lead.contact || '').trim();
    if (contact.includes('@')) {
      (contact.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).forEach(pushEmail);
    }

    const notes = String(lead.notes || '');
    (notes.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).forEach(pushEmail);

    return found;
  }

  function extractLeadPhones(lead) {
    const found = [];
    const seen = new Set();
    const pushPhone = (raw) => {
      const display = String(raw || '').trim();
      const digits = display.replace(/[^\d]/g, '');
      const normalized = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits;
      if (normalized.length !== 10) return;
      if (seen.has(normalized)) return;
      seen.add(normalized);
      found.push({
        display,
        tel: `+1${normalized}`,
        sms: `+1${normalized}`,
      });
    };

    const phonePattern = /(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]\d{3}[\s.-]\d{4}/g;
    const contact = String(lead.contact || '');
    (contact.match(phonePattern) || []).forEach(pushPhone);

    const notes = String(lead.notes || '');
    (notes.match(phonePattern) || []).forEach(pushPhone);

    return found;
  }

  function parseIsoDatesFromText(text) {
    const matches = String(text || '').match(/\b202\d-\d{2}-\d{2}\b/g) || [];
    return matches.filter((iso) => {
      const d = new Date(`${iso}T12:00:00`);
      return !Number.isNaN(d.getTime());
    });
  }

  function extractEmailSentInfo(lead) {
    const notes = String(lead.notes || '');
    let sentDate = '';
    let sentCount = 0;

    if (lead.lastContacted) {
      const explicitDates = parseIsoDatesFromText(lead.lastContacted);
      if (explicitDates.length > 0) sentDate = explicitDates[0];
    }

    const segments = notes.split('|');
    segments.forEach((seg) => {
      if (/(email sent|intro email|combined grounds \+ painting email|batch \d+)/i.test(seg) && !/bounced|blocked/i.test(seg)) {
        sentCount += 1;
        const dates = parseIsoDatesFromText(seg);
        if (dates.length > 0) {
          sentDate = dates[dates.length - 1];
        }
      }
    });

    if (sentCount === 0 && String(lead.status || '').trim() === 'Contacted - Email') {
      sentCount = 1;
    }

    if (!sentDate) {
      const allDates = parseIsoDatesFromText(notes);
      if (allDates.length > 0) {
        sentDate = allDates[0];
      }
    }

    let daysSince = null;
    let formattedDate = '';
    if (sentDate) {
      const d = new Date(`${sentDate}T12:00:00`);
      if (!Number.isNaN(d.getTime())) {
        const now = new Date();
        const todayNoon = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
        daysSince = Math.max(0, Math.floor((todayNoon.getTime() - d.getTime()) / 86400000));
        formattedDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
      }
    }

    return { sentCount, sentDate, formattedDate, daysSince };
  }

  function formatDaysAgoLabel(daysSince) {
    if (daysSince === null || daysSince === undefined) return '';
    if (daysSince === 0) return 'sent today';
    if (daysSince === 1) return '1 day ago';
    return `${daysSince} days ago`;
  }

  function classifyLeadBucket(lead) {
    const status = String(lead.status || 'New Lead').trim();
    const statusLower = status.toLowerCase();
    const notes = String(lead.notes || '');
    const notesLower = notes.toLowerCase();
    const actionText = `${lead.followUpAction || ''} ${lead.nextStep || ''}`.toLowerCase();

    const isOoo = /\b(ooo|auto-reply|out of office|holiday auto-reply)\b/i.test(notes);
    const hasHumanReply = /\b(replied|reply|will send an rfp|interested)\b/i.test(notes) && !isOoo;

    // 1. Not a Fit / Declined
    if (
      statusLower.includes('not a fit') ||
      statusLower.includes('declined') ||
      statusLower.includes('do not follow') ||
      statusLower.includes('unsubscribed')
    ) {
      return { bucket: 'notfit', tag: status === 'Not a Fit' ? '' : 'Declined', tagClass: '' };
    }

    // 2. Follow Up: Call / Text (explicit bounced, phone/form, or action column flag)
    if (
      statusLower.includes('bounced') ||
      statusLower.includes('phone / form') ||
      statusLower.includes('call/form') ||
      /\b(call|text|sms|phone)\b/i.test(actionText)
    ) {
      const isBounced = statusLower.includes('bounced');
      return {
        bucket: 'calltext',
        tag: isBounced ? 'Email Bounced' : 'Phone / Form',
        tagClass: 'is-hot',
      };
    }

    // 3. Future Follow-Up (Mar 2027, Aug 2027, Future / 2028, etc.)
    if (
      statusLower.includes('follow-up') ||
      statusLower.includes('follow up') ||
      /202[7-9]|203\d/.test(statusLower)
    ) {
      return {
        bucket: 'future',
        tag: status.replace(/^Follow-Up\s*-\s*/i, '') || 'Future',
        tagClass: '',
      };
    }

    // 4. Hot Leads & Active Replies / OOO
    if (
      statusLower.includes('hot lead') ||
      statusLower.includes('rfp') ||
      statusLower === 'quoted' ||
      (statusLower === 'contacted - email' && (isOoo || hasHumanReply))
    ) {
      if (statusLower.includes('rfp') || statusLower.includes('hot lead')) {
        return { bucket: 'hot', tag: 'Hot Lead / RFP', tagClass: 'is-hot' };
      }
      if (isOoo) {
        return { bucket: 'hot', tag: 'OOO Auto-Reply', tagClass: 'is-ooo' };
      }
      if (hasHumanReply) {
        return { bucket: 'hot', tag: 'Replied', tagClass: 'is-hot' };
      }
      return { bucket: 'hot', tag: 'Quoted', tagClass: 'is-hot' };
    }

    // 5. Emailed / No Response
    if (statusLower.includes('contacted - email') || statusLower.includes('emailed')) {
      return { bucket: 'emailed', tag: '', tagClass: '' };
    }

    // 6. New Leads (default)
    if (statusLower === 'new lead' || statusLower === '') {
      return { bucket: 'new', tag: '', tagClass: '' };
    }

    // Fallback for Scheduled / Completed / custom statuses
    if (statusLower === 'scheduled' || statusLower === 'completed') {
      return { bucket: 'hot', tag: status, tagClass: '' };
    }
    return { bucket: 'new', tag: status, tagClass: '' };
  }

  function renderStatusView() {
    if (!els.statusView || !els.statusLeadGroups) return;

    const all = state.leads;
    const classified = all.map((lead) => ({
      lead,
      info: classifyLeadBucket(lead),
      sent: extractEmailSentInfo(lead),
      phones: extractLeadPhones(lead),
      emails: extractLeadEmails(lead),
    }));

    const counts = { all: all.length, hot: 0, emailed: 0, calltext: 0, future: 0, new: 0, notfit: 0 };
    classified.forEach(({ info }) => {
      if (counts[info.bucket] !== undefined) counts[info.bucket] += 1;
    });

    if (els.statusTotalPill) {
      els.statusTotalPill.textContent = `${all.length} ${all.length === 1 ? 'lead' : 'leads'}`;
    }

    if (els.bucketCountHot) els.bucketCountHot.textContent = String(counts.hot);
    if (els.bucketCountEmailed) els.bucketCountEmailed.textContent = String(counts.emailed);
    if (els.bucketCountCallText) els.bucketCountCallText.textContent = String(counts.calltext);
    if (els.bucketCountFuture) els.bucketCountFuture.textContent = String(counts.future);
    if (els.bucketCountNew) els.bucketCountNew.textContent = String(counts.new);
    if (els.bucketCountNotFit) els.bucketCountNotFit.textContent = String(counts.notfit);

    if (els.pillCountAll) els.pillCountAll.textContent = String(counts.all);
    if (els.pillCountHot) els.pillCountHot.textContent = String(counts.hot);
    if (els.pillCountEmailed) els.pillCountEmailed.textContent = String(counts.emailed);
    if (els.pillCountCallText) els.pillCountCallText.textContent = String(counts.calltext);
    if (els.pillCountFuture) els.pillCountFuture.textContent = String(counts.future);
    if (els.pillCountNew) els.pillCountNew.textContent = String(counts.new);
    if (els.pillCountNotFit) els.pillCountNotFit.textContent = String(counts.notfit);

    // Sync active highlight on bucket cards & pills
    if (els.statusBucketGrid) {
      els.statusBucketGrid.querySelectorAll('.bucket-card').forEach((card) => {
        const isActive = card.dataset.bucket === state.statusBucketFilter;
        card.classList.toggle('active', isActive);
        card.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }
    if (els.statusBucketPills) {
      els.statusBucketPills.querySelectorAll('.filter-chip').forEach((btn) => {
        const isActive = btn.dataset.bucket === state.statusBucketFilter;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
    }

    const q = state.statusSearchQuery.trim().toLowerCase();
    const filtered = classified.filter(({ lead, info, phones, emails }) => {
      if (state.statusBucketFilter !== 'all' && info.bucket !== state.statusBucketFilter) return false;
      const shore = getLeadShore(lead);
      if (state.statusShoreFilter !== 'All' && shore !== state.statusShoreFilter) return false;
      if (q) {
        const haystack = [
          lead.name,
          lead.contact,
          lead.address,
          lead.zone,
          shore,
          lead.status,
          lead.notes,
          lead.followUpAction,
          lead.nextStep,
          lead.followUpDate,
          phones.map((p) => p.display).join(' '),
          emails.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (all.length === 0) {
      if (els.statusResultsMeta) els.statusResultsMeta.textContent = '';
      els.statusLeadGroups.innerHTML = `
        <div class="empty-state">
          <h3>No leads synced yet</h3>
          <p>Connect your Google Sheet CSV URL in Sync Settings to track outreach stages.</p>
          <div class="empty-actions">
            <button type="button" class="btn btn-gold" data-action="open-sync">Connect Google Sheet</button>
          </div>
        </div>`;
      return;
    }

    if (filtered.length === 0) {
      if (els.statusResultsMeta) els.statusResultsMeta.textContent = '0 matching leads';
      els.statusLeadGroups.innerHTML = `
        <div class="empty-state">
          <h3>No matching leads in this stage</h3>
          <p>Try clearing your search or switching to All Stages.</p>
          <div class="empty-actions">
            <button type="button" class="btn btn-gold" data-action="clear-status-filters">Reset Filters</button>
          </div>
        </div>`;
      return;
    }

    const activeLabel =
      state.statusBucketFilter === 'all'
        ? ''
        : ` &bull; Stage: <strong>${escapeHtml(BUCKET_META[state.statusBucketFilter]?.label || state.statusBucketFilter)}</strong>`;
    if (els.statusResultsMeta) {
      els.statusResultsMeta.innerHTML = `<span>Showing <strong>${filtered.length}</strong> of ${all.length} leads${activeLabel}</span>`;
    }

    // Group filtered items by bucket in priority order
    const grouped = new Map();
    STATUS_BUCKETS.forEach((b) => grouped.set(b.key, []));
    filtered.forEach((item) => {
      if (!grouped.has(item.info.bucket)) grouped.set(item.info.bucket, []);
      grouped.get(item.info.bucket).push(item);
    });

    els.statusLeadGroups.innerHTML = STATUS_BUCKETS.filter((b) => (grouped.get(b.key) || []).length > 0)
      .map((b) => {
        const items = grouped.get(b.key);
        const countLabel = items.length === 1 ? '1 lead' : `${items.length} leads`;
        // Sort emailed leads by oldest sent first (or alphabetically when no date)
        if (b.key === 'emailed') {
          items.sort((a, c) => (a.sent.sentDate || '9999').localeCompare(c.sent.sentDate || '9999'));
        } else {
          items.sort((a, c) => String(a.lead.name || '').localeCompare(String(c.lead.name || '')));
        }
        return `
          <section class="route-group">
            <div class="group-header">
              <div class="group-title-wrap">
                <h2 class="group-title">${escapeHtml(b.label)}</h2>
              </div>
              <span class="group-meta">${countLabel}</span>
            </div>
            <div class="cards-grid">${items.map(renderStatusLeadCard).join('')}</div>
          </section>`;
      })
      .join('');
  }

  function renderStatusLeadCard(item) {
    const { lead, info, sent, phones, emails } = item;
    const shore = getLeadShore(lead);
    const currentStatus = lead.status || 'New Lead';
    const encodedAddress = encodeURIComponent(lead.address || '');
    const mapsUrl = `https://maps.apple.com/?q=${encodedAddress}`;

    const primaryPhone = phones[0] || null;
    const primaryEmail = emails[0] || '';

    let sentBannerHtml = '';
    if (info.bucket === 'emailed') {
      const countText = sent.sentCount === 1 ? '1 email sent / no response' : `${sent.sentCount} emails sent / no response`;
      const dateText = sent.formattedDate ? ` &bull; ${escapeHtml(sent.formattedDate)}` : '';
      const agoText = sent.daysSince !== null ? ` (${escapeHtml(formatDaysAgoLabel(sent.daysSince))})` : '';
      sentBannerHtml = `<div class="status-sent-banner">${escapeHtml(countText)}${dateText}${agoText}</div>`;
    } else if (info.bucket === 'hot') {
      const dateText = sent.formattedDate ? `Last touch: ${escapeHtml(sent.formattedDate)} (${escapeHtml(formatDaysAgoLabel(sent.daysSince))})` : 'Active lead — review latest note';
      sentBannerHtml = `<div class="status-sent-banner is-hot">${dateText}</div>`;
    } else if (info.bucket === 'calltext') {
      const reason = currentStatus.toLowerCase().includes('bounced')
        ? 'Email bounced — follow up by phone, text, or web form'
        : 'Reach out by phone, text, or website contact form';
      sentBannerHtml = `<div class="status-sent-banner is-calltext">${escapeHtml(reason)}</div>`;
    }

    const extraPills = [];
    if (lead.followUpAction) extraPills.push(`<span class="status-extra-pill">Action: ${escapeHtml(lead.followUpAction)}</span>`);
    if (lead.nextStep) extraPills.push(`<span class="status-extra-pill">Next: ${escapeHtml(lead.nextStep)}</span>`);
    if (lead.followUpDate) extraPills.push(`<span class="status-extra-pill">Due: ${escapeHtml(lead.followUpDate)}</span>`);
    const extraRowHtml = extraPills.length > 0 ? `<div class="status-extra-row">${extraPills.join('')}</div>` : '';

    const quickBtns = [];
    if (primaryPhone) {
      quickBtns.push(`<a class="quick-action-btn is-call" href="tel:${escapeHtml(primaryPhone.tel)}" aria-label="Call ${escapeHtml(lead.name)}">&#9742; Call</a>`);
      quickBtns.push(`<a class="quick-action-btn is-text" href="sms:${escapeHtml(primaryPhone.sms)}" aria-label="Text ${escapeHtml(lead.name)}">&#128172; Text</a>`);
    }
    if (primaryEmail) {
      quickBtns.push(`<a class="quick-action-btn is-email" href="mailto:${escapeHtml(primaryEmail)}" aria-label="Email ${escapeHtml(lead.name)}">&#9993; Email</a>`);
    }
    const quickRowHtml = quickBtns.length > 0 ? `<div class="quick-actions-row">${quickBtns.join('')}</div>` : '';

    const coreOptions = CORE_STATUS_ORDER.map(
      (st) => `<option value="${escapeHtml(st)}"${currentStatus === st ? ' selected' : ''}>${escapeHtml(st)}</option>`
    ).join('');
    const outreachOptions = OUTREACH_STATUS_ORDER.map(
      (st) => `<option value="${escapeHtml(st)}"${currentStatus === st ? ' selected' : ''}>${escapeHtml(st)}</option>`
    ).join('');
    const customOption =
      !STATUS_ORDER.includes(currentStatus)
        ? `<option value="${escapeHtml(currentStatus)}" selected>${escapeHtml(currentStatus)}</option>`
        : '';

    return `
      <article class="lead-card" data-lead-id="${escapeHtml(lead.id)}">
        <div class="lead-top">
          <div class="lead-identity">
            <h3 class="lead-name">${escapeHtml(lead.name)}</h3>
            <div class="status-card-contact-meta">
              ${primaryPhone ? `<span>${escapeHtml(primaryPhone.display)}</span>` : ''}
              ${primaryEmail ? `<span>${escapeHtml(primaryEmail)}</span>` : ''}
            </div>
          </div>
        </div>

        <div class="lead-badges">
          <span class="status-badge ${statusClass(currentStatus)}">${escapeHtml(currentStatus)}</span>
          ${info.tag ? `<span class="status-bucket-tag ${info.tagClass}">${escapeHtml(info.tag)}</span>` : ''}
          ${lead.zone ? `<span class="meta-pill">${escapeHtml(lead.zone)}</span>` : ''}
          <span class="shore-tag ${shoreClass(shore)}">${escapeHtml(shore)}</span>
        </div>

        ${sentBannerHtml}
        ${extraRowHtml}

        ${lead.address ? `
        <div class="lead-address-row">
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
            <path d="M10 18s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10z" stroke="#0A0A0C" stroke-width="2" fill="#F2C12E"/>
            <circle cx="10" cy="8" r="2" fill="#0A0A0C"/>
          </svg>
          <span>${escapeHtml(lead.address)}</span>
        </div>` : ''}

        ${lead.notes ? `<p class="lead-notes">${escapeHtml(lead.notes)}</p>` : ''}

        ${quickRowHtml}

        <div class="status-card-foot-row">
          <select class="status-select" aria-label="Status for ${escapeHtml(lead.name)}" data-action="change-status" data-id="${escapeHtml(lead.id)}">
            <optgroup label="Core Pipeline">${coreOptions}</optgroup>
            <optgroup label="Outreach">${outreachOptions}</optgroup>
            ${customOption}
          </select>
          <a class="card-action-btn" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">Maps</a>
          <button type="button" class="card-action-btn" data-action="edit-lead" data-id="${escapeHtml(lead.id)}">Edit</button>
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
        getLeadShore(lead),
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
     CSV Import (Flexible header mapping; preserves all outreach statuses)
     ========================================================================== */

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
    const rowObjects = csvRowsToObjects(csvText);
    if (rowObjects.length === 0) {
      showToast('No lead rows found in CSV.');
      return { added: 0, updated: 0, error: 'empty' };
    }

    const firstKeys = Object.keys(rowObjects[0]);
    const hasName = firstKeys.some((k) => k === 'customer name' || k === 'name');
    const hasAddr = firstKeys.some((k) => k === 'street address' || k === 'address');

    if (!hasName && !hasAddr) {
      showToast('CSV must include Customer Name and Street Address columns.');
      return { added: 0, updated: 0, error: 'header_mismatch' };
    }

    const result = mergeExternalRows(rowObjects, 'csv');
    showToast(
      `Imported CSV: ${result.added} added, ${result.updated} updated`
    );
    return { ...result, error: null };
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
    const shore = getShore(zone);

    if (state.editingId) {
      const idx = state.leads.findIndex((l) => l.id === state.editingId);
      let updatedLead = null;
      if (idx !== -1) {
        updatedLead = {
          ...state.leads[idx],
          name,
          contact,
          address,
          zone,
          shore,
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
        state.leads[idx] = updatedLead;
      }
      persistLeads();
      renderDashboard();
      showView('routes');
      showToast(`Updated ${name}`);
      if (updatedLead) pushToSheet({ action: 'upsert', lead: updatedLead });
    } else {
      const newLead = {
        id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name,
        contact,
        address,
        zone,
        shore,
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
      pushToSheet({ action: 'upsert', lead: newLead });
    }
  }

  function updateLeadStatus(id, newStatus) {
    const lead = state.leads.find((l) => l.id === id);
    if (!lead || !newStatus) return;
    lead.status = newStatus;
    lead.updatedAt = new Date().toISOString();
    persistLeads();
    renderDashboard();
    showToast(`${lead.name} → ${newStatus}`);
    pushToSheet({
      action: 'status',
      lead: { name: lead.name, address: lead.address, status: lead.status, notes: lead.notes },
    });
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
        pushToSheet({ action: 'delete', lead: { name: lead.name, address: lead.address } });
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
    if (els.navStatusBtn) els.navStatusBtn.addEventListener('click', () => showView('status'));
    if (els.headerRoutesTab) els.headerRoutesTab.addEventListener('click', () => showView('routes'));
    if (els.headerStatusTab) els.headerStatusTab.addEventListener('click', () => showView('status'));
    if (els.openSyncSettingsStatusBtn) els.openSyncSettingsStatusBtn.addEventListener('click', openSyncModal);
    els.headerSyncBtn.addEventListener('click', () => syncFromSheet({ silent: false }));
    els.headerNewLeadBtn.addEventListener('click', openNewLeadForm);
    els.navNewLeadBtn.addEventListener('click', openNewLeadForm);
    els.headerExportBtn.addEventListener('click', exportToCSV);
    els.navExportBtn.addEventListener('click', exportToCSV);

    els.openSyncSettingsInlineBtn.addEventListener('click', openSyncModal);

    // Clickable KPI stat cards
    [els.kpiTotalCard, els.kpiScheduledCard, els.kpiCompletedCard].forEach((card) => {
      if (!card) return;
      card.addEventListener('click', () => {
        const targetStatus = card.dataset.kpiStatus || 'All';
        setStatusFilter(targetStatus);
      });
    });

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
      setStatusFilter(btn.dataset.status);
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
      } else if (action === 'open-sync') {
        openSyncModal();
      } else if (action === 'restore-sample') {
        state.leads = createSampleLeads();
        persistLeads();
        renderDashboard();
        showToast('Sample Harrisburg leads loaded.');
      } else if (action === 'clear-filters') {
        state.shoreFilter = 'All';
        state.searchQuery = '';
        els.searchInput.value = '';
        els.clearSearchBtn.classList.add('hidden');
        els.shoreFilterGroup.querySelectorAll('.shore-chip').forEach((b) => {
          b.classList.toggle('active', b.dataset.shore === 'All');
        });
        setStatusFilter('All');
      }
    });

    els.routeGroups.addEventListener('change', (e) => {
      const select = e.target.closest('[data-action="change-status"]');
      if (!select) return;
      updateLeadStatus(select.dataset.id, select.value);
    });

    // Status tab bucket cards
    if (els.statusBucketGrid) {
      els.statusBucketGrid.addEventListener('click', (e) => {
        const card = e.target.closest('[data-bucket]');
        if (!card) return;
        const bucket = card.dataset.bucket;
        state.statusBucketFilter = state.statusBucketFilter === bucket ? 'all' : bucket;
        renderStatusView();
      });
    }

    // Status tab filter pills
    if (els.statusBucketPills) {
      els.statusBucketPills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-bucket]');
        if (!btn) return;
        state.statusBucketFilter = btn.dataset.bucket || 'all';
        renderStatusView();
      });
    }

    // Status tab shore toggle
    if (els.statusShoreFilterGroup) {
      els.statusShoreFilterGroup.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-shore]');
        if (!btn) return;
        state.statusShoreFilter = btn.dataset.shore || 'All';
        els.statusShoreFilterGroup.querySelectorAll('.shore-chip').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderStatusView();
      });
    }

    // Status tab search
    if (els.statusSearchInput) {
      els.statusSearchInput.addEventListener('input', () => {
        state.statusSearchQuery = els.statusSearchInput.value;
        if (els.clearStatusSearchBtn) {
          els.clearStatusSearchBtn.classList.toggle('hidden', !state.statusSearchQuery);
        }
        renderStatusView();
      });
    }

    if (els.clearStatusSearchBtn) {
      els.clearStatusSearchBtn.addEventListener('click', () => {
        state.statusSearchQuery = '';
        els.statusSearchInput.value = '';
        els.clearStatusSearchBtn.classList.add('hidden');
        els.statusSearchInput.focus();
        renderStatusView();
      });
    }

    // Delegated actions on Status view cards & empty state
    if (els.statusLeadGroups) {
      els.statusLeadGroups.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;
        const action = target.dataset.action;
        const id = target.dataset.id;
        if (action === 'edit-lead') {
          openEditLeadForm(id);
        } else if (action === 'open-sync') {
          openSyncModal();
        } else if (action === 'clear-status-filters') {
          state.statusBucketFilter = 'all';
          state.statusShoreFilter = 'All';
          state.statusSearchQuery = '';
          if (els.statusSearchInput) els.statusSearchInput.value = '';
          if (els.clearStatusSearchBtn) els.clearStatusSearchBtn.classList.add('hidden');
          if (els.statusShoreFilterGroup) {
            els.statusShoreFilterGroup.querySelectorAll('.shore-chip').forEach((b) => {
              b.classList.toggle('active', b.dataset.shore === 'All');
            });
          }
          renderStatusView();
        }
      });

      els.statusLeadGroups.addEventListener('change', (e) => {
        const select = e.target.closest('[data-action="change-status"]');
        if (!select) return;
        updateLeadStatus(select.dataset.id, select.value);
      });
    }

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
      updateSyncStatusUI();
      els.toolsModal.classList.remove('hidden');
    });
    els.closeToolsBtn.addEventListener('click', () => els.toolsModal.classList.add('hidden'));
    els.toolsModal.addEventListener('click', (e) => {
      if (e.target === els.toolsModal) els.toolsModal.classList.add('hidden');
    });
    els.toolsSyncNowBtn.addEventListener('click', () => {
      els.toolsModal.classList.add('hidden');
      syncFromSheet({ silent: false });
    });
    els.toolsSyncSettingsBtn.addEventListener('click', () => {
      els.toolsModal.classList.add('hidden');
      openSyncModal();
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

    // Sync settings modal
    els.closeSyncBtn.addEventListener('click', closeSyncModal);
    els.syncModal.addEventListener('click', (e) => {
      if (e.target === els.syncModal) closeSyncModal();
    });
    els.saveSyncSettingsBtn.addEventListener('click', () => {
      state.sync.csvUrl = els.syncCsvUrlInput.value.trim();
      state.sync.appsScriptUrl = els.syncAppsScriptUrlInput.value.trim();
      state.sync.autoSync = els.syncAutoToggle.checked;
      state.sync.lastSyncError = '';
      persistSyncConfig();
      closeSyncModal();
      updateSyncStatusUI();
      if (getActiveSyncMode() !== 'none') {
        syncFromSheet({ silent: false });
      } else {
        showToast('Sync settings saved (offline only).');
      }
    });
    els.pushAllToSheetBtn.addEventListener('click', () => {
      pushAllLeadsToSheet();
    });
    els.clearSyncSettingsBtn.addEventListener('click', () => {
      openConfirm({
        title: 'Clear sync URLs?',
        message: 'Remove the saved Google Sheet CSV and Apps Script URLs from this device? Local leads remain untouched.',
        confirmText: 'Clear URLs',
        onConfirm: () => {
          state.sync = defaultSyncConfig();
          persistSyncConfig();
          closeSyncModal();
          updateSyncStatusUI();
          showToast('Sync URLs cleared.');
        },
      });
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
        closeSyncModal();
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
      navigator.serviceWorker.register('./sw.js').then((reg) => {
        if (reg && typeof reg.update === 'function') {
          reg.update().catch(() => {});
        }
      }).catch(() => {
        // Silently ignore registration issues on unsupported/restricted origins
      });
    });
  }

  /* ==========================================================================
     Boot
     ========================================================================== */

  loadLeads();
  loadSyncConfig();
  bindEvents();
  updateQuoteUI(true);
  renderDashboard();
  registerServiceWorker();

  // Auto-sync on launch when a Google Sheet URL is configured
  if (state.sync.autoSync !== false && getActiveSyncMode() !== 'none') {
    syncFromSheet({ silent: true });
  }
})();
