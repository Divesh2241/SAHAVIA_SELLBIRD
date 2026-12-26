import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Bell,
  Building2,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  Flame,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Target,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  LedgerTooltip,
  Modal,
  Select,
  Tabs,
  Textarea,
} from '@/components/ui';
import {
  INITIAL_SELLBIRD_LEADS,
  SELLBIRD_SKIP_LIST,
  SELLBIRD_TEAM,
  SELLBIRD_WAVES,
  SellbirdLead,
  SellbirdPriority,
  SellbirdStatus,
  SellbirdVertical,
  SellbirdWave,
} from '@/data/sellbirdLeads';
import { cn, formatINR, uid } from '@/lib/utils';

const STORAGE_KEY = 'sellbird_outbound_crm_v2';

interface TeamNotifLog {
  id: string;
  leadId: string;
  leadName: string;
  channel: 'Gmail Web' | 'Mail App' | 'WhatsApp Copy' | 'Call Script Copy' | 'Team Alert Log';
  ccRecipients: string[];
  toEmail: string;
  subject: string;
  createdAt: string;
}

interface SellbirdStore {
  leads: SellbirdLead[];
  logs: TeamNotifLog[];
  notifySuryansh: boolean;
  notifyRudra: boolean;
  ccDivesh: boolean;
}

function loadStore(): SellbirdStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SellbirdStore;
      if (parsed && Array.isArray(parsed.leads) && parsed.leads.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seeded dataset
  }
  return {
    leads: INITIAL_SELLBIRD_LEADS,
    logs: [
      {
        id: 'sb-log-seed-1',
        leadId: 'SB-01',
        leadName: 'Dr. Abhiti Singh Dental Clinic',
        channel: 'Team Alert Log',
        ccRecipients: ['suryanshthakurwk@gmail.com', 'work.rudramehla@gmail.com'],
        toEmail: 'dr.abhitisingh@yahoo.in',
        subject: 'Wave 1 Priority — GK-2 clinic using free Wix page (phone + email ready)',
        createdAt: '26 Dec, 07:00 PM',
      },
    ],
    notifySuryansh: true,
    notifyRudra: true,
    ccDivesh: true,
  };
}

function nowLabel(): string {
  return new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export const SellbirdDashboard: React.FC = () => {
  const [store, setStore] = useState<SellbirdStore>(loadStore);
  const [tab, setTab] = useState<'leads' | 'team' | 'skip'>('leads');
  const [waveFilter, setWaveFilter] = useState<'all' | SellbirdWave>('today');
  const [search, setSearch] = useState('');
  const [cityFilter, setCityFilter] = useState<'all' | 'karnal' | 'ncr'>('all');
  const [verticalFilter, setVerticalFilter] = useState<'all' | SellbirdVertical>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | SellbirdPriority>('all');
  const [phoneOnly, setPhoneOnly] = useState(false);
  const [clusterFilter, setClusterFilter] = useState<string>('all');

  // Lead Brief & Email Composer modal
  const [selectedLead, setSelectedLead] = useState<SellbirdLead | null>(null);
  const [mailTo, setMailTo] = useState('');
  const [mailSubject, setMailSubject] = useState('');
  const [mailBody, setMailBody] = useState('');
  const [leadNotes, setLeadNotes] = useState('');

  // Add Prospect modal
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newVertical, setNewVertical] = useState<SellbirdVertical>('Clinic');
  const [newWave, setNewWave] = useState<SellbirdWave>('today');
  const [newCity, setNewCity] = useState('Karnal');
  const [newAddress, setNewAddress] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newProblem, setNewProblem] = useState('No real website of their own — only directory listings.');
  const [newOffer, setNewOffer] = useState('A clean website with direct booking and automatic WhatsApp reminders.');
  const [newDeal, setNewDeal] = useState(40000);
  const [newPriority, setNewPriority] = useState<SellbirdPriority>('Hot');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  const activeCcEmails = useMemo(() => {
    const list: string[] = [];
    if (store.notifySuryansh) list.push('suryanshthakurwk@gmail.com');
    if (store.notifyRudra) list.push('work.rudramehla@gmail.com');
    if (store.ccDivesh) list.push('itsdivesh221@gmail.com');
    return list;
  }, [store.notifySuryansh, store.notifyRudra, store.ccDivesh]);

  const openLead = (lead: SellbirdLead) => {
    setSelectedLead(lead);
    setMailTo(lead.emailHint || '');
    setMailSubject(lead.emailSubject);
    setMailBody(lead.emailBody);
    setLeadNotes(lead.notes || '');
  };

  const updateLeadStatus = (id: string, status: SellbirdStatus) => {
    setStore((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, status, lastContact: nowLabel() } : l)),
    }));
    setSelectedLead((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
    toast.success(`Status updated to ${status}`);
  };

  const saveLeadNotes = (id: string, notes: string) => {
    setStore((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, notes } : l)),
    }));
    toast.success('Notes saved');
  };

  const logOutreach = (lead: SellbirdLead, channel: TeamNotifLog['channel'], toVal: string, subjectVal: string) => {
    const entry: TeamNotifLog = {
      id: uid('sb-log'),
      leadId: lead.id,
      leadName: lead.name,
      channel,
      ccRecipients: activeCcEmails,
      toEmail: toVal || '(lookup needed)',
      subject: subjectVal,
      createdAt: nowLabel(),
    };
    setStore((prev) => ({
      ...prev,
      logs: [entry, ...prev.logs],
      leads:
        channel === 'Call Script Copy'
          ? prev.leads
          : prev.leads.map((l) =>
              l.id === lead.id && l.status === 'New' ? { ...l, status: 'Contacted', lastContact: nowLabel() } : l
            ),
    }));
    if (channel !== 'Call Script Copy') {
      setSelectedLead((prev) =>
        prev && prev.id === lead.id && prev.status === 'New' ? { ...prev, status: 'Contacted' } : prev
      );
    }
    toast.success(
      channel === 'Call Script Copy'
        ? 'Call script copied for Rudra'
        : `Logged outreach with ${activeCcEmails.length} team CC recipient(s)`
    );
  };

  const openGmailCompose = (lead: SellbirdLead) => {
    const params = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: mailTo.trim(),
      cc: activeCcEmails.join(','),
      su: mailSubject,
      body: mailBody,
    });
    window.open(`https://mail.google.com/mail/?${params.toString()}`, '_blank', 'noopener,noreferrer');
    logOutreach(lead, 'Gmail Web', mailTo.trim(), mailSubject);
  };

  const openMailto = (lead: SellbirdLead) => {
    const cc = encodeURIComponent(activeCcEmails.join(','));
    const su = encodeURIComponent(mailSubject);
    const body = encodeURIComponent(mailBody);
    window.location.href = `mailto:${encodeURIComponent(mailTo.trim())}?cc=${cc}&subject=${su}&body=${body}`;
    logOutreach(lead, 'Mail App', mailTo.trim(), mailSubject);
  };

  const copyFullEmail = () => {
    const text = `To: ${mailTo || '[client-email]'}\nCC: ${activeCcEmails.join(', ')}\nSubject: ${mailSubject}\n\n${mailBody}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    toast.success('Copied email with team CC');
  };

  const copyWhatsapp = (lead: SellbirdLead) => {
    navigator.clipboard?.writeText(lead.whatsappDraft).catch(() => {});
    logOutreach(lead, 'WhatsApp Copy', lead.phone, `WhatsApp pitch · ${lead.name}`);
  };

  const copyCallScript = (lead: SellbirdLead) => {
    navigator.clipboard?.writeText(lead.callScript).catch(() => {});
    logOutreach(lead, 'Call Script Copy', lead.phone, `10-sec call line · ${lead.name}`);
  };

  const exportCsv = () => {
    const cols = [
      'ID',
      'Wave',
      'Wave Date',
      'Business',
      'Contact',
      'Type',
      'City',
      'Area',
      'Phone',
      'Email',
      'Current Online Status',
      'Priority',
      'Est Value INR',
      'Status',
      'What We Offer',
      '10-Second Call Line',
      'CC Team',
    ];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = store.leads.map((l) =>
      [
        l.id,
        l.wave,
        l.waveDate,
        l.name,
        l.contactName,
        l.vertical,
        l.city,
        l.address,
        l.phone,
        l.emailHint,
        l.currentStatus,
        l.priority,
        l.estDeal,
        l.status,
        l.offer,
        l.callScript,
        activeCcEmails.join('; '),
      ]
        .map(esc)
        .join(',')
    );
    const blob = new Blob([`\uFEFF${cols.join(',')}\n${rows.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Sellbird_60_High_End_Clients.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported all 60 clients to CSV');
  };

  const resetAll = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStore(loadStore());
    setWaveFilter('today');
    toast.success('Reset to the 60 verified clients across 3 waves');
  };

  const waveCounts = useMemo(() => {
    const out: Record<SellbirdWave, { total: number; hot: number; phones: number; value: number }> = {
      today: { total: 0, hot: 0, phones: 0, value: 0 },
      tuesday: { total: 0, hot: 0, phones: 0, value: 0 },
      friday: { total: 0, hot: 0, phones: 0, value: 0 },
    };
    store.leads.forEach((l) => {
      out[l.wave].total++;
      if (l.priority === 'Hot') out[l.wave].hot++;
      if (l.hasVerifiedPhone) out[l.wave].phones++;
      out[l.wave].value += l.estDeal;
    });
    return out;
  }, [store.leads]);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return store.leads.filter((l) => {
      if (waveFilter !== 'all' && l.wave !== waveFilter) return false;
      if (cityFilter === 'karnal' && l.city !== 'Karnal') return false;
      if (cityFilter === 'ncr' && l.city === 'Karnal') return false;
      if (verticalFilter !== 'all' && l.vertical !== verticalFilter) return false;
      if (priorityFilter !== 'all' && l.priority !== priorityFilter) return false;
      if (phoneOnly && !l.hasVerifiedPhone) return false;
      if (clusterFilter !== 'all' && l.cluster !== clusterFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.address.toLowerCase().includes(q) ||
        l.tierLabel.toLowerCase().includes(q) ||
        l.offer.toLowerCase().includes(q) ||
        l.callScript.toLowerCase().includes(q) ||
        l.problems.some((g) => g.toLowerCase().includes(q))
      );
    });
  }, [store.leads, waveFilter, search, cityFilter, verticalFilter, priorityFilter, phoneOnly, clusterFilter]);

  const metrics = useMemo(() => {
    const total = store.leads.length;
    const hot = store.leads.filter((l) => l.priority === 'Hot').length;
    const phones = store.leads.filter((l) => l.hasVerifiedPhone).length;
    const pipeline = store.leads.reduce((a, l) => a + l.estDeal, 0);
    const contacted = store.leads.filter((l) => l.status !== 'New').length;
    const won = store.leads.filter((l) => l.status === 'Won').length;
    return { total, hot, phones, pipeline, contacted, won };
  }, [store.leads]);

  const clusters = useMemo(() => {
    const map: Record<string, { cluster: string; total: number; hot: number; value: number }> = {};
    store.leads.forEach((l) => {
      if (!map[l.cluster]) map[l.cluster] = { cluster: l.cluster, total: 0, hot: 0, value: 0 };
      map[l.cluster].total++;
      if (l.priority === 'Hot') map[l.cluster].hot++;
      map[l.cluster].value += l.estDeal;
    });
    return Object.values(map).sort((a, b) => b.hot - a.hot || b.value - a.value);
  }, [store.leads]);

  const verticalChart = useMemo(() => {
    const verts: SellbirdVertical[] = ['Clinic', 'Education / Coaching', 'Gym / Fitness'];
    return verts.map((v) => ({
      name: v === 'Education / Coaching' ? 'Coaching' : v === 'Gym / Fitness' ? 'Gyms' : 'Clinics',
      pipeline: Math.round(store.leads.filter((l) => l.vertical === v).reduce((a, l) => a + l.estDeal, 0) / 1000),
    }));
  }, [store.leads]);

  const clusterChart = clusters.map((c) => ({
    name: c.cluster.replace('West & North Delhi', 'W/N Delhi'),
    Hot: c.hot,
    Warm: c.total - c.hot,
  }));

  const activeWaveMeta = SELLBIRD_WAVES.find((w) => w.key === waveFilter);

  return (
    <div className="min-h-screen bg-[#EFEAE0] text-[#141413] w-full max-w-full overflow-x-clip">
      {/* Header Bar */}
      <header className="obsidian-pass text-white border-b border-white/10">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-8 py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#E2A27A]">
              <span className="h-1.5 w-1.5 bg-[#C87143]" />
              <span>Sahavia · Sellbird Client List</span>
            </div>
            <h1 className="font-display text-[24px] sm:text-[30px] font-medium tracking-[-0.03em] leading-tight">
              60 High-Value Clients · 3-Day Outreach Plan
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-white/65">
              <span>
                Lead: <strong className="text-white">itsdivesh221@gmail.com</strong>
              </span>
              <span className="opacity-40">·</span>
              <span>
                Team CC: <strong className="text-[#E2A27A]">suryanshthakurwk@gmail.com</strong> ·{' '}
                <strong className="text-[#E2A27A]">work.rudramehla@gmail.com</strong>
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="bg-transparent border-white/20 text-white hover:bg-white/10"
              onClick={exportCsv}
            >
              <Download className="h-3.5 w-3.5" /> Export Excel/CSV
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="bg-transparent border-white/20 text-white/80 hover:bg-white/10"
              onClick={resetAll}
              title="Reset local changes"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Add Client
            </Button>
          </div>
        </div>
        <div className="copper-hairline opacity-80" />
      </header>

      <main className="max-w-[1360px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6 min-w-0">
        {/* Executive KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="ivory-tile rounded-[6px] border border-[#E0D9CC] p-4 sm:p-5">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7D766B]">Verified Clients</div>
            <div className="font-display text-[30px] font-medium tabular-nums leading-none mt-2">{metrics.total}</div>
            <div className="text-[12px] text-[#7D766B] mt-1.5">20 Today · 20 Tue · 20 Fri</div>
          </div>

          <button
            onClick={() => {
              setTab('leads');
              setWaveFilter('all');
              setPhoneOnly(!phoneOnly);
            }}
            className="text-left rounded-[6px] bg-gradient-to-br from-[#2B1D1A] to-[#181514] border border-[#C87143]/40 p-4 sm:p-5 text-white hover:border-[#C87143] transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#E2A27A]">Direct Phones Ready</span>
              <Phone className="h-4 w-4 text-[#E2A27A]" />
            </div>
            <div className="font-display text-[30px] font-medium tabular-nums leading-none mt-2">{metrics.phones}</div>
            <div className="text-[12px] text-white/65 mt-1.5">Tap to show ready-to-call leads</div>
          </button>

          <div className="ivory-tile rounded-[6px] border border-[#E0D9CC] p-4 sm:p-5">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7D766B]">Potential Value</div>
            <div className="font-display text-[28px] font-medium tabular-nums leading-none mt-2 text-[#141413]">
              {formatINR(metrics.pipeline)}
            </div>
            <div className="text-[12px] text-[#7D766B] mt-1.5">
              {metrics.hot} hot priority · {metrics.won} closed
            </div>
          </div>

          <button
            onClick={() => setTab('team')}
            className="text-left ivory-tile rounded-[6px] border border-[#E0D9CC] p-4 sm:p-5 hover:border-[#C87143]/50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#7D766B]">Team Updates</span>
              <Bell className="h-4 w-4 text-[#C87143]" />
            </div>
            <div className="font-display text-[30px] font-medium tabular-nums leading-none mt-2">{metrics.contacted}</div>
            <div className="text-[12px] text-[#7D766B] mt-1.5">
              contacted · {activeCcEmails.length} CC emails ON
            </div>
          </button>
        </div>

        {/* Navigation Tabs */}
        <Tabs
          active={tab}
          onChange={(k) => setTab(k as typeof tab)}
          tabs={[
            { key: 'leads', label: 'Outreach Schedule (60 Clients)', count: filteredLeads.length },
            { key: 'team', label: 'Team CC & Activity Log', count: store.logs.length },
            { key: 'skip', label: 'Simple Call Guide & Skip List' },
          ]}
        />

        {/* ===================== TAB 1: 3-WAVE CLIENT SCHEDULE ===================== */}
        {tab === 'leads' && (
          <div className="space-y-6">
            {/* 3 Wave Schedule Cards */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {SELLBIRD_WAVES.map((w) => {
                const active = waveFilter === w.key;
                const info = waveCounts[w.key];
                return (
                  <button
                    key={w.key}
                    onClick={() => setWaveFilter(w.key)}
                    className={cn(
                      'text-left rounded-[6px] border p-4 transition-colors',
                      active
                        ? 'bg-[#141413] text-white border-[#141413]'
                        : 'ivory-tile border-[#E0D9CC] hover:border-[#C87143]/60 text-foreground'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'text-[10.5px] font-bold uppercase tracking-[0.12em] inline-flex items-center gap-1.5',
                          active ? 'text-[#E2A27A]' : 'text-[#8F4824]'
                        )}
                      >
                        <Calendar className="h-3.5 w-3.5" /> {w.label}
                      </span>
                      <span
                        className={cn(
                          'text-[11px] font-semibold px-1.5 py-0.5 rounded-[2px] tabular-nums',
                          active ? 'bg-white/15 text-white' : 'bg-[#FBF1EB] text-[#8F4824]'
                        )}
                      >
                        {info.total}
                      </span>
                    </div>
                    <div className={cn('font-display text-[17px] font-semibold mt-1.5', active ? 'text-white' : 'text-[#141413]')}>
                      {w.dateLabel}
                    </div>
                    <div className={cn('text-[11.5px] mt-1 tabular-nums', active ? 'text-white/65' : 'text-[#7D766B]')}>
                      {info.phones} ready phones · {formatINR(info.value)}
                    </div>
                  </button>
                );
              })}

              <button
                onClick={() => setWaveFilter('all')}
                className={cn(
                  'text-left rounded-[6px] border p-4 transition-colors',
                  waveFilter === 'all'
                    ? 'bg-[#141413] text-white border-[#141413]'
                    : 'ivory-tile border-[#E0D9CC] hover:border-[#C87143]/60 text-foreground'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'text-[10.5px] font-bold uppercase tracking-[0.12em]',
                      waveFilter === 'all' ? 'text-[#E2A27A]' : 'text-[#7D766B]'
                    )}
                  >
                    Full Week View
                  </span>
                  <span
                    className={cn(
                      'text-[11px] font-semibold px-1.5 py-0.5 rounded-[2px] tabular-nums',
                      waveFilter === 'all' ? 'bg-white/15 text-white' : 'bg-surface-muted text-foreground'
                    )}
                  >
                    {metrics.total}
                  </span>
                </div>
                <div
                  className={cn(
                    'font-display text-[17px] font-semibold mt-1.5',
                    waveFilter === 'all' ? 'text-white' : 'text-[#141413]'
                  )}
                >
                  All 3 Waves Combined
                </div>
                <div className={cn('text-[11.5px] mt-1 tabular-nums', waveFilter === 'all' ? 'text-white/65' : 'text-[#7D766B]')}>
                  {metrics.phones} ready phones · {formatINR(metrics.pipeline)}
                </div>
              </button>
            </div>

            {activeWaveMeta && (
              <div className="rounded-[4px] border border-[#E8BFA7] bg-[#FBF1EB]/75 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#3B2316]">
                <div>
                  <strong>{activeWaveMeta.label} ({activeWaveMeta.dateLabel}):</strong> {activeWaveMeta.goal}
                </div>
                <span className="text-[11.5px] font-semibold text-[#8F4824]">
                  Showing {filteredLeads.length} client(s)
                </span>
              </div>
            )}

            {/* Quick Filters */}
            <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 items-stretch sm:items-center">
              <div className="relative flex-1 min-w-[210px]">
                <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-2.5" />
                <Input
                  className="pl-9 bg-surface"
                  placeholder="Search business, area, doctor, or problem..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Select
                className="sm:w-36 bg-surface"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value as typeof cityFilter)}
              >
                <option value="all">All Cities</option>
                <option value="karnal">Karnal Only</option>
                <option value="ncr">Delhi &amp; NCR</option>
              </Select>
              <Select
                className="sm:w-44 bg-surface"
                value={verticalFilter}
                onChange={(e) => setVerticalFilter(e.target.value as typeof verticalFilter)}
              >
                <option value="all">All Business Types</option>
                <option value="Clinic">Clinics &amp; Doctors</option>
                <option value="Education / Coaching">Coaching &amp; Academies</option>
                <option value="Gym / Fitness">Gyms &amp; Studios</option>
              </Select>
              <Select
                className="sm:w-32 bg-surface"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}
              >
                <option value="all">All Priority</option>
                <option value="Hot">Hot Only</option>
                <option value="Warm">Warm</option>
              </Select>
              <Button
                variant={phoneOnly ? 'success' : 'outline'}
                size="md"
                onClick={() => setPhoneOnly((v) => !v)}
              >
                <Phone className="h-3.5 w-3.5" /> {phoneOnly ? 'Phone Ready: ON' : 'Phone Ready Only'}
              </Button>
            </div>

            {/* Plain-English Prospect Cards */}
            <div className="grid md:grid-cols-2 gap-4">
              {filteredLeads.map((lead) => (
                <Card
                  key={lead.id}
                  className={cn(
                    'flex flex-col overflow-hidden transition-colors',
                    lead.priority === 'Hot' && 'border-[#C87143]/55'
                  )}
                >
                  <div className="p-4 sm:p-5 space-y-3 flex-1">
                    {/* Top Row */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground tabular-nums">
                            {lead.id}
                          </span>
                          <Badge tone={lead.priority === 'Hot' ? 'copper' : 'warning'}>
                            {lead.priority === 'Hot' ? 'High Priority' : 'Warm'}
                          </Badge>
                          <Badge tone="ink">{lead.vertical}</Badge>
                          {lead.hasVerifiedPhone && (
                            <Badge tone="success">
                              <Phone className="h-3 w-3" /> Phone Ready
                            </Badge>
                          )}
                          {lead.emailHint && (
                            <Badge tone="success">
                              <Mail className="h-3 w-3" /> Email Ready
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-display text-[17.5px] font-semibold text-foreground mt-2 leading-snug">
                          {lead.name}
                        </h3>
                        <div className="text-[12px] text-muted-foreground mt-0.5 flex items-center gap-1.5 flex-wrap">
                          <Building2 className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            {lead.city} · {lead.address}
                          </span>
                        </div>
                        <div className="text-[11.5px] text-foreground/80 mt-1.5 flex items-center gap-3 flex-wrap">
                          <span className="inline-flex items-center gap-1 font-medium">
                            <Phone className="h-3 w-3 text-[#1F6A4A]" /> {lead.phone}
                          </span>
                          {lead.emailHint && (
                            <span className="inline-flex items-center gap-1 font-medium text-[#1F6A4A]">
                              <Mail className="h-3 w-3" /> {lead.emailHint}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-display text-[15.5px] font-semibold tabular-nums">
                          {formatINR(lead.estDeal)}
                        </div>
                        <div className="text-[10.5px] text-muted-foreground">est. value</div>
                      </div>
                    </div>

                    {/* What's Missing */}
                    <div className="rounded-[3px] border border-[#E4BFBC] bg-[#FBECEB]/55 p-3 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#A8322D] inline-flex items-center gap-1.5">
                        <AlertCircle className="h-3 w-3" /> What’s Missing ({lead.problemTag})
                      </div>
                      <p className="text-[12.5px] text-[#3F2826] leading-relaxed">{lead.problems[0]}</p>
                    </div>

                    {/* What We Offer */}
                    <div className="rounded-[3px] border border-[#E8BFA7] bg-[#FBF1EB]/60 p-3 space-y-1">
                      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8F4824] inline-flex items-center gap-1.5">
                        <Target className="h-3 w-3" /> What We Offer Them
                      </div>
                      <p className="text-[12.5px] text-[#2B211C] leading-relaxed">{lead.offer}</p>
                    </div>

                    {/* 10-Second Call Line for Rudra */}
                    <div className="rounded-[3px] border border-[#E0D9CC] bg-[#FAF7F2] p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#5C5852]">
                          10-Second Call Line (for Rudra)
                        </span>
                        <button
                          onClick={() => copyCallScript(lead)}
                          className="text-[11px] font-medium text-[#8F4824] hover:underline inline-flex items-center gap-1"
                        >
                          <Copy className="h-3 w-3" /> Copy
                        </button>
                      </div>
                      <p className="text-[12.5px] text-[#1A1A19] leading-relaxed italic">
                        &ldquo;{lead.callScript}&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="px-4 sm:px-5 py-3 border-t border-border bg-surface-muted/35 flex flex-wrap items-center justify-between gap-2">
                    <Select
                      className="h-8 w-36 text-[12px] bg-surface"
                      value={lead.status}
                      onChange={(e) => updateLeadStatus(lead.id, e.target.value as SellbirdStatus)}
                    >
                      {(['New', 'Contacted', 'Replied', 'Demo Booked', 'Won', 'Lost'] as SellbirdStatus[]).map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </Select>

                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => copyWhatsapp(lead)}>
                        <MessageSquare className="h-3.5 w-3.5" /> Copy WhatsApp
                      </Button>
                      <Button size="sm" onClick={() => openLead(lead)}>
                        <Mail className="h-3.5 w-3.5" /> Brief &amp; Email <ArrowUpRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {filteredLeads.length === 0 && (
              <Card>
                <CardContent className="text-center py-10 text-muted-foreground text-sm">
                  No clients match those filters. Try switching to &ldquo;All 3 Waves Combined&rdquo; or clearing the search.
                </CardContent>
              </Card>
            )}

            {/* Area Overview & Simple Charts */}
            <div className="grid lg:grid-cols-12 gap-5 pt-2">
              <Card className="lg:col-span-5">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-copper" />
                    <CardTitle>Where the Clients Are (Click Area)</CardTitle>
                  </div>
                  {clusterFilter !== 'all' && (
                    <button
                      onClick={() => setClusterFilter('all')}
                      className="text-[11.5px] font-medium text-copper hover:underline"
                    >
                      Show all areas
                    </button>
                  )}
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 gap-2.5">
                  {clusters.map((c) => {
                    const active = clusterFilter === c.cluster;
                    return (
                      <button
                        key={c.cluster}
                        onClick={() => setClusterFilter(active ? 'all' : c.cluster)}
                        className={cn(
                          'p-3 rounded-[4px] border text-left transition-colors min-w-0',
                          active ? 'bg-[#141413] text-white border-[#141413]' : 'bg-surface border-border hover:border-copper/50'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={cn('text-[12px] font-semibold truncate', active ? 'text-white' : 'text-foreground')}>
                            {c.cluster}
                          </span>
                          <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-[2px] bg-[#C87143] text-white shrink-0 tabular-nums">
                            {c.hot} Hot
                          </span>
                        </div>
                        <div className={cn('text-[11.5px] mt-1 tabular-nums', active ? 'text-white/65' : 'text-muted-foreground')}>
                          {c.total} clients · {formatINR(c.value)}
                        </div>
                      </button>
                    );
                  })}
                </CardContent>
              </Card>

              <Card className="lg:col-span-4">
                <CardHeader>
                  <CardTitle>Hot vs Warm by Area</CardTitle>
                </CardHeader>
                <CardContent className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={clusterChart} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                        angle={-15}
                        textAnchor="end"
                        height={40}
                      />
                      <YAxis
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<LedgerTooltip format="count" />} cursor={{ fill: 'rgba(20,20,19,0.04)' }} />
                      <Legend wrapperStyle={{ fontSize: '11px' }} iconType="square" iconSize={8} />
                      <Bar dataKey="Hot" stackId="a" fill="#C87143" maxBarSize={26} />
                      <Bar dataKey="Warm" stackId="a" fill="#181817" radius={[2, 2, 0, 0]} maxBarSize={26} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="lg:col-span-3">
                <CardHeader>
                  <CardTitle>Value (₹k) by Business Type</CardTitle>
                </CardHeader>
                <CardContent className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={verticalChart} margin={{ top: 8, right: 8, left: -8, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v) => `₹${v}k`}
                      />
                      <Tooltip content={<LedgerTooltip format="inr" />} cursor={{ fill: 'rgba(20,20,19,0.04)' }} />
                      <Bar dataKey="pipeline" name="Est. Value" fill="#1F6A4A" radius={[2, 2, 0, 0]} maxBarSize={36} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* ===================== TAB 2: TEAM CC & ACTIVITY LOG ===================== */}
        {tab === 'team' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-5">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-copper" />
                  <CardTitle>Who Gets Copied (CC) on Emails</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <label className="flex items-center justify-between gap-3 p-3.5 rounded-[4px] border border-border bg-surface cursor-pointer">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold">Suryansh Thakur</div>
                    <div className="text-[12px] text-muted-foreground truncate">suryanshthakurwk@gmail.com</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={store.notifySuryansh}
                    onChange={(e) => setStore((p) => ({ ...p, notifySuryansh: e.target.checked }))}
                    className="h-4 w-4 accent-[#C87143]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3.5 rounded-[4px] border border-border bg-surface cursor-pointer">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold">Rudra Mehla (Sales / Calling)</div>
                    <div className="text-[12px] text-muted-foreground truncate">work.rudramehla@gmail.com</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={store.notifyRudra}
                    onChange={(e) => setStore((p) => ({ ...p, notifyRudra: e.target.checked }))}
                    className="h-4 w-4 accent-[#C87143]"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3.5 rounded-[4px] border border-border bg-surface cursor-pointer">
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold">Divesh Kumar (Founder)</div>
                    <div className="text-[12px] text-muted-foreground truncate">itsdivesh221@gmail.com</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={store.ccDivesh}
                    onChange={(e) => setStore((p) => ({ ...p, ccDivesh: e.target.checked }))}
                    className="h-4 w-4 accent-[#C87143]"
                  />
                </label>

                <div className="rounded-[3px] border border-[#E8BFA7] bg-[#FBF1EB]/60 p-3.5 text-[12px] text-[#5E3219] leading-relaxed">
                  <strong>How email copying works:</strong> Clicking <strong>Open in Gmail (with CC)</strong> opens your
                  real Gmail inbox with all checked team members automatically added in CC, so everyone stays updated on
                  every client reply.
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Team Activity Log ({store.logs.length})</CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-border">
                {store.logs.map((log) => (
                  <div key={log.id} className="p-4 sm:p-5 space-y-1.5 text-[12.5px]">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-foreground">{log.leadName}</span>
                        <Badge tone={log.channel === 'Gmail Web' ? 'success' : 'copper'}>{log.channel}</Badge>
                      </div>
                      <span className="text-[11.5px] text-muted-foreground tabular-nums">{log.createdAt}</span>
                    </div>
                    <div className="text-muted-foreground">{log.subject}</div>
                    <div className="text-[11.5px] text-copper-700 break-words">
                      <strong>CC:</strong> {log.ccRecipients.join(', ')}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ===================== TAB 3: SIMPLE CALL GUIDE & SKIP LIST ===================== */}
        {tab === 'skip' && (
          <div className="grid lg:grid-cols-12 gap-5">
            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle>Simple 3-Step Calling Guide (for Rudra)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-[13px] leading-relaxed text-muted-foreground">
                <div className="rounded-[4px] border border-[#E0D9CC] bg-[#FAF7F2] p-3.5 space-y-1">
                  <div className="font-semibold text-foreground">Step 1 — Start with Wave 1 &ldquo;Phone Ready&rdquo;</div>
                  <p>
                    Click <strong>Today</strong> and tap <strong>Phone Ready Only</strong>. Those clients already have
                    verified numbers ready to call or WhatsApp right away.
                  </p>
                </div>
                <div className="rounded-[4px] border border-[#E0D9CC] bg-[#FAF7F2] p-3.5 space-y-1">
                  <div className="font-semibold text-foreground">Step 2 — Read the 10-Second Line &amp; Keep It Simple</div>
                  <p>
                    Never use technical words. Just say two things: <em>&ldquo;When people search your name on Google,
                    they do not see your own website&rdquo;</em> and <em>&ldquo;Can I send a 2-minute sample on
                    WhatsApp?&rdquo;</em>
                  </p>
                </div>
                <div className="rounded-[4px] border border-[#E0D9CC] bg-[#FAF7F2] p-3.5 space-y-1">
                  <div className="font-semibold text-foreground">Step 3 — Log Status &amp; Keep Team in CC</div>
                  <p>
                    Change the dropdown from <strong>New</strong> to <strong>Contacted</strong>,{' '}
                    <strong>Replied</strong>, or <strong>Demo Booked</strong>. Always email with Suryansh &amp; Divesh
                    in CC so no follow-up gets missed.
                  </p>
                </div>
                <div className="rounded-[4px] border border-[#E8BFA7] bg-[#FBF1EB]/60 p-3.5 space-y-1 text-[#5E3219]">
                  <div className="font-semibold">Quick Reply If They Ask &ldquo;Why Do I Need This?&rdquo;</div>
                  <p>
                    &ldquo;Right now when customers search you, apps like Justdial or Practo show rival businesses right
                    beside you. With your own website and WhatsApp reminders, customers book directly with you.&rdquo;
                  </p>
                </div>
                <p className="text-[11.5px] border-t border-border pt-3">
                  Verified on 26 Dec 2026. Always do a quick 10-second Google check before dialing.
                </p>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 text-oxide" />
                  <CardTitle>Do Not Call — Already Have Websites</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="divide-y divide-border p-0">
                {SELLBIRD_SKIP_LIST.map((row) => (
                  <div key={row.group} className="px-5 py-3.5 text-[13px]">
                    <div className="font-semibold text-foreground">{row.group}</div>
                    <div className="text-muted-foreground text-[12px] mt-0.5 break-words">{row.domains}</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      {/* ===================== FULL BRIEF & EMAIL COMPOSER MODAL ===================== */}
      {selectedLead && (
        <Modal
          open
          onClose={() => setSelectedLead(null)}
          title={selectedLead.name}
          subtitle={`${selectedLead.id} · ${selectedLead.waveDate} · ${selectedLead.city} · Est. ${formatINR(selectedLead.estDeal)}`}
          maxWidth="max-w-2xl"
          footer={
            <>
              <Button variant="outline" size="sm" onClick={copyFullEmail}>
                <Copy className="h-3.5 w-3.5" /> Copy Email
              </Button>
              <Button variant="outline" size="sm" onClick={() => openMailto(selectedLead)}>
                <ExternalLink className="h-3.5 w-3.5" /> Mail App
              </Button>
              <Button size="sm" onClick={() => openGmailCompose(selectedLead)}>
                <Send className="h-3.5 w-3.5" /> Open in Gmail (with CC)
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            {/* Simple Brief */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-[4px] border border-[#E4BFBC] bg-[#FBECEB]/55 p-3.5 space-y-1.5">
                <div className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#A8322D]">
                  What’s Missing
                </div>
                <ul className="space-y-1 text-[12px] text-[#3F2826] list-disc list-inside">
                  {selectedLead.problems.map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[4px] border border-[#E8BFA7] bg-[#FBF1EB]/60 p-3.5 space-y-2">
                <div className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#8F4824]">
                  What We Offer Them
                </div>
                <p className="text-[12px] text-[#2B211C] font-medium leading-relaxed">{selectedLead.offer}</p>
                <div className="text-[11.5px] text-[#6E4936] border-t border-[#E8BFA7]/70 pt-1.5">
                  <strong>Why they have budget:</strong> {selectedLead.whyHighValue}
                </div>
              </div>
            </div>

            {/* Spoken Call Script */}
            <div className="rounded-[4px] border border-[#E0D9CC] bg-[#FAF7F2] p-3.5 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#5C5852]">
                  10-Second Call Script for Rudra
                </span>
                <button
                  onClick={() => copyCallScript(selectedLead)}
                  className="text-[11.5px] font-medium text-[#8F4824] hover:underline inline-flex items-center gap-1"
                >
                  <Copy className="h-3 w-3" /> Copy Script
                </button>
              </div>
              <p className="text-[12.5px] text-[#1A1A19] leading-relaxed italic">&ldquo;{selectedLead.callScript}&rdquo;</p>
            </div>

            {/* Contact Meta */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-muted-foreground border-y border-border py-2.5">
              <span>
                <strong>Phone:</strong> {selectedLead.phone}
              </span>
              <span>
                <strong>Online Now:</strong> {selectedLead.currentStatus}
              </span>
            </div>

            {/* Pre-filled Email Composer */}
            <div className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label>Client Email (To)</Label>
                  <Input
                    value={mailTo}
                    onChange={(e) => setMailTo(e.target.value)}
                    placeholder="contact@business.com (or fill inside Gmail)"
                  />
                </div>
                <div>
                  <Label>Team Copied Automatically (CC)</Label>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeCcEmails.map((em) => (
                      <span
                        key={em}
                        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] rounded-[2px] bg-[#181817] text-white"
                      >
                        <Check className="h-3 w-3 text-[#E2A27A]" /> {em.split('@')[0]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <Label>Email Subject</Label>
                <Input value={mailSubject} onChange={(e) => setMailSubject(e.target.value)} />
              </div>

              <div>
                <Label>Email Message</Label>
                <Textarea
                  className="min-h-[140px] text-[12.5px] leading-relaxed"
                  value={mailBody}
                  onChange={(e) => setMailBody(e.target.value)}
                />
              </div>

              <div>
                <Label>Call Notes (for Divesh, Suryansh &amp; Rudra)</Label>
                <div className="flex gap-2">
                  <Input
                    value={leadNotes}
                    onChange={(e) => setLeadNotes(e.target.value)}
                    placeholder="e.g. Receptionist picked up, asked us to call doctor at 5 PM..."
                  />
                  <Button variant="outline" size="sm" onClick={() => saveLeadNotes(selectedLead.id, leadNotes)}>
                    Save
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ===================== ADD NEW CLIENT MODAL ===================== */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New High-Value Client"
        footer={
          <>
            <Button variant="outline" onClick={() => setAddOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!newName.trim()) return;
                const id = `SB-${String(store.leads.length + 1).padStart(2, '0')}`;
                const waveObj = SELLBIRD_WAVES.find((w) => w.key === newWave)!;
                const hasPhone = /\d{6,}/.test(newPhone);
                const lead: SellbirdLead = {
                  id,
                  wave: newWave,
                  waveDate: waveObj.dateLabel,
                  name: newName.trim(),
                  contactName: newContact.trim() || 'Owner / Admin',
                  vertical: newVertical,
                  city: newCity.trim() || 'Karnal',
                  cluster: newCity.trim() || 'Karnal',
                  address: newAddress.trim() || newCity,
                  phone: newPhone.trim() || 'Lookup on Maps',
                  hasVerifiedPhone: hasPhone,
                  emailHint: newEmail.trim(),
                  tierLabel: 'Added by Team',
                  currentStatus: 'Added manually',
                  problemTag: 'No Website Found',
                  priority: newPriority,
                  estDeal: Number(newDeal) || 40000,
                  status: 'New',
                  problems: [newProblem.trim()],
                  offer: newOffer.trim(),
                  whyHighValue: 'Added manually as a high-potential client by the Sahavia team.',
                  callScript: `Hello ${newContact.trim() || 'team'}. I am calling from Sahavia. We noticed ${newName.trim()} could get more direct clients with a proper website and WhatsApp reminders. Can I send a quick 2-minute sample?`,
                  whatsappDraft: `Hello ${newContact.trim() || 'team'}, this is Rudra from Sahavia (${SELLBIRD_TEAM.owner.email}). We help businesses like ${newName.trim()} with ${newOffer.trim()} May I share a quick 2-minute demo?`,
                  emailSubject: `Quick idea for ${newName.trim()}`,
                  emailBody: `Hello ${newContact.trim() || 'Team'},\n\nI noticed one quick opportunity for ${newName.trim()}:\n• ${newProblem.trim()}\n\nHow Sahavia can help:\n• ${newOffer.trim()}\n\nBest regards,\nDivesh Kumar\nSahavia Digital & Custom Apps\nitsdivesh221@gmail.com`,
                };
                setStore((p) => ({ ...p, leads: [lead, ...p.leads] }));
                setNewName('');
                setNewContact('');
                setNewAddress('');
                setNewPhone('');
                setNewEmail('');
                setAddOpen(false);
                toast.success(`${lead.name} added to ${waveObj.label}`);
              }}
            >
              Add Client
            </Button>
          </>
        }
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <Label>Business Name *</Label>
            <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Verma Skin Clinic" />
          </div>
          <div>
            <Label>Contact / Doctor / Owner</Label>
            <Input value={newContact} onChange={(e) => setNewContact(e.target.value)} />
          </div>
          <div>
            <Label>Phone Number</Label>
            <Input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="+91 ..." />
          </div>
          <div>
            <Label>Email (optional)</Label>
            <Input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="contact@clinic.com" />
          </div>
          <div>
            <Label>Outreach Wave</Label>
            <Select value={newWave} onChange={(e) => setNewWave(e.target.value as SellbirdWave)}>
              <option value="today">Wave 1 · Today (Sat, 26 Dec)</option>
              <option value="tuesday">Wave 2 · Tue, 29 Dec</option>
              <option value="friday">Wave 3 · Fri, 1 Jan</option>
            </Select>
          </div>
          <div>
            <Label>Business Type</Label>
            <Select value={newVertical} onChange={(e) => setNewVertical(e.target.value as SellbirdVertical)}>
              <option value="Clinic">Clinic</option>
              <option value="Education / Coaching">Education / Coaching</option>
              <option value="Gym / Fitness">Gym / Fitness</option>
            </Select>
          </div>
          <div>
            <Label>Priority</Label>
            <Select value={newPriority} onChange={(e) => setNewPriority(e.target.value as SellbirdPriority)}>
              <option value="Hot">Hot (High Priority)</option>
              <option value="Warm">Warm</option>
            </Select>
          </div>
          <div>
            <Label>City</Label>
            <Input value={newCity} onChange={(e) => setNewCity(e.target.value)} />
          </div>
          <div>
            <Label>Est. Value (INR)</Label>
            <Input type="number" value={newDeal} onChange={(e) => setNewDeal(Number(e.target.value))} />
          </div>
          <div className="sm:col-span-2">
            <Label>Area / Address</Label>
            <Input value={newAddress} onChange={(e) => setNewAddress(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Label>What’s Missing (Simple English)</Label>
            <Input value={newProblem} onChange={(e) => setNewProblem(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <Label>What We Offer Them</Label>
            <Input value={newOffer} onChange={(e) => setNewOffer(e.target.value)} />
          </div>
        </div>
      </Modal>
    </div>
  );
};
