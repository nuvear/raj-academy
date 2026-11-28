import {
  moduleTitles,
  type CourseDocument,
  type CourseModule,
  type Lesson,
} from "../../shared/learning";

// Original demonstration curriculum: the walkthrough supplied module names, not teaching
// recordings or lesson scripts. No video/audio is invented or represented as supplied.
interface ModuleContent {
  description: string;
  readings: [string, string][];
  prompt: string;
  project: string;
}
const content: ModuleContent[] = [
  {
    description: "Turn a vague concern into a decision you can actually own.",
    readings: [
      [
        "Name the decision—not the worry",
        `A worry is an open-ended statement: “Our launch might fail.” A decision names a choice: “Which launch scope should we commit to by Friday?” Before gathering more information, write one sentence containing the choice, the decision owner and the deadline. If you cannot name an owner, your next decision is about authority, not launch scope.

Separate the trigger from the choice. A falling sales number may trigger attention, but the actual choice could be pricing, positioning or whether to investigate before acting. Mixing those choices leads to a meeting where everyone solves a different problem. Keep the current decision narrow enough to finish and broad enough to address the underlying need.

Try this: write the worry you brought to this course. Underline the controllable choice inside it. Rewrite it as “By [date], [owner] will decide [choice] in order to [outcome].” Ask a colleague to restate the choice in their own words. If their sentence is different, clarify yours before researching.`,
      ],
      [
        "Draw the boundary of your authority",
        `Ownership does not mean deciding alone. It means accepting responsibility for a process and an eventual choice. Make a small map with four groups: the person who decides, people who contribute evidence, people whose consent is required, and people who need to know. One name can appear in more than one group, but the final decision owner should be unambiguous.

List constraints alongside that map. Some constraints are real, such as a legal requirement or a fixed cash limit. Others are inherited assumptions: “We have always used this supplier.” Mark each as confirmed or assumed and record who can verify it. Do not quietly treat a preference as a requirement.

For example, a team lead may own a tool recommendation while procurement owns contracting. The recommendation should explain its trade-offs and remain within the spending limit, not pretend to authorize a purchase. Your action today is to identify one unclear boundary and resolve it with the relevant person. This avoids rework when a persuasive recommendation reaches someone with a different mandate.`,
      ],
      [
        "Decide how much process the choice deserves",
        `Not every decision needs a committee or a spreadsheet. Use two questions to choose the amount of work: how costly would a wrong choice be, and how easily can you reverse it? A reversible experiment with a small downside deserves speed. A difficult-to-reverse commitment with a large downside deserves more evidence, challenge and explicit approval.

Write the stakes in concrete terms: money at risk, people affected, time committed and possible reputational harm. Distinguish an uncomfortable choice from a dangerous one. Then set a decision budget—a maximum amount of time or money you will spend improving the choice. Research is valuable only while the expected improvement justifies its cost.

Consider trying a new meeting format for two weeks versus signing a three-year lease. The first can be tested with a short review date; the second needs scenarios and specialist review. For your own choice, write one reversible next step and one irreversible commitment. If they have become tangled together, separate them so you can learn before committing.`,
      ],
    ],
    prompt: `Act as a decision-framing coach, not the decision maker. Ask me one question at a time to identify: the choice, the owner, deadline, desired outcome, real constraints and reversibility. Challenge vague nouns such as “success.” Do not invent facts or recommend an option yet. Finish with a one-sentence decision brief and a list of unresolved ownership questions. My situation is: [replace with non-sensitive context].`,
    project:
      "Create a one-page decision brief for a real, low-risk choice. Include your decision sentence, accountable owner, consultation map, confirmed constraints, assumed constraints, stakes, reversibility and decision deadline. End with the next action you personally own. Use invented names or remove confidential details before submitting.",
  },
  {
    description:
      "Separate observations, interpretations and assumptions before they harden into certainty.",
    readings: [
      [
        "Build an evidence ledger",
        `A useful evidence ledger separates what you observed from what you inferred. “Five customers cancelled this month” is an observation if you can point to records. “They cancelled because the new design is confusing” is an explanation that still needs testing. Put these in separate columns so a confident explanation does not masquerade as a measured fact.

For each observation, record the source, date, sample and any important limitation. A complaint from one customer may reveal a real problem without showing how common it is. A large dashboard may measure the wrong thing reliably. Evidence quality depends on relevance and collection method, not just on the number of rows.

Start with three claims currently driving your decision. For each, write the strongest available evidence and a plausible alternative explanation. Flag claims supported only by repetition or seniority. Your aim is not to eliminate judgment; it is to make judgment visible. Finish by marking which unsupported claim, if wrong, would most change your choice. That claim becomes a candidate for targeted research.`,
      ],
      [
        "Look for the missing denominator",
        `Numbers need a comparison. Ten late deliveries sound bad, but the meaning changes if there were twelve deliveries or twelve thousand. Always ask for the denominator, the time period and the baseline. A percentage can also hide a small sample: moving from one cancellation to two is a 100% increase, but it is not automatically a trend.

Compare like with like. A holiday week is not an ordinary week; a newly acquired customer group may differ from your original one. Before describing a change as improvement or decline, check whether the population, measurement method or exposure changed. Write down what a fair comparison would look like.

Take one number in your evidence ledger. Add its denominator and a relevant baseline. Explain it in ordinary language without promotional adjectives. If the denominator is unavailable, write that limitation rather than filling it with a guess. The resulting statement may sound less dramatic, but it gives a decision maker something they can responsibly use.`,
      ],
      [
        "Research the uncertainty that matters",
        `More data is not always better. Rank uncertainties by two dimensions: how unsure you are, and how much the answer could change the decision. An uncertain fact that would not affect your choice deserves little effort. A moderately uncertain assumption that could reverse your recommendation deserves attention.

Define a small test before collecting information. Write what you expect to observe, how you will observe it and which result would change your view. This protects you from gathering evidence only to defend the option you already like. Use a time limit and stop when the next piece of evidence is unlikely to change the action.

For example, if two suppliers are both affordable but only one can meet a critical deadline, delivery reliability matters more than a minor price difference. Ask for comparable recent delivery records rather than requesting a hundred-page company profile. For your choice, specify one high-value question and the cheapest credible way to answer it. Include the cost of delay in your plan.`,
      ],
    ],
    prompt: `Review the following non-sensitive claims as an evidence auditor. Label each as observation, interpretation or assumption. Ask for a source, date, denominator and limitation where relevant. Suggest one alternative explanation for each interpretation. Identify the uncertainty most likely to change my decision, but do not invent evidence. Claims: [paste your ledger].`,
    project:
      "Submit an evidence ledger with at least five claims, each classified as observation, interpretation or assumption. Add sources, dates, denominators and limitations. Choose one decision-changing uncertainty and design a small, time-boxed test, including the result that would make you revise your view.",
  },
  {
    description: "Make values, constraints and causal assumptions visible.",
    readings: [
      [
        "Distinguish ends from means",
        `A proposed solution often arrives disguised as a goal. “We need an app” is a means. “Customers need to complete this task without calling support” is an outcome. If you start with the means, you exclude simpler ways to achieve the outcome before considering them.

Ask “What would this make possible?” until you reach an outcome that matters to someone. Then ask how you would recognize progress. Avoid measurements that reward activity instead of results: launching a feature measures delivery, while reducing task failure measures usefulness. You may need both, but they answer different questions.

Create a chain for your decision: option → expected mechanism → desired outcome. Mark each arrow as an assumption that needs evidence. If you cannot explain the mechanism, the option may be a slogan rather than a plan. Your exercise is to rewrite two solution-shaped goals as outcome-shaped goals and list at least one different means for reaching each. This opens the choice without losing its purpose.`,
      ],
      [
        "Expose conflicting criteria",
        `Good options often trade one valuable thing for another. A faster service may cost more. A flexible arrangement may create uncertainty. Write the criteria before evaluating options, or you may unconsciously choose criteria that make your favorite option win.

Use three categories: non-negotiable constraints, important preferences and nice-to-haves. Constraints eliminate options; preferences compare feasible options. Limit important preferences to a small set you can explain. Define each criterion in observable terms and record whose interests it represents. “Quality” is too broad unless you specify reliability, accuracy or another relevant attribute.

Now identify a conflict. If you value both low cost and rapid delivery, say which situations justify spending more for speed. You do not need false numerical precision. A clear sentence about priorities can be more honest than arbitrary weights in a spreadsheet. For your decision, write one trade-off you are prepared to accept and one you are not. Ask affected people whether the consequences are represented fairly.`,
      ],
      [
        "Separate the knot into smaller decisions",
        `When a choice feels impossible, it may contain several choices with different owners or timelines. “Should we expand?” could include whether demand exists, which market to enter, what commitment to make and how to fund it. You can often learn about demand before deciding the final commitment.

Sketch the dependencies. Which decision must happen first? Which can wait? Which can be tested without resolving everything else? Keep the links explicit so decomposing the problem does not make you overlook an important interaction. A small pilot may reduce uncertainty, but it may also consume staff time needed elsewhere.

Choose a next decision that buys information or removes a genuine blocker. State what it does not authorize. For example, approving customer interviews is not approving a market launch. In your decision brief, list three sub-decisions and draw a simple order. Then choose the earliest meaningful decision you can own. This converts an overwhelming knot into a sequence of deliberate commitments.`,
      ],
    ],
    prompt: `Help untangle my decision. Separate desired outcomes from proposed solutions, constraints from preferences, and facts from causal assumptions. Ask whose interests are missing. Propose a dependency order for sub-decisions, explaining what each does and does not authorize. Do not choose for me. Decision brief: [paste a non-sensitive version].`,
    project:
      "Build a decision map containing an outcome statement, three to five defined criteria, confirmed constraints, one explicit trade-off and a dependency map of sub-decisions. Highlight the next choice to make and the assumptions connecting it to the desired outcome.",
  },
  {
    description:
      "Create genuinely different options before choosing between them.",
    readings: [
      [
        "Escape the first two options",
        `“Do it” and “do not do it” are rarely the complete choice set. Add options that change the scale, timing, method or sequence. You might test a smaller version, partner with someone, delay with a clear trigger or solve a narrower part of the problem. The aim is not a long list of cosmetic variations; it is a set of meaningfully different paths.

Temporarily separate generation from evaluation. When every idea is immediately criticized, people offer only safe variations on the current plan. Set a short generation window and record options without endorsement. Afterward, apply constraints and remove infeasible options with an explanation.

For your decision, write the default option and the strongest alternative already on the table. Then generate a smaller experiment, a partnership, a sequencing change and a no-action option with a review date. Ask which option would teach you the most at an acceptable cost. Keep at least one option that challenges your initial framing, even if you later reject it for a good reason.`,
      ],
      [
        "Use constraints creatively",
        `Constraints can help you discover options rather than simply rule them out. Ask how you would pursue the outcome with half the budget, one week instead of three months, or no new technology. These hypothetical limits force you to separate the essential mechanism from the expensive packaging.

Another useful question is “What would a person with a different responsibility propose?” A customer, operator, finance lead or accessibility specialist may notice a path your team overlooks. Represent those perspectives honestly; do not claim to speak for people you have not consulted. Treat imagined perspectives as prompts for inquiry, not evidence.

Choose two constraint variations and produce one option for each. Then restore the real constraints and identify useful features from those ideas. For example, a no-software scenario might reveal a manual workflow that can validate demand before development. Record the learning, not just the final option. Creative option generation is most useful when it produces testable alternatives anchored to the actual desired outcome.`,
      ],
      [
        "Include the cost of doing nothing",
        `The status quo is an option, but it is not cost-free. Describe what is likely to happen if you keep the present course over the same period used to evaluate changes. Include ongoing expense, opportunity cost and risks that may grow. Also identify benefits of continuity, such as avoiding disruption or preserving scarce attention.

A delay can be a responsible option if it has a purpose, a trigger and an owner. “Wait until we know more” is incomplete. “Run five interviews by Tuesday and reconsider if two reveal the critical blocker” is a learning plan. Without a review condition, delay becomes a decision made by inertia.

Write the no-action scenario for your choice in plain language. Compare it with alternatives using the same criteria, not harsher standards for change and gentler standards for habit. If delay is appropriate, specify what you will learn, when the choice returns and what would trigger earlier action. This makes inaction visible and accountable.`,
      ],
    ],
    prompt: `Generate six meaningfully different options for the outcome below: a small experiment, a partnership, a sequencing change, a low-cost approach, a bold approach and purposeful delay. Respect the confirmed constraints. For each, explain its mechanism and one uncertainty. Label speculation; do not invent market facts. Outcome and constraints: [insert].`,
    project:
      "Create an option portfolio with at least five distinct choices, including the status quo and a reversible experiment. Explain the mechanism, likely advantages, limitations and key uncertainty for each. Note which options came from reframing rather than merely changing size.",
  },
];

content.push(
  {
    description:
      "Compare feasible options without pretending the future is certain.",
    readings: [
      [
        "Compare options on the same page",
        `Once you have real alternatives, compare them against the criteria you defined earlier. Put options in rows and criteria in columns. Use short evidence-backed descriptions before assigning scores. A number without an explanation can hide disagreement rather than resolve it.

Remove options that violate confirmed non-negotiable constraints, recording the reason. For the remaining options, distinguish evidence from estimates. If you use weights, explain why the priorities deserve those weights. Avoid multiplying arbitrary scores and treating the resulting decimal as a scientific answer. The table is a tool for judgment, not a substitute for accountability.

Look for dominance: if one option is no better on any important criterion and worse on at least one, it may not need further analysis. Then look for genuine trade-offs between the remaining options. For your decision, create a comparison with three to five criteria and label every uncertain claim. Write a paragraph explaining the trade-off in terms a person outside your team could understand.`,
      ],
      [
        "Test whether the ranking is fragile",
        `An option that wins only under one narrow set of assumptions is fragile. Change the uncertain estimates and priorities within plausible ranges. Does the preferred option stay preferred? If a small change reverses the ranking, investigate the assumption rather than presenting a confident recommendation.

Use scenarios that connect causes and consequences, not random optimistic and pessimistic numbers. For example, slower demand may affect both revenue and staffing needs. Consider the relationships. Identify which option survives an adverse scenario and which has a large upside but a hard-to-absorb downside.

For your comparison, change one major assumption at a time, then consider a coherent downside scenario. Record the point where your preference changes. This threshold is useful: it tells you what to monitor and what evidence would justify a different choice. If no credible evidence could change your mind, pause and ask whether you are evaluating alternatives or defending a commitment already made.`,
      ],
      [
        "Run a practical premortem",
        `Imagine that you chose an option and the outcome disappointed you. Work backward: what could plausibly have caused the failure? Generate causes independently before discussing them, so the most confident person does not set the limits of the group's imagination.

Separate causes you can influence from those you can only monitor. For each important risk, identify an early signal, a preventive action and a response if it occurs. Do not produce an endless risk register. Focus on a few risks that are both plausible and consequential, and compare them with the risks of the alternatives.

A premortem should improve the plan or reveal a reason not to choose it. It should not merely make you anxious. Apply it to your top two options. Note where the same risk appears in both and where their vulnerabilities differ. Decide whether a small safeguard can materially improve the preferred option, or whether the risk changes the recommendation. Include the remaining uncertainty honestly in your brief.`,
      ],
    ],
    prompt: `Critique my comparison without inventing facts. Find unsupported scores, inconsistent criteria and double-counted benefits. Identify the assumption most likely to reverse the ranking. Run a premortem for the two leading options, suggesting early signals and proportionate safeguards. Preserve my responsibility for the choice. Comparison: [insert].`,
    project:
      "Submit an option comparison with defined criteria and evidence notes. Include a sensitivity check, a downside scenario and a premortem for two leading options. Recommend a direction while stating the assumption that would change your recommendation.",
  },
  {
    description:
      "Turn a recommendation into an accountable, proportionate commitment.",
    readings: [
      [
        "Write the decision record",
        `A decision record captures why a reasonable choice was made with the information available at the time. It is not a press release. Include the decision, owner, date, alternatives considered, criteria, important evidence and unresolved uncertainty. State the trade-off accepted rather than implying the chosen option has no disadvantages.

Record what the decision authorizes and what it does not. A pilot budget is not permission for a full rollout. Add the next approval or review point. When conditions change later, this boundary helps people respond without debating what the original choice supposedly meant.

Use concise language someone can inspect six months from now. Separate the decision from the prediction: “We will trial option B for four weeks” is a commitment; “We expect a 10% improvement” is an uncertain expectation. For your project, write both and add how you will measure the expectation. A good record makes learning possible whether the outcome is favorable or disappointing.`,
      ],
      [
        "Make the first action unmistakable",
        `Agreement in a meeting is not execution. Translate the decision into a first action with a named owner, a due date and an observable result. “Improve communication” is not an action. “Send the updated handoff template to the three shift leads by Tuesday” is.

Check capacity and dependencies before assigning work. A person cannot own a deadline while waiting indefinitely for someone else's input. Make the dependency explicit, along with an escalation path. Keep the initial action small enough to start while preserving the intended mechanism of the decision.

Ask each action owner to restate the commitment and flag what would prevent delivery. This is not a loyalty test; it is a way to detect mismatched expectations. For your choice, create the first three actions. Specify owner, due date, evidence of completion and dependency for each. If every action belongs to “the team,” responsibility is still ambiguous. Resolve that before announcing progress.`,
      ],
      [
        "Choose guardrails and a review trigger",
        `A commitment should include limits that protect people, time and money. Define a budget ceiling, a time box or a quality threshold appropriate to the stakes. Guardrails let the owner act within a clear mandate without seeking approval for every small adjustment.

Pair those limits with review triggers. A trigger should be observable and tied to action: if a pilot exceeds its spending limit, pause and escalate; if a critical assumption fails, reconsider the direction. Avoid triggers that can be interpreted after the fact to mean anything. Also schedule a review date so quiet failure does not persist indefinitely.

For your plan, choose one guardrail, one early warning signal and one stop-or-reconsider trigger. Write who receives the signal and who can authorize the response. Remember that a reversible decision is useful only if you preserve the ability to reverse it. Keep exit costs and obligations visible when you describe a choice as an experiment.`,
      ],
    ],
    prompt: `Turn my recommendation into a draft decision record and action plan. Keep commitments separate from predictions. Ask about missing owners, dates and dependencies. Propose proportionate guardrails and explicit review triggers, labeling them as suggestions for my approval. Do not imply approval has happened. Recommendation: [insert].`,
    project:
      "Submit a decision record, three owned first actions and a review plan. Specify the mandate, accepted trade-off, budget or time guardrail, early warning signal, stop trigger and person responsible for reconsidering the choice.",
  },
  {
    description:
      "Evaluate the process fairly and turn outcomes into usable learning.",
    readings: [
      [
        "Judge the process separately from the outcome",
        `A good decision can produce a poor outcome because the world is uncertain. A weak process can be rewarded by luck. If you judge only the outcome, you may repeat bad habits after success and abandon good habits after disappointment.

Review two things separately. First, did you frame the choice clearly, use relevant evidence, consider alternatives and respect the mandate? Second, what happened, and how did it compare with your expectations? Use the original decision record so you do not rewrite your earlier beliefs in light of the result.

Identify information that was reasonably available at the time versus information revealed later. This is not an excuse to ignore mistakes. It distinguishes avoidable process failures from uncertainty you consciously accepted. For your decision, write one process strength, one process weakness and one surprising result. Choose a specific adjustment for next time instead of a vague promise to “be more careful.”`,
      ],
      [
        "Measure learning without moving the goalposts",
        `Before a trial begins, define what you expect to learn and how you will evaluate it. Afterward, use that definition before exploring unexpected observations. Changing the success measure to match the result can make every experiment look successful while teaching very little.

Unexpected outcomes still matter. Record them as new findings rather than pretending they were the original objective. Consider measurement quality: did people actually use the new workflow, was the period representative, and did another change happen at the same time? A simple before-and-after comparison does not automatically prove causation.

Write the result alongside the prediction, the method and the limitations. Then state your next action: continue, modify, stop or investigate. Each should follow from the evidence and the stakes. For your project, identify what remains uncertain after the review. Closing a loop does not mean claiming complete knowledge; it means using what you learned to make the next commitment more deliberate.`,
      ],
      [
        "Build a reusable learning habit",
        `A lesson becomes useful when it changes a future behavior. “Stakeholders disagreed” is an observation. “Before the next supplier decision, confirm the procurement mandate with the budget owner” is a repeatable practice. Convert your review into one or two concrete habits.

Keep a lightweight decision journal with the decision, key assumption, expected result and review date. Do not make documentation so elaborate that nobody uses it. Periodically look for patterns: underestimated delivery time, untested customer assumptions or unclear ownership. Focus on repeated mechanisms rather than collecting stories of individual blame.

Share lessons at the appropriate level of privacy. Remove names and confidential commercial information when the learning does not require them. Invite people affected by the choice to challenge your interpretation. Your exercise is to write a short “next time” rule and a place where it will be used. Give it an owner and review it after another decision to see whether the habit actually helped.`,
      ],
    ],
    prompt: `Facilitate a fair review of this decision. Separate process quality from outcome, avoid hindsight certainty and identify information available then versus learned later. Compare the original prediction with results and limitations. Suggest two specific next-time practices. Do not blame people or claim causation without evidence. Record and results: [insert].`,
    project:
      "Submit a decision review using your original prediction and actual or explicitly simulated results. Separate process and outcome, discuss measurement limitations, explain your next action and write two concrete practices to carry into another decision. Label simulated evidence clearly.",
  },
  {
    description:
      "Use AI to challenge and organize thinking while preserving human accountability.",
    readings: [
      [
        "Give AI a role, not authority",
        `An AI assistant can organize a brief, ask questions and suggest alternatives. It does not own your constraints, experience the consequences or verify every factual claim it produces. Define its role narrowly: framing coach, evidence auditor, option generator or critic. Keep the final choice with an accountable human.

A useful prompt includes the task, context, constraints, output format and uncertainty rules. Ask the assistant to separate supplied facts from inferences and to state what it cannot know. When it cites a source, verify that source yourself before relying on the claim. Fluency is not evidence.

For your decision, choose one thinking task that benefits from challenge rather than automatic judgment. Give the assistant a redacted brief and request questions before recommendations. After the response, mark which parts came from your evidence and which are new suggestions. This small distinction prevents a plausible completion from silently becoming a fact in your decision record.`,
      ],
      [
        "Protect information before prompting",
        `Do not paste personal data, customer records, credentials or confidential plans into an AI service simply because it is convenient. Check the approved tools and data policy for your organization. If you do not know whether a service is appropriate, stop and ask the responsible person.

Redaction requires more than removing names. A combination of location, job title and a rare incident can identify someone. Replace unnecessary detail with neutral categories, remove exact financial amounts when ranges suffice and keep secrets out entirely. Preserve only the context needed for the thinking task.

Create a safe version of your decision brief. List what you removed and why. Then check whether the remaining information still reveals an identity or commercially sensitive strategy. Use a fictional low-risk example if you cannot safely share the real one. The course's prompts are copyable thinking aids; this demonstration does not send your project responses to an AI model automatically.`,
      ],
      [
        "Build an AI-assisted decision workflow",
        `Use AI at explicit checkpoints rather than as an unexamined stream of advice. Start with a human-written frame. Ask an assistant to challenge ambiguity. Gather and verify evidence outside the model. Generate alternatives, compare them using human-approved criteria and request a critique of the comparison. The accountable owner then chooses and records the decision.

Keep a short provenance note: what the assistant helped with, which factual claims were verified, and which recommendations you rejected. This is especially useful when an AI response influenced an important assumption. Do not attribute consensus to a model or present generated text as stakeholder agreement.

Design your own workflow with a stop rule. If the assistant introduces unsupported facts, asks for sensitive data or pushes beyond its assigned role, revise the prompt or stop. Finish by reviewing the decision through the same human process you would use without AI. Better tooling should make reasoning more inspectable, not make responsibility disappear behind a polished answer.`,
      ],
    ],
    prompt: `Act as my bounded decision-workflow assistant. First ask what data I may share and which facts I have verified. Then guide me through framing, evidence, options, comparison, commitment and review. At every stage, label assumptions and offer a challenge question. Do not invent sources, claim stakeholder approval or make the final choice. Start with this redacted brief: [insert].`,
    project:
      "Design a six-stage AI-assisted decision workflow. For each stage, state the human owner, the assistant's permitted role, inputs, output and verification step. Include your redaction rules, a stop rule, provenance notes and the final human approval boundary. Submit a safe fictional example rather than confidential data.",
  }
);

export function buildDemoDocument(): CourseDocument {
  const modules: CourseModule[] = content.map((item, index) => {
    const prefix = `m${index + 1}`;
    const readings: Lesson[] = item.readings.map(
      ([title, prose], lessonIndex) => ({
        id: `${prefix}-reading-${lessonIndex + 1}`,
        title,
        kind: "reading",
        minutes: 6,
        description: "Read, pause and apply the idea to a decision you own.",
        content: prose,
        completionRule: "manual",
      })
    );
    return {
      id: `module-${index + 1}`,
      title: moduleTitles[index],
      description: item.description,
      lessons: [
        ...readings,
        {
          id: `${prefix}-prompt`,
          title: "A prompt to challenge your thinking",
          kind: "prompt",
          minutes: 5,
          description:
            "Copy this original prompt into an approved AI tool, or use the questions yourself.",
          content: `Use this prompt as a thinking aid, not as a source of verified facts. Replace the bracketed context with a redacted version of your situation. Review the output for unsupported assumptions. You can also answer the questions in your journal without using an AI service. Nothing is sent to an AI model by this demonstration.\n\n${item.prompt}`,
          prompt: item.prompt,
          completionRule: "manual",
        },
        {
          id: `${prefix}-project`,
          title: "Put it into practice",
          kind: "project",
          minutes: 20,
          description:
            "Create a private response, submit it and return for teacher feedback.",
          content: `${item.project}\n\nBefore submitting, check that the work explains your reasoning, identifies uncertainty and names a next action. Draft responses stay private to you. Submitted work is visible to the course owner and administrators for review. This is original demonstration instruction, not a transcript of the source course.`,
          completionRule: "submission",
        },
      ],
    };
  });
  return {
    title: "Data Decision-Making",
    subtitle: "Make your next decision a better one.",
    description:
      "An original demonstration course in clear framing, careful evidence, thoughtful options and accountable action. The eight module names match the supplied UI walkthrough; all lesson prose, activities, prompts and workbooks were written for this demo. The source teaching videos, audio and complete scripts were not supplied. No missing media is represented as available.",
    instructor: "",
    level: "All levels",
    estimatedHours: 6,
    demo: true,
    modules,
    resources: [],
  };
}
