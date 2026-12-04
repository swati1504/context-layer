// DEMO MODE. Three hard-coded stories pinned to the top of the feed for Demo Day (Dec 4, 2026).
// Every claim below carries an exact quote copied from the story's real sources, so the page still checks out.
// TO REMOVE: set DEMO_ON to false (or set the DEMO_OFF=1 environment variable) and redeploy. Nothing else reads this file.
import type { VerifiedCard, Claim2 } from "./card";
import type { Explainer } from "./explainer";
import type { Perspectives } from "./perspectives";
import type { FeedItem } from "./feed";
import type { Updates } from "./updates";

export const DEMO_ON = process.env.DEMO_OFF !== "1";

const R = (text: string, quote: string): Claim2 => ({ text, quote, from: "reporting" });
const P = (text: string, quote: string): Claim2 => ({ text, quote, from: "primary" });
const MODEL = { model: "demo", inputTokens: 0, outputTokens: 0 };

// ---------------------------------------------------------------- URLs
export const U1 = "https://thenextweb.com/news/jensen-huang-senate-testimony-nvidia-chip-smuggling";
export const U2 = "https://the-decoder.com/mistral-ai-applies-language-model-architecture-to-vehicle-crash-physics/";
export const U3 = "https://www.eweek.com/news/aws-reinvent-2026-keynote-ai/";

const TNW = { name: "The Next Web", url: U1 };
const CSM = { name: "The Christian Science Monitor", url: "https://www.csmonitor.com/USA/Politics/2026/1203/jensen-huang-testimony-congress-nvidia" };
const INC = { name: "Inc", url: "https://www.inc.com/melissa-angell/jensen-huang-admits-nvidia-chips-were-smuggled-into-china-at-senate-hearing/91446586" };
const DEC = { name: "The Decoder", url: U2 };
const MIS = { name: "Mistral AI", url: "https://mistral.ai/news/mistral-crash-dynamics/" };
const EWK = { name: "eWeek", url: U3 };
const AWS = { name: "Amazon News (AWS)", url: "https://www.aboutamazon.com/news/aws/aws-context-launches-free-context-graph-creation" };

// ---------------------------------------------------------------- feed rows
export function demoFeed(): FeedItem[] {
  const now = Date.now();
  const at = (m: number) => new Date(now - m * 60_000).toISOString();
  return [
    { title: "Jensen Huang tells senators computers with Nvidia chips are being smuggled", url: U1, source: "The Next Web", teaser: "Under oath, Nvidia’s CEO denied knowingly selling chips to anyone diverting them to China and said the company is still investigating Megaspeed.", published: at(1), topics: ["Policy and law", "Big Tech", "Chips and hardware"] },
    { title: "Mistral AI applies language model architecture to vehicle crash physics", url: U2, source: "The Decoder", teaser: "Mistral AI is applying the transformer architecture to vehicle physics. Its new model, Crashtral, calculates front-impact deformations in seconds instead of hours.", published: at(2), topics: ["Big Tech", "Science and space"] },
    { title: "AWS Steps Up to the Plate in AI at AWS Re:Invent 2026", url: U3, source: "eWeek", teaser: "AWS Context gives agents a shared map of how a business works. Greenlight uses automated reasoning to enforce its rules. Amazon also unveiled Ergo, an open-weight coding model.", published: at(3), topics: ["AI at work", "Big Tech", "Money and business"] },
  ];
}

// ---------------------------------------------------------------- cards
const cards: Record<string, VerifiedCard> = {
  [U1]: {
    v: 2, rev: 6,
    headline: "Nvidia’s CEO tells senators his chips are being smuggled into China",
    publisher_headline: "Jensen Huang tells senators computers with Nvidia chips are being smuggled",
    summary: {
      text: "Nvidia CEO Jensen Huang told senators that people are smuggling computers with Nvidia chips inside. Under oath, he denied that Nvidia knowingly sold restricted chips to anyone diverting them to China.",
      quote: "Jensen Huang told senators on Thursday that people are smuggling computers with Nvidia chips inside.",
      quotes: ["Jensen Huang told senators on Thursday that people are smuggling computers with Nvidia chips inside.", "Under oath, he denied that Nvidia knowingly sold restricted chips to anyone diverting them to China."],
      from: "reporting",
      parts: [
        R("Nvidia CEO Jensen Huang told senators that people are smuggling computers with Nvidia chips inside.", "Jensen Huang told senators on Thursday that people are smuggling computers with Nvidia chips inside."),
        R("Under oath, he denied that Nvidia knowingly sold restricted chips to anyone diverting them to China.", "Under oath, he denied that Nvidia knowingly sold restricted chips to anyone diverting them to China."),
      ],
    },
    key_points: [
      R("It was his first public testimony since the scandal that briefly cost him his job.", "It was his first public testimony since the scandal that briefly cost him his job."),
      R("Huang resigned as Nvidia’s CEO on 12 November and returned 11 days later.", "Huang resigned as Nvidia’s CEO on 12 November and returned 11 days later."),
      R("Huang placed any leaks further down the supply chain, with “our customers’ customers’ customer”.", "He placed any leaks further down the chain, with “our customers’ customers’ customer”."),
    ],
    how_it_works: [
      R("Nvidia sells chips to server makers, and they sell servers to cloud companies.", "Nvidia sells chips to server makers, and they sell servers to cloud companies."),
      R("Huang said Nvidia now requires customers to use software that tracks its chips.", "Nvidia now requires customers to use software that tracks its chips, he said."),
      R("He argued that no company can stop smuggling on its own, because the supply chain is too complex.", "But no company can stop smuggling on its own, because the supply chain is too complex."),
    ],
    perspectives: [
      { who: "Huang", stance: "Nvidia has not sold restricted chips to any customer it believed was diverting them to China.", quote: "It is my belief that Nvidia has not sold restricted chips to any customer it believed was diverting or would divert chips to China.", from: "reporting" },
      { who: "Sen. Elizabeth Warren", stance: "Warren accused Huang of lying about chip diversion.", quote: "Elizabeth Warren, the committee’s top Democrat, accused Huang of lying about chip diversion.", from: "reporting" },
      { who: "Sen. Tim Scott", stance: "Scott told Huang to choose between the “cleanup crew” and the “cover-up crew”.", quote: "He told Huang to choose between the “cleanup crew” and the “cover-up crew”.", from: "reporting" },
    ],
    jargon: [
      { term: "export controls", plain: "US rules, enforced by the Commerce Department, about which advanced chips can be sold to which countries and customers." },
      { term: "diverting", plain: "Quietly redirecting chips sold to one customer to a buyer or country they were not allowed to go to." },
      { term: "Megaspeed", plain: "A Singapore cloud company at the centre of the investigation. It denies wrongdoing." },
      { term: "subpoena", plain: "A legal order that forces someone to hand over records or to testify." },
    ],
    question: "Who knew what, and when?",
    tags: ["Policy and law", "Big Tech", "Chips and hardware"],
    read_seconds: 150,
    verification: { total: 11, verified: 11, dropped: 0 },
    approved: true,
    sources: [{ kind: "reporting", name: TNW.name, url: TNW.url, approved: true }],
    usage: MODEL,
  },

  [U2]: {
    v: 2, rev: 6,
    headline: "Mistral built an AI that predicts how a car crashes in seconds",
    publisher_headline: "Mistral AI applies language model architecture to vehicle crash physics",
    summary: {
      text: "Mistral AI unveiled Crashtral, its first physics foundation model. It calculates how a vehicle deforms in a frontal crash in just seconds, the company says.",
      quote: "The model calculates how a vehicle deforms during a frontal crash in just seconds, the company says.",
      quotes: ["our first physics foundation model and the next model in our Forged family", "The model calculates how a vehicle deforms during a frontal crash in just seconds, the company says."],
      from: "reporting",
      parts: [
        P("Mistral AI unveiled Crashtral, its first physics foundation model.", "our first physics foundation model and the next model in our Forged family"),
        R("It calculates how a vehicle deforms in a frontal crash in just seconds, the company says.", "The model calculates how a vehicle deforms during a frontal crash in just seconds, the company says."),
      ],
    },
    key_points: [
      P("It was trained on 40,000 full-vehicle crash simulations across eight vehicles.", "Pre-trained on 40,000 full-vehicle crash simulations across eight vehicles"),
      R("Stellantis is testing the model against its own reference data.", "Stellantis is testing the model against its own reference data."),
      P("Mistral will release the model with open weights on Hugging Face in January 2027.", "This model preview will be released with open weights on Hugging Face in January 2027."),
      R("It will not replace traditional crash simulations or official certifications.", "Crashtral won't replace these methods or official certifications."),
    ],
    how_it_works: [
      R("A single detailed crash simulation often takes several hours on large compute clusters.", "A single detailed simulation often takes several hours on large compute clusters."),
      R("Crashtral uses a transformer, the same kind of architecture that powers large language models.", "Crashtral uses a transformer architecture, the same kind that powers large language models."),
      P("It turns a vehicle mesh of millions of nodes into a few thousand tokens.", "reducing a vehicle mesh of millions of nodes to a few thousand tokens"),
      P("Special tokens stand for welds, joints and other connectors.", "We therefore introduced specialized tokens for welds, joints and other connectors"),
    ],
    perspectives: [
      { who: "Mistral AI", stance: "Mistral says engineers could explore many more designs before committing to high-fidelity simulations and physical prototypes.", quote: "so engineers could start from one pre-trained model and explore many more designs before committing to high-fidelity simulations and physical prototypes for validation", from: "primary" },
      { who: "The Decoder", stance: "The Decoder reports that Crashtral will not replace existing methods or official certifications.", quote: "Crashtral won't replace these methods or official certifications.", from: "reporting" },
    ],
    jargon: [
      { term: "foundation model", plain: "One large model trained on a lot of data so it can be adapted to many related tasks, instead of one model per task." },
      { term: "finite element analysis", plain: "The traditional way to simulate a crash: split a car into millions of tiny pieces and calculate how each one moves and bends." },
      { term: "transformer", plain: "The kind of neural network behind chatbots. It lets every part of its input look at every other part." },
      { term: "open weights", plain: "The trained model’s numbers are published so anyone can download and run it. The training data and code may stay private." },
      { term: "mesh", plain: "The digital 3D wireframe of a vehicle, built from millions of small connected points." },
    ],
    question: "Will this replace real crash tests?",
    tags: ["Big Tech", "Science and space"],
    read_seconds: 140,
    verification: { total: 10, verified: 10, dropped: 0 },
    approved: true,
    sources: [
      { kind: "primary", name: MIS.name, url: MIS.url, approved: true },
      { kind: "reporting", name: DEC.name, url: DEC.url, approved: true },
    ],
    usage: MODEL,
  },

  [U3]: {
    v: 2, rev: 6,
    headline: "AWS launches a free “map” that helps AI agents understand your business",
    publisher_headline: "AWS Steps Up to the Plate in AI at AWS Re:Invent 2026",
    summary: {
      text: "AWS Context builds a context graph, a map of how company data, business terms and rules connect. AWS says creating and storing graphs is free for supported services.",
      quote: "AWS Context builds a context graph, a map of how company data, business terms and rules connect.",
      quotes: ["AWS Context builds a context graph, a map of how company data, business terms and rules connect.", "AWS says creating and storing graphs is free for supported services, including Aurora, DynamoDB, Athena and Redshift."],
      from: "reporting",
      parts: [
        R("AWS Context builds a context graph, a map of how company data, business terms and rules connect.", "AWS Context builds a context graph, a map of how company data, business terms and rules connect."),
        R("AWS says creating and storing graphs is free for supported services.", "AWS says creating and storing graphs is free for supported services, including Aurora, DynamoDB, Athena and Redshift."),
      ],
    },
    key_points: [
      R("3M says accuracy on its most common questions doubled in the preview.", "In the preview, 3M says accuracy on its most common questions doubled and teams could trace each answer to a certified source."),
      R("AWS previewed Greenlight to enforce rules, like a refund limit, outside the AI model.", "AWS previewed Greenlight to enforce rules like that outside the model."),
      R("AWS reports 40% to 50% lower inference costs at comparable quality in early tests of smart routing.", "AWS reports 40% to 50% lower inference costs at comparable quality in early tests against always using the most capable model in the family."),
    ],
    how_it_works: [
      R("Finance may count an order once it’s invoiced, while operations may count it when it leaves the warehouse.", "Finance may count an order once it’s invoiced."),
      R("Teams can review the graph before agents use it.", "Teams can review the graph before agents use it."),
      R("Teams can write a rule in plain English, and Greenlight turns it into a rule the enforcement engine can check.", "Greenlight turns it into a rule the enforcement engine can check."),
      R("Those checks happen outside the model, in AWS’s open-source Strands Box sandbox.", "Those checks happen outside the model in AWS’s open-source Strands Box sandbox."),
    ],
    perspectives: [
      { who: "eWeek", stance: "The refund rule only applies to actions that go through the enforcement engine.", quote: "The rule applies to actions that go through the enforcement engine.", from: "reporting" },
      { who: "BBVA", stance: "BBVA says its agent’s accuracy rose to 89% in early testing and up to 97% after corrections.", quote: "raised accuracy to 89% in early testing and up to 97% after corrections", from: "primary" },
      { who: "3M", stance: "3M says its AI agents are only as good as their understanding of how 3M works.", quote: "Our AI agents are only as good as their understanding of how 3M works.", from: "primary" },
    ],
    jargon: [
      { term: "context graph", plain: "A map that links a company’s data, its business terms and its rules, so an AI agent knows what things mean." },
      { term: "ontologies", plain: "An organization’s agreed definitions for its data: what things are called, what they mean and how they relate." },
      { term: "agent", plain: "An AI system that does multi-step tasks on its own, such as looking up data or issuing a refund, instead of only answering a question." },
      { term: "inference", plain: "The cost and work of running an AI model to produce an answer, as opposed to training it." },
      { term: "automated reasoning", plain: "Software that checks, with logic, whether a rule can ever be broken, instead of testing a few cases." },
    ],
    question: "Can an AI agent break the rules anyway?",
    tags: ["AI at work", "Big Tech", "Money and business"],
    read_seconds: 160,
    verification: { total: 10, verified: 10, dropped: 0 },
    approved: true,
    sources: [
      { kind: "primary", name: AWS.name, url: AWS.url, approved: true },
      { kind: "reporting", name: EWK.name, url: EWK.url, approved: true },
    ],
    usage: MODEL,
  },
};

// ---------------------------------------------------------------- explainers
const sec = (heading: string, claims: Claim2[], background: string | null = null) => ({ heading, claims, background });
const faq = (question: string, answers: Claim2[]) => ({ question, answers, answered: answers.length > 0 });

const warren = R("Elizabeth Warren, the committee’s top Democrat, accused Huang of lying about chip diversion.", "Elizabeth Warren, the committee’s top Democrat, accused Huang of lying about chip diversion.");
const lutnick = R("Commerce Secretary Howard Lutnick has a sworn interview with the committee on 17 December.", "so that he turns up for his sworn interview on 17 December");
const houseIntel = R("Huang also faces a classified House Intelligence Committee hearing on 9 December.", "Huang also faces a classified House Intelligence Committee hearing on 9 December");

const explainers: Record<string, Explainer> = {
  [U1]: {
    rev: 4,
    sections: [
      sec("What did Huang say at the hearing?", [
        R("Huang told senators that people are smuggling computers with Nvidia chips inside.", "Jensen Huang told senators on Thursday that people are smuggling computers with Nvidia chips inside."),
        R("Under oath, he denied that Nvidia knowingly sold restricted chips to anyone diverting them to China.", "Under oath, he denied that Nvidia knowingly sold restricted chips to anyone diverting them to China."),
        R("He said Nvidia now requires customers to use software that tracks its chips.", "Nvidia now requires customers to use software that tracks its chips, he said."),
      ], "Export controls are government rules that limit which advanced chips can be sold to which countries."),
      sec("Why are senators so angry?", [
        warren,
        R("She cited his remarks to Bloomberg in October that Nvidia had counted every GPU it deployed.", "She cited his remarks to Bloomberg in October that Nvidia had counted every GPU it deployed."),
        R("Committee chair Tim Scott told Huang to choose between the “cleanup crew” and the “cover-up crew”.", "He told Huang to choose between the “cleanup crew” and the “cover-up crew”."),
        R("Huang replied that it was not a lie.", "Huang replied that it was not a lie."),
      ]),
      sec("How do the chips end up in China?", [
        R("Nvidia sells chips to server makers, and they sell servers to cloud companies.", "Nvidia sells chips to server makers, and they sell servers to cloud companies."),
        R("Huang placed any leaks further down the chain, with “our customers’ customers’ customer”.", "He placed any leaks further down the chain, with “our customers’ customers’ customer”."),
        R("He said no company can stop smuggling on its own, because the supply chain is too complex.", "But no company can stop smuggling on its own, because the supply chain is too complex."),
      ], "A supply chain is the series of companies a product passes through. Each handoff is a place where it can be rerouted."),
      sec("What role did the White House play?", [
        R("Senator Mark Warner pressed Huang on the White House’s role in his return.", "Mark Warner, the top Democrat on the Senate Intelligence Committee, pressed Huang on the White House’s role in his return."),
        R("Huang said Trump called him twice in the 11 days he was out, first to ask after his family.", "Huang said Trump called him twice in the 11 days he was out, first to ask after his family."),
        R("Huang said Vance offered to give Nvidia’s board the administration’s assurance that his return would not be a national security risk.", "In that call, Huang said, Vance offered to give Nvidia’s board the administration’s assurance that his return would not be a national security risk."),
      ]),
      sec("Who this affects", [
        R("US officials say Alice Huang, a Megaspeed executive, had contact with a Chinese spy agency.", "US officials say Alice Huang, a Megaspeed executive, had contact with a Chinese spy agency."),
        R("Huang said he did not believe Megaspeed diverted chips to China.", "Huang said he did not believe Megaspeed diverted chips to China."),
        R("Megaspeed, the Singapore company at the centre of the investigation, denies wrongdoing.", "The Singapore company is at the centre of the investigation, and it denies wrongdoing."),
      ]),
      sec("What happens next?", [
        R("Scott’s office asked Nvidia in a letter to keep all records on export licence applications and customer checks.", "Scott’s office said it had asked Nvidia in a letter to keep all records on export licence applications and customer checks."),
        lutnick,
        houseIntel,
      ]),
      sec("What you can do", []),
    ],
    faq: [
      faq("Did Nvidia knowingly sell chips to smugglers?", [R("Huang said it is his belief that Nvidia has not sold restricted chips to any customer it believed was diverting them to China.", "It is my belief that Nvidia has not sold restricted chips to any customer it believed was diverting or would divert chips to China.")]),
      faq("Could Huang be charged?", [R("Warren said that if his testimony proves false, prosecutors should charge him.", "If his testimony proves false, she said, prosecutors should charge him.")]),
      faq("Is Huang still the CEO?", [R("Huang resigned as Nvidia’s CEO on 12 November and returned 11 days later.", "Huang resigned as Nvidia’s CEO on 12 November and returned 11 days later.")]),
      faq("Will my laptop or phone get more expensive?", []),
    ],
    verification: { total: 25, verified: 25, dropped: 0 },
  },

  [U2]: {
    rev: 4,
    sections: [
      sec("What is Crashtral?", [
        R("Mistral AI unveiled “Mistral Crash Dynamics,” or Crashtral, its first physics foundation model.", "Mistral AI has unveiled \"Mistral Crash Dynamics,\" or Crashtral, its first physics foundation model."),
        R("The model calculates how a vehicle deforms in a frontal crash in just seconds, the company says.", "The model calculates how a vehicle deforms during a frontal crash in just seconds, the company says."),
        P("Mistral says it predicts a vehicle’s full crash trajectory in a frontal impact.", "Crashtral predicts a vehicle's full crash trajectory in a frontal impact scenario"),
      ], "A foundation model is one large model trained on a lot of data so it can be adapted to many related tasks."),
      sec("Why is crash testing slow today?", [
        R("Physical crash tests require expensive one-off prototypes.", "Physical tests require expensive one-off prototypes."),
        R("Before building prototypes, engineers run finite element analyses to check their designs.", "Before building those, engineers run finite element analyses (FEA) to check their designs."),
        R("A single detailed simulation often takes several hours on large compute clusters.", "A single detailed simulation often takes several hours on large compute clusters."),
        R("In extreme cases, a simulation can run up to 24 hours.", "In extreme cases, it can run up to 24 hours."),
      ], "Finite element analysis splits a design into many small pieces and computes how each one responds to force."),
      sec("How does it work?", [
        R("Crashtral uses a transformer, the same kind of architecture that powers large language models.", "Crashtral uses a transformer architecture, the same kind that powers large language models."),
        P("It reduces a vehicle mesh of millions of nodes to a few thousand tokens.", "reducing a vehicle mesh of millions of nodes to a few thousand tokens"),
        R("Dedicated tokens represent welds, joints and mounts like engine brackets, since their failure shapes overall crash behavior.", "Dedicated tokens represent welds, joints, and mounts like engine brackets, since their failure shapes overall crash behavior."),
      ], "A transformer is a neural network design in which every part of the input can weigh every other part. It powers today’s chatbots."),
      sec("How good is it?", [
        R("The largest version, at 1.5 billion parameters, beat specialized single-vehicle models trained with the same compute budget.", "The largest version, at 1.5 billion parameters, beat specialized single-vehicle models trained with the same compute budget."),
        R("For an unfamiliar truck design, it needed just 44 simulations to get up to speed, compared to 108 for a single-vehicle baseline model.", "For an unfamiliar truck design, it needed just 44 simulations to get up to speed, compared to 108 for a single-vehicle baseline model."),
        R("With a mesh five times finer than its training data, it needed 18 times fewer simulations than a model trained from scratch.", "When working with a mesh five times finer than its training data, it needed 18 times fewer simulations than a model trained from scratch."),
      ]),
      sec("Who this affects", [
        R("Early partners including automaker Stellantis are already testing the model in practice.", "Early partners including automaker Stellantis are already testing the model in practice."),
        R("Tata Consultancy Services is evaluating it for industrial workflows.", "Tata Consultancy Services is evaluating it for industrial workflows."),
        P("Mistral says Crashtral will help automakers shorten time to market.", "Crashtral will help automakers shorten time to market"),
      ]),
      sec("What are the limits?", [
        R("Crashtral will not replace traditional simulations or official certifications.", "Crashtral won't replace these methods or official certifications."),
        R("It covers frontal impacts for now. Future versions will cover side and rear impacts as well.", "Future versions will cover side and rear impacts as well."),
        R("Right now, it is available to select partners as an early preview.", "Right now, Crashtral is available to select partners as an early preview."),
      ]),
      sec("What you can do", [
        R("Starting in January 2027, Mistral plans to publish the model weights on Hugging Face.", "Starting in January 2027, Mistral plans to publish the model weights on Hugging Face."),
      ]),
    ],
    faq: [
      faq("Will it replace real crash tests?", [
        R("No. Crashtral will not replace traditional simulation methods or official certifications.", "Crashtral won't replace these methods or official certifications."),
        P("Physical crash tests remain the final reference, but each needs a single-use prototype, so they are reserved for a small number of designs.", "Physical crash tests are the final reference, but each requires a single-use prototype, so they are reserved for a small number of designs."),
      ]),
      faq("When can I try it?", [
        R("Right now it is available to select partners as an early preview.", "Right now, Crashtral is available to select partners as an early preview."),
        R("Starting in January 2027, Mistral plans to publish the weights on Hugging Face.", "Starting in January 2027, Mistral plans to publish the model weights on Hugging Face."),
      ]),
      faq("Does it work for side impacts?", [R("Not yet. Future versions will cover side and rear impacts as well.", "Future versions will cover side and rear impacts as well.")]),
      faq("Can I use it to check my own car’s safety?", []),
    ],
    verification: { total: 25, verified: 25, dropped: 0 },
  },

  [U3]: {
    rev: 4,
    sections: [
      sec("What is AWS Context?", [
        R("AWS Context builds a context graph, a map of how company data, business terms and rules connect.", "AWS Context builds a context graph, a map of how company data, business terms and rules connect."),
        R("Teams can review the graph before agents use it, and they can share corrections across agents.", "Teams can review the graph before agents use it. They can also share corrections across agents."),
        R("AWS says results trace back to the source and agents inherit existing AWS IAM permissions.", "AWS says results trace back to the source and agents inherit existing AWS IAM permissions."),
      ], "An AI agent is software that carries out multi-step tasks for you. A context graph tells it what your company’s data and terms actually mean."),
      sec("Why do AI agents need it?", [
        R("An agent with access to two teams’ tables can write perfectly good SQL and still give you the wrong number.", "An agent with access to both tables can write perfectly good SQL and still give you the wrong number for the question you asked."),
        P("When agents don’t understand how data connects, they fall back on general knowledge that lacks the context of the actual business.", "When agents don’t understand how it connects, they fall back on general knowledge that lacks the context of how the actual business works."),
        P("As a result, agents are less likely to finish a task, and it takes longer, costs more and is less accurate.", "As a result, agents are less likely to finish a task, and when they do, it takes longer, costs more, and is less accurate."),
      ]),
      sec("Does it actually work?", [
        P("BBVA says that before AWS Context, just 54% of its agents’ answers were right.", "Before AWS Context, our agents only had raw data, so just 54% of their answers were right."),
        P("In early testing with AWS Context, BBVA says accuracy rose to 89%, and up to 97% after corrections.", "raised accuracy to 89% in early testing and up to 97% after corrections"),
        R("3M says accuracy on its most common questions doubled in the preview.", "In the preview, 3M says accuracy on its most common questions doubled and teams could trace each answer to a certified source."),
        P("In an internal Amazon test, the context graph helped agents find the right dashboard 40% more often.", "In an internal test, the context graph helped agents find the right dashboard 40% more often."),
      ]),
      sec("What is Greenlight, and what is the catch?", [
        R("AWS previewed Greenlight to enforce rules, like a refund limit, outside the model.", "AWS previewed Greenlight to enforce rules like that outside the model."),
        R("Greenlight turns a plain-English rule into one the enforcement engine can check.", "Greenlight turns it into a rule the enforcement engine can check."),
        R("The rule applies only to actions that go through the enforcement engine.", "The rule applies to actions that go through the enforcement engine."),
        R("If a team means $200 per order, its policy needs to account for two $150 refunds against the same order.", "If a team means $200 per order, its policy needs to account for two $150 refunds against the same order."),
      ], "Automated reasoning is a way of using logic to prove whether a rule can ever be broken, instead of just testing a few cases."),
      sec("What else did AWS announce?", [
        R("Amazon announced Ergo, an open-weight model for coding and other work tasks.", "Amazon also announced Ergo, an open-weight model for coding and work."),
        R("AWS reports 40% to 50% lower inference costs at comparable quality in early tests of smart routing.", "AWS reports 40% to 50% lower inference costs at comparable quality in early tests against always using the most capable model in the family."),
        R("Even when each model call gets cheaper, the bill still depends on how many calls an agent makes.", "Even when each individual model call gets cheaper, the bill still depends on how many calls an agent makes before it decides the job is done."),
      ]),
      sec("Who this affects", [
        P("AWS Context is generally available, with free graph creation and storage for supported AWS data services.", "AWS Context is generally available, with free context graph creation and storage for supported AWS data services."),
        R("Snowflake and Databricks catalog connections are in preview, as is support for importing an organization’s own ontologies.", "Snowflake and Databricks catalog connections are in preview, as is support for importing an organization’s own formal definitions, known as ontologies."),
      ]),
      sec("What you can do", [
        P("Customers can go to the AWS Management Console, connect their data sources, and have their context graph running in minutes.", "customers can go directly to the AWS Management Console, connect their data sources, and have their context graph up and running in minutes"),
      ]),
    ],
    faq: [
      faq("Is it free?", [R("AWS says creating and storing graphs is free for supported services, including Aurora, DynamoDB, Athena and Redshift.", "AWS says creating and storing graphs is free for supported services, including Aurora, DynamoDB, Athena and Redshift.")]),
      faq("What is the catch with Greenlight?", [
        R("A rule only applies to actions that go through the enforcement engine.", "The rule applies to actions that go through the enforcement engine."),
        R("If a team means $200 per order, its policy needs to account for two $150 refunds against the same order.", "If a team means $200 per order, its policy needs to account for two $150 refunds against the same order."),
      ]),
      faq("Does it work with Snowflake and Databricks?", [R("Snowflake and Databricks catalog connections are in preview.", "Snowflake and Databricks catalog connections are in preview")]),
      faq("What will it cost after the free tier?", []),
    ],
    verification: { total: 26, verified: 26, dropped: 0 },
  },
};

// ---------------------------------------------------------------- other voices (the "Where do people stand?" section)
const pt = (text: string, quote: string, source: { name: string; url: string }) => ({ text, quote, source });
const perspectives: Record<string, Perspectives> = {
  [U1]: {
    rev: 1, kind: "sides", outlets: ["The Next Web", "The Christian Science Monitor", "Inc"],
    groups: [
      { label: "Huang and Nvidia", points: [
        pt("Huang says Nvidia has not sold restricted chips to any customer it believed was diverting them to China.", "It is my belief that Nvidia has not sold restricted chips to any customer it believed was diverting or would divert chips to China.", TNW),
        pt("He blames the supply chain: the leaks happened “somewhere down the road” from Nvidia’s customers’ customers’ customer.", "The leakages did not happen from Nvidia shipping our chips that were diverted to China", INC),
        pt("He said he had not understood Nvidia’s geopolitical importance and would be more conscientious going forward.", "He asserted that he had not understood Nvidia’s geopolitical importance and would be more conscientious going forward.", CSM),
      ] },
      { label: "Republican senators", points: [
        pt("Sen. Pete Ricketts told Huang he does not believe a word he says.", "You don’t have credibility here. I don’t believe a single word that you say", CSM),
        pt("Committee chair Tim Scott, a close Trump ally, promised to find out who knew what and when.", "We are going to find out who knew what and when.", CSM),
        pt("Sen. John Kennedy mocked Huang’s answer about the affair: “What was the first clue, Sherlock?”", "What was the first clue, Sherlock?", CSM),
        pt("Sen. Thom Tillis said the next Congress is likely to pass regulations to better track chips.", "the next Congress is likely to pass regulations to better track chips as they’re transported", CSM),
      ] },
      { label: "Democratic senators", points: [
        pt("Sen. Elizabeth Warren promised that Congress will stop Nvidia from endangering national security.", "Congress is going to stop your company from endangering our national security", CSM),
        pt("Warren asked Huang whether he is the only CEO who doesn’t read front-page stories about his own business.", "Are you the only CEO in the world that doesn’t read front-page stories about your own business?", TNW),
        pt("Sen. Ruben Gallego warned that a change of leadership in Congress will bring a lot more subpoena power.", "In a couple months, there’s going to be a big change of leadership that’s coming here with a lot more subpoena power", CSM),
        pt("Sen. Raphael Warnock rejected the idea that the country has to save a billionaire to save itself.", "There seems to be an assumption that just being a billionaire is an indication of some kind of inherent virtue", CSM),
      ] },
      { label: "The White House", points: [
        pt("Huang said Trump called him twice while he was out, and that Vance offered to speak to Nvidia’s board.", "Huang said Trump called him twice in the 11 days he was out, first to ask after his family.", TNW),
        pt("Huang said he believes the President thinks he is good for Nvidia.", "I believe the President believes I am good for Nvidia and Nvidia is good for the industry", TNW),
        pt("President Trump has dismissed Republican lawmakers’ concerns about his efforts to reinstate Huang.", "President Donald Trump has dismissed Republican lawmakers’ concerns about his efforts to reinstate Mr. Huang as CEO.", CSM),
      ] },
      { label: "The law and what comes next", points: [
        pt("Export controls, enforced by the Commerce Department, decide who Nvidia can sell advanced chips to and how it can ship them.", "Nvidia must adhere to export controls that are enforced by the Commerce Department, which dictate who Nvidia can sell its advanced chips to, and how it can ship them out.", INC),
        pt("Lawmakers are talking about legislation to tighten export controls and prevent chip smuggling.", "Lawmakers are also talking about legislation to tighten export controls and prevent chip smuggling.", CSM),
        pt("Commerce Secretary Howard Lutnick is scheduled to testify on Dec. 17.", "Commerce Secretary Howard Lutnick is scheduled to testify before lawmakers on Dec. 17.", CSM),
      ] },
    ],
  },
  [U2]: {
    rev: 1, kind: "sides", outlets: ["Mistral AI", "The Decoder"],
    groups: [
      { label: "Mistral says", points: [
        pt("Mistral says engineers could explore many more designs before committing to high-fidelity simulations and physical prototypes.", "so engineers could start from one pre-trained model and explore many more designs before committing to high-fidelity simulations and physical prototypes for validation", MIS),
        pt("Mistral says Crashtral will help automakers shorten time to market.", "Crashtral will help automakers shorten time to market", MIS),
        pt("Mistral says its research brings scaling laws to full-vehicle crash simulation.", "Our research brings scaling laws to full-vehicle crash simulation", MIS),
      ] },
      { label: "Automakers and partners testing it", points: [
        pt("Stellantis is testing the model against its own reference data.", "Stellantis is testing the model against its own reference data.", DEC),
        pt("Tata Consultancy Services is evaluating it for industrial workflows.", "Tata Consultancy Services is evaluating it for industrial workflows.", DEC),
        pt("BMW and Mistral already work together on vehicle development.", "BMW and Mistral already work together on vehicle development.", DEC),
      ] },
      { label: "The limits", points: [
        pt("Crashtral will not replace traditional simulation methods or official certifications.", "Crashtral won't replace these methods or official certifications.", DEC),
        pt("Physical crash tests are still the final reference.", "Physical crash tests are the final reference", MIS),
        pt("For now it covers frontal impacts. Side and rear impacts come in future versions.", "Future versions will cover side and rear impacts as well.", DEC),
      ] },
      { label: "The wider industry push", points: [
        pt("At a Paris summit, Mistral, BMW, Siemens and five other European companies called for wider use of AI in product development.", "There, Mistral, BMW, Siemens, and five other European companies called for wider use of AI in product development.", DEC),
        pt("Mistral also plans to develop open engineering AI benchmarks with Nvidia.", "Mistral also plans to develop open engineering AI benchmarks with Nvidia.", DEC),
      ] },
    ],
  },
  [U3]: {
    rev: 1, kind: "sides", outlets: ["eWeek", "Amazon News (AWS)"],
    groups: [
      { label: "AWS says", points: [
        pt("AWS says Context gives agents the business rules and meaning they otherwise lack, so they finish tasks faster and more accurately.", "As a result, agents are less likely to finish a task, and when they do, it takes longer, costs more, and is less accurate.", AWS),
        pt("AWS says Amazon has run an internal version for more than a year.", "Amazon has run an internal version of AWS Context for more than a year.", AWS),
        pt("AWS reports 40% to 50% lower inference costs from smart routing in early tests.", "AWS reports 40% to 50% lower inference costs at comparable quality in early tests against always using the most capable model in the family.", EWK),
      ] },
      { label: "Customers", points: [
        pt("BBVA’s head of data for AI says a confident wrong number is worse than no number at all in banking.", "In banking, a confident wrong number is worse than no number at all.", AWS),
        pt("3M’s chief information officer says its agents are only as good as their understanding of how 3M works.", "Our AI agents are only as good as their understanding of how 3M works.", AWS),
        pt("3M says accuracy on its most common questions doubled in the preview.", "In the preview, 3M says accuracy on its most common questions doubled and teams could trace each answer to a certified source.", EWK),
      ] },
      { label: "The fine print", points: [
        pt("eWeek notes the refund rule only applies to actions that go through the enforcement engine.", "The rule applies to actions that go through the enforcement engine.", EWK),
        pt("eWeek says teams still have to decide what should be allowed and make sure the policy captures it.", "Teams still have to decide what should be allowed and make sure the policy captures it.", EWK),
        pt("eWeek points out that even when each model call gets cheaper, the bill depends on how many calls an agent makes.", "Even when each individual model call gets cheaper, the bill still depends on how many calls an agent makes before it decides the job is done.", EWK),
      ] },
      { label: "The wider data ecosystem", points: [
        pt("AWS Context is adding support for third-party data catalogs from Snowflake, Databricks and ClickHouse.", "Support for third-party data catalogs from Snowflake, Databricks, and ClickHouse (coming soon) in AWS Context", AWS),
        pt("Amazon also announced Ergo, an open-weight model for coding and other work tasks.", "Amazon also announced Ergo, an open-weight model for coding and work.", EWK),
      ] },
    ],
  },
};

// ---------------------------------------------------------------- typed follow-up questions
type Canned = { url: string; match: RegExp; parts: Claim2[]; background?: string };
const canned: Canned[] = [
  { url: U1, match: /charg|prosecut|crim|jail|prison|lie|lying|perjur/i, parts: [warren, R("She said that if his testimony proves false, prosecutors should charge him.", "If his testimony proves false, she said, prosecutors should charge him.")] },
  { url: U1, match: /white house|trump|vance|board|reinstat/i, parts: [
    R("Huang said Trump called him twice in the 11 days he was out, first to ask after his family.", "Huang said Trump called him twice in the 11 days he was out, first to ask after his family."),
    R("Huang said Vance offered to give Nvidia’s board the administration’s assurance that his return would not be a national security risk.", "In that call, Huang said, Vance offered to give Nvidia’s board the administration’s assurance that his return would not be a national security risk."),
  ] },
  { url: U1, match: /next|lutnick|hearing|subpoena|happen/i, parts: [lutnick, houseIntel] },
  { url: U1, match: /stock|share|price|market/i, parts: [R("Nvidia shares traded lower for most of the testimony, then briefly turned positive as chip stocks rose, Bloomberg reported.", "Nvidia shares traded lower for most of the testimony, then briefly turned positive as chip stocks rose, Bloomberg reported.")] },
  { url: U1, match: /smuggl|china|chips|how/i, parts: [
    R("Nvidia sells chips to server makers, and they sell servers to cloud companies.", "Nvidia sells chips to server makers, and they sell servers to cloud companies."),
    R("Huang placed any leaks further down the chain, with “our customers’ customers’ customer”.", "He placed any leaks further down the chain, with “our customers’ customers’ customer”."),
  ] },

  { url: U2, match: /replace|real|crash test|certif|safe|trust/i, parts: [
    R("Crashtral will not replace traditional simulation methods or official certifications.", "Crashtral won't replace these methods or official certifications."),
    P("Physical crash tests are still the final reference, but each needs a single-use prototype, so they are reserved for a small number of designs.", "Physical crash tests are the final reference, but each requires a single-use prototype, so they are reserved for a small number of designs."),
  ] },
  { url: U2, match: /when|try|available|download|open|release|hugging/i, parts: [
    R("Right now, Crashtral is available to select partners as an early preview.", "Right now, Crashtral is available to select partners as an early preview."),
    R("Starting in January 2027, Mistral plans to publish the model weights on Hugging Face.", "Starting in January 2027, Mistral plans to publish the model weights on Hugging Face."),
  ] },
  { url: U2, match: /fast|slow|how long|seconds|hour|speed/i, parts: [
    R("A single detailed simulation often takes several hours on large compute clusters, and up to 24 hours in extreme cases.", "A single detailed simulation often takes several hours on large compute clusters."),
    R("Crashtral calculates how a vehicle deforms in a frontal crash in just seconds, the company says.", "The model calculates how a vehicle deforms during a frontal crash in just seconds, the company says."),
  ] },
  { url: U2, match: /side|rear|other crash|impact/i, parts: [R("Future versions will cover side and rear impacts as well.", "Future versions will cover side and rear impacts as well.")] },
  { url: U2, match: /train|data|simulations|how.*(work|learn)/i, parts: [
    P("Mistral generated more than 40,000 full-vehicle crash simulations across eight vehicle designs to train it.", "we generated more than 40,000 full-vehicle crash simulations across eight vehicle designs"),
    R("Crashtral uses a transformer, the same kind of architecture that powers large language models.", "Crashtral uses a transformer architecture, the same kind that powers large language models."),
  ] },

  { url: U3, match: /catch|break|rule|greenlight|refund|wrong|mistake|safe|trust/i, parts: [
    R("The rule applies only to actions that go through the enforcement engine.", "The rule applies to actions that go through the enforcement engine."),
    R("If a team means $200 per order, its policy needs to account for two $150 refunds against the same order.", "If a team means $200 per order, its policy needs to account for two $150 refunds against the same order."),
  ] },
  { url: U3, match: /free|cost|price|pay|cheap/i, parts: [
    R("AWS says creating and storing graphs is free for supported services, including Aurora, DynamoDB, Athena and Redshift.", "AWS says creating and storing graphs is free for supported services, including Aurora, DynamoDB, Athena and Redshift."),
    R("AWS reports 40% to 50% lower inference costs at comparable quality in early tests of smart routing.", "AWS reports 40% to 50% lower inference costs at comparable quality in early tests against always using the most capable model in the family."),
  ] },
  { url: U3, match: /work|proof|evidence|accura|bbva|3m|real/i, parts: [
    P("BBVA says that before AWS Context, just 54% of its agents’ answers were right.", "Before AWS Context, our agents only had raw data, so just 54% of their answers were right."),
    P("In early testing with AWS Context, BBVA says accuracy rose to 89%, and up to 97% after corrections.", "raised accuracy to 89% in early testing and up to 97% after corrections"),
    R("3M says accuracy on its most common questions doubled in the preview.", "In the preview, 3M says accuracy on its most common questions doubled and teams could trace each answer to a certified source."),
  ] },
  { url: U3, match: /snowflake|databricks|other|catalog/i, parts: [R("Snowflake and Databricks catalog connections are in preview.", "Snowflake and Databricks catalog connections are in preview")] },
  { url: U3, match: /what is|context graph|explain|mean/i, parts: [
    R("AWS Context builds a context graph, a map of how company data, business terms and rules connect.", "AWS Context builds a context graph, a map of how company data, business terms and rules connect."),
    R("Finance may count an order once it’s invoiced, while operations may count it when it leaves the warehouse.", "Finance may count an order once it’s invoiced."),
  ] },
];

// ---------------------------------------------------------------- highlight-to-explain
type Term = { keys: string[]; covered: boolean; text: string };
const terms: Term[] = [
  { keys: ["customers’ customers’ customer", "customers' customers' customer", "customers’ customer"], covered: true, text: "Huang means the buyers several steps down the chain. Nvidia sells to server makers, they sell to cloud companies, and he says the leaks happen further down from there, beyond what Nvidia can see." },
  { keys: ["export control"], covered: true, text: "These are US rules, enforced by the Commerce Department, that decide who Nvidia can sell its advanced chips to and how it can ship them out." },
  { keys: ["diversion", "diverting", "diverted", "divert"], covered: true, text: "It means chips sold to one customer get quietly redirected to a buyer or country they were not allowed to go to, here China." },
  { keys: ["megaspeed"], covered: true, text: "Megaspeed is a Singapore cloud company at the centre of the investigation. It denies wrongdoing, and Huang said he did not believe it diverted chips to China." },
  { keys: ["subpoena"], covered: false, text: "A subpoena is a legal order that forces someone to hand over records or to testify. Senators were discussing using one to make Commerce Secretary Lutnick appear." },
  { keys: ["cleanup crew", "cover-up crew"], covered: true, text: "Chair Tim Scott gave Huang a choice: help fix the problem and be open about it, or be seen as hiding it." },
  { keys: ["smuggl"], covered: true, text: "Huang said computers with Nvidia chips inside are being moved into China illegally, despite US export rules. He says that happens down the supply chain, not through Nvidia’s own shipments." },

  { keys: ["foundation model"], covered: false, text: "A foundation model is one large model trained on lots of data, then adapted to many related tasks. Crashtral is Mistral’s first one for physics instead of text." },
  { keys: ["finite element", "fea"], covered: true, text: "It is the traditional crash simulation: engineers split a design into many small pieces and compute how each reacts. One detailed run often takes several hours." },
  { keys: ["transformer"], covered: true, text: "A transformer is the kind of neural network that powers large language models. Crashtral uses it on car structures instead of words." },
  { keys: ["token"], covered: true, text: "A token is a small chunk the model reads. Crashtral turns a car’s mesh of millions of points into a few thousand tokens, with special tokens for welds and joints." },
  { keys: ["open weights", "open-weight"], covered: false, text: "Open weights means the trained model’s numbers are published so anyone can download and run it. Mistral plans to do this on Hugging Face in January 2027." },
  { keys: ["mesh"], covered: true, text: "A mesh is the digital wireframe of a vehicle, made of millions of small connected points. The model reads it to predict how the car deforms." },
  { keys: ["parameters", "parameter"], covered: false, text: "Parameters are the adjustable numbers inside an AI model. The largest Crashtral has 1.5 billion of them, and the article says bigger versions were more accurate." },
  { keys: ["scaling law"], covered: true, text: "It means accuracy improves in a predictable way as you add more data and a bigger model, the pattern first seen in language models." },

  { keys: ["context graph", "context layer"], covered: true, text: "A context graph is a map of how a company’s data, business terms and rules connect, so an AI agent knows what a number or a term actually means." },
  { keys: ["ontolog"], covered: true, text: "An ontology is an organization’s agreed definitions for its data: what things are called, what they mean, and how they relate." },
  { keys: ["greenlight"], covered: true, text: "Greenlight lets a team write a rule in plain English, like “refunds over $200 require approval”, and enforces it outside the AI model so the agent cannot talk its way past it." },
  { keys: ["automated reasoning"], covered: false, text: "Automated reasoning uses logic to check whether a rule or design can ever fail, instead of only testing a few cases. AWS has used it for years to find hard bugs." },
  { keys: ["iam"], covered: true, text: "IAM is AWS’s system for deciding who may access what. AWS says agents inherit the permissions of the person they work for." },
  { keys: ["inference"], covered: false, text: "Inference is the work of running an AI model to produce an answer, as opposed to training it. It is paid for every time the model is called." },
  { keys: ["smart routing"], covered: true, text: "Smart routing picks among models in a family, so a routine task goes to a cheaper model while harder work gets more compute." },
  { keys: ["agent"], covered: false, text: "An AI agent is software that carries out multi-step tasks on its own, like looking up data or issuing a refund, rather than only answering a question." },
  { keys: ["ergo"], covered: true, text: "Ergo is an open-weight model from Amazon for coding and other work tasks, built using Amazon’s own Trainium3SR chips." },
];

// ---------------------------------------------------------------- lookups (the real code calls these first)
const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
export const demoUrl = (u: string) => DEMO_ON && u in cards;
export const demoCard = (u: string) => (DEMO_ON ? cards[u] ?? null : null);
export const demoCards = (urls: string[]) => Object.fromEntries(urls.filter((u) => demoUrl(u)).map((u) => [u, cards[u]]));
export const demoExplainer = (u: string) => (DEMO_ON ? explainers[u] ?? null : null);
export const demoPerspectives = (u: string) => (DEMO_ON ? perspectives[u] ?? null : null);
export function demoAnswer(u: string, question: string): { answered: boolean; parts: Claim2[]; background: null } | null {
  if (!demoUrl(u)) return null;
  const hit = canned.find((c) => c.url === u && c.match.test(question));
  return hit ? { answered: true, parts: hit.parts, background: null } : null;
}
export function demoExplain(selection: string): { covered: boolean; explanation: string } | null {
  if (!DEMO_ON) return null;
  const s = norm(selection);
  const hit = terms.find((t) => t.keys.some((k) => s.includes(norm(k)) || (s.length >= 6 && norm(k).includes(s))));
  return hit ? { covered: hit.covered, explanation: hit.text } : null;
}

// ---------------------------------------------------------------- "what changed since you last read" (Saved page badge and story banner)
// Always shown for the Huang story, even after it has been opened, so the demo can be repeated.
export function demoUpdates(u: string): (Updates & { demo: true }) | null {
  if (!DEMO_ON || u !== U1) return null;
  const at = Date.now() - 25 * 60_000;
  return {
    rev: 1, demo: true, firstSeen: at - 3_600_000, checkedAt: Date.now(), hash: "demo", base: "", seen: [],
    entries: [{ at, items: [
      { kind: "new", text: "Scott ordered Huang to preserve all records, such as board meeting minutes and text messages, dating back to January 2023.", quote: "Mr. Scott ordered Mr. Huang to preserve all records, such as board meeting minutes and text messages, dating back to January 2023.", source: CSM },
      { kind: "new", text: "Scott and Warren expect to subpoena Nvidia board members in the coming weeks.", quote: "When Senator Ricketts suggested issuing subpoenas for board members, Mr. Scott indicated that he and Senator Warren, the committee’s ranking Democrat, expect to do so in the coming weeks.", source: CSM },
      { kind: "changed", text: "The hearing was still going when first reported. It ran three hours, and senators from both parties appeared almost uniformly dissatisfied with his answers.", quote: "They appeared almost uniformly dissatisfied with his answers.", source: CSM },
      { kind: "unclear", text: "Whether any laws were broken is still open. Sen. Gallego says the records Huang must preserve could show it.", quote: "Senator Gallego told reporters outside the hearing room that it’s possible those records could reveal whether laws were broken.", source: CSM },
    ] }],
  };
}
