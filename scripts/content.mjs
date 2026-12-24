// Every word of the profile lives here. The scenes only decide how it moves.

export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/javier-saguar-46a3a7396/',
  email: 'mailto:saguarjavier@gmail.com',
  portfolio: 'https://portfolio-ashy-three-x3r3sc9h9u.vercel.app',
};

export const HEADER = {
  role: 'PLAYER 1 · DATA ENGINEER',
  name: ['JAVIER', 'SAGUAR'],
  subtitle: 'Final-year Data Engineering student · ETSIT-UPM, Madrid',
  typed: ['BIG DATA PROJECTS', 'CYBERSECURITY AUDITS', 'APPS, TOOLS AND GAMES, BUILT END TO END'],
  bars: ['DATA ENGINEERING', 'CYBERSECURITY'],
  alt: 'Javier Saguar. Player 1, data engineer. Final-year Data Engineering student at ETSIT-UPM, Madrid.',
};

export const BUTTONS = [
  { id: 'linkedin', label: 'LINKEDIN', href: LINKS.linkedin, alt: 'LinkedIn' },
  { id: 'email', label: 'EMAIL', href: LINKS.email, alt: 'Email: saguarjavier@gmail.com' },
  { id: 'portfolio', label: 'PORTFOLIO', href: LINKS.portfolio, alt: 'Portfolio' },
];

export const TITLES = [
  { id: 'about', label: 'ABOUT ME', sub: '', alt: 'About me' },
  { id: 'featured', label: 'FEATURED PROJECTS', sub: '', alt: 'Featured projects' },
  { id: 'quests', label: 'SIDE QUESTS', sub: 'small things I made for game nights', alt: 'Side quests: small things I made for game nights' },
  { id: 'stack', label: 'TECH STACK', sub: '', alt: 'Tech stack' },
  { id: 'certifications', label: 'CERTIFICATIONS', sub: '', alt: 'Certifications' },
];

export const ABOUT = {
  speaker: 'JAVIER',
  paragraphs: [
    "I'm Javier, a final-year **Data Engineering & Systems** student at **ETSIT-UPM** in Madrid. Most of what I build sits where data meets infrastructure: pipelines that stream, store and serve data, and the platforms around them.",
    'I also care about security. I co-founded **FORTIA Security**, a cybersecurity consultancy for small businesses (web security audits, phishing simulations and staff training), and I write my own defensive tools.',
    'And sometimes I build just for fun: party games for my friends, a poker chip counter for nights without chips, and a whole Pokémon fangame.',
    "!!Right now:!! my bachelor's thesis, a cyber situational awareness platform that turns raw security telemetry into correlated, explainable incidents. Redpanda, Sigma rules, multi-stage detection, Neo4j attack graphs and MITRE ATT&CK.",
  ],
  alt: "I'm Javier, a final-year Data Engineering and Systems student at ETSIT-UPM in Madrid. Most of what I build sits where data meets infrastructure: pipelines that stream, store and serve data, and the platforms around them. I also care about security. I co-founded FORTIA Security, a cybersecurity consultancy for small businesses (web security audits, phishing simulations and staff training), and I write my own defensive tools. And sometimes I build just for fun: party games for my friends, a poker chip counter for nights without chips, and a whole Pokémon fangame. Right now: my bachelor's thesis, a cyber situational awareness platform that turns raw security telemetry into correlated, explainable incidents. Redpanda, Sigma rules, multi-stage detection, Neo4j attack graphs and MITRE ATT&CK.",
};

export const PROJECTS = [
  {
    id: 'albertitos', name: 'ALBERTITOS', context: 'HackSpain 2026 · team of 5',
    stat: '540/540', statLabel: 'invoices decided',
    lines: ["Pay, don't pay or escalate, for every invoice.", 'The LLM extracts facts; versioned rules decide.'],
    stack: 'Python · Pydantic · PyMuPDF · SQLite · Next.js',
    href: 'https://github.com/javiersaguar/HS-Maisa',
    alt: "Albertitos, HackSpain 2026, team of 5. Pay, don't pay or escalate, for every invoice: the LLM extracts facts, versioned rules decide. 540 of 540 invoices decided.",
  },
  {
    id: 'happytaxi', name: 'HAPPYTAXI', context: 'University project · team of 5',
    stat: '24.6M', statLabel: 'NYC taxi trips',
    lines: ['Privacy-first data platform for a taxi company,', 'with two chatbots you can drive with hand gestures.'],
    stack: 'Spark (Scala) · Redpanda · MongoDB · Airflow · FastAPI',
    href: 'https://github.com/javiersaguar/PIDS-Proyecto1',
    alt: 'HappyTaxi, university project, team of 5. Privacy-first data platform over 24.6 million NYC taxi trips, with two chatbots you can drive with hand gestures.',
  },
  {
    id: 'flight-delays', name: 'FLIGHT DELAYS', context: 'Big Data in the Cloud · team of 2',
    stat: 'GKE', statLabel: 'Spark in cluster mode',
    lines: ['Flight-delay predictions served through Kafka,', 'Iceberg lakehouse, Airflow + MLflow retraining.'],
    stack: 'Spark ML · Kafka · Cassandra · Iceberg · Kubernetes',
    href: 'https://github.com/javiersaguar/BigData-Pipeline-Flight-Simulation',
    alt: 'Flight Delays, Big Data in the Cloud, team of 2. Flight-delay predictions served through Kafka, with an Iceberg lakehouse and Airflow plus MLflow retraining, on Google Kubernetes Engine.',
  },
  {
    id: 'atalaya', name: 'ATALAYA', context: 'Personal project',
    stat: '4', statLabel: 'modules, one contract',
    lines: ['Defensive security toolkit: header and TLS audits,', 'secret scanning and an SSH honeypot, one CLI.'],
    stack: 'Python · Typer · Pydantic · asyncssh · GitHub Actions',
    href: 'https://github.com/javiersaguar/Ciber-Tool',
    alt: 'Atalaya, personal project. Defensive security toolkit: HTTP header and TLS audits, secret scanning and an SSH honeypot behind one CLI.',
  },
  {
    id: 'bad-drivers', name: 'EUROPEAN BAD DRIVERS', context: 'Personal research project',
    stat: '301,218', statLabel: 'injury crashes analysed',
    lines: ['Where do people drive worse? Official crash data', 'says it depends on the measure. Live observatory.'],
    stack: 'Python · DuckDB · scikit-learn · React · Recharts',
    href: 'https://github.com/javiersaguar/EUROPEAN-BAD-DRIVERS',
    alt: 'European Bad Drivers, personal research project. 301,218 injury crashes analysed: where people drive worse depends on the measure. Live observatory.',
  },
  {
    id: 'pokemon-spain', name: 'POKEMON SPAIN', context: 'Side project · in progress',
    stat: '452', statLabel: 'automated tests',
    lines: ['Non-profit fangame built from the ground up in', 'Godot 4: battles, breeding and a RandomLocke mode.'],
    stack: 'Godot 4 · GDScript · GUT',
    href: 'https://github.com/javiersaguar/Pokemon-FanGame',
    alt: 'Pokémon Spain, side project in progress. Non-profit fangame built from the ground up in Godot 4, with 452 automated tests.',
  },
];

export const DEMOS = [
  { id: 'albertitos', label: 'ALBERTITOS', href: 'https://albertitos.vercel.app', alt: 'Live demo: Albertitos' },
  { id: 'happytaxi', label: 'HAPPYTAXI', href: 'https://happytaxi-javiers-projects-239a8bb6.vercel.app', alt: 'Live demo: HappyTaxi' },
  { id: 'observatory', label: 'OBSERVATORY', href: 'https://javiersaguar.github.io/EUROPEAN-BAD-DRIVERS/', alt: 'Live demo: road-safety observatory' },
];

export const COURSEWORK = {
  title: 'ALSO BUILT FOR CLASS',
  items: [
    { id: 'lidar', name: 'KITTI', lines: ['Object detection (YOLO) and', 'LiDAR-to-camera projection'] },
    { id: 'brain', name: 'BRATS', lines: ['Self-supervised brain tumour', 'detection, contrastive learning'] },
    { id: 'hand', name: 'HAND GESTURES', lines: ['Gesture recognition with', 'MediaPipe and a CNN'] },
  ],
  alt: 'Also built for class: object detection (YOLO) and LiDAR-to-camera projection on KITTI; self-supervised brain tumour detection on BraTS with contrastive learning; hand-gesture recognition with MediaPipe and a CNN.',
};

export const QUESTS = [
  { id: 'poker', name: 'POKER CHIPS', lines: ["A Texas Hold'em chip counter for", 'when nobody brought chips.'], href: 'https://poker-texas.vercel.app', alt: "Poker Chips: a Texas Hold'em chip counter for when nobody brought chips." },
  { id: 'wavelength', name: 'WAVELENGTH', lines: ['The party guessing game,', 'on one phone.'], href: 'https://wavelength-ten-blue.vercel.app', alt: 'Wavelength: the party guessing game, on one phone.' },
  { id: 'tabu', name: 'TABU', lines: ['Cards for game nights.'], href: 'https://tabu-cartas.vercel.app', alt: 'Tabú: cards for game nights.' },
  { id: 'bet366', name: 'BET366', lines: ['A betting house for friends.', 'Points only, never real money.'], href: 'https://bet366-nine.vercel.app', alt: 'Bet366: a betting house for friends. Points only, never real money.' },
];

// [icon, label]. 'text:XYZ' spells an abbreviation when the icon set has no logo.
export const INVENTORY = [
  ['DATA', [
    ['apachespark', 'Spark'], ['apacheflink', 'Flink'], ['apachekafka', 'Kafka'], ['text:RP', 'Redpanda'],
    ['clickhouse', 'ClickHouse'], ['apacheairflow', 'Airflow'], ['databricks', 'Databricks'], ['text:ICE', 'Iceberg'],
    ['neo4j', 'Neo4j'], ['mongodb', 'MongoDB'], ['apachecassandra', 'Cassandra'],
  ]],
  ['SECURITY', [
    ['wireshark', 'Wireshark'], ['text:WZ', 'Wazuh'], ['text:SURI', 'Suricata'], ['owasp', 'OWASP'],
    ['burpsuite', 'Burp Suite'], ['text:NMAP', 'Nmap'], ['vault', 'Vault'], ['text:ATT&CK', 'MITRE ATT&CK'],
  ]],
  ['CLOUD', [
    ['googlecloud', 'Google Cloud'], ['text:AWS', 'AWS'], ['text:AZ', 'Azure'], ['terraform', 'Terraform'],
    ['googlebigquery', 'BigQuery'], ['text:S3', 'S3'], ['cloudflare', 'Cloudflare'], ['minio', 'MinIO'],
  ]],
  ['AI', [
    ['pytorch', 'PyTorch'], ['scikitlearn', 'Scikit-learn'], ['text:XGB', 'XGBoost'], ['huggingface', 'Hugging Face'],
    ['mlflow', 'MLflow'], ['langchain', 'LangChain'], ['langgraph', 'LangGraph'], ['ollama', 'Ollama'],
    ['text:RAG', 'RAG'], ['qdrant', 'Qdrant'],
  ]],
  ['OPS', [
    ['docker', 'Docker'], ['kubernetes', 'Kubernetes'], ['github', 'GitHub'], ['prometheus', 'Prometheus'],
    ['grafana', 'Grafana'], ['helm', 'Helm'], ['opentelemetry', 'OpenTelemetry'], ['linux', 'Linux'],
  ]],
  ['CODE', [
    ['python', 'Python'], ['text:SQL', 'SQL'], ['typescript', 'TypeScript'], ['fastapi', 'FastAPI'],
    ['react', 'React'], ['gnubash', 'Bash'], ['godotengine', 'Godot'], ['scala', 'Scala'], ['pydantic', 'Pydantic'],
  ]],
];

export const INVENTORY_ALT =
  'Tech stack. ' + INVENTORY.map(([cat, items]) => `${cat}: ${items.map((i) => i[1]).join(', ')}.`).join(' ');

export const CERTS = [
  { id: 'google', issuer: 'GOOGLE', icon: 'google', lines: ['Cybersecurity', 'Professional Certificate'], alt: 'Certifications: Google Cybersecurity Professional Certificate.' },
  { id: 'tryhackme', issuer: 'TRYHACKME', icon: 'tryhackme', lines: ['Jr Penetration', 'Tester'], alt: 'Certifications: TryHackMe Jr Penetration Tester.' },
];

export const FOOTER = { text: 'BUILT BLOCK BY BLOCK IN MADRID', alt: 'Built block by block in Madrid.' };
