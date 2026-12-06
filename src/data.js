// All site content lives here, so updating the portfolio means editing this file only.

export const profile = {
  name: 'Ajith Chitta',
  fullName: 'Ajith Reddy Chitta',
  title: 'ML & Generative AI Engineer',
  focus: 'AWS · Document AI · RAG · MLOps',
  email: 'ajithch0306@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ajith-reddy-05656a226/',
  github: 'https://github.com/Ajithchitta',
  phone: '(813) 665-7059',
  phoneHref: 'tel:+18136657059',
  city: 'Brandon, Florida',
  location: 'Brandon, Florida · open to relocate',
  resume: 'Ajith_Chitta_Resume.pdf',      // file in /public — phone number removed for the web
  medium: '',                          // your Medium username (without @) — turns on the Writing section
  goatcounter: '',                     // your GoatCounter code — turns on privacy-friendly visit stats
  intro:
    '5 years taking models from notebook to production in banking, IT and healthcare: RAG assistants, AI agents and document AI on AWS.',
};

export const prompts = [
  'Build a RAG assistant for live service calls',
  'Extract fields from scanned forms with Textract',
  'Route requests with LangGraph + Bedrock Agents',
  'Ship models through SageMaker Pipelines',
  'Guard PII with Presidio + Bedrock Guardrails',
];

export const focusAreas = ['RAG Systems', 'Agentic AI', 'Document AI', 'MLOps on AWS', 'Responsible AI'];

export const about = {
  heading: 'I take models from notebook to production.',
  paragraphs: [
    'I am an ML and Generative AI Engineer with 5 years of taking models from notebook to production in banking, IT and healthcare. Right now I build GenAI features for Bank of America’s EricaAssist, used by representatives on live client calls.',
    'I turn scanned forms, statements and call notes into structured data, build RAG so AI answers come from approved company documents with citations people can check, and design agent workflows that call business systems as tools and hand uncertain cases to a person.',
    'I ship through FastAPI microservices and serverless APIs, set up MLOps so every model is versioned, tested and watched for drift, and protect sensitive data with PII redaction, encryption and guardrails that pass banking and HIPAA reviews.',
  ],
  stats: [
    { value: '5', label: 'Years shipping ML to production' },
    { value: '3', label: 'Industries: banking, IT, healthcare' },
    { value: '4', label: 'Cloud & data certifications' },
    { value: '2', label: 'Clouds: AWS and Azure' },
  ],
};

export const experience = [
  {
    role: 'Senior Software Engineer (ML & Generative AI)',
    company: 'Bank of America',
    dates: 'Jun 2024 – Present',
    project: 'EricaAssist — GenAI assistant for live client calls',
    summary: 'Builds and supports the ML and GenAI features in EricaAssist, the assistant representatives rely on during live client calls.',
    points: [
      'Chose Amazon Bedrock as the model layer, with Claude drafting answers and Llama handling cheaper classification.',
      'Built the document pipeline: Textract reads scanned forms, Comprehend tags PII, and Claude pulls fields into JSON.',
      'Prepared millions of policies, transcripts and case notes for search with PySpark on AWS Glue, orchestrated by Step Functions.',
      'Built RAG over policies, embedding with Bedrock Titan and retrieving through OpenSearch hybrid search with re-ranking.',
      'Designed LangGraph and Bedrock Agents workflows that call servicing APIs as tools and send unsure cases to humans.',
      'Fine-tuned a PyTorch call-reason classifier on SageMaker and an XGBoost model that ranks next-best actions.',
      'Exposed AI features through FastAPI services on Amazon EKS and Lambda functions behind API Gateway, wired into the agent desktop.',
      'Set up MLOps with SageMaker Pipelines, MLflow, Model Registry, pytest and RAGAS checks in GitHub Actions, plus drift alarms that kick off retraining.',
      'Kept customer data safe with Bedrock Guardrails, Presidio PII redaction, KMS encryption, IAM least privilege and audit logs.',
    ],
    tech: ['Bedrock', 'Claude', 'LangGraph', 'OpenSearch', 'SageMaker', 'Textract', 'PyTorch', 'XGBoost', 'FastAPI', 'EKS', 'Terraform', 'RAGAS'],
  },
  {
    role: 'Software Engineer (ML & Document AI)',
    company: 'DXC Technology',
    dates: 'May 2023 – Apr 2024',
    project: 'Enterprise Intelligence program',
    summary: 'Built ML and document AI solutions for insurance and financial services clients on DXC’s Enterprise Intelligence program.',
    points: [
      'Built a claims and contracts pipeline where Textract extracts text, tables and forms, and Python rules check fields.',
      'Fine-tuned a Hugging Face transformer on SageMaker to sort incoming documents by type and send each to the right extraction flow.',
      'Pulled names, dates and amounts with spaCy and Comprehend custom entities, cutting manual data entry.',
      'Tested Amazon Bedrock for summarization soon after its 2023 launch, and built a runbook assistant with LangChain and pgvector.',
      'Trained PyTorch and TensorFlow models for ticket classification and anomaly detection, served from SageMaker endpoints.',
      'Delivered results through FastAPI services on ECS and EKS, with Jenkins and GitHub Actions pipelines and Terraform-built environments.',
    ],
    tech: ['Textract', 'Comprehend', 'Hugging Face', 'spaCy', 'Bedrock', 'LangChain', 'pgvector', 'SageMaker', 'MLflow', 'ECS', 'Terraform'],
  },
  {
    role: 'Programmer Analyst (Data & ML)',
    company: 'Cognizant',
    dates: 'May 2021 – Sep 2022',
    project: 'Client: Microsoft — Remote Patient Monitoring platform',
    summary: 'Started on the data and ML team of a remote patient monitoring platform Cognizant built with Microsoft for clinicians.',
    points: [
      'Built PySpark pipelines on Azure Databricks, run by Azure Data Factory, that cleaned device readings and clinical notes.',
      'Developed TensorFlow LSTM and PyTorch models that spot unusual vital signs and warn clinicians early.',
      'Fine-tuned a Hugging Face BERT model to sort patient messages by urgency, so care teams saw critical ones first.',
      'Read scanned referral and intake forms with Azure Form Recognizer OCR, then parsed key fields with Python.',
      'Served models through Flask and FastAPI APIs in Docker on Kubernetes, tracked in MLflow and deployed through Azure ML.',
      'Explained risk scores to clinicians with SHAP values, and applied HIPAA de-identification, encryption and role-based access.',
    ],
    tech: ['PySpark', 'Databricks', 'Data Factory', 'TensorFlow', 'PyTorch', 'BERT', 'Form Recognizer', 'FastAPI', 'Kubernetes', 'MLflow', 'SHAP'],
  },
];

// kind: 'work' = case study from a job (no public code), 'code' = public GitHub repo,
// 'volunteer' = LeapGen and other volunteer work.
export const projects = [
  {
    kind: 'work',
    name: 'EricaAssist',
    org: 'Bank of America',
    tagline: 'GenAI agent-assist for live customer calls',
    description:
      'RAG answers with cited sources, agent workflows that call servicing APIs, and document extraction, all behind guardrails and model-risk review.',
    tech: ['Bedrock', 'LangGraph', 'OpenSearch', 'SageMaker', 'EKS'],
  },
  {
    kind: 'code',
    name: 'AI Gateway & MCP Server Suite',
    org: 'GitHub · MCP_Server_Project',
    tagline: 'MCP server, security gateway, streaming PII guardrail and fallback router',
    description:
      'Four Python services: an MCP server over stdio that plugs into Claude Desktop, an MCP security gateway, a streaming PII redaction guardrail, and an LLM router with SQLite rate limiting that fails over on 429s, timeouts and 5xx errors. Covered by 200 automated tests.',
    tech: ['Python', 'MCP', 'asyncio', 'httpx', 'SQLite', 'pytest'],
    link: 'https://github.com/Ajithchitta/MCP_Server_Project',
    highlight: '200 tests',
  },
  {
    kind: 'volunteer',
    name: 'Seismic',
    org: 'LeapGen · volunteer',
    tagline: 'AI clinical documentation for healthcare teams',
    description:
      'LeapGen’s product for faster clinical notes, billing codes and value-based care reporting. I made the VBC (value-based care) Summary page dynamic: replaced its mock data with live data flowing from the frontend through middleware and backend services to Azure Cosmos DB, and contributed to the backend. Built on Azure cloud and Azure AI services.',
    tech: ['Azure', 'Azure AI Services', 'Azure Cosmos DB', 'React', 'APIs'],
    link: 'https://www.leapgen.ai/',
  },
  {
    kind: 'volunteer',
    name: 'Data Coffee',
    org: 'LeapGen · volunteer',
    tagline: 'Data governance, synthetic data and an AI assistant',
    description:
      'LeapGen’s data product for privacy-safe synthetic data and faster insights, with a chat assistant for automation. I built a sticky-notes feature in its chat interface and worked on bringing Azure serverless AI agents into the product, built on Azure cloud and Azure AI services.',
    tech: ['Azure', 'Azure AI Services', 'Azure Functions', 'AI agents', 'React'],
    link: 'https://www.leapgen.ai/',
  },
  {
    kind: 'volunteer',
    name: 'SurroundAI',
    org: 'LeapGen · volunteer',
    tagline: 'AI customer-support automation',
    description:
      'LeapGen’s AI assistant that answers routine customer questions around the clock and passes complex cases to people. I contributed to building and improving the product as a volunteer engineer, on Azure cloud and Azure AI services.',
    tech: ['Azure', 'Azure AI Services', 'LLMs', 'RAG', 'Conversational AI'],
    link: 'https://www.leapgen.ai/',
  },
  {
    kind: 'code',
    name: 'RAG Chatbot',
    org: 'GitHub · RAG_CHATBOT',
    tagline: 'Chat with your PDFs',
    description:
      'Loads a folder of PDFs, splits and embeds them in batches into a Chroma vector store, and answers questions with streamed responses from GPT-4o-mini grounded in the retrieved chunks, through a Gradio chat UI.',
    tech: ['LangChain', 'OpenAI', 'Chroma', 'Gradio', 'Python'],
    link: 'https://github.com/Ajithchitta/RAG_CHATBOT',
  },
  {
    kind: 'work',
    name: 'Intelligent Document Processing',
    org: 'DXC Technology',
    tagline: 'Scanned claims and contracts into clean data',
    description:
      'Textract OCR, transformer-based document classification and custom entity extraction that replaced manual data entry for insurance and financial-services clients.',
    tech: ['Textract', 'Hugging Face', 'spaCy', 'Comprehend', 'FastAPI'],
  },
  {
    kind: 'work',
    name: 'Remote Patient Monitoring ML',
    org: 'Cognizant · Microsoft',
    tagline: 'Early warnings from patient vitals',
    description:
      'Anomaly detection on vital signs, urgency ranking of patient messages with BERT, and SHAP explanations clinicians could trust, under HIPAA controls.',
    tech: ['TensorFlow', 'PyTorch', 'BERT', 'Databricks', 'SHAP'],
  },
  {
    kind: 'code',
    name: 'This Portfolio',
    org: 'GitHub · Ajith_Portfolio',
    tagline: 'React + Three.js, with a robot that watches you',
    description:
      'A React and Vite site with a 3D robot built in code with Three.js. Its head follows the cursor (or the phone’s tilt). Deployed to GitHub Pages with GitHub Actions.',
    tech: ['React', 'Vite', 'Three.js', 'GitHub Actions'],
    link: 'https://github.com/Ajithchitta/Ajith_Portfolio',
  },
];

export const skills = [
  { group: 'Generative AI', items: ['Amazon Bedrock (Claude, Llama, Titan)', 'Prompt engineering', 'Fine-tuning', 'RAG', 'AI agents'] },
  { group: 'Agents & Retrieval', items: ['LangGraph', 'LangChain', 'Bedrock Agents', 'OpenSearch', 'pgvector', 'Re-ranking', 'MCP'] },
  { group: 'Document AI & NLP', items: ['Amazon Textract', 'Comprehend', 'Azure Form Recognizer', 'spaCy', 'Hugging Face Transformers'] },
  { group: 'Machine Learning', items: ['Python', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'XGBoost'] },
  { group: 'AWS', items: ['SageMaker', 'Bedrock', 'Lambda', 'API Gateway', 'Step Functions', 'Glue', 'S3', 'EKS', 'ECS', 'CloudWatch'] },
  { group: 'Azure', items: ['Azure AI Services', 'Azure Functions', 'Azure Cosmos DB', 'Azure Form Recognizer', 'Azure Machine Learning', 'Azure Databricks', 'Azure Data Factory'] },
  { group: 'APIs & Containers', items: ['FastAPI', 'Flask', 'REST APIs', 'Docker', 'Kubernetes'] },
  { group: 'MLOps', items: ['SageMaker Pipelines', 'MLflow', 'Model Registry', 'Model Monitor', 'pytest', 'RAGAS', 'GitHub Actions', 'Jenkins'] },
  { group: 'Infrastructure as Code', items: ['Terraform', 'AWS CDK'] },
  { group: 'Responsible AI & Security', items: ['SageMaker Clarify', 'SHAP', 'Model cards', 'Bedrock Guardrails', 'Presidio', 'KMS', 'IAM'] },
  { group: 'Data Engineering', items: ['PySpark', 'AWS Glue', 'Azure Databricks', 'Azure Data Factory'] },
];

export const certifications = [
  { name: 'AWS Certified Machine Learning Engineer – Associate', issuer: 'Amazon Web Services' },
  { name: 'Azure AI Engineer Associate (AI-102)', issuer: 'Microsoft' },
  { name: 'AWS Certified Data Engineer – Associate', issuer: 'Amazon Web Services' },
  { name: 'Databricks Certified Data Engineer Professional', issuer: 'Databricks' },
];

export const education = [
  { degree: 'M.S. Computer Science', school: 'Concordia University Wisconsin', place: 'Milwaukee, WI', dates: '2022 – 2024' },
  { degree: 'B.S. Information Technology', school: "St. Mary's Engineering College", place: 'Hyderabad, India', dates: '2017 – 2021' },
];

// Logo tiles for the "Skills" panel in the Hello section (logos come from components/Icons.jsx).
export const skillTiles = [
  'AWS', 'Python', 'PyTorch', 'TensorFlow',
  'Hugging Face', 'LangChain', 'LangGraph', 'Azure',
  'Docker', 'Kubernetes', 'Terraform', 'FastAPI',
];

// "Now" note in the Hello section — update it whenever you like.
export const now = {
  updated: 'December 2026',
  items: [
    'Building GenAI features for EricaAssist at Bank of America',
    'Volunteering on LeapGen’s Seismic and Data Coffee, mostly on Azure',
    'Writing about AI tools and models on Medium',
    'Teaching Pal new tricks on this site 🤖',
  ],
};

// Recommendations — add real quotes from managers or coworkers (with their permission).
// The section stays hidden until this list has at least one entry.
// Example: { quote: '…', name: 'Jane Doe', role: 'Engineering Manager, Bank of America' }
export const testimonials = [];

// Career timeline ribbon (oldest → newest)
export const timeline = [
  { year: '2017', label: 'B.S. Information Technology', place: 'St. Mary’s Engineering College', kind: 'edu' },
  { year: '2021', label: 'Programmer Analyst', place: 'Cognizant · Microsoft RPM', kind: 'work' },
  { year: '2022', label: 'M.S. Computer Science', place: 'Concordia University Wisconsin', kind: 'edu' },
  { year: '2023', label: 'Software Engineer', place: 'DXC Technology', kind: 'work' },
  { year: '2024', label: 'Senior Software Engineer', place: 'Bank of America', kind: 'work' },
  { year: 'Now', label: 'Volunteer engineer', place: 'LeapGen · Azure AI', kind: 'vol' },
];
