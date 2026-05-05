import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.attemptAnswer.deleteMany();
  await prisma.quizAttempt.deleteMany();
  await prisma.questionOption.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.libraryResource.deleteMany();
  await prisma.course.deleteMany();

  await prisma.course.createMany({
    data: [
      {
        slug: "cognitive-psychology-101",
        name: "Cognitive Psychology 101",
        tagline: "Memory systems, conditioning, and adult learning",
        description:
          "Explore foundational cognitive models—from Baddeley–Hitch working memory to conditioning and neuroplasticity—with applied quizzes aligned to your midterm objectives.",
        outcomes: [
          "Compare models of working memory and long-term encoding.",
          "Interpret classical conditioning terminology in novel scenarios.",
          "Evaluate neuroplasticity claims using evidence-based criteria.",
        ],
        orderIndex: 0,
      },
      {
        slug: "advanced-architecture-seminar",
        name: "Advanced Architecture Seminar",
        tagline: "Modernism, structure, and spatial clarity",
        description:
          "Study canonical principles including pilotis, free façades, and structural rationalism through concise assessments tied to studio discourse.",
        outcomes: [
          "Relate Le Corbusier’s Five Points to structural and façade logic.",
          "Differentiate decorative versus structural expression.",
          "Explain how frame systems enable open plans.",
        ],
        orderIndex: 1,
      },
      {
        slug: "introduction-to-statistics",
        name: "Introduction to Statistics",
        tagline: "Probability foundations for quantitative reasoning",
        description:
          "Build fluency with discrete probability, core distributions, and normal-model intuition—perfect preparation for probability-focused assessments.",
        outcomes: [
          "Compute probabilities for discrete experiments.",
          "Identify appropriate distribution families for scenarios.",
          "Interpret parameters of the normal model.",
        ],
        orderIndex: 2,
      },
    ],
  });

  await prisma.libraryResource.createMany({
    data: [
      {
        title: "Working Memory Cheat Sheet",
        kind: "Study Guide",
        summary:
          "One-page overview of the phonological loop, visuospatial sketchpad, episodic buffer, and central executive.",
        durationMinutes: 12,
        courseName: "Cognitive Psychology 101",
        tags: ["memory", "Baddeley", "exam prep"],
        orderIndex: 0,
      },
      {
        title: "Classical vs Operant Conditioning",
        kind: "Reading",
        summary:
          "Contrasts extinction, spontaneous recovery, and reinforcement schedules with applied examples.",
        durationMinutes: 25,
        courseName: "Cognitive Psychology 101",
        tags: ["conditioning", "learning"],
        orderIndex: 1,
      },
      {
        title: "Flashcards: Neuroplasticity Keywords",
        kind: "Flashcards",
        summary:
          "Drill core vocabulary—synaptic pruning, critical periods, experience-dependent plasticity.",
        durationMinutes: 10,
        courseName: "Cognitive Psychology 101",
        tags: ["flashcards", "neuroscience"],
        orderIndex: 2,
      },
      {
        title: "Five Points Navigator",
        kind: "Study Guide",
        summary:
          "Diagram pilotis, free plan, free façade, ribbon window, and roof garden with quick checks.",
        durationMinutes: 15,
        courseName: "Advanced Architecture Seminar",
        tags: ["Le Corbusier", "modernism"],
        orderIndex: 3,
      },
      {
        title: "Structural Frames & Open Plans",
        kind: "Video",
        summary:
          "Short walkthrough of how beam–column grids replace bearing walls in contemporary frames.",
        durationMinutes: 18,
        courseName: "Advanced Architecture Seminar",
        tags: ["structure", "spatial planning"],
        orderIndex: 4,
      },
      {
        title: "Probability Patterns Playbook",
        kind: "Study Guide",
        summary:
          "Decision tree for choosing binomial vs Poisson vs normal approximations.",
        durationMinutes: 14,
        courseName: "Introduction to Statistics",
        tags: ["probability", "distributions"],
        orderIndex: 5,
      },
      {
        title: "Distribution Zoo Poster",
        kind: "Reading",
        summary:
          "Visual reference for shapes, supports, and canonical parameters of common families.",
        durationMinutes: 20,
        courseName: "Introduction to Statistics",
        tags: ["reference", "visual"],
        orderIndex: 6,
      },
      {
        title: "Exam Whisperer: Timed Practice Habits",
        kind: "Guide",
        summary:
          "Cross-cutting strategies for navigators, confidence ratings, and flagging—works with any ScholarMind quiz.",
        durationMinutes: 8,
        courseName: null,
        tags: ["study skills", "HCI"],
        orderIndex: 7,
      },
    ],
  });

  const cogPsych = await prisma.quiz.create({
    data: {
      title: "Midterm Assessment",
      courseName: "Cognitive Psychology 101",
      moduleSummary:
        "Chapter 4: Memory Encoding and Retrieval. Covers working memory, classical conditioning, and neuroplasticity.",
      estimatedMinutes: 45,
      difficulty: "Medium",
      questions: {
        create: [
          {
            orderIndex: 1,
            text: `Which of the following best describes the "working memory" model proposed by Baddeley and Hitch?`,
            hint: "Consider the central executive and its slave systems.",
            explanation:
              "Baddeley and Hitch's model includes a central executive coordinating the phonological loop, visuospatial sketchpad, and later the episodic buffer.",
            options: {
              create: [
                {
                  label: "A",
                  text: "It consists solely of a passive short-term store with no executive control.",
                  isCorrect: false,
                },
                {
                  label: "B",
                  text: "It replaces short-term memory entirely with sensory registers.",
                  isCorrect: false,
                },
                {
                  label: "C",
                  text: "It consists of a central executive and multiple slave systems (phonological loop, visuospatial sketchpad).",
                  isCorrect: true,
                },
                {
                  label: "D",
                  text: "It describes long-term consolidation without any temporary buffers.",
                  isCorrect: false,
                },
              ],
            },
          },
          {
            orderIndex: 2,
            text: `What are the core components of the Working Memory model proposed by Baddeley and Hitch?`,
            explanation:
              "The full model adds the episodic buffer to integrate information across subsystems.",
            options: {
              create: [
                {
                  label: "A",
                  text: "Central Executive, Phonological Loop, and Visuo-spatial Sketchpad.",
                  isCorrect: false,
                },
                {
                  label: "B",
                  text: "Sensory Buffer, Short-term Store, and Long-term Store.",
                  isCorrect: false,
                },
                {
                  label: "C",
                  text: "Central Executive, Phonological Loop, Visuo-spatial Sketchpad, and Episodic Buffer.",
                  isCorrect: true,
                },
                {
                  label: "D",
                  text: "Declarative Memory, Procedural Memory, and Emotional Buffer.",
                  isCorrect: false,
                },
              ],
            },
          },
          {
            orderIndex: 3,
            text: `In the context of classical conditioning, what is "spontaneous recovery"?`,
            explanation:
              "Spontaneous recovery refers specifically to the reappearance of an extinguished conditioned response after a rest period, without further training.",
            options: {
              create: [
                {
                  label: "A",
                  text: "The permanent re-establishment of a conditioned response after re-training.",
                  isCorrect: false,
                },
                {
                  label: "B",
                  text: "The sudden reappearance of an extinguished conditioned response after a rest period.",
                  isCorrect: true,
                },
                {
                  label: "C",
                  text: "The gradual weakening of the conditioned response during extinction trials.",
                  isCorrect: false,
                },
                {
                  label: "D",
                  text: "The replacement of one conditioned stimulus with another.",
                  isCorrect: false,
                },
              ],
            },
          },
          {
            orderIndex: 4,
            text: `Which of the following best describes the concept of neuroplasticity in the context of adult learning?`,
            explanation:
              "Neuroplasticity is the brain's ongoing capacity to reorganize by forming new connections in response to experience.",
            options: {
              create: [
                {
                  label: "A",
                  text: "The brain's ability to reorganize itself by forming new neural connections throughout life in response to learning or experience.",
                  isCorrect: true,
                },
                {
                  label: "B",
                  text: "The process by which neurons are permanently lost during early adulthood, making new skill acquisition increasingly difficult.",
                  isCorrect: false,
                },
                {
                  label: "C",
                  text: "The rigidification of synapses that occurs once a language is fully mastered, preventing interference from other languages.",
                  isCorrect: false,
                },
                {
                  label: "D",
                  text: "A developmental phase strictly limited to the first five years of life where the majority of synaptic pruning occurs.",
                  isCorrect: false,
                },
              ],
            },
          },
          {
            orderIndex: 5,
            text: `Which statement best contrasts episodic and semantic memory?`,
            explanation:
              "Episodic memory stores personally experienced events with temporal context; semantic memory stores facts and concepts.",
            options: {
              create: [
                {
                  label: "A",
                  text: "Episodic memory stores facts; semantic memory stores motor skills.",
                  isCorrect: false,
                },
                {
                  label: "B",
                  text: "Episodic memory concerns personally experienced events; semantic memory concerns general knowledge.",
                  isCorrect: true,
                },
                {
                  label: "C",
                  text: "They are synonymous terms from different theoretical frameworks.",
                  isCorrect: false,
                },
                {
                  label: "D",
                  text: "Semantic memory is always unconscious; episodic memory is always conscious.",
                  isCorrect: false,
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.quiz.create({
    data: {
      title: "Midterm Assessment",
      courseName: "Advanced Architecture Seminar",
      moduleSummary:
        "Evaluate modern structural principles and spatial organization. Consider facade design and pilotis.",
      estimatedMinutes: 60,
      difficulty: "Hard",
      questions: {
        create: [
          {
            orderIndex: 1,
            text: `Which of the following architectural principles is most directly associated with Le Corbusier's "Five Points of Architecture"?`,
            hint: "Consider the impact of modern structural engineering on spatial organization and facade design.",
            explanation:
              "Pilotis lift the structure, freeing the facade from load-bearing constraints — a hallmark of the Five Points.",
            options: {
              create: [
                {
                  label: "A",
                  text: "The prominent use of decorative, non-load-bearing elements to express structural forces.",
                  isCorrect: false,
                },
                {
                  label: "B",
                  text: "The separation of the structural column grid (pilotis) from the exterior wall, allowing for a free facade.",
                  isCorrect: true,
                },
                {
                  label: "C",
                  text: "The requirement for strict symmetry in the floor plan to ensure structural stability.",
                  isCorrect: false,
                },
                {
                  label: "D",
                  text: "The integration of interior courtyards as the primary source of natural light for deep floor plates.",
                  isCorrect: false,
                },
              ],
            },
          },
          {
            orderIndex: 2,
            text: `What does "form follows function" most strongly emphasize in modernist design?`,
            explanation:
              "Sullivan's principle ties outward expression to programmatic and structural purpose.",
            options: {
              create: [
                {
                  label: "A",
                  text: "Ornamental priority over structural clarity.",
                  isCorrect: false,
                },
                {
                  label: "B",
                  text: "That architectural expression should derive from purpose and use.",
                  isCorrect: true,
                },
                {
                  label: "C",
                  text: "That facade rhythm must mirror classical orders.",
                  isCorrect: false,
                },
                {
                  label: "D",
                  text: "That identical forms must be repeated regardless of program.",
                  isCorrect: false,
                },
              ],
            },
          },
          {
            orderIndex: 3,
            text: `Which factor most enables open floor plans in modern steel or reinforced concrete frames?`,
            explanation:
              "Continuous frames transfer loads through columns and cores, reducing reliance on interior bearing walls.",
            options: {
              create: [
                {
                  label: "A",
                  text: "Thicker masonry perimeter walls.",
                  isCorrect: false,
                },
                {
                  label: "B",
                  text: "Horizontal structural systems that carry loads to vertical members without interior load-bearing partitions.",
                  isCorrect: true,
                },
                {
                  label: "C",
                  text: "Elimination of all lateral bracing.",
                  isCorrect: false,
                },
                {
                  label: "D",
                  text: "Exclusive use of tensile cable nets for gravity loads.",
                  isCorrect: false,
                },
              ],
            },
          },
        ],
      },
    },
  });

  await prisma.quiz.create({
    data: {
      title: "Probability Distributions",
      courseName: "Introduction to Statistics",
      moduleSummary: "Midterm Assessment preparation quiz covering discrete and continuous distributions.",
      estimatedMinutes: 30,
      difficulty: "Easy",
      questions: {
        create: [
          {
            orderIndex: 1,
            text: `For a fair six-sided die, what is the probability of rolling an even number?`,
            explanation: "Even outcomes are {2,4,6}: three of six equally likely outcomes.",
            options: {
              create: [
                { label: "A", text: "1/6", isCorrect: false },
                { label: "B", text: "1/3", isCorrect: false },
                { label: "C", text: "1/2", isCorrect: true },
                { label: "D", text: "2/3", isCorrect: false },
              ],
            },
          },
          {
            orderIndex: 2,
            text: `Which distribution models the number of successes in a fixed number of independent Bernoulli trials?`,
            explanation: "The binomial distribution counts successes with constant probability per trial.",
            options: {
              create: [
                { label: "A", text: "Normal", isCorrect: false },
                { label: "B", text: "Poisson", isCorrect: false },
                { label: "C", text: "Binomial", isCorrect: true },
                { label: "D", text: "Exponential", isCorrect: false },
              ],
            },
          },
          {
            orderIndex: 3,
            text: `The mean of a standard normal distribution is:`,
            explanation: "By definition, the standard normal has mean 0 and variance 1.",
            options: {
              create: [
                { label: "A", text: "0", isCorrect: true },
                { label: "B", text: "1", isCorrect: false },
                { label: "C", text: "0.5", isCorrect: false },
                { label: "D", text: "Undefined", isCorrect: false },
              ],
            },
          },
        ],
      },
    },
  });

  console.log("Seed complete. Cognitive quiz id:", cogPsych.id);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
