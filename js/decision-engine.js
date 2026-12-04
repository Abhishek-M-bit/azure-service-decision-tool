/**
 * decision-engine.js
 * 
 * Recommendation engine for the Azure Service Decision Tool.
 * Defines the question bank and scoring algorithm for Azure Load Balancer,
 * Azure Application Gateway, and Azure Traffic Manager.
 */

/**
 * QUESTIONS constant
 * 
 * Array of question objects covering seven requirement dimensions:
 * - OSI Layer
 * - Protocol Type
 * - Geographic Distribution
 * - SSL Offloading
 * - URL-Based Routing
 * - WAF/Security
 * - Traffic Routing Method
 * 
 * Each question has:
 * - id: Unique identifier (e.g., "q1")
 * - dimension: Requirement dimension label
 * - text: Full question text shown to the user
 * - answers: Array of 2-6 possible answers
 * 
 * Each answer has:
 * - text: Answer label shown to the user
 * - scores: Points awarded per service for this choice
 *   - loadBalancer: Score delta for Azure Load Balancer
 *   - applicationGateway: Score delta for Azure Application Gateway
 *   - trafficManager: Score delta for Azure Traffic Manager
 * 
 * Scoring guidelines:
 * - 3: Strong signal for this service
 * - 2: Moderate signal for this service
 * - 1: Weak signal for this service
 * - 0: No evidence for this service
 */
const QUESTIONS = [
  {
    id: "q1",
    dimension: "OSI Layer",
    text: "At which network layer do you primarily need load balancing?",
    answers: [
      {
        text: "Layer 4 (TCP/UDP transport layer)",
        scores: { loadBalancer: 3, applicationGateway: 0, trafficManager: 1 }
      },
      {
        text: "Layer 7 (HTTP/HTTPS application layer)",
        scores: { loadBalancer: 0, applicationGateway: 3, trafficManager: 1 }
      },
      {
        text: "DNS-based routing across regions",
        scores: { loadBalancer: 0, applicationGateway: 0, trafficManager: 3 }
      }
    ]
  },
  {
    id: "q2",
    dimension: "Protocol Type",
    text: "Which protocols do you need to support?",
    answers: [
      {
        text: "TCP and/or UDP",
        scores: { loadBalancer: 3, applicationGateway: 0, trafficManager: 1 }
      },
      {
        text: "HTTP and/or HTTPS",
        scores: { loadBalancer: 0, applicationGateway: 3, trafficManager: 1 }
      },
      {
        text: "WebSocket",
        scores: { loadBalancer: 1, applicationGateway: 2, trafficManager: 0 }
      },
      {
        text: "Any protocol (DNS-based routing)",
        scores: { loadBalancer: 0, applicationGateway: 0, trafficManager: 3 }
      }
    ]
  },
  {
    id: "q3",
    dimension: "Geographic Distribution",
    text: "What is the geographic distribution requirement for your application?",
    answers: [
      {
        text: "Single region (within one Azure region)",
        scores: { loadBalancer: 2, applicationGateway: 2, trafficManager: 0 }
      },
      {
        text: "Multiple regions (global distribution)",
        scores: { loadBalancer: 0, applicationGateway: 0, trafficManager: 3 }
      },
      {
        text: "Single region with zone redundancy",
        scores: { loadBalancer: 2, applicationGateway: 2, trafficManager: 0 }
      }
    ]
  },
  {
    id: "q4",
    dimension: "SSL Offloading",
    text: "Do you need SSL/TLS termination and offloading?",
    answers: [
      {
        text: "Yes, I need SSL offloading at the load balancer",
        scores: { loadBalancer: 0, applicationGateway: 3, trafficManager: 0 }
      },
      {
        text: "No, SSL can be handled at the backend",
        scores: { loadBalancer: 2, applicationGateway: 1, trafficManager: 2 }
      }
    ]
  },
  {
    id: "q5",
    dimension: "URL-Based Routing",
    text: "Do you need URL-based routing or path-based routing?",
    answers: [
      {
        text: "Yes, I need to route based on URL paths or hostnames",
        scores: { loadBalancer: 0, applicationGateway: 3, trafficManager: 0 }
      },
      {
        text: "No, simple load distribution is sufficient",
        scores: { loadBalancer: 3, applicationGateway: 1, trafficManager: 2 }
      }
    ]
  },
  {
    id: "q6",
    dimension: "WAF/Security",
    text: "Do you need Web Application Firewall (WAF) capabilities?",
    answers: [
      {
        text: "Yes, I need WAF protection for my web application",
        scores: { loadBalancer: 0, applicationGateway: 3, trafficManager: 0 }
      },
      {
        text: "No, WAF is not required or will be handled separately",
        scores: { loadBalancer: 2, applicationGateway: 1, trafficManager: 2 }
      },
      {
        text: "I need DDoS protection only",
        scores: { loadBalancer: 2, applicationGateway: 1, trafficManager: 1 }
      }
    ]
  },
  {
    id: "q7",
    dimension: "Traffic Routing Method",
    text: "What traffic routing method do you prefer?",
    answers: [
      {
        text: "Performance-based (route to closest endpoint)",
        scores: { loadBalancer: 0, applicationGateway: 0, trafficManager: 3 }
      },
      {
        text: "Weighted distribution (control traffic percentage)",
        scores: { loadBalancer: 1, applicationGateway: 1, trafficManager: 3 }
      },
      {
        text: "Priority/failover routing (primary + backup)",
        scores: { loadBalancer: 1, applicationGateway: 1, trafficManager: 3 }
      },
      {
        text: "Round-robin or hash-based distribution",
        scores: { loadBalancer: 3, applicationGateway: 2, trafficManager: 1 }
      },
      {
        text: "Geographic routing (route based on user location)",
        scores: { loadBalancer: 0, applicationGateway: 0, trafficManager: 3 }
      }
    ]
  }
];

/**
 * Service display names and descriptions
 */
const SERVICE_DISPLAY_NAMES = {
  loadBalancer: "Azure Load Balancer",
  applicationGateway: "Azure Application Gateway",
  trafficManager: "Azure Traffic Manager"
};

const SERVICE_DESCRIPTIONS = {
  loadBalancer: "Azure Load Balancer is a Layer 4 (TCP, UDP) load balancer that provides high availability and low latency for all TCP and UDP applications. It distributes incoming traffic among healthy service instances in cloud services or virtual machines.",
  applicationGateway: "Azure Application Gateway is a Layer 7 (HTTP/HTTPS) load balancer with advanced routing capabilities, SSL/TLS termination, Web Application Firewall (WAF), and URL-based routing. It is ideal for web applications requiring advanced traffic management.",
  trafficManager: "Azure Traffic Manager is a DNS-based traffic load balancer that enables you to distribute traffic optimally to services across global Azure regions. It provides high availability and responsiveness through multiple routing methods including performance, weighted, priority, and geographic routing."
};

/**
 * Service order for alphabetical tie-breaking
 * Application Gateway < Load Balancer < Traffic Manager
 */
const SERVICE_ORDER = ["applicationGateway", "loadBalancer", "trafficManager"];

/**
 * Build reasons list by analyzing which answers contributed most to the winning service
 * 
 * @param {string} winner - The winning service key (e.g., "applicationGateway")
 * @param {Array<number|null>} answers - Array of selected answer indices
 * @returns {Array<string>} Array of at least 2 human-readable reason strings
 */
function buildReasons(winner, answers) {
  const contributions = [];

  // Scan all answers and collect those that contributed to the winning service
  for (let i = 0; i < QUESTIONS.length; i++) {
    if (answers[i] !== null) {
      const question = QUESTIONS[i];
      const answerObj = question.answers[answers[i]];
      const delta = answerObj.scores[winner];

      // Only include answers that positively contributed to this service
      if (delta > 0) {
        contributions.push({
          questionText: question.text,
          answerText: answerObj.text,
          delta: delta
        });
      }
    }
  }

  // Sort by score delta (descending) to prioritize the strongest signals
  contributions.sort((a, b) => b.delta - a.delta);

  // Take top 3 contributions (minimum 2 required by requirements)
  const topCount = Math.max(2, Math.min(3, contributions.length));
  const topContributions = contributions.slice(0, topCount);

  // Format each contribution as a human-readable reason string
  const reasons = topContributions.map(c =>
    `You selected "${c.answerText}" for "${c.questionText}", which strongly favors ${SERVICE_DISPLAY_NAMES[winner]}.`
  );

  return reasons;
}

/**
 * Evaluate user answers and produce a recommendation
 * 
 * Algorithm:
 * 1. Check for incomplete answers - return null if any are missing
 * 2. Accumulate scores for each service based on selected answers
 * 3. Determine winner (highest score with alphabetical tie-breaking)
 * 4. Build justification reasons
 * 5. Return Recommendation object
 * 
 * @param {Array<number|null>} answers - Array of selected answer indices (one per question)
 * @returns {Object|null} Recommendation object or null if answers are incomplete
 * 
 * Recommendation object:
 * {
 *   service: string,       // Name of the recommended service
 *   description: string,   // 1-3 sentence description of the service
 *   reasons: string[],     // At least 2 justification strings
 *   scores: {              // Final scores for all three services
 *     loadBalancer: number,
 *     applicationGateway: number,
 *     trafficManager: number
 *   }
 * }
 */
function evaluate(answers) {
  // Step 1: Validate completeness - return null if any answer is missing
  if (!answers || answers.length !== QUESTIONS.length) {
    return null;
  }

  for (let i = 0; i < answers.length; i++) {
    if (answers[i] === null || answers[i] === undefined) {
      return null;
    }
  }

  // Step 2: Initialize cumulative scores
  const scores = {
    loadBalancer: 0,
    applicationGateway: 0,
    trafficManager: 0
  };

  // Step 3: Accumulate per-answer score deltas
  for (let i = 0; i < QUESTIONS.length; i++) {
    const selectedAnswer = QUESTIONS[i].answers[answers[i]];
    scores.loadBalancer += selectedAnswer.scores.loadBalancer;
    scores.applicationGateway += selectedAnswer.scores.applicationGateway;
    scores.trafficManager += selectedAnswer.scores.trafficManager;
  }

  // Step 4: Determine winner
  // Find the highest score value with alphabetical tie-breaking
  let winner = SERVICE_ORDER[0]; // Start with Application Gateway (first alphabetically)

  for (let i = 1; i < SERVICE_ORDER.length; i++) {
    const service = SERVICE_ORDER[i];
    // Only replace winner if score is strictly greater (ensures alphabetical tie-breaking)
    if (scores[service] > scores[winner]) {
      winner = service;
    }
  }

  // Step 5: Build reasons list
  const reasons = buildReasons(winner, answers);

  // Step 6: Return Recommendation object
  return {
    service: SERVICE_DISPLAY_NAMES[winner],
    description: SERVICE_DESCRIPTIONS[winner],
    reasons: reasons,
    scores: scores
  };
}
