// Tool logos from Simple Icons (CC0) + Lucide UI icons for contact links.
import {
  siPython, siPytorch, siTensorflow, siScikitlearn, siHuggingface, siLangchain, siLanggraph,
  siClaude, siDocker, siKubernetes, siTerraform, siFastapi, siMlflow, siDatabricks,
  siApachespark, siSpacy, siOpensearch, siGithubactions, siFlask, siPostgresql, siGithub, siReact,
} from 'simple-icons';
import { Phone, MapPin, Mail } from 'lucide-react';
// Official logos that Simple Icons doesn't carry come from Devicon (MIT)
import azureLogo from 'devicon/icons/azure/azure-original.svg';
import awsLogo from 'devicon/icons/amazonwebservices/amazonwebservices-original.svg';
import linkedinLogo from 'devicon/icons/linkedin/linkedin-original.svg';

// Tool name (as written in data.js) -> logo
const map = {
  Python: siPython, PyTorch: siPytorch, TensorFlow: siTensorflow, 'Scikit-learn': siScikitlearn,
  'Hugging Face': siHuggingface, 'Hugging Face Transformers': siHuggingface, LangChain: siLangchain,
  LangGraph: siLanggraph, Claude: siClaude, Docker: siDocker, Kubernetes: siKubernetes,
  Terraform: siTerraform, FastAPI: siFastapi, MLflow: siMlflow, Databricks: siDatabricks,
  'Azure Databricks': siDatabricks, PySpark: siApachespark, spaCy: siSpacy, OpenSearch: siOpensearch,
  'GitHub Actions': siGithubactions, Flask: siFlask, pgvector: siPostgresql, React: siReact,
};

const isAws = (name) => /^(AWS|Amazon |SageMaker|Bedrock|Lambda|API Gateway|Step Functions|Glue|S3|EKS|ECS|CloudWatch|Textract|Comprehend|KMS|IAM|AWS )/.test(name);

// very light brand colours (e.g. Hugging Face yellow) need a dark tile to stay visible
function isLight(hex) {
  const n = parseInt(hex, 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 190;
}

// inline lists show only real product logos (the AWS group title already says AWS)
export function hasLogo(name) { return Boolean(map[name]) || name === 'Azure'; }

export function Logo({ name, size = 22, mono = false }) {
  if (map[name]) {
    const icon = map[name];
    return (
      <svg className="logo-svg" width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={icon.title}>
        <path d={icon.path} fill={mono ? 'currentColor' : `#${icon.hex}`} />
      </svg>
    );
  }
  if (name === 'Azure') return <img className="logo-img" src={azureLogo} width={size} height={size} alt="Azure" />;
  if (isAws(name)) return <img className="logo-img" src={awsLogo} width={size * 1.15} height={size} alt="AWS" />;
  return null;
}

export function logoNeedsDarkTile(name) { return map[name] ? isLight(map[name].hex) : false; }

export function GithubIcon({ size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={siGithub.path} fill="currentColor" /></svg>;
}
export function LinkedinIcon({ size = 18 }) {
  return <img className="logo-img" src={linkedinLogo} width={size} height={size} alt="" aria-hidden="true" />;
}
export { Phone as PhoneIcon, MapPin as PinIcon, Mail as MailIcon };
