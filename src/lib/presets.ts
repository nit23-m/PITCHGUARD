import { StartupBrief } from '@/types/agent';

export const STARTUP_PRESETS: StartupBrief[] = [
  {
    name: 'PulseGrid AI',
    tagline: 'Autonomous energy-load balancing for mid-sized European factories',
    stage: 'Seed',
    problem:
      'Industrial manufacturers in Europe lose 18-24% of their energy budget to peak-tariff spikes and manual HVAC/machinery scheduling.',
    solution:
      'A lightweight edge agent that connects to existing PLC/SCADA meters and shifts non-critical loads to off-peak renewable windows with human-in-the-loop override.',
    traction:
      '3 paid pilot factories in Lyon & Stuttgart (€4.2k MRR), 19% average electricity bill reduction over 90 days, 11 factories on waitlist.',
    targetRaise: '€1.2M Seed at €6M post-money cap',
    investorType: 'Impact / Climate',
  },
  {
    name: 'VeriFlow',
    tagline: 'Zero-hallucination compliance copilot for EU AI Act audits',
    stage: 'Pre-Seed',
    problem:
      'B2B SaaS teams spend 120+ engineering hours preparing technical documentation and risk logs for EU AI Act & SOC2 audits.',
    solution:
      'Automated repo & prompt-trace scanner that drafts audit-ready Annex IV documentation and flags high-risk model flows for human sign-off.',
    traction:
      '14 design partners, 2LOIs worth €36k ARR, open-source CLI with 640 GitHub stars.',
    targetRaise: '€600k Pre-Seed SAFE',
    investorType: 'Institutional Seed',
  },
  {
    name: 'ShelfSense',
    tagline: 'Computer-vision stockout alerts for independent pharmacies',
    stage: 'Pre-Seed',
    problem:
      'Independent pharmacies miss 11% of OTC sales due to silent shelf stockouts and manual end-of-day inventory checks.',
    solution:
      'Runs on existing €40/mo security cameras using quantized open-weight vision models to alert pharmacists on WhatsApp when key SKUs drop below threshold.',
    traction:
      '8 pharmacies live in Paris, 94% alert precision, €1,600 MRR, 0% churn after 4 months.',
    targetRaise: '€450k Pre-Seed',
    investorType: 'Angel / Micro-VC',
  },
];
