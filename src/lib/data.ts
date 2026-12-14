// Conteúdo das páginas Sobre e Projetos. Edite aqui, as páginas se montam sozinhas.
// Cada texto tem versão PT e EN.

type T = { pt: string; en: string };

export const experience: { org: string; role: T; when: T; items: T[] }[] = [
  {
    org: 'Frimesa',
    role: { pt: 'Estagiário de Desenvolvimento', en: 'Software Development Intern' },
    when: { pt: 'set/2026 — atual', en: 'Sep 2026 — present' },
    items: [
      { pt: 'Telas em Oracle Forms, consultas, procedures e relatórios em PL/SQL (Oracle).', en: 'Oracle Forms screens, queries, procedures and reports in PL/SQL (Oracle).' },
    ],
  },
  {
    org: 'Frimesa',
    role: { pt: 'Estagiário de TI · Service Desk N1', en: 'IT Intern · Service Desk L1' },
    when: { pt: 'jan — ago/2026', en: 'Jan — Aug 2026' },
    items: [
      { pt: 'Registro, triagem e escalonamento de chamados nas ferramentas ITSM HALO e SGC.', en: 'Logging, triage and escalation of tickets in the HALO and SGC ITSM tools.' },
      { pt: 'Suporte a estações Windows e redes (TCP/IP, DNS, DHCP); reset e desbloqueio de contas no Active Directory.', en: 'Windows workstation and network support (TCP/IP, DNS, DHCP); password resets and account unlocks in Active Directory.' },
      { pt: 'Acompanhei um caso de malware em estação de trabalho, isolada automaticamente pelo Trend Micro Apex One.', en: 'Followed a malware case on a workstation that was automatically isolated by Trend Micro Apex One.' },
    ],
  },
  {
    org: 'UTFPR / Inovagrad',
    role: { pt: 'Bolsista de Desenvolvimento Tecnológico', en: 'Technology Development Scholarship' },
    when: { pt: 'mai — dez/2026', en: 'May — Dec 2026' },
    items: [
      { pt: 'Monitoramento com Grafana e Grafana Loki: dashboards, alertas e análise de logs.', en: 'Monitoring with Grafana and Grafana Loki: dashboards, alerts and log analysis.' },
      { pt: 'VM na Microsoft Azure com a aplicação em Docker; registros DNS no Cloudflare.', en: 'Microsoft Azure VM running the application in Docker; DNS records on Cloudflare.' },
    ],
  },
  {
    org: 'ADA — Empresa Júnior de TI da UTFPR',
    role: { pt: 'Desenvolvedor', en: 'Developer' },
    when: { pt: '', en: '' },
    items: [
      { pt: 'Automação de atendimento via WhatsApp com Evolution API e n8n; projetos web com APIs REST e SQL.', en: 'WhatsApp support automation with Evolution API and n8n; web projects with REST APIs and SQL.' },
    ],
  },
  {
    org: 'Prefeitura de Medianeira — Secretaria da Saúde (CPD)',
    role: { pt: 'Estagiário de TI', en: 'IT Intern' },
    when: { pt: 'out/2025 — jan/2026', en: 'Oct 2025 — Jan 2026' },
    items: [
      { pt: 'Suporte remoto e presencial (N1 e N2), inventário de ativos e manutenção preventiva.', en: 'Remote and on-site support (L1 and L2), asset inventory and preventive maintenance.' },
    ],
  },
];

export const ctfs: { place: string; name: string }[] = [
  { place: '2º', name: 'CTF SegInfo 2026 · Itaipu Parquetec' },
  { place: '4º', name: 'CTF Latinoware 2026' },
  { place: '9º', name: 'CTF Parquetec 2025' },
  { place: '10º', name: 'Alquymia CTF 2025' },
];

export const learning: { name: string; status: T }[] = [
  { name: 'TryHackMe — Junior Penetration Tester', status: { pt: 'em andamento · top 7%', en: 'in progress · top 7%' } },
  { name: 'CRTA — CyberWarFare Labs', status: { pt: 'em andamento', en: 'in progress' } },
  { name: 'PortSwigger Web Security Academy', status: { pt: 'em andamento', en: 'in progress' } },
  { name: 'Hack The Box Academy — fundamentos', status: { pt: 'em andamento', en: 'in progress' } },
  { name: 'Hackers do Bem (RNP/SENAI-SP)', status: { pt: 'concluído', en: 'completed' } },
];

export type Status = 'prod' | 'done' | 'wip';
export const statusLabel: Record<Status, T> = {
  prod: { pt: 'em produção', en: 'in production' },
  done: { pt: 'concluído', en: 'completed' },
  wip: { pt: 'em andamento', en: 'in progress' },
};

// hidden: true esconde o projeto da página de Projetos (sem apagar os dados)
export const projects: { name: T; status: Status; desc: T; stack: string; link?: T; hidden?: boolean }[] = [
  {
    name: { pt: 'ARAPUCA + plataforma de CTF', en: 'ARAPUCA + CTF platform' },
    status: 'prod',
    hidden: true,
    desc: {
      pt: 'Fundei o primeiro grupo de estudos de cibersegurança da UTFPR Medianeira (projeto de extensão). Montei e mantenho a infraestrutura de CTF do processo seletivo, com detecção de força bruta pelos logs do Nginx e regras próprias de Fail2ban.',
      en: 'Founded the first cybersecurity study group at UTFPR Medianeira (an official extension project). Built and run the CTF infrastructure for its selection process, with brute-force detection from Nginx logs and custom Fail2ban rules.',
    },
    stack: 'Docker · Nginx · Flask · PostgreSQL · Fail2ban · DigitalOcean',
  },
  {
    name: { pt: 'Análise de segurança do ClassHero', en: 'ClassHero security assessment' },
    status: 'done',
    desc: {
      pt: 'Sete vulnerabilidades encontradas e reportadas de forma responsável numa plataforma acadêmica da UTFPR: IDOR/BOLA, exposição de dados pessoais, falhas de lógica de negócio, bypass de progressão, token em localStorage e HTML injection. Cada uma com prova de conceito, CVSS 3.1 (4.6 a 6.5) e correção recomendada.',
      en: 'Seven vulnerabilities found and responsibly reported in a UTFPR academic platform: IDOR/BOLA, personal data exposure, business logic flaws, progression bypass, token in localStorage and HTML injection. Each one with a proof of concept, CVSS 3.1 score (4.6 to 6.5) and a recommended fix.',
    },
    stack: 'Burp Suite · CVSS 3.1 · OWASP Top 10',
  },
  {
    name: { pt: 'Lab Wi-Fi com captive portal', en: 'Wi-Fi lab with captive portal' },
    status: 'done',
    desc: {
      pt: 'Ponto de acesso montado do zero pra estudar ataque em rede sem fio, com DHCP/DNS, NAT e captive portal próprios, e scripts pra subir e derrubar tudo.',
      en: 'Access point built from scratch to study wireless attacks, with its own DHCP/DNS, NAT and captive portal, plus scripts to bring it all up and down.',
    },
    stack: 'hostapd · dnsmasq · nftables · Flask',
    link: { pt: '/posts/lab-wifi-captive-portal/', en: '/posts/lab-wifi-captive-portal/' },
  },
  {
    name: { pt: 'Homelab', en: 'Homelab' },
    status: 'done',
    desc: {
      pt: 'Pi-hole como DNS da casa inteira, acesso remoto pela Tailscale (subnet router), Wake-on-LAN disparado pelo servidor e RDP no desktop.',
      en: 'Pi-hole as DNS for the whole house, remote access through Tailscale (subnet router), Wake-on-LAN triggered by the server and RDP to the desktop.',
    },
    stack: 'Pi-hole · Tailscale · Linux',
  },
  {
    name: { pt: 'Medit', en: 'Medit' },
    status: 'done',
    desc: {
      pt: 'Site de uma comunidade de meditação: agenda de encontros e eventos, páginas de conteúdo e inscrição nos encontros, pra organização parar de acontecer solta no WhatsApp.',
      en: 'Website for a meditation community: schedule of meetings and events, content pages and sign-up for meetings, so organizing stops happening loosely over WhatsApp.',
    },
    stack: 'Flask · SQL · VPS Linux',
  },
  {
    name: { pt: 'Rastreador GPS com ESP8266', en: 'ESP8266 GPS tracker' },
    status: 'done',
    desc: {
      pt: 'Lê coordenadas de um GPS NEO-6M no ESP8266 e envia por HTTP pra um servidor Django que guarda o trajeto.',
      en: 'Reads coordinates from a NEO-6M GPS on an ESP8266 and sends them over HTTP to a Django server that stores the route.',
    },
    stack: 'ESP8266 · C++ · Django · SQLite',
  },
  {
    name: { pt: 'Irrigação automática com ESP32', en: 'Automatic plant watering with ESP32' },
    status: 'wip',
    hidden: true,
    desc: {
      pt: 'Rega automática com ESP32, bomba d’água e peças impressas em 3D.',
      en: 'Automatic watering with an ESP32, a water pump and 3D-printed parts.',
    },
    stack: 'ESP32 · impressão 3D',
  },
];
