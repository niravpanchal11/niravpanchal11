"""Knowledge base and rule-based responder for the portfolio chatbot."""
import re

KNOWLEDGE_BASE = {
    "name": "Nirav Panchal",
    "title": "Senior AI/ML & Data Engineer",
    "company": "Tata Consultancy Services (TCS)",
    "location": "Gandhinagar, India",
    "email": "niravpanchal9980@gmail.com",
    "phone": "+91 9157159663",
    "github": "https://github.com/niravpanchal11",
    "linkedin": "https://www.linkedin.com/in/niravpanchal11",
    "medium": "https://medium.com/@niravpanchal11",
    "leetcode": "https://leetcode.com/u/niravpanchal/",
    "geeksforgeeks": "https://auth.geeksforgeeks.org/user/niravpanchal11/",
    "codeforces": "https://codeforces.com/profile/Nirav_11",
    "hackerrank": "https://www.hackerrank.com/profile/niravpanchal11",
    "skills": {
        "AI / ML & GenAI": ["LangChain", "RAG", "LLM APIs", "MCP (FastMCP)", "Agentic AI", "Pinecone", "Hugging Face", "Amazon Bedrock", "SageMaker"],
        "Data Engineering": ["Databricks", "PySpark", "Delta Lake", "Apache Airflow", "AWS Glue", "AWS EMR", "Athena", "Redshift", "Great Expectations"],
        "Cloud & DevOps": ["AWS", "Terraform", "AWS CDK", "Docker", "Kubernetes (EKS)", "ArgoCD", "GitHub Actions", "Splunk", "QuickSight"],
        "Languages": ["Python", "PySpark", "SQL", "PL/SQL"],
        "Web & APIs": ["FastAPI", "ReactJS", "REST APIs", "Microservices"],
        "Databases": ["PostgreSQL", "MySQL", "AWS RDS", "Aurora", "DynamoDB"],
    },
    "certifications": [
        "Databricks Certified Data Engineer Associate",
        "AWS Certified Data Engineer – Associate (DEA-C01)",
        "AWS Certified Developer – Associate (DVA-C02)",
        "AWS Certified AI Practitioner (AIF-C01)",
    ],
}

KB = KNOWLEDGE_BASE


def _has(message: str, *words: str) -> bool:
    """Whole-word / phrase match, so 'ai' doesn't match 'email' or 'available'."""
    return any(re.search(r"(?<![a-z0-9])" + re.escape(w) + r"(?![a-z0-9])", message) for w in words)


def _contact() -> str:
    return (
        "You can reach Nirav at:\n\n"
        f"📧 {KB['email']}\n"
        f"💼 {KB['linkedin']}\n"
        f"📱 {KB['phone']} (WhatsApp)\n\n"
        "He's open to AI/ML and data engineering roles, consulting and freelance work."
    )


def _summary() -> str:
    return (
        f"{KB['name']} is a {KB['title']} at {KB['company']}. He builds production GenAI systems — "
        "RAG platforms, MCP servers and agentic workflows — and the Databricks, PySpark and AWS data "
        "pipelines behind them. He holds a Databricks certification and three AWS certifications."
    )


GENAI = (
    "Nirav builds production Generative AI systems:\n\n"
    "• Enterprise RAG platforms (LangChain, Pinecone, FastAPI, React) — ~60% faster knowledge search across 10,000+ documents\n"
    "• Custom MCP servers (FastMCP) exposing Salesforce Marketing Cloud operations as AI-callable tools\n"
    "• Retrieval tuning: embedding evaluation, chunking, metadata filtering and re-ranking to reduce hallucinations\n"
    "• LLM integrations with enterprise systems via APIs, vector databases and custom tool frameworks"
)

AIML = (
    "Nirav's AI/ML work spans:\n\n"
    "🤖 GenAI — RAG, LLMs, MCP servers and agentic workflows\n"
    "⚙️ MLOps — SageMaker Pipelines, Lambda and Step Functions for automated retraining and versioned deployments\n"
    "☸️ Serving — AI apps containerised on Amazon EKS with auto-scaling and CI/CD\n"
    "👁️ Computer vision — a CNN attention-detection model at 30 FPS with 88% accuracy (Work Analytics)"
)

DATA = (
    "Nirav is a Databricks- and AWS-certified Data Engineer:\n\n"
    "• Databricks + PySpark + Delta Lake pipelines with incremental, idempotent processing\n"
    "• PySpark ETL on AWS Glue processing 1TB+ daily — up to 40% faster after tuning\n"
    "• Data quality with Great Expectations across 200+ stages — 85% fewer bad-data incidents\n"
    "• 30+ production pipelines orchestrated with Airflow and Step Functions\n"
    "• SCD Type-1/2/4 frameworks across 100+ tables\n"
    "• Team & Tech Lead for 8–10 engineers"
)

CLOUD = (
    "On cloud & DevOps, Nirav has:\n\n"
    "• Delivered $120K+ in annual cloud savings through FinOps optimisation\n"
    "• Cut release cycles from days to under 2 hours with GitHub Actions & CodePipeline\n"
    "• Run 50+ workloads on EKS/ECS with Helm and ArgoCD GitOps\n"
    "• Migrated CloudFormation to CDK & Terraform for 3× faster provisioning"
)

PROJECTS = (
    "Highlights:\n\n"
    "• Enterprise RAG Knowledge Assistant — LangChain, Pinecone, FastAPI, React\n"
    "• MCP servers for Salesforce Marketing Cloud — FastMCP\n"
    "• SCD data platform & archival on AWS — Step Functions, Airflow, PL/SQL\n"
    "• Work Analytics — CNN-based attention detection (TensorFlow, OpenCV)\n\n"
    f"Code: {KB['github']}"
)

# Ordered rules: first match wins. More specific topics come before generic ones.
RULES = [
    (("contact", "email", "mail", "reach", "get in touch", "phone", "call", "whatsapp", "hire", "hiring"), _contact),
    (("resume", "cv"), lambda: "You can download Nirav's resume with the \"Resume\" button at the top of the page."),
    (("certification", "certifications", "certified", "certificate", "credential", "credentials"),
     lambda: "Nirav holds 4 professional certifications:\n\n" + "\n".join(f"• {c}" for c in KB["certifications"])),
    (("rag", "retrieval", "llm", "llms", "genai", "gen ai", "generative", "langchain", "pinecone", "mcp",
      "agent", "agents", "agentic", "bedrock", "vector"), lambda: GENAI),
    (("data engineering", "data engineer", "databricks", "spark", "pyspark", "delta", "etl", "elt", "pipeline",
      "pipelines", "airflow", "glue", "redshift", "warehouse", "scd", "data quality", "great expectations"), lambda: DATA),
    (("ai/ml", "ai", "ml", "mlops", "sagemaker", "machine learning", "deep learning", "model", "models",
      "tensorflow", "computer vision", "cnn"), lambda: AIML),
    (("devops", "cloud", "aws", "docker", "kubernetes", "eks", "terraform", "cdk", "ci/cd", "cicd", "argocd", "finops"),
     lambda: CLOUD),
    (("skill", "skills", "stack", "tech stack", "technologies", "tools", "expertise"),
     lambda: "Nirav's technical toolkit:\n\n" + "\n".join(f"• {g}: {', '.join(i)}" for g, i in KB["skills"].items())),
    (("project", "projects", "portfolio", "built"), lambda: PROJECTS),
    (("experience", "work", "job", "career", "tcs", "company", "role", "years"),
     lambda: (f"Nirav is a {KB['title']} at {KB['company']} in {KB['location']} (May 2021 – present), working across "
              "AI/ML engineering, data engineering and cloud/DevOps, and leading teams of 8–10 engineers.\n\n"
              "Before that, he was a Full Stack Developer Intern at Softvan Pvt. Ltd. (2019–2020).")),
    (("education", "college", "degree", "university", "study", "studied", "cgpa", "gate"),
     lambda: ("Nirav earned a B.E. in Information Technology from L.D. College of Engineering (GTU), Ahmedabad "
              "(2017–2021) with a CGPA of 9.1. He has also qualified GATE CSE and completed DMCP from C-DAC.")),
    (("leetcode", "competitive", "coding", "dsa", "algorithm", "algorithms", "codeforces", "hackerrank", "geeksforgeeks"),
     lambda: (f"Nirav has solved 300+ DSA and competitive programming problems.\n\n"
              f"• LeetCode: {KB['leetcode']}\n• GeeksforGeeks: {KB['geeksforgeeks']}\n"
              f"• Codeforces: {KB['codeforces']}\n• HackerRank: {KB['hackerrank']}")),
    (("linkedin", "github", "medium", "social"),
     lambda: f"Find Nirav online:\n\n• LinkedIn: {KB['linkedin']}\n• GitHub: {KB['github']}\n• Medium: {KB['medium']}"),
    (("location", "where", "based", "relocate", "remote"),
     lambda: f"Nirav is based in {KB['location']}. Email {KB['email']} to discuss location or remote options."),
    (("hello", "hi", "hey", "greetings", "good morning", "good evening"),
     lambda: "Hello! 👋 Ask me about Nirav's AI/ML or data engineering experience, skills, certifications, or how to contact him."),
    (("who", "about", "nirav", "introduce", "summary", "what does", "tell me"), _summary),
    (("help", "what can you do", "options"),
     lambda: "I can tell you about Nirav's:\n\n• AI/ML & GenAI work\n• Data engineering experience\n• Skills & certifications\n• Projects & education\n• Contact details"),
]


def get_response(user_message: str) -> str:
    m = user_message.lower().strip()
    for words, answer in RULES:
        if _has(m, *words):
            return answer()
    return ("I'm not sure about that one. Try asking about Nirav's AI/ML work, data engineering, skills, "
            f"certifications or projects — or email him directly at {KB['email']}.")
