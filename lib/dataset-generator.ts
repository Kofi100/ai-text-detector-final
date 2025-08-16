export interface DatasetTemplate {
  category: string
  domain: string
  humanPrompts: string[]
  aiPrompts: string[]
  sources: string[]
  authors: string[]
}

export const DATASET_TEMPLATES: DatasetTemplate[] = [
  // Academic & Research
  {
    category: "academic",
    domain: "computer_science",
    humanPrompts: [
      "Write about a specific technical challenge you encountered in research",
      "Describe your methodology for a recent study with personal insights",
      "Explain a complex algorithm with your own understanding and examples",
      "Discuss the limitations of current approaches in your field",
      "Share your perspective on emerging trends in technology",
    ],
    aiPrompts: [
      "Write an academic introduction about machine learning applications",
      "Explain the importance of data preprocessing in research",
      "Describe the methodology for conducting systematic literature reviews",
      "Discuss the ethical implications of artificial intelligence research",
      "Analyze the current state of quantum computing development",
    ],
    sources: ["research_paper", "conference_abstract", "thesis_chapter", "academic_blog"],
    authors: ["Dr. Sarah Chen", "Prof. Michael Zhang", "Research Team Alpha", "PhD Candidate"],
  },
  {
    category: "academic",
    domain: "social_sciences",
    humanPrompts: [
      "Reflect on unexpected findings from your recent survey data",
      "Describe how your theoretical framework evolved during research",
      "Explain why traditional metrics might be misleading in your field",
      "Share insights from fieldwork that changed your perspective",
      "Discuss methodological challenges you faced and how you addressed them",
    ],
    aiPrompts: [
      "Explain the importance of statistical significance in social research",
      "Describe the process of conducting qualitative data analysis",
      "Discuss the role of ethics committees in social science research",
      "Analyze the impact of cultural factors on research outcomes",
      "Examine the relationship between theory and practice in social work",
    ],
    sources: ["sociology_journal", "psychology_paper", "anthropology_study", "social_work_report"],
    authors: ["Dr. Emma Rodriguez", "Prof. James Wilson", "Research Collective", "Graduate Student"],
  },

  // Technical & Development
  {
    category: "technical",
    domain: "software_development",
    humanPrompts: [
      "Rant about a particularly frustrating debugging session",
      "Describe a clever workaround you found for a tricky problem",
      "Explain why you chose one technology over another for a project",
      "Share your experience with a failed deployment and lessons learned",
      "Discuss code review feedback that actually changed how you think",
    ],
    aiPrompts: [
      "Explain the principles of clean code and software architecture",
      "Describe best practices for version control and collaboration",
      "Discuss the importance of automated testing in development workflows",
      "Analyze the benefits of microservices architecture patterns",
      "Examine the role of continuous integration in modern development",
    ],
    sources: ["developer_blog", "stack_overflow", "tech_forum", "code_review", "slack_thread"],
    authors: ["Senior Dev", "Tech Lead", "Full Stack Developer", "DevOps Engineer", "Code Reviewer"],
  },
  {
    category: "technical",
    domain: "system_administration",
    humanPrompts: [
      "Describe the worst server outage you've experienced and how you fixed it",
      "Explain a monitoring setup that saved you from disaster",
      "Share your thoughts on a recent security incident response",
      "Discuss why you love or hate a particular deployment tool",
      "Describe a time when automation backfired spectacularly",
    ],
    aiPrompts: [
      "Explain the fundamentals of network security and monitoring",
      "Describe best practices for database backup and recovery procedures",
      "Discuss the implementation of scalable cloud infrastructure solutions",
      "Analyze the importance of logging and monitoring in system administration",
      "Examine the role of automation in modern IT operations management",
    ],
    sources: ["sysadmin_blog", "infrastructure_report", "incident_postmortem", "ops_documentation"],
    authors: ["SysAdmin", "DevOps Lead", "Infrastructure Engineer", "Site Reliability Engineer"],
  },

  // Business & Professional
  {
    category: "business",
    domain: "management",
    humanPrompts: [
      "Reflect on a difficult decision you had to make as a manager",
      "Describe a team conflict and how you resolved it",
      "Share your experience with a project that went completely off track",
      "Explain why a strategy that looked good on paper failed in practice",
      "Discuss a time when you had to deliver bad news to stakeholders",
    ],
    aiPrompts: [
      "Explain the principles of effective team leadership and management",
      "Describe strategies for improving organizational communication and collaboration",
      "Discuss the importance of performance metrics in business operations",
      "Analyze the role of change management in organizational transformation",
      "Examine best practices for stakeholder engagement and relationship building",
    ],
    sources: ["management_blog", "business_report", "executive_memo", "strategy_document"],
    authors: ["VP Strategy", "Team Lead", "Project Manager", "Business Analyst", "Executive"],
  },
  {
    category: "business",
    domain: "marketing",
    humanPrompts: [
      "Describe a campaign that failed despite all the data saying it would work",
      "Share your experience with a viral moment that caught you off guard",
      "Explain why you think traditional marketing metrics are becoming obsolete",
      "Discuss a time when customer feedback completely changed your approach",
      "Reflect on the most surprising insight from your recent A/B tests",
    ],
    aiPrompts: [
      "Explain the fundamentals of digital marketing strategy and implementation",
      "Describe the importance of customer segmentation in targeted campaigns",
      "Discuss the role of data analytics in measuring marketing effectiveness",
      "Analyze the impact of social media on modern marketing practices",
      "Examine the principles of brand positioning and competitive analysis",
    ],
    sources: ["marketing_blog", "campaign_report", "brand_strategy", "market_analysis"],
    authors: ["Marketing Manager", "Brand Strategist", "Digital Marketer", "Growth Hacker"],
  },

  // Creative & Narrative
  {
    category: "narrative",
    domain: "personal_stories",
    humanPrompts: [
      "Write about a moment when you realized something important about yourself",
      "Describe a place from your childhood that shaped who you are",
      "Share a conversation that changed your perspective on life",
      "Tell the story of a mistake that turned out to be a blessing",
      "Describe someone who influenced you in an unexpected way",
    ],
    aiPrompts: [
      "Write a story about overcoming challenges and personal growth",
      "Describe the importance of family relationships and connections",
      "Create a narrative about learning from failure and setbacks",
      "Tell a story about the value of perseverance and determination",
      "Write about the significance of friendship and community support",
    ],
    sources: ["personal_blog", "memoir_excerpt", "diary_entry", "social_media_post"],
    authors: ["Blogger", "Memoirist", "Personal Writer", "Life Coach", "Storyteller"],
  },
  {
    category: "narrative",
    domain: "fiction",
    humanPrompts: [
      "Write a scene where a character discovers something that changes everything",
      "Describe a setting that reflects the emotional state of your protagonist",
      "Create dialogue that reveals character without exposition",
      "Write about a character facing their greatest fear",
      "Describe a moment of unexpected connection between strangers",
    ],
    aiPrompts: [
      "Write a story about a character's journey of self-discovery",
      "Create a narrative exploring themes of love and relationships",
      "Develop a plot involving mystery and unexpected revelations",
      "Write a story about overcoming adversity and finding strength",
      "Create a narrative about the importance of family and tradition",
    ],
    sources: ["short_story", "novel_excerpt", "creative_writing", "fiction_blog"],
    authors: ["Fiction Writer", "Novelist", "Creative Writer", "Storyteller", "Author"],
  },

  // Informal & Casual
  {
    category: "informal",
    domain: "social_media",
    humanPrompts: [
      "Vent about something that's been bothering you lately",
      "Share a random observation about daily life that amused you",
      "Describe your reaction to a recent news event or trend",
      "Talk about a hobby or interest that others might find weird",
      "Share an unpopular opinion you have about something popular",
    ],
    aiPrompts: [
      "Share thoughts about the importance of work-life balance",
      "Discuss the benefits of maintaining healthy lifestyle habits",
      "Explain the value of continuous learning and personal development",
      "Describe the importance of building meaningful relationships",
      "Share insights about effective time management and productivity",
    ],
    sources: ["twitter", "facebook_post", "reddit_comment", "instagram_caption", "tiktok_description"],
    authors: ["Social Media User", "Influencer", "Content Creator", "Regular Person", "Online Personality"],
  },

  // Scientific & Research
  {
    category: "scientific",
    domain: "biology",
    humanPrompts: [
      "Describe a moment in the lab when an experiment went completely wrong",
      "Explain why you find a particular biological process fascinating",
      "Share your frustration with a research methodology that everyone uses",
      "Describe an unexpected result that led to a new research direction",
      "Reflect on the ethical implications of your research area",
    ],
    aiPrompts: [
      "Explain the fundamental principles of cellular biology and genetics",
      "Describe the process of evolution and natural selection mechanisms",
      "Discuss the importance of biodiversity and ecosystem conservation",
      "Analyze the role of proteins in biological processes and functions",
      "Examine the applications of biotechnology in modern medicine",
    ],
    sources: ["research_journal", "lab_notes", "scientific_blog", "conference_presentation"],
    authors: ["Dr. Biology", "Research Scientist", "Lab Technician", "Graduate Student", "Professor"],
  },

  // Health & Medical
  {
    category: "health",
    domain: "medicine",
    humanPrompts: [
      "Describe a patient case that challenged your medical knowledge",
      "Share your thoughts on a treatment approach that didn't work as expected",
      "Reflect on the emotional toll of working in healthcare",
      "Explain why you disagree with a common medical practice",
      "Describe a moment when you had to deliver difficult news to a family",
    ],
    aiPrompts: [
      "Explain the importance of preventive medicine and health screening",
      "Describe the principles of evidence-based medical practice",
      "Discuss the role of patient education in healthcare outcomes",
      "Analyze the impact of lifestyle factors on chronic disease management",
      "Examine the ethical considerations in medical decision-making",
    ],
    sources: ["medical_journal", "case_study", "healthcare_blog", "clinical_notes"],
    authors: ["Dr. Medicine", "Nurse Practitioner", "Healthcare Provider", "Medical Researcher"],
  },

  // Legal & Compliance
  {
    category: "formal",
    domain: "legal",
    humanPrompts: [
      "Describe a case that made you question your understanding of the law",
      "Share your frustration with a legal precedent that seems outdated",
      "Explain why you think a particular law needs to be reformed",
      "Describe a client situation that was more complex than it appeared",
      "Reflect on the ethical dilemmas you face in legal practice",
    ],
    aiPrompts: [
      "Explain the fundamental principles of contract law and enforcement",
      "Describe the importance of due process in legal proceedings",
      "Discuss the role of precedent in judicial decision-making",
      "Analyze the impact of regulatory compliance on business operations",
      "Examine the principles of intellectual property protection",
    ],
    sources: ["legal_brief", "case_analysis", "law_review", "compliance_document"],
    authors: ["Attorney", "Legal Counsel", "Compliance Officer", "Law Professor", "Legal Analyst"],
  },
]

export function generateDatasetSample(
  template: DatasetTemplate,
  isHuman: boolean,
  index: number,
): {
  id: string
  text: string
  label: "human" | "ai"
  source: string
  category: string
  metadata: any
} {
  const prompts = isHuman ? template.humanPrompts : template.aiPrompts
  const prompt = prompts[index % prompts.length]
  const source = template.sources[index % template.sources.length]
  const author = template.authors[index % template.authors.length]

  // Generate realistic text based on the prompt and type
  const text = generateRealisticText(prompt, isHuman, template.category, template.domain)

  return {
    id: `${isHuman ? "human" : "ai"}_gen_${template.category}_${index}`,
    text,
    label: isHuman ? "human" : "ai",
    source,
    category: template.category,
    metadata: {
      author: isHuman ? author : undefined,
      model: isHuman ? undefined : "Generated",
      prompt,
      domain: template.domain,
      length: text.length,
      generated: true,
    },
  }
}

function generateRealisticText(prompt: string, isHuman: boolean, category: string, domain: string): string {
  // This is a simplified text generation function
  // In a real implementation, you might use an LLM API or more sophisticated templates

  const humanPatterns = {
    academic: [
      "I've been working on this problem for months, and honestly, the results are more complex than I initially thought.",
      "Our recent findings challenge the conventional wisdom in this field, particularly regarding",
      "The methodology we developed addresses several limitations of previous approaches, though it introduces new challenges.",
      "What's interesting about our data is that it reveals patterns that weren't visible in smaller studies.",
      "I have to admit, when we first saw these results, we thought there was an error in our analysis.",
    ],
    technical: [
      "Spent way too much time debugging this issue, turns out it was a simple configuration problem.",
      "The documentation for this API is terrible - half the examples don't even work.",
      "I know everyone loves this framework, but honestly, it feels over-engineered for most use cases.",
      "Had a production incident last night that taught me never to trust automated deployments completely.",
      "Code review feedback: 'This is too clever.' Sometimes I think simplicity is underrated.",
    ],
    business: [
      "The quarterly numbers look good on paper, but I'm concerned about the underlying trends.",
      "That strategy meeting was three hours of circular discussions with no clear outcomes.",
      "Our biggest competitor just announced something that makes our roadmap look outdated.",
      "The client feedback was brutal, but they're not wrong about our user experience issues.",
      "I've been in this industry for 15 years, and I've never seen market conditions like this.",
    ],
    narrative: [
      "I remember the exact moment everything changed - it was a Tuesday morning in October.",
      "My grandmother used to say that life has a way of teaching you lessons when you least expect them.",
      "The coffee shop on the corner closed last week, and somehow that feels like the end of an era.",
      "I never thought I'd be the type of person to cry at a movie, but here we are.",
      "There's something about rainy afternoons that makes me nostalgic for places I've never been.",
    ],
    informal: [
      "Okay, unpopular opinion: I actually think pineapple on pizza is underrated.",
      "Why does every software update make things worse? I just want my apps to work.",
      "Tried that new restaurant everyone's raving about. Honestly? Overpriced and underwhelming.",
      "My cat has figured out how to open doors, and I'm not sure if I should be proud or terrified.",
      "Anyone else feel like adulting is just making it up as you go along?",
    ],
    scientific: [
      "The control group showed unexpected behavior that we're still trying to understand.",
      "Our hypothesis was partially supported, but the mechanism appears more complex than we thought.",
      "The peer review process for this paper was brutal - three rounds of major revisions.",
      "Lab work is 90% troubleshooting equipment and 10% actual science, I swear.",
      "The ethical implications of this research keep me up at night sometimes.",
    ],
    health: [
      "This patient case challenged everything I thought I knew about the condition.",
      "The treatment protocol worked, but not for the reasons we expected.",
      "Healthcare is becoming increasingly complex, and sometimes I miss the simpler days.",
      "Patient education is crucial, but it's amazing how much misinformation is out there.",
      "The emotional toll of this job is something they don't prepare you for in medical school.",
    ],
    formal: [
      "The regulatory landscape has shifted significantly, requiring immediate policy adjustments.",
      "Our compliance audit revealed several areas that need attention, though none are critical.",
      "The legal precedent in this case is complex and may require careful interpretation.",
      "Stakeholder feedback indicates concerns about the proposed implementation timeline.",
      "The risk assessment suggests a more conservative approach may be warranted.",
    ],
  }

  const aiPatterns = {
    academic: [
      "The field of [domain] has experienced significant developments in recent years. Furthermore, research indicates that",
      "It is important to note that the methodology employed in this study addresses several key limitations. Moreover,",
      "The findings of this research contribute to our understanding of [topic]. Additionally, the implications for",
      "Contemporary literature suggests that traditional approaches may be insufficient. Therefore, it is essential to",
      "The analysis reveals several important patterns that warrant further investigation. Furthermore, these results",
    ],
    technical: [
      "Software development best practices emphasize the importance of code quality and maintainability. Furthermore,",
      "The implementation of modern development methodologies has significantly improved project outcomes. Moreover,",
      "Database optimization techniques are essential for maintaining system performance. Additionally, proper indexing",
      "Cloud computing infrastructure offers numerous advantages for scalable application deployment. Furthermore,",
      "API design principles focus on creating interfaces that are both functional and user-friendly. Moreover,",
    ],
    business: [
      "Strategic business planning requires comprehensive analysis of market conditions. Furthermore, organizations must",
      "Effective project management is essential for successful initiative completion. Moreover, project managers must",
      "The implementation of digital transformation strategies has become crucial for competitive advantage. Additionally,",
      "Risk management frameworks provide structured approaches for identifying potential threats. Furthermore,",
      "Customer relationship management systems enable organizations to better understand client needs. Moreover,",
    ],
    narrative: [
      "The story begins with a character facing an important life decision. Furthermore, the narrative explores themes of",
      "In this tale of personal growth and discovery, the protagonist learns valuable lessons about",
      "The setting plays a crucial role in establishing the mood and atmosphere of the story. Additionally,",
      "Character development is central to this narrative, as the main character undergoes significant transformation",
      "The plot unfolds through a series of interconnected events that ultimately lead to",
    ],
    informal: [
      "It is important to maintain a healthy work-life balance in today's fast-paced world. Furthermore,",
      "The benefits of regular exercise extend beyond physical fitness to include mental well-being. Moreover,",
      "Effective time management strategies can significantly improve productivity and reduce stress. Additionally,",
      "Building meaningful relationships requires effort and genuine communication. Furthermore, it is essential to",
      "Personal development is an ongoing process that involves continuous learning and growth. Moreover,",
    ],
    scientific: [
      "The research methodology employed in this study follows established scientific protocols. Furthermore,",
      "Experimental results indicate significant correlations between the variables under investigation. Moreover,",
      "The data analysis reveals patterns that support the proposed hypothesis. Additionally, statistical tests",
      "Laboratory procedures were conducted according to standard protocols to ensure reproducibility. Furthermore,",
      "The findings contribute to our understanding of the underlying mechanisms involved. Moreover, these results",
    ],
    health: [
      "Preventive medicine plays a crucial role in maintaining optimal health outcomes. Furthermore, regular screening",
      "Evidence-based medical practice ensures that treatment decisions are supported by scientific research. Moreover,",
      "Patient education is essential for promoting adherence to treatment protocols. Additionally, healthcare providers",
      "The management of chronic conditions requires a comprehensive approach that addresses multiple factors. Furthermore,",
      "Healthcare quality improvement initiatives focus on enhancing patient safety and outcomes. Moreover,",
    ],
    formal: [
      "The regulatory framework requires compliance with established standards and procedures. Furthermore,",
      "Risk assessment protocols must be implemented to identify and mitigate potential issues. Moreover,",
      "Policy development involves careful consideration of stakeholder needs and regulatory requirements. Additionally,",
      "Compliance monitoring systems ensure adherence to established guidelines and procedures. Furthermore,",
      "The implementation of quality assurance measures is essential for maintaining operational standards. Moreover,",
    ],
  }

  const patterns = isHuman ? humanPatterns : aiPatterns
  const categoryPatterns = patterns[category as keyof typeof patterns] || patterns.formal

  // Select a base pattern
  const basePattern = categoryPatterns[Math.floor(Math.random() * categoryPatterns.length)]

  // Add domain-specific content
  let text = basePattern.replace("[domain]", domain).replace("[topic]", domain)

  // Extend the text to make it more realistic
  if (isHuman) {
    // Human text tends to be more personal and varied
    const extensions = [
      " I've seen this pattern before in my work, and it usually indicates underlying issues that aren't immediately obvious.",
      " The team spent weeks trying to figure this out, and the solution ended up being simpler than we thought.",
      " What's frustrating is that the documentation doesn't mention any of these edge cases.",
      " I wish someone had told me about this when I was starting out - would have saved a lot of headaches.",
      " The real challenge isn't the technical aspect, it's getting everyone to agree on the approach.",
    ]
    text += extensions[Math.floor(Math.random() * extensions.length)]
  } else {
    // AI text tends to be more structured and formal
    const extensions = [
      " the implementation of best practices ensures optimal outcomes and sustainable results.",
      " organizations must carefully evaluate their specific requirements and constraints.",
      " it is essential to consider the long-term implications and potential challenges.",
      " stakeholders should be engaged throughout the process to ensure successful adoption.",
      " regular monitoring and evaluation are crucial for maintaining effectiveness and quality.",
    ]
    text += extensions[Math.floor(Math.random() * extensions.length)]
  }

  return text
}

export function generateLargeDataset(targetSize = 1000): any[] {
  const dataset: any[] = []
  const templates = DATASET_TEMPLATES

  let currentIndex = 0
  while (dataset.length < targetSize) {
    for (const template of templates) {
      if (dataset.length >= targetSize) break

      // Generate human sample
      if (dataset.length < targetSize) {
        const humanSample = generateDatasetSample(template, true, currentIndex)
        dataset.push(humanSample)
      }

      // Generate AI sample
      if (dataset.length < targetSize) {
        const aiSample = generateDatasetSample(template, false, currentIndex)
        dataset.push(aiSample)
      }

      currentIndex++
    }
  }

  return dataset.slice(0, targetSize)
}
