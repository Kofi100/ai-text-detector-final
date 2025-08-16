export interface LabeledSample {
  id: string
  text: string
  label: "human" | "ai"
  source: string
  category: string
  metadata?: {
    author?: string
    model?: string
    prompt?: string
    length?: number
    domain?: string
  }
}

export const LABELED_DATASET: LabeledSample[] = [
  // Human-written samples - Academic
  {
    id: "human_001",
    text: "The concept of artificial intelligence has fascinated humanity for decades, yet its practical implementation continues to surprise even seasoned researchers. Unlike the dystopian narratives often portrayed in science fiction, real AI development is characterized by incremental progress, unexpected breakthroughs, and persistent challenges that humble our assumptions about machine cognition.",
    label: "human",
    source: "academic_paper",
    category: "academic",
    metadata: {
      author: "Dr. Sarah Chen",
      domain: "computer_science",
      length: 456,
    },
  },
  {
    id: "human_002",
    text: "I've been thinking about this problem for weeks now, and honestly, I'm not sure there's a clean solution. The data we collected last month shows some weird patterns - nothing that screams 'error' but definitely not what we expected. Maybe we're overthinking it, or maybe there's something fundamental we're missing about how users actually interact with the system.",
    label: "human",
    source: "research_notes",
    category: "informal",
    metadata: {
      author: "Research Team",
      domain: "user_research",
      length: 423,
    },
  },
  {
    id: "human_003",
    text: "The old lighthouse keeper had seen many storms, but this one felt different. The wind howled with an almost personal vendetta, and the waves crashed against the rocks below with unprecedented fury. He checked his equipment one more time, knowing that tonight, more than ever, ships would depend on his light to guide them safely home.",
    label: "human",
    source: "creative_writing",
    category: "narrative",
    metadata: {
      author: "Emma Rodriguez",
      domain: "fiction",
      length: 398,
    },
  },
  {
    id: "human_004",
    text: "Look, I get that everyone's excited about the new features, but we need to pump the brakes here. The last three releases have been buggy as hell, and customer support is drowning in tickets. Maybe instead of adding more stuff, we should focus on making what we have actually work properly? Just a thought.",
    label: "human",
    source: "slack_message",
    category: "informal",
    metadata: {
      author: "Dev Team",
      domain: "software_development",
      length: 312,
    },
  },
  {
    id: "human_005",
    text: "The relationship between economic inequality and social mobility has been extensively studied, yet recent findings challenge conventional wisdom. Our longitudinal analysis of 50,000 families over two decades reveals that traditional metrics may obscure more nuanced patterns of intergenerational wealth transfer and opportunity access.",
    label: "human",
    source: "research_paper",
    category: "academic",
    metadata: {
      author: "Prof. Michael Thompson",
      domain: "economics",
      length: 387,
    },
  },

  // AI-generated samples - GPT-style
  {
    id: "ai_001",
    text: "Artificial intelligence represents a transformative technology that has the potential to revolutionize various industries and aspects of human life. Furthermore, the rapid advancement of AI systems has led to significant improvements in efficiency, accuracy, and decision-making capabilities across multiple domains. However, it is important to note that the implementation of AI also raises important ethical considerations and challenges that must be carefully addressed to ensure responsible development and deployment.",
    label: "ai",
    source: "gpt4",
    category: "academic",
    metadata: {
      model: "GPT-4",
      prompt: "Write about artificial intelligence",
      length: 567,
    },
  },
  {
    id: "ai_002",
    text: "In today's rapidly evolving digital landscape, businesses must adapt to stay competitive. Moreover, the integration of advanced technologies has become essential for organizations seeking to optimize their operations and enhance customer experiences. Additionally, companies that embrace innovation and digital transformation are more likely to achieve sustainable growth and long-term success in the marketplace.",
    label: "ai",
    source: "gpt3.5",
    category: "business",
    metadata: {
      model: "GPT-3.5",
      prompt: "Write about business transformation",
      length: 445,
    },
  },
  {
    id: "ai_003",
    text: "The importance of effective communication cannot be overstated in both personal and professional contexts. Furthermore, developing strong communication skills is essential for building meaningful relationships and achieving success in various endeavors. It is worth mentioning that individuals who possess excellent communication abilities are often more successful in their careers and personal lives. Therefore, investing time and effort in improving communication skills is a valuable pursuit that can yield significant benefits.",
    label: "ai",
    source: "claude",
    category: "general",
    metadata: {
      model: "Claude-3",
      prompt: "Write about communication skills",
      length: 523,
    },
  },
  {
    id: "ai_004",
    text: "Climate change represents one of the most pressing challenges of our time, requiring immediate and comprehensive action from governments, businesses, and individuals alike. Moreover, the scientific consensus clearly indicates that human activities are the primary driver of current climate change trends. Additionally, the implementation of sustainable practices and renewable energy solutions is crucial for mitigating the adverse effects of climate change and ensuring a sustainable future for generations to come.",
    label: "ai",
    source: "gpt4",
    category: "environmental",
    metadata: {
      model: "GPT-4",
      prompt: "Write about climate change",
      length: 512,
    },
  },
  {
    id: "ai_005",
    text: "The field of machine learning has experienced remarkable growth and development in recent years. Furthermore, the application of machine learning algorithms has proven to be highly effective in solving complex problems across various industries. It is important to note that the success of machine learning implementations depends on several factors, including data quality, algorithm selection, and proper model training. Therefore, organizations must carefully consider these elements when developing machine learning solutions.",
    label: "ai",
    source: "gpt3.5",
    category: "technology",
    metadata: {
      model: "GPT-3.5",
      prompt: "Write about machine learning",
      length: 498,
    },
  },

  // Human-written samples - Creative/Personal
  {
    id: "human_006",
    text: "My grandmother's kitchen always smelled like cinnamon and regret. She'd stand there every Sunday morning, flour dusting her apron, muttering about recipes she'd forgotten and grandchildren who never called. I learned more about life watching her knead dough than I ever did in any classroom - the way she'd punch it when she was angry, caress it when she was sad.",
    label: "human",
    source: "personal_essay",
    category: "narrative",
    metadata: {
      author: "Anonymous",
      domain: "memoir",
      length: 398,
    },
  },
  {
    id: "human_007",
    text: "The bug report says 'login doesn't work' but that's like saying 'car is broken' - completely useless. After three hours of debugging, turns out the user was typing their email in the password field. I swear, sometimes I think we need a basic computer literacy test before people can create accounts. But hey, at least it wasn't a real bug this time.",
    label: "human",
    source: "developer_blog",
    category: "technical",
    metadata: {
      author: "DevBlog",
      domain: "software_development",
      length: 367,
    },
  },
  {
    id: "human_008",
    text: "Quantum mechanics isn't just weird - it's aggressively, almost maliciously weird. Particles that exist in multiple states until observed? Information that travels faster than light? It's like the universe is playing an elaborate prank on physicists. Yet somehow, this bizarre framework has given us lasers, computers, and MRI machines. Go figure.",
    label: "human",
    source: "science_blog",
    category: "scientific",
    metadata: {
      author: "Dr. Physics",
      domain: "physics",
      length: 345,
    },
  },

  // AI-generated samples - Different styles
  {
    id: "ai_006",
    text: "Effective project management is essential for the successful completion of any initiative. Moreover, project managers must possess a diverse set of skills including leadership, communication, and problem-solving abilities. Additionally, the utilization of appropriate project management methodologies and tools can significantly enhance project outcomes. Furthermore, regular monitoring and evaluation of project progress is crucial for identifying potential issues and implementing corrective measures in a timely manner.",
    label: "ai",
    source: "gemini",
    category: "business",
    metadata: {
      model: "Gemini-Pro",
      prompt: "Write about project management",
      length: 512,
    },
  },
  {
    id: "ai_007",
    text: "The benefits of regular exercise extend far beyond physical fitness and encompass numerous aspects of mental and emotional well-being. Furthermore, engaging in consistent physical activity has been shown to reduce stress levels, improve mood, and enhance cognitive function. It is important to note that individuals who maintain an active lifestyle often experience better sleep quality and increased energy levels throughout the day. Therefore, incorporating regular exercise into one's daily routine is a valuable investment in overall health and quality of life.",
    label: "ai",
    source: "gpt4",
    category: "health",
    metadata: {
      model: "GPT-4",
      prompt: "Write about exercise benefits",
      length: 578,
    },
  },
  {
    id: "ai_008",
    text: "In the realm of education, technology has emerged as a powerful tool for enhancing learning experiences and improving educational outcomes. Moreover, the integration of digital platforms and interactive learning tools has revolutionized traditional teaching methods. Additionally, students now have access to a vast array of online resources and educational content that can supplement classroom instruction. However, it is crucial to ensure that technology is implemented thoughtfully and effectively to maximize its educational benefits.",
    label: "ai",
    source: "claude",
    category: "education",
    metadata: {
      model: "Claude-3",
      prompt: "Write about technology in education",
      length: 534,
    },
  },

  // Edge cases and challenging samples
  {
    id: "human_009",
    text: "The implementation of sustainable practices in corporate environments requires a comprehensive approach that addresses multiple stakeholders and operational aspects. Companies must evaluate their current processes, identify areas for improvement, and develop strategic initiatives that align with environmental goals while maintaining business efficiency.",
    label: "human",
    source: "business_report",
    category: "formal",
    metadata: {
      author: "Consulting Firm",
      domain: "sustainability",
      length: 387,
    },
  },
  {
    id: "ai_009",
    text: "Coffee shops have become integral parts of modern urban culture, serving not just as places to purchase beverages but as community gathering spaces. People use them for work, socializing, and relaxation. The atmosphere, quality of coffee, and customer service all contribute to the overall experience that keeps customers returning.",
    label: "ai",
    source: "gpt3.5",
    category: "casual",
    metadata: {
      model: "GPT-3.5",
      prompt: "Write about coffee shops casually",
      length: 298,
    },
  },
  {
    id: "human_010",
    text: "Furthermore, the analysis of contemporary literature reveals significant patterns in narrative structure and thematic development. Moreover, authors increasingly utilize non-linear storytelling techniques to engage readers and create more complex literary experiences. Additionally, the integration of multimedia elements in digital literature represents an important evolution in the field.",
    label: "human",
    source: "literature_review",
    category: "academic",
    metadata: {
      author: "Prof. Literature",
      domain: "literary_studies",
      length: 423,
    },
  },
  // Additional Human samples - Technical/Informal (underperforming category)
  {
    id: "human_011",
    text: "Ugh, spent 3 hours debugging this stupid CSS issue only to realize I had a typo in the class name. Classic. The worst part? I've made this exact same mistake like 5 times before. You'd think I'd learn by now, but nope. At least the client won't know how much time I wasted on something so trivial.",
    label: "human",
    source: "developer_forum",
    category: "technical",
    metadata: {
      author: "DevForum User",
      domain: "web_development",
      length: 398,
    },
  },
  {
    id: "human_012",
    text: "The database migration failed again. Third time this week. I'm starting to think our schema design is fundamentally flawed, but nobody wants to hear that. Management keeps pushing for new features while our foundation is crumbling. Sometimes I wonder if I should just quit and become a farmer.",
    label: "human",
    source: "developer_blog",
    category: "technical",
    metadata: {
      author: "Senior Dev",
      domain: "database_management",
      length: 367,
    },
  },
  {
    id: "human_013",
    text: "Pro tip: never trust a junior dev who says 'it works on my machine' without showing you their local setup. Spent half the day figuring out why their code broke in production, turns out they had some random environment variable set that nobody else knew about. Documentation, people. It matters.",
    label: "human",
    source: "tech_twitter",
    category: "technical",
    metadata: {
      author: "Tech Lead",
      domain: "software_development",
      length: 389,
    },
  },
  {
    id: "human_014",
    text: "The API is returning 500 errors intermittently, but only on Tuesdays between 2-4 PM. I wish I was joking. We've been monitoring this for weeks and can't figure out what's special about Tuesday afternoons. The logs show nothing useful. At this point I'm convinced our server has anxiety about mid-week performance reviews.",
    label: "human",
    source: "slack_thread",
    category: "technical",
    metadata: {
      author: "DevOps Engineer",
      domain: "system_administration",
      length: 423,
    },
  },
  {
    id: "human_015",
    text: "Code review feedback: 'This function is too complex.' Me: *breaks it into 5 smaller functions* Same reviewer: 'Now there are too many functions.' I can't win. Sometimes I think code reviews are just elaborate hazing rituals disguised as quality assurance.",
    label: "human",
    source: "developer_meme",
    category: "technical",
    metadata: {
      author: "Frustrated Dev",
      domain: "software_engineering",
      length: 298,
    },
  },

  // Additional Human samples - Formal/Business (mixed performance)
  {
    id: "human_016",
    text: "Our quarterly analysis reveals concerning trends in customer retention, particularly among enterprise clients. While revenue growth remains positive, the underlying metrics suggest potential challenges ahead. The sales team attributes this to increased competition, but I suspect our pricing strategy needs fundamental revision.",
    label: "human",
    source: "executive_memo",
    category: "formal",
    metadata: {
      author: "VP Strategy",
      domain: "business_analysis",
      length: 398,
    },
  },
  {
    id: "human_017",
    text: "The board meeting was a disaster. Three hours of circular arguments about budget allocations while our main competitor just announced a product that makes ours look obsolete. Sometimes I think we spend more time talking about doing things than actually doing them. Action items: figure out how to catch up without admitting we're behind.",
    label: "human",
    source: "internal_notes",
    category: "formal",
    metadata: {
      author: "Product Manager",
      domain: "corporate_strategy",
      length: 412,
    },
  },
  {
    id: "human_018",
    text: "The compliance audit uncovered several procedural gaps that require immediate attention. However, the recommended solutions seem overly bureaucratic and may hinder operational efficiency. We need to find a balance between regulatory requirements and practical business needs, which is easier said than done.",
    label: "human",
    source: "compliance_report",
    category: "formal",
    metadata: {
      author: "Compliance Officer",
      domain: "regulatory_affairs",
      length: 387,
    },
  },

  // Additional Human samples - Creative/Narrative (generally good performance, but add variety)
  {
    id: "human_019",
    text: "The coffee shop on Fifth Street closed last Tuesday. I know because I've walked past it every morning for three years, and suddenly there's just an empty storefront with soap-covered windows. No goodbye sign, no explanation. Just gone. Makes you wonder about all the small rituals that disappear without fanfare.",
    label: "human",
    source: "personal_blog",
    category: "narrative",
    metadata: {
      author: "City Observer",
      domain: "urban_life",
      length: 356,
    },
  },
  {
    id: "human_020",
    text: "My daughter asked me why adults are always tired. I started explaining work stress and responsibilities, but then I realized the real answer is simpler: we forgot how to be excited about small things. When did I stop caring about puddles and interesting rocks? When did wonder become work?",
    label: "human",
    source: "parenting_blog",
    category: "narrative",
    metadata: {
      author: "Parent Blogger",
      domain: "family_life",
      length: 334,
    },
  },

  // Additional AI samples - Technical (to balance the technical category)
  {
    id: "ai_010",
    text: "Software development best practices encompass a wide range of methodologies and approaches designed to enhance code quality and maintainability. Furthermore, the implementation of proper version control systems is essential for collaborative development environments. Additionally, comprehensive testing strategies, including unit tests and integration tests, play a crucial role in ensuring software reliability. Moreover, adherence to coding standards and documentation practices facilitates long-term project sustainability.",
    label: "ai",
    source: "gpt4",
    category: "technical",
    metadata: {
      model: "GPT-4",
      prompt: "Write about software development best practices",
      length: 567,
    },
  },
  {
    id: "ai_011",
    text: "Database optimization techniques are fundamental for maintaining efficient application performance. Moreover, proper indexing strategies can significantly improve query execution times and overall system responsiveness. Additionally, regular database maintenance tasks, such as updating statistics and reorganizing data structures, are essential for optimal performance. Furthermore, monitoring database metrics and identifying bottlenecks enables proactive performance management and system optimization.",
    label: "ai",
    source: "claude",
    category: "technical",
    metadata: {
      model: "Claude-3",
      prompt: "Write about database optimization",
      length: 523,
    },
  },
  {
    id: "ai_012",
    text: "API design principles focus on creating interfaces that are both functional and user-friendly for developers. Furthermore, RESTful architecture provides a standardized approach to building scalable web services. Additionally, proper error handling and status code implementation ensure clear communication between client and server applications. Moreover, comprehensive API documentation is crucial for facilitating developer adoption and reducing integration complexity.",
    label: "ai",
    source: "gpt3.5",
    category: "technical",
    metadata: {
      model: "GPT-3.5",
      prompt: "Write about API design principles",
      length: 498,
    },
  },
  {
    id: "ai_013",
    text: "Cloud computing infrastructure offers numerous advantages for modern application deployment and scaling. Furthermore, containerization technologies such as Docker provide consistent environments across development and production systems. Additionally, orchestration platforms like Kubernetes enable automated scaling and management of containerized applications. Moreover, implementing proper monitoring and logging solutions is essential for maintaining system reliability and performance visibility.",
    label: "ai",
    source: "gemini",
    category: "technical",
    metadata: {
      model: "Gemini-Pro",
      prompt: "Write about cloud computing and containers",
      length: 534,
    },
  },

  // Additional AI samples - Formal/Business
  {
    id: "ai_014",
    text: "Strategic business planning requires comprehensive analysis of market conditions and competitive landscapes. Furthermore, organizations must evaluate their internal capabilities and resources to identify areas of competitive advantage. Additionally, the development of clear objectives and measurable key performance indicators is essential for tracking progress and ensuring accountability. Moreover, regular review and adjustment of strategic plans enables organizations to adapt to changing market dynamics.",
    label: "ai",
    source: "gpt4",
    category: "formal",
    metadata: {
      model: "GPT-4",
      prompt: "Write about strategic business planning",
      length: 578,
    },
  },
  {
    id: "ai_015",
    text: "Risk management frameworks provide structured approaches for identifying and mitigating potential business threats. Furthermore, the implementation of comprehensive risk assessment procedures enables organizations to prioritize their mitigation efforts effectively. Additionally, regular monitoring and reporting of risk indicators facilitates proactive management and decision-making. Moreover, establishing clear risk tolerance levels and escalation procedures ensures appropriate organizational responses to emerging threats.",
    label: "ai",
    source: "claude",
    category: "formal",
    metadata: {
      model: "Claude-3",
      prompt: "Write about risk management frameworks",
      length: 545,
    },
  },

  // Additional challenging edge cases
  {
    id: "human_021",
    text: "Furthermore, the analysis of market trends indicates significant opportunities for growth in emerging sectors. Moreover, companies that adapt quickly to technological changes are more likely to succeed. Additionally, strategic partnerships can provide valuable resources and expertise. However, careful evaluation of potential risks is essential before making major investments.",
    label: "human",
    source: "business_analysis",
    category: "formal",
    metadata: {
      author: "Market Analyst",
      domain: "market_research",
      length: 445,
      note: "Human text that uses AI-like transition words",
    },
  },
  {
    id: "ai_016",
    text: "I've been thinking about this problem for a while now. The data doesn't make sense, and honestly, I'm not sure what to do next. Maybe we're missing something obvious, or maybe the whole approach is wrong. Either way, we need to figure this out soon because the deadline is approaching fast.",
    label: "ai",
    source: "gpt4",
    category: "informal",
    metadata: {
      model: "GPT-4",
      prompt: "Write in a casual, human-like style about a work problem",
      length: 298,
      note: "AI text designed to sound human-like",
    },
  },
  {
    id: "human_022",
    text: "The implementation of artificial intelligence systems requires careful consideration of ethical implications and potential societal impacts. Organizations must establish clear guidelines for AI development and deployment to ensure responsible innovation. Regular auditing and monitoring of AI systems is essential for maintaining transparency and accountability.",
    label: "human",
    source: "ethics_paper",
    category: "academic",
    metadata: {
      author: "Ethics Researcher",
      domain: "ai_ethics",
      length: 398,
      note: "Human academic writing about AI",
    },
  },
  {
    id: "ai_017",
    text: "My cat knocked over my coffee this morning, which pretty much set the tone for the entire day. Then I got to work and discovered that the server had crashed overnight. Sometimes I think the universe has a sense of humor, and it's not a very nice one. At least tomorrow is Friday.",
    label: "ai",
    source: "gpt3.5",
    category: "informal",
    metadata: {
      model: "GPT-3.5",
      prompt: "Write a casual, personal anecdote about a bad day",
      length: 287,
      note: "AI attempting casual, personal tone",
    },
  },

  // Additional samples for mixed/borderline cases
  {
    id: "human_023",
    text: "The research methodology employed in this study follows established protocols for data collection and analysis. Participants were selected using stratified random sampling to ensure representative demographics. Statistical significance was determined using appropriate tests, with p-values less than 0.05 considered significant. The findings contribute to our understanding of the phenomenon under investigation.",
    label: "human",
    source: "research_paper",
    category: "academic",
    metadata: {
      author: "Research Team",
      domain: "social_science",
      length: 456,
      note: "Formal academic writing",
    },
  },
  {
    id: "ai_018",
    text: "The old man sat on the park bench every day at exactly 3 PM, feeding pigeons from a paper bag. Children would sometimes stop to watch, fascinated by his gentle patience. He never spoke much, but his presence brought a quiet comfort to the busy urban space. Some stories don't need words to be meaningful.",
    label: "ai",
    source: "claude",
    category: "narrative",
    metadata: {
      model: "Claude-3",
      prompt: "Write a short, human-like story about an old man in a park",
      length: 334,
      note: "AI attempting creative narrative",
    },
  },
  {
    id: "human_024",
    text: "Customer feedback analysis reveals several key areas for improvement in our service delivery model. The most frequently mentioned concerns relate to response times and communication clarity. While overall satisfaction scores remain positive, addressing these specific issues could significantly enhance the customer experience and drive retention rates.",
    label: "human",
    source: "customer_service_report",
    category: "business",
    metadata: {
      author: "Customer Success Manager",
      domain: "customer_service",
      length: 398,
    },
  },
  {
    id: "ai_019",
    text: "Debugging is like being a detective in a crime movie, except the criminal is you from six months ago, and you left no useful clues. You stare at the code wondering what past-you was thinking, but past-you is long gone, probably laughing at future-you from some temporal dimension where everything made sense.",
    label: "ai",
    source: "gpt4",
    category: "technical",
    metadata: {
      model: "GPT-4",
      prompt: "Write a humorous take on debugging code",
      length: 345,
      note: "AI attempting humor about programming",
    },
  },
]

export function getDatasetStats() {
  const total = LABELED_DATASET.length
  const humanCount = LABELED_DATASET.filter((s) => s.label === "human").length
  const aiCount = LABELED_DATASET.filter((s) => s.label === "ai").length

  const categories = [...new Set(LABELED_DATASET.map((s) => s.category))]
  const sources = [...new Set(LABELED_DATASET.map((s) => s.source))]

  const avgLength = LABELED_DATASET.reduce((sum, s) => sum + s.text.length, 0) / total

  return {
    total,
    humanCount,
    aiCount,
    categories,
    sources,
    avgLength: Math.round(avgLength),
    balance: Math.round((Math.min(humanCount, aiCount) / Math.max(humanCount, aiCount)) * 100),
  }
}

export function getDatasetByCategory(category?: string) {
  if (!category) return LABELED_DATASET
  return LABELED_DATASET.filter((s) => s.category === category)
}

export function getDatasetByLabel(label: "human" | "ai") {
  return LABELED_DATASET.filter((s) => s.label === label)
}

export function getCategoryDistribution() {
  const distribution: Record<string, { human: number; ai: number; total: number }> = {}

  for (const sample of LABELED_DATASET) {
    if (!distribution[sample.category]) {
      distribution[sample.category] = { human: 0, ai: 0, total: 0 }
    }

    distribution[sample.category][sample.label]++
    distribution[sample.category].total++
  }

  return distribution
}

export function getChallengingSamples() {
  return LABELED_DATASET.filter(
    (sample) =>
      sample.metadata?.note?.includes("challenging") ||
      sample.metadata?.note?.includes("edge case") ||
      sample.metadata?.note?.includes("designed to") ||
      sample.metadata?.note?.includes("attempting"),
  )
}

export function getExpandedDatasetStats() {
  const basic = getDatasetStats()
  const distribution = getCategoryDistribution()
  const challenging = getChallengingSamples()

  return {
    ...basic,
    categoryDistribution: distribution,
    challengingSamples: challenging.length,
    totalSamples: LABELED_DATASET.length,
    expansionInfo: {
      technicalSamples: distribution.technical?.total || 0,
      formalSamples: distribution.formal?.total || 0,
      edgeCases: challenging.length,
    },
  }
}
