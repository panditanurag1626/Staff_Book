import { NextRequest, NextResponse } from "next/server";

const STRONG_VERBS: Record<number, string[]> = {
  1: ["Spearheaded", "Architected", "Engineered", "Optimized", "Delivered", "Led"],
  2: ["Migrated", "Automated", "Scaled", "Implemented", "Integrated", "Refactored"],
  3: ["Mentored", "Directed", "Championed", "Negotiated", "Orchestrated", "Pioneered"],
};

const IMPACT_PHRASES: Record<number, string[]> = {
  1: [
    "improving delivery timelines by over 20%",
    "driving measurable gains in productivity",
    "cutting operational overhead significantly",
  ],
  2: [
    "reducing manual effort through automation",
    "increasing system reliability and uptime",
    "boosting team velocity and throughput",
  ],
  3: [
    "streamlining workflows end to end",
    "elevating code quality across the codebase",
    "accelerating feature delivery cycles",
  ],
};

const JD_TEMPLATES: Record<number, string[]> = {
  1: [
    "{verb} {jd} solutions that directly map to the role's core requirements, {impact}.",
    "{verb} production-ready features across {jd}, {impact}.",
    "Demonstrated hands-on expertise with {jd} while delivering business-critical outcomes.",
  ],
  2: [
    "{verb} day-to-day engineering workflows spanning {jd}, {impact}.",
    "{verb} reliable, maintainable systems across {jd} with strong attention to detail.",
    "Applied {jd} in real-world delivery, {impact}.",
  ],
  3: [
    "{verb} technical initiatives centered on {jd}, {impact}.",
    "{verb} best practices and design standards for teams working with {jd}.",
    "Consistently leveraged {jd} to streamline development and drive continuous improvement.",
  ],
};

const IT_TEMPLATES: Record<number, string[]> = {
  1: [
    "{verb} end-to-end delivery of production-ready IT features and modules using {skills}, {impact}.",
    "{verb} scalable web applications across the full stack with {skills}, focusing on clean architecture, performance, and user experience.",
    "Collaborated with cross-functional teams to ship reliable technical solutions aligned with business goals.",
  ],
  2: [
    "{verb} the software development lifecycle across {skills}, {impact}.",
    "Built maintainable, testable components with {skills} while ensuring responsive, cross-browser behavior and accessibility.",
    "Streamlined engineering workflows and tooling to deliver high-quality releases on schedule.",
  ],
  3: [
    "{verb} technical initiatives spanning {skills}, {impact}.",
    "Championed best practices, code quality, and documentation standards for teams building with {skills}.",
    "Drove continuous improvement across the full delivery lifecycle, from requirement analysis to deployment.",
  ],
};

const JD_STOPWORDS = new Set([
  "and", "the", "with", "for", "from", "you", "will", "your", "that", "this", "have", "has", "are", "our", "all",
  "can", "who", "what", "how", "its", "into", "across", "about", "such", "other", "more", "most", "role", "team",
  "work", "working", "experience", "years", "plus", "within", "through", "using", "etc", "e.g", "ie", "including",
  "related", "minimum", "required", "preferred", "company", "office", "remote", "job", "description", "responsibilities",
  "requirements", "candidate", "ideal", "strong", "solid", "good", "knowledge", "ability", "day", "environment",
  "bonus", "nice", "benefits", "apply", "join", "build", "help", "make", "best", "great", "new", "various",
  "multiple", "relevant", "proven", "track", "record", "develop", "development", "developing", "design", "designing",
  "implement", "implementing", "implementation", "provide", "providing", "manage", "managing", "management", "support",
  "supporting", "test", "testing", "create", "creating", "ensure", "ensuring", "responsibility", "skill", "skills",
  "tools", "technologies", "technology", "platforms", "systems", "products", "applications", "features", "solutions",
  "services", "projects", "client", "clients", "stakeholders", "business", "quality", "code", "software", "engineering",
  "engineers", "teams", "collaborate", "communication", "english", "problem", "attention", "detail", "deliver",
  "delivering", "delivery", "scale", "scalable", "production", "web", "mobile", "full-stack", "stack", "backend",
  "frontend", "server", "agile", "scrum", "kanban", "git", "pipelines", "cloud", "aws", "database", "databases",
  "sql", "api", "apis", "rest", "graphql", "ui", "ux", "user", "interface", "responsive", "secure", "security",
  "performance", "optimization", "reliability", "maintainability", "documentation", "deployment", "release", "version",
  "mentor", "leadership", "ownership", "initiative", "drive", "results", "outcomes", "impact", "timelines", "processes",
  "process", "improvement", "continuous", "improving", "standards", "best", "practices", "reviews", "technical",
  "architecture", "frameworks", "libraries", "modern", "industry", "following", "proficient", "proficiency",
  "equivalent", "degree", "bachelor", "master", "computer", "science", "related", "field", "senior", "junior", "principal",
  "level", "title", "location", "employment", "type", "contract", "hybrid", "http", "https", "www", "com", "net",
  "org", "io", "linkedin", "indeed", "jobs", "careers", "career", "page", "below", "above", "info", "information",
  "please", "thanks", "hello", "hi", "dear", "regards", "subject", "attach", "attached", "attachment", "pdf", "doc",
  "docx", "file", "files", "format", "forms", "form", "filled", "fields", "sign", "click", "link", "links", "online",
  "website", "websites", "address", "city", "state", "country", "zip", "phone", "number", "email", "emails", "contact",
  "salary", "rate", "hourly", "annual", "monthly", "benefit", "vacation", "holiday", "insurance", "retirement",
  "stock", "equity", "remote", "onsite", "office", "offices", "based", "located", "relocation", "travel", "willing",
  "authorization", "visa", "sponsorship", "sponsor", "citizenship", "background", "check", "training", "learn",
  "growth", "career", "advancement", "promotion", "path", "range", "duties", "tasks", "task", "assignment",
  "expectation", "objective", "goal", "mission", "vision", "values", "culture", "setting", "context", "scenario",
  "situation", "instance", "case", "example", "including", "includes", "include", "additional", "extra", "essential",
  "must", "mandatory", "critical", "crucial", "important", "significant", "substantial", "considerable", "key",
  "core", "primary", "main", "major", "minor", "optional", "requirement", "qualification", "certification",
  "certified", "diploma", "phd", "doctorate", "undergraduate", "graduate", "postgraduate", "school", "university",
  "college", "institute", "academy", "course", "courses", "major", "majors", "concentration", "specialization",
  "emphasis", "focus", "focused", "focusing", "dedicated", "devoted", "commitment", "engaged", "involvement",
  "participate", "participated", "participation", "contribute", "contributed", "contributing", "contribution",
  "assist", "assisted", "assistance", "advise", "advice", "guide", "guided", "guidance", "coach", "coached",
  "counsel", "tutor", "teach", "taught", "instruction", "advocate", "championed", "advocacy", "promoted", "promotion",
  "direct", "directed", "directing", "direction", "supervise", "supervised", "supervision", "oversee", "oversaw",
  "oversight", "responsible", "accountable", "accountability", "operate", "operated", "operating", "operation",
  "operations", "coordinate", "coordinated", "coordinating", "coordination", "organize", "organized", "organizing",
  "organization", "orchestrated", "orchestrating", "plan", "planned", "planning", "schedule", "scheduled",
  "scheduling", "arrange", "arranged", "arranging", "facilitate", "facilitated", "facilitating", "facilitation",
  "host", "hosted", "hosting", "conduct", "conducted", "conducting", "execute", "executed", "executing", "execution",
  "launch", "launched", "launching", "deploy", "deployed", "deploying", "release", "released", "releasing",
  "rollout", "rolled", "shipping", "ship", "shipped", "deliverable", "deliverables", "produce", "produced",
  "producing", "built", "building", "created", "creating", "creation", "designed", "architected", "architecting",
  "engineered", "coded", "coding", "write", "wrote", "written", "writing", "author", "authored", "authoring",
  "refactor", "refactored", "refactoring", "optimize", "optimized", "optimizing", "improve", "improved",
  "improving", "improvement", "enhance", "enhanced", "enhancing", "enhancement", "accelerate", "accelerated",
  "accelerating", "boost", "boosted", "boosting", "increase", "increased", "increasing", "reduce", "reduced",
  "reducing", "reduction", "decrease", "decreased", "decreasing", "cut", "cutting", "lower", "lowered", "lowering",
  "streamline", "streamlined", "streamlining", "simplify", "simplified", "simplifying", "modernize", "modernized",
  "modernizing", "migrate", "migrated", "migrating", "migration", "integrate", "integrated", "integrating",
  "integration", "automate", "automated", "automating", "automation", "scaled", "scaling", "expand", "expanded",
  "expanding", "expansion", "grew", "growing", "establish", "established", "establishing", "initiate", "initiated",
  "initiating", "initiative", "initiatives", "started", "starting", "founded", "co-founded", "pioneer",
  "pioneered", "pioneering", "spearhead", "spearheaded", "spearheading", "drove", "driving", "achieve", "achieved",
  "achieving", "achievement", "achievements", "exceed", "exceeded", "exceeding", "surpass", "surpassed",
  "surpassing", "attain", "attained", "attaining", "accomplish", "accomplished", "accomplishing",
  "accomplishment", "accomplishments", "won", "winning", "award", "awarded", "awarding", "recognize", "recognized",
  "recognizing", "recognition", "publish", "published", "publishing", "present", "presented", "presenting",
  "presentation", "presentations", "spoke", "speaking", "talked", "talking", "attend", "attended", "attending",
  "conference", "conferences", "workshop", "workshops", "seminar", "webinar", "meetup", "hackathon", "open-source",
  "oss", "contribute", "contributed", "contributing", "contribution", "contributions", "blog", "blogs", "blogging",
  "article", "articles", "tutorial", "tutorials", "license", "patent", "patents", "filed", "granted", "honor",
  "scholarship", "fellowship", "grant", "grants", "awards", "prize", "prizes", "medal", "competition",
  "competitions", "contest", "contests", "olympiad", "leaderboard", "ranked", "ranking", "rank", "top", "finalist",
  "finalists", "winner", "winners", "champions", "gold", "silver", "bronze", "productivity", "efficiency",
  "effective", "effectively", "efficient", "efficiently", "reliable", "robust", "robustness", "scalability",
  "maintainable", "testable", "modular", "portable", "compatible", "accessible", "accessibility", "usability",
  "intuitive", "responsive", "fast", "lightweight", "high-performance", "low-latency", "real-time", "offline",
  "fault-tolerant", "resilient", "highly-available", "availability", "uptime", "throughput", "latency", "bandwidth",
  "storage", "memory", "cpu", "gpu", "compute", "infrastructure", "infra", "server", "servers", "desktop",
  "embedded", "iot", "saas", "paas", "iaas", "restful", "grpc", "websocket", "websockets", "webhook", "webhooks",
  "microservice", "microservices", "monolith", "monolithic", "container", "containers", "docker", "kubernetes",
  "k8s", "openshift", "helm", "terraform", "ansible", "puppet", "chef", "jenkins", "github", "gitlab", "bitbucket",
  "circleci", "travis", "actions", "pipeline", "pipelines", "ci", "cd", "monitor", "monitoring", "logging",
  "logs", "observability", "telemetry", "metrics", "alerts", "alerting", "sla", "sli", "slo", "incident",
  "incidents", "on-call", "recovery", "disaster", "backup", "backups", "mysql", "postgres", "postgresql",
  "sqlite", "oracle", "mssql", "nosql", "mongodb", "mongo", "redis", "cassandra", "dynamodb", "couchdb",
  "firestore", "elasticsearch", "opensearch", "solr", "influxdb", "schema", "query", "queries", "querying",
  "index", "indexes", "replication", "sharding", "transactions", "orm", "prisma", "sequelize", "typeorm",
  "knex", "drizzle", "hibernate", "jpa", "alembic", "liquibase", "flyway", "cache", "caching", "message",
  "messages", "queue", "queues", "kafka", "rabbitmq", "sqs", "sns", "pubsub", "streams", "streaming", "spark",
  "flink", "storm", "hadoop", "hive", "mapreduce", "big-data", "data-warehouse", "data-warehousing", "etl",
  "elt", "data-pipeline", "data-pipelines", "lakehouse", "delta", "iceberg", "hudi", "parquet", "orc", "avro",
  "json", "xml", "yaml", "toml", "csv", "analytics", "business-intelligence", "bi", "dashboards", "reporting",
  "reports", "report", "visualization", "visualizations", "tableau", "power-bi", "powerbi", "looker", "metabase",
  "superset", "redash", "jupyter", "notebooks", "python", "pandas", "numpy", "scipy", "scikit-learn", "sklearn",
  "tensorflow", "keras", "pytorch", "onnx", "opencv", "nltk", "spacy", "transformers", "huggingface",
  "hugging-face", "llm", "llms", "gpt", "gpt-4", "claude", "gemini", "langchain", "llamaindex", "vector",
  "vectors", "embeddings", "embedding", "rag", "prompt", "prompts", "prompting", "fine-tune", "fine-tuning",
  "finetune", "finetuning", "machine-learning", "ml", "deep-learning", "dl", "ai", "artificial-intelligence",
  "computer-vision", "cv", "nlp", "natural-language-processing", "speech-recognition", "recommender",
  "recommendation", "predictive", "forecasting", "classification", "regression", "clustering",
  "anomaly-detection", "feature-engineering", "model", "models", "inference", "evaluation", "accuracy",
  "precision", "recall", "f1", "auc", "roc", "confusion", "matrix", "hyperparameter", "hyperparameters",
  "tuning", "validation", "cross-validation", "overfitting", "underfitting", "regularization", "loss",
  "gradient", "backpropagation", "optimizer", "optimizers", "sgd", "adam", "rmsprop", "learning-rate", "epochs",
  "batch", "batches", "normalization", "dropout", "attention", "transformer", "transformers", "encoder",
  "decoder", "token", "tokens", "tokenization", "tokenizer", "vectorization", "data-science", "data-scientist",
  "data-analyst", "data-analytics", "data-engineer", "mlops", "mlflow", "kubeflow", "airflow", "dbt",
  "dagster", "prefect", "streamlit", "gradio", "flask", "django", "fastapi", "aiohttp", "celery", "gunicorn",
  "uvicorn", "node", "nodejs", "express", "nextjs", "next.js", "nestjs", "svelte", "sveltekit", "vue", "vuejs",
  "nuxt", "nuxtjs", "react", "reactjs", "react-native", "angular", "angularjs", "jquery", "solidjs", "preact",
  "htmx", "blazor", "asp.net", "dotnet", ".net", "c#", "csharp", "c++", "cpp", "kotlin", "scala", "groovy",
  "swift", "objective-c", "ruby", "ruby-on-rails", "rails", "php", "laravel", "symfony", "drupal", "wordpress",
  "joomla", "golang", "rust", "elixir", "phoenix", "erlang", "haskell", "clojure", "matlab", "julia", "perl",
  "bash", "zsh", "powershell", "shell", "scripting", "typescript", "javascript", "ecmascript", "dart",
  "flutter", "html", "html5", "css", "css3", "scss", "sass", "less", "stylus", "tailwind", "tailwindcss",
  "bootstrap", "material-ui", "mui", "chakra", "ant-design", "antd", "semantic-ui", "bulma", "vuetify",
  "primevue", "materialize", "shadcn", "styled-components", "emotion", "css-modules", "postcss", "webpack",
  "vite", "rollup", "parcel", "esbuild", "swc", "babel", "turbo", "turborepo", "monorepo", "lerna", "yarn",
  "npm", "pnpm", "jest", "vitest", "mocha", "chai", "sinon", "playwright", "cypress", "selenium", "puppeteer",
  "testing-library", "enzyme", "karma", "jasmine", "qunit", "junit", "pytest", "unittest", "rspec", "phpunit",
  "cucumber", "gherkin", "tdd", "bdd", "coverage", "code-coverage", "linting", "linter", "eslint", "prettier",
  "husky", "typecheck", "static-analysis", "sonarqube", "sonar", "code-review", "code-reviews", "peer-review",
  "pr-review", "pull-request", "pull-requests", "merge", "merging", "rebase", "branch", "branches", "branching",
  "feature-branch", "main", "master", "trunk", "gitflow", "versioning", "semver", "changelog", "release-notes",
  "tags", "commits", "commit", "security-audits", "vulnerability", "vulnerabilities", "penetration", "pentest",
  "owasp", "cve", "sast", "dast", "fuzzing", "threat", "threat-modeling", "encryption", "decryption",
  "authentication", "authorization", "oauth", "oauth2", "oidc", "openid", "saml", "jwt", "sso", "mfa", "2fa",
  "rbac", "abac", "acl", "permissions", "roles", "role-based", "password", "passwords", "hashing", "bcrypt",
  "argon2", "csrf", "xss", "sql-injection", "injection", "secrets", "secret-management", "vault", "crypto",
  "cryptography", "tls", "ssl", "certificates", "device", "devices", "fingerprint", "biometrics", "captcha",
  "recaptcha", "rate-limiting", "throttling", "sandbox", "sandboxing", "isolation", "privilege", "privileges",
  "least-privilege", "zero-trust", "pii", "gdpr", "ccpa", "hipaa", "sox", "pci-dss", "iso-27001", "nist",
  "compliance", "compliant", "audit", "audits", "auditing", "regulatory", "regulation", "regulations",
  "governance", "policy", "policies", "legal", "privacy", "data-privacy", "data-protection", "data-governance",
  "consent", "opt-in", "opt-out", "anonymization", "anonymize", "pseudonymization", "redaction", "redact",
  "retention", "data-residency", "residency", "safeguards", "protect", "protecting", "protected", "safeguard",
  "secured", "securing", "hardening", "hardened", "patch", "patching", "patches", "update", "updates",
  "updated", "updating", "upgrade", "upgraded", "upgrading", "maintenance", "maintained", "maintaining",
  "sustain", "sustaining", "troubleshoot", "troubleshooting", "debug", "debugged", "debugging", "investigate",
  "investigated", "investigating", "investigation", "diagnose", "diagnosed", "diagnosing", "resolve",
  "resolved", "resolving", "resolution", "fixed", "fixing", "fixes", "bug", "bugs", "defect", "defects",
  "issue", "issues", "problems", "outage", "outages", "downtime", "disruption", "disruptions", "restore",
  "restored", "restoring", "recover", "recovered", "recovering", "failover", "redundancy", "business-continuity",
  "load", "stress", "benchmark", "benchmarks", "benchmarking", "profiling", "profile", "profiled", "tuning",
  "concurrency", "parallelism", "asynchronous", "async", "synchronous", "threading", "thread-safe",
  "multithreading", "multi-threaded", "queueing", "backpressure", "cdn", "cdns", "sse", "server-sent",
  "events", "rpc", "protobuf", "protocol-buffers", "thrift", "json-rpc", "xml-rpc", "soap", "wsdl", "openapi",
  "swagger", "api-gateway", "kong", "nginx", "apache", "caddy", "haproxy", "traefik", "envoy", "istio",
  "linkerd", "consul", "zookeeper", "etcd", "service-mesh", "service-discovery", "load-balancer", "load-balancing",
  "reverse-proxy", "forward-proxy", "proxy", "proxies", "gateway", "firewall", "waf", "dns", "dhcp", "tcp",
  "udp", "sockets", "networking", "network", "networks", "subnet", "subnets", "vpc", "vpn", "nat", "cidr",
  "routing", "route", "routes", "routers", "os", "operating-system", "windows", "linux", "ubuntu", "debian",
  "centos", "rhel", "alpine", "fedora", "macos", "unix", "posix", "mainframe", "virtualization", "virtual",
  "vms", "vmware", "virtualbox", "hyper-v", "kvm", "qemu", "xen", "proxmox", "esxi", "vsphere",
  "containerization", "podman", "containerd", "cri-o", "nomad", "swarm", "docker-swarm", "compose",
  "docker-compose", "dockerfile", "image", "images", "registry", "registries", "dockerhub", "ghcr", "ecr",
  "acr", "gcr", "harbor", "quay", "triage", "scheduling", "scheduler", "orchestrator", "orchestration",
  "helm-charts", "kustomize", "iac", "infrastructure-as-code", "pulumi", "cloudformation", "cdk", "aws-cdk",
  "azure", "gcp", "gcloud", "aliyun", "heroku", "vercel", "netlify", "cloudflare", "amazon-web-services",
  "ec2", "s3", "lambda", "rds", "aurora", "redshift", "snowflake", "athena", "glue", "emr", "ecs", "eks",
  "fargate", "cloudfront", "route53", "iam", "elb", "alb", "nlb", "cloudwatch", "cloudtrail", "x-ray", "kms",
  "secrets-manager", "ssm", "step-functions", "documentdb", "neptune", "timestream", "sagemaker", "comprehend",
  "rekognition", "translate", "polly", "lex", "bedrock", "google-cloud", "gcs", "bigquery", "datastore",
  "spanner", "cloud-run", "cloud-functions", "app-engine", "kubernetes-engine", "gke", "compute-engine",
  "cloud-sql", "dataflow", "dataproc", "composer", "vertex-ai", "ai-platform", "auto-ml", "bigtable",
  "memorystore", "cloud-build", "artifact-registry", "cloud-armor", "cloud-cdn", "microsoft-azure", "azure-vm",
  "azure-functions", "app-service", "app-services", "azure-kubernetes-service", "aks", "azure-container-registry",
  "azure-storage", "blob", "blobs", "azure-sql", "azure-cosmosdb", "azure-synapse", "data-factory",
  "databricks", "azure-devops", "azure-devops-services", "active-directory", "aad", "entra", "key-vault",
  "azure-logic-apps", "azure-event-grid", "event-grid", "service-bus", "azure-monitor", "application-insights",
  "azure-cdn", "front-door", "azure-pipelines", "azure-bicep", "bicep", "azure-cli", "grafana", "prometheus",
  "datadog", "new-relic", "dynatrace", "splunk", "sumo-logic", "elastic", "elastic-stack", "elk", "logstash",
  "kibana", "beats", "jaeger", "zipkin", "opentracing", "open-telemetry", "opentelemetry", "otel", "tempo",
  "loki", "promtail", "cortex", "thanos", "victoria-metrics", "alertmanager", "pagerduty", "opsgenie",
  "victorops", "error-budget", "burn-rate", "reliability", "capacity", "capacity-planning", "traffic",
  "request", "requests", "response", "responses", "p95", "p99", "percentile", "percentiles", "apdex",
  "synthetic", "synthetics", "canary", "canaries", "blue-green", "blue", "green", "shadow", "ab", "a/b",
  "feature-flag", "feature-flags", "feature-toggle", "feature-toggles", "flag", "flags", "experiment",
  "experiments", "experimentation", "rollback", "rollbacks", "progressive", "progressive-delivery",
  "continuous-delivery", "continuous-deployment", "continuous-integration", "devops", "gitops", "argo",
  "argocd", "flux", "octopus", "spinnaker", "jenkinsfile", "gitlab-ci", "github-actions", "fastlane",
  "teamcity", "bamboo", "buildkite", "semaphore", "drone", "concourse", "codebuild", "codedeploy",
  "codepipeline", "codestar", "elastic-beanstalk", "beanstalk", "opsworks", "saltstack", "salt", "provisioning",
  "provision", "provisioned", "immutable", "golden-image", "packer", "vagrant", "ami", "snapshot",
  "snapshots", "artifact", "artifacts", "binary", "binaries", "repository", "repositories", "repo", "repos",
  "pypi", "pip", "maven", "gradle", "nuget", "cargo", "composer", "gem", "gems", "rubygems", "cpan", "apt",
  "yum", "dnf", "brew", "homebrew", "choco", "winget", "modules", "vendoring", "vendor", "vendored",
  "submodules", "lockfile", "lockfiles", "poetry", "pyenv", "nvm", "dotenv", "env", "environment-variables",
  "configuration", "config", "configs", "configurations", "settings", "setup", "installation", "install",
  "installed", "installing", "distribution", "distributions", "bundle", "bundles", "bundling", "packaging",
  "package", "packages", "packaged", "compiler", "compilers", "compiled", "compiling", "compilation",
  "transpile", "transpiled", "transpiling", "interpret", "interpreted", "interpreting", "interpreter",
  "runtime", "runtimes", "environments", "staging", "qa", "uat", "prod", "pre-prod", "pre-production",
  "sandbox", "dev", "local", "live", "hotfix", "hotfixes", "bugfix", "bugfixes", "revert", "reverted",
  "reverting", "reset", "resets", "rollout", "rollouts", "gradual", "phased", "notifications", "notification",
  "sms", "push", "slack", "teams", "discord", "zoom", "google-meet", "webex", "shift", "shifts", "rotation",
  "rotations", "coverage", "handoff", "handoffs", "handover", "handovers", "runbook", "runbooks", "playbook",
  "playbooks", "sop", "sops", "kb", "knowledge-base", "wiki", "wikis", "confluence", "notion", "spreadsheet",
  "spreadsheets", "documents", "document", "templates", "template", "folders", "folder", "directory",
  "directories", "path", "paths", "structure", "structures", "structured", "classification", "categorize",
  "categorized", "categorizing", "tagging", "tags", "labels", "label", "metadata", "attributes", "attribute",
  "properties", "property", "records", "record", "rows", "row", "columns", "column", "cells", "cell",
  "values", "value", "filter", "filters", "filtering", "sort", "sorts", "sorting", "search", "searches",
  "searching", "querying", "indices", "full-text", "text", "texts", "search-engine", "search-engines",
  "lucene", "sphinx", "meilisearch", "algolia", "typesense", "vectordb", "vector-database", "faiss",
  "chroma", "milvus", "pinecone", "weaviate", "qdrant", "pgvector", "semantic", "semantics", "semantic-search",
  "ranking", "ranks", "relevance", "score", "scores", "scoring", "personalization", "personalized",
  "personalize", "recommendations", "recommender", "recommenders", "suggestion", "suggestions", "suggest",
  "suggested", "autocomplete", "autosuggest", "typeahead", "spellcheck", "fuzzy", "approximate", "exact",
  "match", "matches", "matching", "wildcard", "regex", "regular-expression", "pattern", "patterns",
  "stemming", "lemmatization", "stopwords", "ngram", "tf-idf", "tfidf", "bm25", "text-embedding",
  "sentence-embedding", "vector-search", "similarity-search", "nearest-neighbor", "knn", "relevance-ranking",
  "learning-to-rank", "ltr", "reranking", "rerank", "dense", "sparse", "hybrid", "fusion", "reciprocal-rank",
  "rrf", "hybrid-search", "multimodal", "vision", "image", "images", "image-generation", "image-classification",
  "object-detection", "segmentation", "semantic-segmentation", "instance-segmentation", "pose-estimation",
  "keypoints", "face-recognition", "facial-recognition", "ocr", "optical-character-recognition",
  "text-recognition", "speech", "voice", "audio", "audio-processing", "speech-to-text", "stt", "text-to-speech",
  "tts", "speaker", "speakers", "diarization", "emotion", "sentiment", "sentiment-analysis", "tone",
  "translation", "machine-translation", "mt", "neural-machine-translation", "nmt", "transliteration",
  "language-model", "language-models", "lm", "foundation-model", "foundation-models", "generative-ai",
  "generative", "gen-ai", "genai", "aigc", "diffusion", "diffusion-models", "stable-diffusion", "dall-e",
  "midjourney", "gan", "gans", "vae", "autoencoder", "transfer-learning", "few-shot", "zero-shot",
  "one-shot", "multi-task", "multitask", "semi-supervised", "self-supervised", "unsupervised", "supervised",
  "reinforcement-learning", "rl", "rlhf", "human-feedback", "feedback", "sft", "instruction-tuning",
  "prompt-tuning", "peft", "lora", "qlora", "adapter", "adapters", "quantization", "quantized", "int8",
  "fp16", "bf16", "tensor-core", "inferencing", "serving", "serverless", "serverless-functions", "edge",
  "edge-computing", "edge-devices", "federated-learning", "privacy-preserving", "differential-privacy",
  "hardware", "cuda", "jax", "tpu", "chip", "chips", "fpga", "asic", "raspberry-pi", "arduino", "esp32",
  "microcontroller", "embedded-systems", "firmware", "device-drivers", "kernel", "system-programming",
  "low-level", "high-level", "distributed-systems", "distributed-computing", "cluster", "clusters",
  "clustered", "bottleneck", "bottlenecks", "synchronization", "locks", "mutex", "semaphore",
  "condition-variable", "atomic", "atomics", "lock-free", "race-condition", "thread-safety", "thread-pool",
  "event-loop", "non-blocking", "await", "promises", "callback", "callbacks", "functional", "object-oriented",
  "oop", "procedural", "declarative", "imperative", "reactive", "reactive-programming", "event-driven",
  "event-sourcing", "cqrs", "ddd", "domain-driven", "clean-architecture", "hexagonal-architecture",
  "layered-architecture", "modular-monolith", "event-driven-architecture", "eda", "message-broker",
  "broker", "brokers", "topics", "partitions", "offsets", "consumer", "consumers", "consumer-group",
  "producer", "producers", "replay", "replays", "idempotency", "idempotent", "dead-letter", "dlq",
  "retry", "retries", "retrying", "backoff", "exponential-backoff", "jitter", "circuit-breaker",
  "circuit-breaking", "bulkhead", "timeout", "timeouts", "fallback", "fallbacks", "graceful-degradation",
  "graceful", "degradation", "fail-fast", "high-availability", "ha", "replicas", "leader-election",
  "consensus", "raft", "paxos", "quorum", "distributed-transaction", "saga", "saga-pattern",
  "two-phase-commit", "2pc", "outbox", "transactional-outbox", "eventual-consistency", "strong-consistency",
  "consistency", "cap-theorem", "isolation-levels", "mvcc", "optimistic-locking", "pessimistic-locking",
  "deadlock-detection", "query-optimization", "query-planner", "execution-plan", "indexing",
  "composite-index", "covering-index", "full-table-scan", "hash-index", "btree", "b-tree", "lsm",
  "lsm-tree", "bloom-filter", "bitmap", "materialized-view", "common-table-expression", "cte",
  "window-function", "window-functions", "partition", "partitions", "partitioning", "hash-sharding",
  "range-sharding", "rebalancing", "hotspot", "hotspots", "vertical-scaling", "horizontal-scaling",
  "distributed-database", "new-sql", "in-memory", "memcached", "hazelcast", "ignite", "apache-ignite",
  "apache-cassandra", "scylla", "couchbase", "arangodb", "neo4j", "graph-database", "graph-databases",
  "cypher", "gremlin", "rdf", "sparql", "tinkerpop", "apache-spark", "pyspark", "spark-sql",
  "delta-lake", "delta-live-tables", "apache-iceberg", "apache-flink", "flink-sql", "apache-kafka",
  "kafka-streams", "ksql", "confluent", "aws-kinesis", "kinesis", "kinesis-firehose", "google-dataflow",
  "apache-beam", "beam", "apache-nifi", "nifi", "dbt-core", "dbt-cloud", "sqlmesh", "dataform",
  "fivetran", "matillion", "informatica", "talend", "ssis", "data-integration", "change-data-capture",
  "cdc", "debezium", "maxwell", "goldengate", "batch-processing", "batch-jobs", "scheduled-jobs", "cron",
  "cron-jobs", "schedulers", "workflow", "workflows", "workflow-engine", "dag", "dags",
  "directed-acyclic-graph", "snowflake", "star-schema", "fact", "facts", "dimension", "dimensions",
  "fact-table", "dimension-table", "slowly-changing-dimension", "scd", "data-mart", "data-marts",
  "data-lake", "data-lakes", "datalake", "hiveql", "hql", "beeline", "metastore", "catalog", "catalogs",
  "glue-catalog", "data-catalog", "data-catalogs", "schema-registry", "confluent-schema-registry",
  "schema-evolution", "serialization", "deserialization", "serde", "encoding", "decoding", "compression",
  "gzip", "snappy", "zstd", "lz4", "brotli", "deflate", "row-based", "columnar", "nested",
  "denormalized", "normalized", "normalization", "grain", "granularity", "aggregation", "aggregations",
  "aggregate", "aggregates", "rollup", "rollups", "cube", "cubes", "drill-down", "pivot", "pivoting",
  "unpivot", "explode", "window", "windows", "dense-rank", "row-number", "lag", "lead", "first-value",
  "last-value", "ntile", "group-by", "grouping", "having", "where", "join", "joins", "inner-join",
  "left-join", "right-join", "full-outer-join", "cross-join", "self-join", "union", "intersect",
  "except", "subquery", "subqueries", "correlated-subquery", "derived-table", "temporary-table",
  "temp-table", "recursive-cte", "exists", "between", "like", "ilike", "regexp", "case-when",
  "coalesce", "nullif", "ifnull", "isnull", "cast", "convert", "truncate", "round", "ceil", "floor",
  "abs", "mod", "power", "sqrt", "exp", "ln", "concat", "substring", "replace", "trim", "ltrim",
  "rtrim", "upper", "lower", "initcap", "length", "left", "right", "date", "datetime", "timestamp",
  "timezone", "time-zones", "i18n", "l10n", "localization", "localized", "internationalization",
  "internationalized", "locale", "locales", "regional", "formatting", "date-format", "number-format",
  "currency", "currencies", "decimal", "float", "integer", "boolean", "string", "strings", "array",
  "arrays", "object", "objects", "map", "maps", "set", "sets", "list", "lists", "tuple", "tuples",
  "dictionary", "dict", "dataclass", "enum", "enums", "nullable", "const", "let", "var", "variable",
  "variables", "constant", "constants", "literal", "literals", "expression", "expressions", "statement",
  "statements", "function", "functions", "method", "methods", "parameter", "parameters", "arg", "args",
  "argument", "arguments", "return", "returns", "returning", "void", "null", "nan", "infinity", "error",
  "errors", "exception", "exceptions", "throw", "thrown", "throwing", "catch", "caught", "catching",
  "try", "try-catch", "finally", "promise", "listener", "listeners", "emit", "emits", "emitted",
  "emitting", "subscribe", "subscribed", "subscription", "subscriptions", "observer", "observable",
  "observables", "rxjs", "readable-stream", "writable-stream", "transform-stream", "pipe", "pipes",
  "chunk", "chunks", "buffer", "buffers", "byte", "bytes", "bit", "bits", "hex", "hexadecimal",
  "base64", "unicode", "utf-8", "utf8", "ascii", "charset", "collation", "case-insensitive",
  "case-sensitive", "regexp", "wildcard", "glob", "pattern-matching", "namespace", "namespaces",
  "module", "modules", "import", "imports", "importing", "export", "exports", "exporting", "require",
  "requires", "default-export", "named-export", "relative-import", "absolute-import",
  "circular-import", "dependency-injection", "di", "ioc", "inversion-of-control", "service-locator",
  "factory", "factories", "singleton", "prototype", "scoped", "transient", "lifecycle", "lifecycles",
  "hooks", "hook", "children", "props", "prop-drilling", "state-management", "global-state", "redux",
  "redux-toolkit", "rtk", "react-redux", "zustand", "jotai", "recoil", "mobx", "mobx-state-tree",
  "valtio", "xstate", "context-api", "providers", "provider", "composables", "mixin", "mixins",
  "traits", "decorator", "decorators", "annotation", "annotations", "reflection", "metaprogramming",
  "getter", "setter", "accessor", "accessors", "computed", "observables", "reactivity", "signal",
  "signals", "reaction", "reactions", "effect", "effects", "side-effect", "side-effects", "pure",
  "pure-function", "immutability", "immutable", "mutable", "mutation", "mutations",
  "functional-programming", "fp", "currying", "curry", "partial-application", "composition",
  "compose", "monad", "monads", "functor", "applicative", "higher-order-function", "hof",
  "first-class", "closures", "closure", "scope", "scoping", "lexical-scope", "block-scope",
  "function-scope", "hoisting", "this", "binding", "bind", "bound", "call", "apply", "new",
  "prototype-chain", "inheritance", "class", "classes", "extends", "super", "constructor",
  "destructuring", "spread", "rest", "rest-parameter", "default-parameter", "optional-chaining",
  "nullish-coalescing", "ternary", "logical-and", "logical-or", "logical-not", "bitwise",
  "bitwise-and", "bitwise-or", "bitwise-xor", "left-shift", "right-shift", "unsigned", "signed",
  "arithmetic", "overflow", "underflow", "floating-point", "precision", "rounding", "nearest",
  "significant", "scientific-notation", "exponential", "normalized", "denormalized", "epsilon",
  "bigint", "big-int", "arbitrary-precision", "rational", "irrational", "complex", "matrix",
  "matrices", "tensor", "tensors", "scalar", "scalars", "linear-algebra", "matrix-multiplication",
  "dot-product", "eigenvalue", "eigenvalues", "eigenvector", "eigenvectors", "decomposition",
  "svd", "singular-value-decomposition", "pca", "principal-component-analysis", "factorization",
  "cholesky", "gradient-descent", "stochastic-gradient-descent", "mini-batch-gradient-descent",
  "adagrad", "adadelta", "nadam", "adamw", "lamb", "learning-rate-scheduling", "cosine-annealing",
  "warmup", "warm-up", "exponential-decay", "step-decay", "cyclical-learning-rate", "lr",
  "hyperparameter-search", "grid-search", "random-search", "bayesian-optimization", "optuna",
  "wandb", "weights-and-biases", "experiment-tracking", "tracking", "run", "runs", "checkpoint",
  "checkpoints", "checkpointing", "resume-training", "early-stopping", "patience", "best-model",
  "model-selection", "k-fold", "stratified", "stratification", "holdout", "validation-set",
  "test-set", "train-test-split", "data-leakage", "data-augmentation", "augmentation",
  "oversampling", "undersampling", "smote", "class-imbalance", "imbalanced", "labels", "labeled",
  "unlabeled", "ground-truth", "data-labeling", "noise", "noisy", "outlier", "outliers",
  "anomaly", "anomalies", "drift", "drifts", "concept-drift", "data-drift", "model-drift",
  "distribution-shift", "covariate-shift", "feature", "features", "feature-selection",
  "feature-extraction", "dimensionality-reduction", "one-hot", "one-hot-encoding",
  "label-encoding", "target-encoding", "standardization", "min-max", "scaling", "scaler",
  "imputation", "impute", "missing", "missing-values", "nulls", "drop", "dropped", "fillna",
  "forward-fill", "backward-fill", "interpolation", "interpolate", "winsorize", "clipping",
  "binning", "bucketing", "discretization", "quantile", "quartile", "median", "mean", "mode",
  "average", "variance", "standard-deviation", "std", "covariance", "correlation", "pearson",
  "spearman", "kendall", "p-value", "confidence-interval", "significance", "statistical-significance",
  "hypothesis-testing", "t-test", "chi-square", "anova", "f-test", "z-test", "mann-whitney",
  "wilcoxon", "bootstrap", "resampling", "permutation", "monte-carlo", "simulation", "simulate",
  "simulated", "simulating", "deterministic", "random", "randomness", "seeded", "seed", "seeds",
  "reproducible", "reproducibility", "ab-testing", "hypothesis", "null-hypothesis",
  "alternative-hypothesis", "statistic", "statistics", "descriptive-statistics",
  "inferential-statistics", "probability", "probabilities", "distribution", "distributions",
  "normal-distribution", "gaussian", "uniform", "binomial", "poisson", "exponential", "log-normal",
  "power-law", "heavy-tailed", "skewed", "standard-error", "point-estimate", "bias", "bias-variance",
  "tradeoff", "generalization", "generalizes", "unseen", "held-out", "heldout", "test-data",
  "validation-data", "training-data", "data-splits", "temporal-split", "splits", "iteration",
  "iterations", "epoch", "epochs", "convergence", "converges", "converged", "divergence", "diverges",
  "objective-function", "loss-function", "cost-function", "likelihood", "log-likelihood",
  "maximum-likelihood", "mle", "maximum-a-posteriori", "posterior", "prior", "bayesian", "bayes",
  "marginal", "marginalization", "conditional", "independent", "dependence", "conditional-independence",
  "iid", "random-variable", "random-variables", "expectation", "expected-value", "sample", "samples",
  "sampling", "population", "census", "survey", "questionnaire", "interview", "interviews",
  "observational", "experimental", "randomized", "randomized-controlled-trial", "rct",
  "control-group", "treatment-group", "placebo", "blinding", "double-blind", "single-blind",
  "confounder", "confounding", "confounders", "causation", "causality", "spurious", "lurking-variable",
  "association", "odds-ratio", "relative-risk", "hazard-ratio", "risk", "hazards", "survival-analysis",
  "cox", "cox-regression", "kaplan-meier", "log-rank", "censoring", "censored", "time-to-event",
  "failure-time", "survival", "survival-function", "hazard-function", "lifetable", "life-table",
  "actuarial", "longitudinal", "panel-data", "time-series", "seasonality", "seasonal", "trend",
  "stationarity", "stationary", "differencing", "autocorrelation", "acf", "partial-autocorrelation",
  "pacf", "arima", "sarima", "exponential-smoothing", "holt-winters", "prophet", "tbats", "ets",
  "state-space", "kalman-filter", "kalman", "filtering", "smoothing", "forecasting", "forecast",
  "forecasts", "predict", "predicted", "predicting", "prediction", "predictions", "projection",
  "projections", "nowcasting", "backtesting", "backtest", "walk-forward", "rolling-window",
  "expanding-window", "look-ahead", "shrinkage", "l1", "l2", "ridge", "lasso", "elastic-net",
  "group-lasso", "sparsity", "embedded", "wrapped", "wrapper", "forward-selection",
  "backward-elimination", "stepwise", "best-subset", "recursive-feature-elimination", "rfe",
  "boruta", "mutual-information", "information-gain", "entropy", "gini", "gini-impurity",
  "gain-ratio", "chi-square-test", "f-statistic", "f-score", "shap", "shap-values", "shapley",
  "shapley-values", "lime", "anchor", "counterfactual", "counterfactuals", "explainability",
  "explainable-ai", "xai", "interpretability", "interpretable", "feature-importance",
  "importance", "attribution", "attributions", "saliency", "saliency-map", "integrated-gradients",
  "grad-cam", "cam", "attention-maps", "attention-heads", "self-attention", "multi-head",
  "multi-head-attention", "cross-attention", "mask", "masks", "masking", "padding", "token-types",
  "positional-encoding", "positional-embeddings", "positional", "position", "positions",
  "learned-embeddings", "embedding-layer", "vocabulary", "vocab", "subword", "byte-pair-encoding",
  "bpe", "wordpiece", "sentencepiece", "unigram", "word-embedding", "word-embeddings",
  "word2vec", "glove", "fasttext", "elmo", "bert", "roberta", "albert", "distilbert", "electra",
  "t5", "bart", "gpt-2", "gpt-3", "gpt-3.5", "gpt-4o", "gpt-4-turbo", "gpt-4-vision",
  "claude-2", "claude-3", "claude-3.5", "claude-3.7", "claude-4", "gemini-1.5", "gemini-2.0",
  "llama-2", "llama-3", "llama-4", "mistral", "mixtral", "phi-3", "phi-4", "qwen", "deepseek",
  "grok", "command-r", "command-r-plus", "cohere", "palm", "ai21", "jurassic-2", "falcon",
  "vicuna", "alpaca", "wizardlm", "dolphin", "gemma", "gemma-2", "olmo", "granite", "starcoder",
  "codellama", "codegeex", "deepseek-coder", "wizardcoder", "devin", "copilot", "github-copilot",
  "codeium", "tabnine", "replit", "codewhisperer", "blackbox", "continue", "aider", "codex",
  "openai-codex", "agent", "agents", "agentic", "multi-agent", "tool", "tools", "tool-use",
  "function-calling", "function-call", "tool-calling", "plugin", "plugins", "skills", "skill",
  "chain", "chains", "chaining", "graph", "graphs", "state-graph", "state-machine", "langgraph",
  "crewai", "autogen", "semantic-kernel", "haystack", "llamaindex", "llama-index",
  "vector-store", "vector-stores", "knowledge-graph", "knowledge-graphs", "graphrag",
  "graph-rag", "entity", "entities", "relations", "relationships", "triple", "triples",
  "ontology", "ontologies", "taxonomy", "taxonomies", "labeling", "retriever", "retrievers",
  "retrieval", "reranker", "rerankers", "chunking", "chunk", "chunks", "splitting", "overlap",
  "overlapping", "parent-document", "child-document", "document-splitting", "recursive",
  "recursive-splitting", "semantic-chunking", "context-window", "context-length", "token-limit",
  "max-tokens", "temperature", "top-p", "top-k", "sampling", "nucleus-sampling",
  "temperature-sampling", "greedy", "greedy-decoding", "beam-search", "beam", "beam-width",
  "repetition-penalty", "presence-penalty", "frequency-penalty", "logit", "logits",
  "logits-bias", "stop-sequence", "stop-sequences", "streaming", "server-sent-events",
  "switching", "output", "outputs", "inputs", "prompt-engineering", "few-shot-prompting",
  "chain-of-thought", "cot", "tree-of-thought", "react", "reflexion", "self-consistency",
  "vision-language", "vlm", "vision-language-model", "image-captioning",
  "visual-question-answering", "vqa", "text-to-image", "image-to-text", "text-to-video",
  "video-to-text", "voice-cloning", "voice-over", "dubbing", "captioning", "subtitles",
  "transcription", "transcript", "transcripts", "summarization", "summarize", "summarized",
  "summarizing", "abstractive", "extractive", "text-generation", "generation",
  "language-generation", "creative-writing", "content-generation", "copywriting",
  "marketing-copy", "seo", "keyword-research", "serp", "landing-page", "landing-pages",
  "conversion", "conversions", "conversion-rate", "ctr", "click-through-rate", "cpc",
  "cost-per-click", "cpm", "roas", "roi", "return-on-investment", "campaign", "campaigns",
  "campaign-management", "advertising", "ads", "ad", "ad-copy", "creative", "creatives",
  "banner", "banners", "display-ads", "search-ads", "social-ads", "sponsored", "boosted",
  "brand", "branding", "brand-awareness", "brand-loyalty", "brand-voice", "positioning",
  "messaging", "tagline", "slogan", "logo", "logos", "identity", "visual-identity",
  "design-system", "design-systems", "interaction", "interactions", "interaction-design",
  "information-architecture", "ia", "wireframe", "wireframes", "prototype", "prototypes",
  "prototyping", "mockup", "mockups", "storyboard", "storyboards", "user-flow", "user-flows",
  "user-journey", "user-journeys", "journey-map", "journey-maps", "persona", "personas",
  "user-research", "research", "usability-testing", "heatmap", "heatmaps",
  "session-recording", "session-replay", "analytics", "google-analytics", "ga4",
  "amplitude", "mixpanel", "segment", "posthog", "heap", "clarity", "fullstory", "hotjar",
  "crazyegg", "optimizely", "vwo", "unbounce", "instapage", "webflow", "framer", "figma",
  "sketch", "adobe-xd", "xd", "photoshop", "ps", "illustrator", "after-effects",
  "premiere", "premiere-pro", "lightroom", "invision", "zeplin", "abstract", "zeroheight",
  "chromatic", "styleguide", "style-guides", "component-library", "component-libraries",
  "design-tokens", "design-token", "colors", "typography", "spacing", "grid", "grids",
  "layout", "layouts", "mobile-first", "desktop-first", "a11y", "wcag", "aria", "landmark",
  "landmarks", "semantic-html", "semantics", "heading", "headings", "alt-text", "alt",
  "focus", "focus-management", "keyboard", "keyboard-navigation", "screen-reader",
  "screen-readers", "contrast", "color-contrast", "font", "fonts", "icon", "icons",
  "iconography", "illustration", "illustrations", "photography", "video", "videos",
  "animation", "animations", "motion", "motion-design", "micro-interaction",
  "micro-interactions", "gesture", "gestures", "haptics", "sound", "sfx", "sound-design",
  "3d", "3d-modeling", "modeling", "blender", "maya", "3ds-max", "zbrush", "cinema-4d",
  "c4d", "substance", "unity", "unreal", "unreal-engine", "game", "games", "gameplay",
  "game-design", "level-design", "game-engine", "game-development", "shader", "shaders",
  "hlsl", "glsl", "compute-shaders", "physics", "physics-engine", "collision", "collisions",
  "rigging", "skinning", "keyframe", "keyframes", "tween", "tweening", "interpolation",
  "interpolate", "skeletal", "skeleton", "bones", "inverse-kinematics", "ik", "procedural",
  "procedural-generation", "procgen", "generative-art", "creative-coding", "p5", "processing",
  "touchdesigner", "openframeworks", "webgl", "three.js", "babylon.js", "pixi.js", "phaser",
  "matter.js", "cocos", "sprite", "sprites", "tilemap", "tilemaps", "texture", "textures",
  "material", "materials", "pbr", "physically-based-rendering", "ray-tracing",
  "rasterization", "viewport", "camera", "cameras", "scene", "scenes", "world", "spawn",
  "respawn", "save", "saves", "save-system", "achievements", "multiplayer", "netcode",
  "network-code", "client-authoritative", "server-authoritative", "authoritative",
  "authority", "prediction", "lag-compensation", "hitbox", "hitboxes", "collider",
  "colliders", "trigger", "triggers", "event-system", "input-system", "controller",
  "controllers", "gamepad", "touch-input", "touch", "gesture-recognition", "gyroscope",
  "accelerometer", "haptic", "vibration", "telemetry", "crash-reporting", "crash",
  "crashes", "error-tracking", "sentry", "rollbar", "bugsnag", "logrocket", "trackjs",
  "e2e", "integration-testing", "unit-testing", "test-driven-development",
  "behavior-driven-development", "acceptance-testing", "regression", "regression-testing",
  "smoke", "smoke-testing", "snapshot-testing", "golden", "golden-files", "visual-testing",
  "visual-regression", "percy", "screenshot", "screenshots", "pixel", "pixels", "browser",
  "browsers", "chrome", "firefox", "safari", "edge", "opera", "brave", "vivaldi",
  "webkit", "blink", "gecko", "trident", "ie", "internet-explorer", "cross-browser",
  "browser-compatibility", "polyfill", "polyfills", "minify", "minification", "uglify",
  "treeshake", "tree-shaking", "code-splitting", "chunk", "lazy-loading", "lazy-load",
  "lazy-loaded", "module-federation", "micro-frontend", "micro-frontends", "micro-apps",
  "pnpm-workspace", "yarn-workspaces", "workspaces", "turborepo", "lerna", "rush",
  "bazel", "buck", "pants", "please", "build-system", "build-tools", "task-runner",
  "gulp", "grunt", "broccoli", "make", "cmake", "ninja", "meson", "autotools",
  "automake", "configure", "scons", "waf", "gradle", "maven", "ant", "ivy", "sbt",
  "mill", "leiningen", "cargo", "browserify", "cjs", "esm", "esmodules", "commonjs",
  "amd", "umd", "iife", "ecmascript-modules", "import-export", "named-exports",
  "dynamic-import", "import-map", "import-maps", "bare-import", "package-manager",
  "node_modules", "dist", "out", "public", "src", "source", "sources", "lib", "libs",
  "assets", "static", "media", "favicon", "img", "svg", "png", "jpeg", "jpg", "webp",
  "gif", "ico", "woff", "woff2", "ttf", "otf", "eot", "scss", "sass", "styl", "htm",
  "jsx", "tsx", "mjs", "yml", "toml", "tsv", "md", "markdown", "txt", "log", "env",
  ".env", "env.local", ".env.local", "env.production", "env.development", "env.test",
  "conf", "properties", "ini", "cfg", "envrc", "dockerfile", "docker-compose.yml",
  "docker-compose.yaml", "deployment.yaml", "service.yaml", "ingress.yaml", "helm-values",
  "values.yaml", "chart", "charts", "values", "configmap", "configmaps", "config-maps",
  "replicaset", "replicasets", "statefulset", "statefulsets", "daemonset", "daemonsets",
  "cronjob", "cronjobs", "pod", "pods", "endpoints", "endpoint", "ingress", "ingresses",
  "networkpolicy", "network-policies", "horizontal-pod-autoscaler",
  "vertical-pod-autoscaler", "pod-disruption-budget", "pdb", "pod-security",
  "security-context", "resource-quota", "resource-quotas", "limit-range", "limit-ranges",
  "priorityclass", "priority-classes", "tolerations", "affinity", "node-affinity",
  "pod-affinity", "anti-affinity", "topology", "topology-spread-constraints",
  "node-selector", "taints", "readiness-probe", "liveness-probe", "startup-probe",
  "probes", "health-check", "health-checks", "healthcheck", "graceful-shutdown",
  "prestop", "poststart", "init-container", "init-containers", "sidecar", "sidecars",
  "service-account", "service-accounts", "cluster-role", "cluster-roles", "role-binding",
  "role-bindings", "cluster-role-binding", "cluster-role-bindings", "persistent-volume",
  "pv", "persistent-volume-claim", "pvc", "storage-class", "storage-classes", "volumes",
  "volume", "empty-dir", "host-path", "nfs", "csi", "csi-driver", "cloud-disk", "ebs",
  "efs", "fsx", "provisioned-iops", "iops", "launch-template", "auto-scaling-group",
  "asg", "spot-instance", "spot", "on-demand", "reserved-instance", "savings-plan",
  "dedicated-host", "dedicated", "host", "bare-metal", "metal", "instance", "instances",
  "instance-type", "instance-types", "virtual-machine", "virtual-machines", "hypervisor",
  "cloud-init", "user-data", "pricing", "cost-optimization", "cost", "costs", "budget",
  "budgets", "billing", "expense", "expenses", "spend", "spending", "chargeback",
  "showback", "tagging-strategy", "resource-tagging", "naming-convention",
  "naming-conventions", "conventions", "standardization", "standardized", "standardize",
  "cloud-governance", "finops", "fin-ops", "financial-operations", "unit-economics",
  "total-cost-of-ownership", "tco", "value-delivery", "business-value", "alignment",
  "strategic", "strategy", "strategies", "roadmap", "roadmaps", "backlog", "backlogs",
  "sprint", "sprints", "sprint-planning", "sprint-review", "sprint-retrospective",
  "retrospective", "retrospectives", "standup", "stand-ups", "ceremonies",
  "estimation", "estimates", "estimate", "story-points", "velocity", "burn-down",
  "burndown", "burn-up", "burndown-chart", "burnup-chart", "board", "boards",
  "columns", "wip", "work-in-progress", "work-in-progress-limits", "cycle-time",
  "lead-time", "flow", "flow-efficiency", "queueing-theory", "little's-law",
  "delivery-lead-time", "deployment-frequency", "change-failure-rate",
  "mean-time-to-recovery", "mttr", "mean-time-between-failures", "mtbf", "dora",
  "dora-metrics", "four-keys", "software-delivery-performance", "value-stream",
  "value-stream-mapping", "vsm", "lean", "lean-thinking", "kaizen",
  "continuous-learning", "growth-mindset", "mindset", "curiosity",
  "intellectual-curiosity", "critical-thinking", "analytical-thinking",
  "strategic-thinking", "design-thinking", "systems-thinking", "holistic",
  "big-picture", "detail-oriented", "oriented", "organized", "prioritization",
  "prioritize", "prioritizing", "time-management", "multitasking", "multitask",
  "adaptability", "adapt", "adaptive", "flexibility", "flexible", "resilience",
  "composure", "calm", "professionalism", "professional", "etiquette", "integrity",
  "honesty", "transparency", "self-starter", "self-motivated", "proactive",
  "proactively", "proactiveness", "resourcefulness", "resourceful", "independent",
  "independently", "autonomous", "autonomously", "self-directed", "dependable",
  "dependability", "consistent", "consistency", "thorough", "thoroughness",
  "meticulous", "punctual", "punctuality", "deadline-driven", "deadlines",
  "deliverables", "dedication", "passion", "enthusiasm", "enthusiastic", "energy",
  "high-energy", "ambition", "ambitious", "determination", "determined",
  "persistence", "persistent", "perseverance", "persevere", "grit", "discipline",
  "disciplined", "work-ethic", "professional-development", "lifelong-learning",
  "feedback-loops", "open-feedback", "constructive", "constructive-feedback",
  "criticism", "receive-feedback", "give-feedback", "receiving", "giving",
  "mentees", "sponsorship", "leader", "leaders", "team-player", "collaborative",
  "cooperation", "cooperative", "interpersonal", "interpersonal-skills",
  "people-skills", "soft-skills", "emotional-intelligence", "eq", "empathy",
  "empathetic", "listening", "active-listening", "verbal-communication",
  "written-communication", "presentation-skills", "public-speaking",
  "storytelling", "persuasion", "persuasive", "negotiation", "negotiating",
  "influence", "influencing", "influential", "relationship-building",
  "relationship-management", "stakeholder-management", "stakeholder",
  "conflict-resolution", "conflict-management", "mediation",
  "decision-making", "decision-maker", "sound-judgment", "judgment",
  "judgement", "common-sense", "practical", "pragmatic", "pragmatism",
  "street-smart", "business-acumen", "commercial-awareness", "commercial",
  "market", "markets", "marketplace", "industry", "industries", "sector",
  "sectors", "vertical", "verticals", "horizontal", "domains", "use-cases",
  "customer", "customers", "customer-facing", "customer-centric",
  "user-centric", "user-focused", "client-facing", "client-service",
  "customer-success", "customer-support", "helpdesk", "ticketing", "tickets",
  "ticket", "zendesk", "freshdesk", "intercom", "drift", "livechat", "crisp",
  "chatbot", "chatbots", "conversational-ai", "conversation", "conversations",
  "dialog", "dialogues", "dialogue", "dialogue-management", "nlu",
  "natural-language-understanding", "nlg", "natural-language-generation",
  "intent", "intents", "entities", "slots", "slot-filling", "utterance",
  "utterances", "dialogue-flow", "dialogflow", "rasa", "snips", "wit",
  "api.ai", "voiceflow", "botpress", "chatfuel", "landbot", "tars", "apps",
  "mobile-app", "mobile-apps", "ios", "android", "windows-phone",
  "cross-platform", "native", "hybrid-apps", "progressive-web-app",
  "progressive-web-apps", "service-workers", "service-worker", "manifest",
  "web-app", "web-apps", "web-application", "web-applications",
  "single-page-application", "mpa", "multi-page", "client-side-rendering",
  "csr", "server-side-rendering", "ssr", "static-site-generation", "ssg",
  "incremental-static-regeneration", "isr", "on-demand-isr",
  "edge-rendering", "edge-functions", "edge-workers", "cloudflare-workers",
  "vercel-edge", "edge-runtime", "middleware", "interceptors",
  "cache-invalidation", "http-cache", "origin", "origins", "edge-cache",
  "browser-cache", "localstorage", "sessionstorage", "cookies", "cookie",
  "session", "sessions", "session-management", "login", "logout", "sign-up",
  "signup", "sign-in", "signin", "registration", "register", "registered",
  "profile", "profiles", "user-profiles", "avatar", "avatars", "preferences",
  "privacy-settings", "notification-preferences", "push-notifications",
  "in-app-notifications", "email-notifications", "subscription",
  "subscriptions", "billing", "invoicing", "invoice", "invoices", "payments",
  "payment", "payment-gateway", "payment-gateways", "payment-processing",
  "stripe", "paypal", "razorpay", "payu", "adyen", "square", "braintree",
  "chargebee", "recurly", "subscription-management", "metered-billing",
  "usage-based", "proration", "refunds", "refund", "chargebacks",
  "fraud-detection", "fraud-prevention", "fraud", "kyc", "aml",
  "trust", "trust-center", "data-security", "data-breach", "breach",
  "breaches", "incident-response", "security-incident", "phishing",
  "malware", "ransomware", "spyware", "adware", "botnet", "ddos",
  "distributed-denial-of-service", "brute-force", "credential-stuffing",
  "password-spraying", "social-engineering", "man-in-the-middle", "mitm",
  "replay-attack", "session-hijacking", "cross-site-scripting",
  "cross-site-request-forgery", "xsrf", "command-injection",
  "ldap-injection", "xxe", "xml-external-entity", "file-upload",
  "path-traversal", "directory-traversal", "ssrf",
  "server-side-request-forgery", "open-redirect", "clickjacking", "iframe",
  "framing", "content-security-policy", "csp", "hsts",
  "strict-transport-security", "x-frame-options", "x-content-type-options",
  "referrer-policy", "permissions-policy", "feature-policy", "same-origin",
  "cors", "cross-origin", "same-origin-policy", "preflight",
  "preflight-requests", "http-headers", "status-code", "status-codes",
  "create-read-update-delete", "crud", "http/2", "http2", "http/3",
  "http3", "quic", "tcp/ip", "arp", "icmp", "tunnel", "tunneling",
  "let's-encrypt", "letsencrypt", "acme", "openssl", "key-pair",
  "public-key", "private-key", "keys", "key-management", "hmac", "hash",
  "hashes", "hashing", "salting", "salt", "pepper", "md5", "sha1",
  "sha256", "sha512", "scrypt", "pbkdf2", "encryption", "decryption",
  "symmetric", "asymmetric", "aes", "rsa", "ecc", "ecdsa", "ed25519",
  "curve25519", "chacha20", "xchacha20", "poly1305", "aead", "gcm",
  "cbc", "ctr", "crt", "otp", "one-time-password", "totp", "hotp",
  "authenticator", "fido", "webauthn", "passkey", "passkeys", "biometric",
  "face-id", "touch-id", "iris", "smart-card", "security-token",
  "hardware-token", "yubikey", "smartphone", "sms-otp", "email-otp",
  "magic-link", "magic-links", "passwordless", "passwordless-authentication",
  "single-sign-on", "openid-connect", "json-web-token", "access-token",
  "refresh-token", "token-exchange", "device-authorization",
  "client-credentials", "authorization-code", "implicit", "proof-key",
  "proof-key-for-code-exchange", "nonce", "id-token", "user-info",
  "claims", "scopes", "audience", "issuer-uri", "jwks", "jwks-uri",
  "key-id", "kid", "alg", "algorithm", "signing", "signature",
  "signatures", "verified", "verify", "verification", "verify-email",
  "verify-phone", "account-recovery", "reset-password", "forgot-password",
  "change-password", "update-password", "password-policy", "password-hints",
  "security-questions", "two-factor", "recovery-code", "recovery-codes",
  "backup-code", "backup-codes", "device-trust", "trusted-device",
  "session-timeout", "idle-timeout", "auto-logout", "account-lock",
  "lockout", "lockout-policy", "failed-login", "login-attempts",
  "rate-limit", "hcaptcha", "turnstile", "cloudflare-turnstile",
  "human-verification", "bot-detection", "bot-mitigation",
  "device-fingerprinting", "behavioral-analysis", "risk-scoring",
  "risk-based-authentication", "adaptive-authentication",
  "contextual-authentication", "step-up-authentication", "step-up",
  "strong-customer-authentication", "sca", "psd2", "eidas",
  "digital-signature", "electronic-signature", "esignature",
  "digital-certificate", "digital-identity", "identity-verification",
  "identity-proofing", "document-verification", "idv", "selfie",
  "liveness", "liveness-detection", "facial-verification", "sanctions",
  "pep", "politically-exposed-person", "adverse-media", "screenings",
  "watchlist", "idm", "identity-management", "identity-provider", "idp",
  "identity-providers", "federation", "federated-identity",
  "social-login", "social-logins", "facebook-login", "google-login",
  "apple-login", "apple-sign-in", "sign-in-with-apple", "github-login",
  "linkedin-login", "azure-ad", "entra-id", "okta", "auth0", "cognito",
  "aws-cognito", "keycloak", "fusionauth", "supertokens", "clerk",
  "workos", "firebase-auth", "supabase-auth", "parse-server", "baas",
  "backend-as-a-service", "faas", "functions-as-a-service",
  "function-as-a-service", "serverless-framework", "sls", "cloud-functions",
  "netlify-functions", "vercel-functions", "amazon-lambda", "firebase",
  "supabase", "appwrite", "nhost", "hasura", "pocketbase", "directus",
  "strapi", "payload", "keystone", "contentful", "sanity", "prismic",
  "storyblok", "buttercms", "cms", "content-management-system",
  "content-management-systems", "headless-cms", "headless", "jamstack",
  "static-site", "static-sites", "static-generator", "static-generators",
  "gatsby", "hugo", "jekyll", "eleventy", "11ty", "astro", "remix",
  "blitz", "redwood", "fastify", "adonis", "spring", "spring-boot",
  "grails", "micronaut", "quarkus", "vert.x", "vertx", "akka", "play",
  "dropwizard", "jersey", "guice", "spring-mvc", "spring-security",
  "hibernate", "mybatis", "jdbc", "jooq", "querydsl", "lombok", "guava",
  "apache-commons", "log4j", "logback", "slf4j", "gson", "jackson",
  "okhttp", "retrofit", "volley", "rxjava", "rxkotlin", "coroutines",
  "kotlinx-coroutines", "flow", "koin", "kodein", "dagger", "hilt",
  "room", "livedata", "viewmodel", "datastore", "recyclerview",
  "fragment", "activity", "intent", "broadcast-receiver",
  "content-provider", "compose", "jetpack-compose", "material-design",
  "androidx", "adb", "kotlin-dsl", "proguard", "r8", "dex", "apk",
  "aab", "signing-config", "release-variant", "debug-variant",
  "min-sdk", "target-sdk", "compile-sdk", "multidex", "google-play",
  "play-store", "play-services", "firebase-analytics", "crashlytics",
  "admob", "remote-config", "fcm", "firebase-cloud-messaging",
  "in-app-messaging", "performance-monitoring", "app-distribution",
  "test-flight", "app-store-connect", "app-store", "apple-developer",
  "developer-account", "provisioning-profile", "signing-certificate",
  "codesign", "entitlements", "apns", "background-fetch",
  "background-tasks", "app-extensions", "widgets", "widgetkit",
  "swiftui", "uikit", "storyboard", "xib", "nib", "auto-layout",
  "constraints", "cocoa-pods", "spm", "swift-package-manager",
  "carthage", "xcodebuild", "xcode", "ipa", "plist", "infoplist",
  "appicon", "assets.xcassets", "xcassets", "metal",
  "core-animation", "core-graphics", "core-image", "core-ml",
  "vision-framework", "arkit", "spritekit", "scenekit", "realitykit",
  "metal-shading-language", "opengl", "vulkan", "directx",
  "webgpu", "gpu-programming", "parallel-computing", "heterogeneous",
  "opencl", "sycl", "rocm", "oneapi", "nvidia", "amd", "intel", "arm",
  "neon", "simd", "avx", "sse", "mmx", "vectorization",
  "auto-vectorization", "compiler-optimization", "loop-unrolling",
  "inlining", "lto", "link-time-optimization", "pgo",
  "profile-guided-optimization", "jit", "just-in-time", "aot",
  "ahead-of-time", "interpretation", "interpreters", "bytecode",
  "jvm", "graalvm", "dotnet-runtime", "clr", "common-language-runtime",
  "il", "intermediate-language", "cil", "fsharp", "asp.net-core",
  "mvc", "razor-pages", "webapi", "signalr", "entity-framework-core",
  "efcore", "ef-core", "linq", "xunit", "nunit", "mstest", "moq",
  "fluent-assertions", "serilog", "nlog", "log4net", "automapper",
  "mediatr", "fluentvalidation", "swashbuckle", "swagger", "openapi",
  "nspec", "specflow", "pact", "contract-testing",
  "consumer-driven-contracts", "contract-tests", "spring-boot-actuator",
  "micrometer", "graphite", "statsd", "collectd", "telegraf",
  "riemann", "nagios", "zabbix", "cacti", "munin", "sensu", "icinga",
  "prtg", "solarwinds", "appdynamics", "apex", "instana",
  "signalfx", "wavefront", "honeycomb", "lightstep", "opsramp",
  "bigpanda", "moogsoft", "aiops", "incident-management", "xmatters",
  "firehydrant", "blameless", "root-cause", "root-cause-analysis",
  "rca", "postmortem", "post-mortem", "blameless-postmortem",
  "war-room", "conference-bridge", "status-page", "statuspage",
  "status", "incident-commander", "command-center", "escalation-matrix",
  "severity", "sev1", "sev2", "sev3", "priority", "p1", "p2", "p3",
  "blast-radius", "detection", "detected", "detect", "mitigation",
  "mitigate", "containment", "contain", "remediation", "remediate",
  "remediation-plan", "lessons-learned", "follow-up", "follow-ups",
  "action-items", "action-item", "blameless", "psychological-safety",
  "engineering-culture", "team-culture", "cross-team", "xfn",
  "matrixed", "dotted-line", "solid-line", "reporting-line",
  "reporting", "org", "orgs", "organization", "organizational",
  "org-chart", "hierarchy", "hierarchical", "flat", "flat-hierarchy",
  "xp", "extreme-programming", "pairing", "pair-programming",
  "mob-programming", "ensemble-programming", "swarming",
  "reviewer", "reviewers", "approval", "approvals", "squash",
  "squash-merge", "rebase-merge", "ff-only", "fast-forward",
  "merge-commit", "code-owner", "codeowners", "stale", "abandoned",
  "draft", "draft-pr", "wip-pr", "build-status", "checks",
  "required-checks", "status-checks", "branch-protection",
  "protected-branch", "ruleset", "rulesets", "enforcement",
  "enforced", "bypass", "admin", "maintainer", "triage",
  "read-only", "permission", "permissions", "repositories",
  "repository", "git-repo", "git-repos", "remotes", "upstream",
  "fork", "forks", "clone", "cloned", "cloning", "commit",
  "commits", "author", "committer", "sign-off", "signed-off-by",
  "gpgsign", "gpg", "ssh", "ssh-keys", "deploy-keys",
  "submodule", "git-lfs", "large-file-storage", "lfs",
  "git-hooks", "hooks", "commit-msg", "post-commit", "pre-push",
  "post-merge", "prepare-commit-msg", "gitignore", "gitattributes",
  "git-config", "gitconfig", "gitflow", "branching-strategy",
  "release-branch", "feature-branch", "topic-branch",
  "hotfix-branch", "mainline", "trunk", "develop", "dev",
  "qa-branch", "staging-branch", "production-branch", "tag",
  "tags", "annotated-tag", "signed-tag", "release-notes",
  "changelog", "semver", "semantic-versioning", "major",
  "minor", "patch", "pre-release", "rc", "release-candidate",
  "alpha", "beta", "stable", "unstable", "nightly", "canary",
  "latest", "next", "experimental", "features", "bugfix",
  "patches", "versions", "versioned", "version-control", "vcs",
  "scm", "source-control", "code-management", "polyrepo",
  "multi-repo", "packages", "workspace", "workspaces", "pnpm",
  "lockfile", "devdependencies", "dev-dependencies",
  "peerdependencies", "peer-dependencies",
  "optionaldependencies", "optional-dependencies", "bundled",
  "bundler", "bundlers", "vite", "esbuild", "tsup",
  "microbundle", "pkgroll", "vite-node", "ts-node", "tsx",
  "esno", "nodemon", "watch", "hot-reload",
  "hot-module-replacement", "hmr", "live-reload", "dev-server",
  "development-server", "dev-proxy", "environments", "dotenv",
  "env-var", "env-vars", "environment-variable",
  "environment-variables", "process.env", "import.meta.env",
  "platform", "platforms", "architecture", "architectures",
  "system-design", "system-architecture", "solution-architecture",
  "enterprise-architecture", "technical-architecture",
  "reference-architecture", "software-architecture",
  "software-design", "software-development",
  "software-engineering", "software", "applications",
  "application", "application-development",
  "application-design", "web-development", "frontend-development",
  "backend-development", "mobile-development", "cloud-development",
  "devops-engineering", "platform-engineering", "sre",
  "site-reliability-engineering", "site-reliability-engineer",
  "site-reliability", "reliability-engineering",
  "production-engineering", "infrastructure-engineering",
  "systems-engineering", "networks", "networking",
  "data-engineering", "data-science", "machine-learning",
  "deep-learning", "artificial-intelligence",
  "computer-vision", "nlp", "robotics", "automation", "qa",
  "quality-assurance", "quality-engineering",
  "test-automation", "automation-testing", "manual-testing",
  "functional-testing", "non-functional-testing",
  "load-testing", "performance-testing", "stress-testing",
  "soak-testing", "spike-testing", "endurance-testing",
  "scalability-testing", "volume-testing", "capacity-testing",
  "chaos-engineering", "chaos", "chaos-testing", "gremlin",
  "chaos-mesh", "litmus", "fault-injection",
  "failure-injection", "adversarial-testing", "fuzz",
  "fuzzing", "fuzz-testing", "property-based-testing",
  "quickcheck", "mutational-testing", "mutation-testing",
  "stryker", "pitest", "mutation", "mutant", "mutants",
  "killed-mutants", "survived-mutants", "line-coverage",
  "branch-coverage", "statement-coverage", "path-coverage",
  "function-coverage", "instruction-coverage", "edge-coverage",
  "mutation-score", "test-coverage", "test-report",
  "test-reports", "test-results", "test-result", "result",
  "results", "pass", "passed", "fail", "failed", "failure",
  "failures", "stack-trace", "stack-traces", "trace",
  "traces", "logging", "log-level", "log-levels",
  "structured-logging", "json-logs", "key-value-logs",
  "correlation-id", "request-id", "trace-id", "span-id",
  "parent-id", "distributed-tracing", "tracing", "span",
  "spans", "context-propagation", "baggage",
  "instrumentation", "instrument", "instrumented",
  "auto-instrumentation", "manual-instrumentation", "agent",
  "agents", "agent-install", "collector", "collectors",
  "opentelemetry-collector", "otel-collector", "exporter",
  "exporters", "otlp", "mimir", "cadvisor", "node-exporter",
  "kube-state-metrics", "metrics-server", "prometheus-adapter",
  "custom-metrics", "autoscaling", "auto-scaling",
  "scaling-policies", "target-utilization", "target",
  "utilization", "replicas", "replica-count", "minimum",
  "maximum", "min-replicas", "max-replicas", "cool-down",
  "cooldown", "metric", "metrics", "counters", "gauges",
  "histograms", "summaries", "rate", "rates", "counter",
  "gauge", "histogram", "summary", "percentile", "p50",
  "p90", "p95", "p99", "p999", "max", "min", "avg",
  "median", "mean", "sum", "total", "count", "cardinality",
  "label-values", "query-language", "promql", "logql",
  "dashboards", "panels", "panel", "rows", "graphs",
  "charts", "table", "tables", "alert", "alerts",
  "alert-rules", "notification-channel", "channels",
  "receiver", "receivers", "routing-rules", "inhibition",
  "inhibitions", "silences", "silence", "maintenance-window",
  "mute", "muting", "acknowledge", "ack", "acknowledged",
  "escalation", "escalations", "page", "pages", "paging",
  "follow-the-sun", "shift", "shifts", "handover",
  "handoffs", "wake-up", "sleep", "balance", "work-life",
  "burnout", "stress", "wellbeing", "well-being",
  "mental-health", "health", "ergonomics", "remote-work",
  "distributed-work", "asynchronous-communication",
  "synchronous-communication", "meetings", "meeting",
  "calendar", "calendars", "emails", "slack", "discord",
  "gather", "spatial-chat", "warp", "loom", "record",
  "recordings", "async-video", "video", "voice", "phone",
  "calls", "call", "calendly", "booking", "scheduling",
  "availability", "time-zone", "time-zones", "gmt", "ist",
  "pst", "est", "cst", "mst", "hkt", "jst", "kst", "cet",
  "eet", "aedt", "awst", "acst", "nzst", "art", "brt",
  "clt", "pt", "ct", "mt", "utc+", "utc-", "offset",
  "offsets", "dst", "daylight-saving", "timezone-aware",
  "timezone-naive", "translation-keys", "translation-key",
  "en-us", "en-gb", "en-in", "pt-br", "pt-pt", "zh-cn",
  "zh-tw", "ru", "be", "uk", "pl", "cs", "sk", "hu", "ro",
  "bg", "mk", "sr", "hr", "sl", "bs", "sq", "el", "tr",
  "az", "ka", "hy", "ku", "ckb", "fa", "glk", "mzn",
  "lrc", "bqi", "tly", "prs", "pbt", "pes", "tg", "sdh",
  "ar", "he", "yi", "lad", "ladino", "jbo", "tlh", "epo",
  "vol", "nov", "ido", "ina", "ile", "lfn", "toki-pona",
  "mns", "lat", "grc", "xal", "chu", "cu", "ang", "sga",
  "non", "got", "osc", "la", "pe", "prg", "sxn", "zza",
  "diq", "bxr", "bcl", "hil", "war", "ceb", "pam", "pag",
  "end-to-end", "leveraging", "measurable", "gains", "concept", "scalable", "production-ready",
  "business-critical", "day-to-day", "reliable", "maintainable", "state-of-the-art", "cutting-edge",
]);

// Extract meaningful keywords from a job description (frequency-based, stopwords removed)
function extractJdKeywords(jobDescription: string): string[] {
  const words = jobDescription
    .toLowerCase()
    .replace(/[^a-z0-9+#. -]/g, " ")
    .split(/[\s/.,;:+]+/)
    .map((w) => w.trim())
    .filter((w) => w.length > 2 && !JD_STOPWORDS.has(w) && !/^\d+$/.test(w));

  const freq: Record<string, number> = {};
  for (const w of words) freq[w] = (freq[w] || 0) + 1;

  const top = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([w]) => w.replace(/^#+/, "").trim())
    .filter(Boolean);

  const capped = top.slice(0, 6).map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  return capped.length ? capped : ["modern engineering"];
}

// ============================================================
// ATS-friendly bullet REWRITE engine (expert resume writer style)
// ============================================================

const METRIC_RE =
  /(\d+(?:\.\d+)?\s*%|\d+(?:\.\d+)?\s*(?:seconds?|secs?|minutes?|hours?|days?|weeks?|months?|years?|users?|clients?|customers?|requests?|queries?|pages?|features?|tickets?|orders?|sales?|revenue|uptime|availability|reliability)\b|\d+k?\+|[\d.,]+\s*(?:x|×))/gi;

const rnd = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];

// Strip leading verb run + article from a bullet ("Engineered and developed a ..." -> "Fully ...")
function stripLead(s: string): string {
  let out = s
    .replace(
      /^[A-Z][a-z]+(?:\s+and\s+[A-Z][a-z]+)?\s+(?=a\s+|an\s+|the\s+|my\s+|our\s+|one\s+|fully\s+|highly\s+|modern\s+|robust\s+|scalable\s+|mobile)/i,
      "",
    )
    .replace(/^(?:a|an|the|my|our|one)\s+/i, "");
  return out.charAt(0).toUpperCase() + out.slice(1);
}

// Compress a metric-heavy sentence into a short, punchy result clause
function compactMetricClause(s: string): string {
  const parts: string[] = [];
  const fromTo = s.match(/from\s+[\d.,]+\s*[A-Za-z%]*\s+to\s+[\d.,]+\s*[A-Za-z%]*/i);
  if (fromTo) {
    const idx = s.indexOf(fromTo[0]);
    const ctx = s.slice(Math.max(0, idx - 40), idx).split(/[,;:.]|\s+by\s+/i).pop()?.replace(/\s+/g, " ").trim();
    const subject = ctx && ctx.split(/\s+/).length <= 4 ? ctx : "performance";
    parts.push(`cutting ${subject} ${fromTo[0].toLowerCase()}`);
  }
  const pct = s.match(/\d+(?:\.\d+)?\s*%/);
  if (pct && !fromTo) parts.push(`${pct[0]} improvement`);
  const users = s.match(/\d+(?:\.\d+)?k?\s*\+?\s*(?:concurrent\s+)?users?\b/i);
  if (users) parts.push(`supporting ${users[0].toLowerCase()}`);
  const uptime = s.match(/\d+(?:\.\d+)?\s*%\s*(?:service\s+)?uptime/i);
  if (uptime) parts.push(`with ${uptime[0].toLowerCase()}`);
  return parts.join(", ");
}

// Rewrite a single resume bullet into one unique ATS-friendly version (<35 words)
function rewriteBulletToAts(raw: string, attempt: number, jdKeywords: string[]): string {
  const cleaned = String(raw).replace(/^[-•*]\s*/, "").replace(/\s+/g, " ").trim();
  if (!cleaned) return "";

  const jd = jdKeywords.slice(0, 3).join(", ");
  const verb = rnd(STRONG_VERBS[attempt] || STRONG_VERBS[1]);

  const sentences = cleaned
    .split(/[.!?]\s+/)
    .map((s) => s.replace(/[.!?]+$/, "").trim())
    .filter(Boolean);

  const hasMetric = (s: string) => (s.match(METRIC_RE) || []).length > 0;
  const first = sentences[0] || cleaned;
  const strippedLead = stripLead(first);
  const stripped = strippedLead !== first;
  const knownVerb =
    /^(spearheaded|architected|engineered|optimized|delivered|led|migrated|automated|scaled|implemented|integrated|refactored|mentored|directed|championed|negotiated|orchestrated|pioneered|developed|designed|built|created|launched|improved|reduced|enhanced|managed|increased|solved|drove|collaborated|streamlined|accelerated|boosted|transformed|modernized|established|constructed|crafted|executed|shipped|supported|maintained|owned|coordinated|facilitated|authored|presented|secured|grew|expanded|led|cut|trimmed|eliminated|boosted)$/i;
  let lead = strippedLead;
  if (!stripped && knownVerb.test(lead.split(/\s+/)[0].replace(/[^A-Za-z]/g, ""))) {
    lead = lead.split(/\s+/).slice(1).join(" ");
  }

  const metricSentences = sentences.filter(hasMetric);
  const outcome = hasMetric(first) ? "" : compactMetricClause(metricSentences[0] || "");
  const fillerSentences = sentences.filter((s) => !hasMetric(s) && s !== first);
  const secondary = fillerSentences[0] || "";
  const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

  let leadText = `${verb} ${lower(lead)}`;
  if (leadText.split(/\s+/).length > 24) {
    leadText = leadText.split(/\s+/).slice(0, 24).join(" ");
  }

  const jdConnectors = [
    `aligned with ${jd}`,
    `while closely matching ${jd} requirements`,
    `across ${jd} use cases`,
  ];

  let clauses: string[] = [];
  if (attempt === 1) {
    clauses = [leadText, outcome && `delivering ${outcome}`, secondary && lower(secondary), jd && jdConnectors[0]];
  } else if (attempt === 2) {
    clauses = [leadText, jd && jdConnectors[1], outcome && lower(outcome), secondary && lower(secondary)];
  } else {
    clauses = [leadText, outcome && `and ${outcome}`, secondary && lower(secondary), jd && jdConnectors[2]];
  }
  clauses = clauses.filter(Boolean) as string[];

  let joined = "";
  for (const c of clauses) {
    const candidate = joined ? `${joined}, ${c}` : c;
    if (candidate.split(/\s+/).length <= 33) joined = candidate;
    else if (!joined) joined = c.split(/\s+/).slice(0, 33).join(" ");
    else break;
  }
  return joined.replace(/[,.;\s]+$/, "") + ".";
}

// Pick the strongest bullet from the resume (prefers one with measurable impact)
function pickSourceBullet(resume: any, customBullet?: string): string {
  const custom = String(customBullet || "").trim();
  if (custom) return custom;

  const candidates: string[] = [];
  const work = Array.isArray(resume?.work) ? resume.work : [];
  for (const job of work) {
    const highlights = Array.isArray(job?.highlights) ? job.highlights.map(String) : [];
    const desc = String(job?.description || job?.summary || "");
    const descBullets = desc.split(/\n+/).map((t) => t.trim()).filter(Boolean);
    candidates.push(...highlights, ...descBullets);
  }
  const projects = Array.isArray(resume?.projects) ? resume.projects : [];
  for (const proj of projects) {
    const highlights = Array.isArray(proj?.highlights) ? proj.highlights.map(String) : [];
    const desc = String(proj?.description || "");
    if (desc.trim()) candidates.push(desc.trim());
    candidates.push(...highlights);
  }
  const withMetrics = candidates.find((c) => (c.match(METRIC_RE) || []).length > 0);
  return withMetrics || candidates[0] || "";
}

function generateBullets(resume: any, attempt: number, jobDescription?: string, customBullet?: string): string {
  const skills: string[] = resume?.skills?.[0]?.keywords || [];
  const lines: string[] = [];
  const verbs = STRONG_VERBS[attempt] || STRONG_VERBS[1];
  const impacts = IMPACT_PHRASES[attempt] || IMPACT_PHRASES[1];

  const pick = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];

  const SKILL_JUNK = new Set([
    "languages", "language", "end-to-end", "leveraging", "measurable", "gains", "concept", "productivity",
    "development", "applications", "production", "business", "technical", "solutions", "day-to-day",
    "production-ready", "business-critical", "communication", "problem", "attention", "detail", "etc", "etc.",
    "undefined", "null", "skills", "skill", "team", "collaboration", "leadership", "management", "engineering",
  ]);

  const skillSet = (max = 4) => {
    if (skills.length === 0) return "";
    const clean = skills.filter(
      (s: any) => s && !SKILL_JUNK.has(String(s).toLowerCase().trim()) && String(s).trim().length > 1,
    );
    if (clean.length === 0) return "";
    const start = ((attempt - 1) * 2) % clean.length;
    const count = Math.min(max, clean.length);
    const rotated: string[] = [];
    for (let i = 0; i < count; i++) {
      rotated.push(clean[(start + i) % clean.length]);
    }
    return rotated.join(", ");
  };

  const jdKeywords = jobDescription && jobDescription.trim() ? extractJdKeywords(jobDescription) : [];
  const jd = jdKeywords.length ? jdKeywords.join(", ") : "";

  // JD-tailored generation takes priority when a job description is provided
  if (jd) {
    const source = pickSourceBullet(resume, customBullet);
    if (source) {
      return rewriteBulletToAts(source, attempt, jdKeywords);
    }
    const templates = (JD_TEMPLATES[attempt] || JD_TEMPLATES[1]).slice(0, 3);
    for (const tpl of templates) {
      lines.push(
        tpl
          .replace("{verb}", pick(verbs))
          .replace("{jd}", jd)
          .replace("{impact}", pick(impacts)),
      );
    }
    return lines.slice(0, 3).join("\n");
  }

  // Custom bullet provided without a JD -> pure expert rewrite
  const customOnly = String(customBullet || "").trim();
  if (customOnly) {
    return rewriteBulletToAts(customOnly, attempt, []);
  }

  // No JD: rewrite the resume's real bullet (project/IT-specific) when available
  const realSource = pickSourceBullet(resume, "");
  if (realSource) {
    return rewriteBulletToAts(realSource, attempt, []);
  }

  // No JD and no real resume content -> IT-focused template driven by actual skills
  const sk = skillSet(4) || "modern web technologies";
  const itTpl = (IT_TEMPLATES[attempt] || IT_TEMPLATES[1])[0];
  return itTpl
    .replace("{verb}", pick(verbs))
    .replace("{skills}", sk)
    .replace("{impact}", pick(impacts));
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { resume, attempt_number, job_description, bullet } = body;

    if (!resume) {
      return NextResponse.json({ ok: false, message: "Resume is required" }, { status: 400 });
    }

    const attempt = attempt_number || 1;
    const generated_text = generateBullets(resume, attempt, job_description, bullet);

    return NextResponse.json({ ok: true, generated_text, attempt_number: attempt });
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request" }, { status: 400 });
  }
}
