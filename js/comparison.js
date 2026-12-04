/**
 * comparison.js
 *
 * Defines the COMPARISON_DATA array and USE_CASES array for the Azure Service
 * Decision Tool. Also provides render functions to inject comparison table and
 * use case cards into the DOM.
 *
 * Data models:
 *   ComparisonRow  - one row of the comparison table (dimension + three service cells)
 *   CellValue      - { support: SupportLevel, text: string }
 *   SupportLevel   - "supported" | "not-supported" | "partial"
 *   UseCase        - { service, industry, scenario (>=50 chars), explanation (>=100 chars) }
 */

// ---------------------------------------------------------------------------
// COMPARISON_DATA
// Each entry represents one feature dimension row in the comparison table.
// The `support` field drives CSS colour-coding; `text` is the visible label.
// ---------------------------------------------------------------------------

/**
 * @typedef {"supported" | "not-supported" | "partial"} SupportLevel
 *
 * @typedef {Object} CellValue
 * @property {SupportLevel} support - Used for CSS colour-coding
 * @property {string}       text    - Display text shown in the table cell
 *
 * @typedef {Object} ComparisonRow
 * @property {string}    dimension           - Feature dimension name (row header)
 * @property {CellValue} loadBalancer        - Cell value for Azure Load Balancer
 * @property {CellValue} applicationGateway  - Cell value for Azure Application Gateway
 * @property {CellValue} trafficManager      - Cell value for Azure Traffic Manager
 */

const COMPARISON_DATA = [
  // 1. OSI Layer
  {
    dimension: "OSI Layer",
    loadBalancer: {
      support: "supported",
      text: "Layer 4 (Transport)"
    },
    applicationGateway: {
      support: "supported",
      text: "Layer 7 (Application)"
    },
    trafficManager: {
      support: "partial",
      text: "DNS-based (conceptually Layer 7)"
    }
  },

  // 2. Protocol
  {
    dimension: "Protocol",
    loadBalancer: {
      support: "supported",
      text: "TCP, UDP"
    },
    applicationGateway: {
      support: "supported",
      text: "HTTP, HTTPS, WebSocket"
    },
    trafficManager: {
      support: "partial",
      text: "Any protocol (DNS-based, protocol-agnostic)"
    }
  },

  // 3. Geographic Distribution
  {
    dimension: "Geographic Distribution",
    loadBalancer: {
      support: "not-supported",
      text: "Regional only"
    },
    applicationGateway: {
      support: "not-supported",
      text: "Regional only"
    },
    trafficManager: {
      support: "supported",
      text: "Global, multi-region routing"
    }
  },

  // 4. SSL Offloading
  {
    dimension: "SSL Offloading",
    loadBalancer: {
      support: "not-supported",
      text: "Not supported"
    },
    applicationGateway: {
      support: "supported",
      text: "Full SSL/TLS termination and re-encryption"
    },
    trafficManager: {
      support: "not-supported",
      text: "Not supported (DNS only)"
    }
  },

  // 5. URL-Based Routing
  {
    dimension: "URL Routing",
    loadBalancer: {
      support: "not-supported",
      text: "Not supported"
    },
    applicationGateway: {
      support: "supported",
      text: "Path-based and host-based routing"
    },
    trafficManager: {
      support: "not-supported",
      text: "Not supported (DNS only)"
    }
  },

  // 6. Health Probes
  {
    dimension: "Health Probes",
    loadBalancer: {
      support: "supported",
      text: "TCP and HTTP probes"
    },
    applicationGateway: {
      support: "supported",
      text: "HTTP/HTTPS health probes with custom paths"
    },
    trafficManager: {
      support: "supported",
      text: "HTTP, HTTPS, and TCP endpoint monitoring"
    }
  },

  // 7. WAF Support
  {
    dimension: "WAF Support",
    loadBalancer: {
      support: "not-supported",
      text: "Not supported"
    },
    applicationGateway: {
      support: "supported",
      text: "Built-in Web Application Firewall (OWASP rules)"
    },
    trafficManager: {
      support: "not-supported",
      text: "Not supported"
    }
  },

  // 8. Pricing Model
  {
    dimension: "Pricing Model",
    loadBalancer: {
      support: "supported",
      text: "Per rule + data processed per hour"
    },
    applicationGateway: {
      support: "supported",
      text: "Per gateway hour + capacity units"
    },
    trafficManager: {
      support: "supported",
      text: "Per million DNS queries + health checks"
    }
  }
];

// ---------------------------------------------------------------------------
// RENDER FUNCTIONS
// ---------------------------------------------------------------------------

/**
 * renderComparisonTable(containerId)
 *
 * Builds an HTML comparison table from COMPARISON_DATA and injects it into
 * the specified DOM container.
 *
 * @param {string} containerId - The ID of the container element (without '#')
 *
 * Table structure:
 *   - Header row: Dimension | Azure Load Balancer | Azure Application Gateway | Azure Traffic Manager
 *   - Data rows: One row per dimension, with cells colour-coded by support level
 *
 * CSS classes applied to cells:
 *   - .supported      → green background (feature fully supported)
 *   - .not-supported  → red background (feature not available)
 *   - .partial        → yellow background (partial or conceptual support)
 *
 * Requirements: 5.1, 5.5
 */
function renderComparisonTable(containerId) {
  const container = document.getElementById(containerId);
  if (!container) {
    console.error(`Container with id "${containerId}" not found.`);
    return;
  }

  // Build table element
  const table = document.createElement("table");
  table.setAttribute("role", "table");
  table.classList.add("comparison-table");

  // Create header row
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  const headers = [
    "Feature Dimension",
    "Azure Load Balancer",
    "Azure Application Gateway",
    "Azure Traffic Manager"
  ];

  headers.forEach(headerText => {
    const th = document.createElement("th");
    th.textContent = headerText;
    th.setAttribute("scope", "col");
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Create table body with data rows
  const tbody = document.createElement("tbody");

  COMPARISON_DATA.forEach(row => {
    const tr = document.createElement("tr");

    // Dimension cell (row header)
    const dimensionCell = document.createElement("th");
    dimensionCell.textContent = row.dimension;
    dimensionCell.setAttribute("scope", "row");
    tr.appendChild(dimensionCell);

    // Service cells (Load Balancer, Application Gateway, Traffic Manager)
    const services = ["loadBalancer", "applicationGateway", "trafficManager"];

    services.forEach(serviceKey => {
      const cellData = row[serviceKey];
      const td = document.createElement("td");

      // Apply support-level CSS class for colour coding
      if (cellData && cellData.support) {
        td.classList.add(cellData.support);
      }

      // Set cell text (fallback to "N/A" if missing)
      td.textContent = (cellData && cellData.text) ? cellData.text : "N/A";

      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);

  // Clear container and insert the new table
  container.innerHTML = "";
  container.appendChild(table);
}

// ---------------------------------------------------------------------------
// USE_CASES
// Real-world scenarios demonstrating when to use each Azure service.
// Each use case includes the recommended service, industry context, a detailed
// scenario (>=50 chars), and explanation (>=100 chars) of why that service fits.
// ---------------------------------------------------------------------------

/**
 * @typedef {Object} UseCase
 * @property {string} service      - Azure service name (Load Balancer, Application Gateway, or Traffic Manager)
 * @property {string} industry     - Industry domain (e.g., e-commerce, healthcare, finance)
 * @property {string} scenario     - Scenario description (minimum 50 characters)
 * @property {string} explanation  - Explanation of why this service is appropriate (minimum 100 characters)
 */

const USE_CASES = [
  // Azure Load Balancer Use Cases (minimum 2)
  {
    service: "Azure Load Balancer",
    industry: "Gaming",
    scenario: "A multiplayer online gaming platform needs to distribute player connections across multiple game servers to maintain low latency and high throughput for real-time gameplay.",
    explanation: "Azure Load Balancer is ideal for this scenario because it operates at Layer 4 (TCP/UDP), providing ultra-low latency load balancing that is critical for real-time gaming traffic. It efficiently distributes TCP and UDP connections across game server instances without inspecting application-layer protocols, ensuring minimal overhead and maximum performance for latency-sensitive gaming workloads."
  },
  {
    service: "Azure Load Balancer",
    industry: "Finance",
    scenario: "A financial trading platform requires high-performance load balancing for database connections from multiple application tiers to ensure transactional integrity and low-latency access.",
    explanation: "Azure Load Balancer is the right choice for this use case because it provides Layer 4 load balancing for TCP connections, which is essential for distributing database traffic without protocol-specific overhead. Financial applications demand consistent, low-latency connections to backend databases, and Load Balancer's simple, efficient TCP distribution ensures that database queries and transactions are handled quickly without application-layer inspection delays."
  },

  // Azure Application Gateway Use Cases (minimum 2)
  {
    service: "Azure Application Gateway",
    industry: "E-commerce",
    scenario: "An online retail store needs to route customer traffic to different backend services based on URL paths, such as /products, /checkout, and /account, while also protecting against common web threats like SQL injection and cross-site scripting.",
    explanation: "Azure Application Gateway is the optimal solution for this scenario because it provides Layer 7 (HTTP/HTTPS) load balancing with advanced URL-based routing capabilities, allowing different URL paths to be directed to specialized microservices. Additionally, the built-in Web Application Firewall (WAF) with OWASP rule sets protects the e-commerce platform from common web vulnerabilities, ensuring both intelligent traffic distribution and robust security for customer-facing applications."
  },
  {
    service: "Azure Application Gateway",
    industry: "Healthcare",
    scenario: "A healthcare SaaS provider hosts a multi-tenant web application where different hospital clients access their patient portals via custom subdomains, requiring SSL offloading and certificate management along with sophisticated routing.",
    explanation: "Azure Application Gateway is perfect for this healthcare use case because it offers Layer 7 routing with host-based routing capabilities, enabling each hospital subdomain to be routed to the appropriate tenant backend. The service provides full SSL/TLS termination and re-encryption, simplifying certificate management and reducing computational load on backend servers. This is critical for healthcare applications that must maintain HIPAA compliance and secure patient data while delivering a seamless multi-tenant experience."
  },

  // Azure Traffic Manager Use Cases (minimum 2)
  {
    service: "Azure Traffic Manager",
    industry: "Media Streaming",
    scenario: "A global video streaming service needs to route users to the nearest regional data center based on geographic location to minimize latency and provide the best viewing experience for millions of concurrent viewers worldwide.",
    explanation: "Azure Traffic Manager is the ideal choice for this global media streaming scenario because it operates at the DNS level and provides geographic routing policies that automatically direct users to the closest regional endpoint. This DNS-based approach is protocol-agnostic and works seamlessly with video streaming protocols like HLS and DASH. By distributing traffic globally across multiple Azure regions or on-premises data centers, Traffic Manager ensures low-latency content delivery and improved user experience for viewers around the world."
  },
  {
    service: "Azure Traffic Manager",
    industry: "Enterprise SaaS",
    scenario: "A multinational enterprise software company provides a cloud-based CRM system with deployments across North America, Europe, and Asia-Pacific regions, requiring intelligent failover and performance-based traffic routing to maintain high availability.",
    explanation: "Azure Traffic Manager is the best solution for this enterprise SaaS scenario because it provides DNS-based global traffic distribution with multiple routing methods including performance-based routing and priority-based failover. If one regional deployment experiences an outage, Traffic Manager automatically redirects users to healthy endpoints in other regions. The service continuously monitors endpoint health across all regions and ensures that users are always routed to the best-performing and available deployment, maintaining business continuity and optimal application performance for the global customer base."
  }
];

// ---------------------------------------------------------------------------
// renderUseCases(containerId)
// Builds HTML use-case cards from USE_CASES and injects them into the
// specified container. Handles missing or incomplete use case data by
// rendering a fallback message for that entry (Requirement 6.6).
// ---------------------------------------------------------------------------

/**
 * Checks whether a use case object has all required fields with valid content.
 * A use case is considered complete when:
 *   - service  is a non-empty string
 *   - industry is a non-empty string
 *   - scenario is a string of at least 50 characters
 *   - explanation is a string of at least 100 characters
 *
 * @param {Object} useCase - The use case object to validate
 * @returns {boolean} true if the use case is complete, false otherwise
 */
function isUseCaseComplete(useCase) {
  if (!useCase || typeof useCase !== "object") {
    return false;
  }
  if (typeof useCase.service !== "string" || useCase.service.trim() === "") {
    return false;
  }
  if (typeof useCase.industry !== "string" || useCase.industry.trim() === "") {
    return false;
  }
  if (typeof useCase.scenario !== "string" || useCase.scenario.length < 50) {
    return false;
  }
  if (typeof useCase.explanation !== "string" || useCase.explanation.length < 100) {
    return false;
  }
  return true;
}

/**
 * Renders all use cases as cards into the specified DOM container.
 *
 * For each entry in USE_CASES:
 *   - If the entry is complete, a card is rendered showing the service name,
 *     industry, scenario, and explanation.
 *   - If the entry is missing or incomplete, a fallback message is rendered
 *     in its place (Requirement 6.6).
 *
 * @param {string} containerId - The id attribute of the target container element
 */
function renderUseCases(containerId) {
  const container = document.getElementById(containerId);
  if (!container) {
    return;
  }

  // Guard: if USE_CASES is empty or not an array, show a global fallback
  if (!Array.isArray(USE_CASES) || USE_CASES.length === 0) {
    container.innerHTML =
      '<p class="use-case-fallback">Use case content is currently unavailable.</p>';
    return;
  }

  // Build one card element per use case entry
  const cards = USE_CASES.map(function(useCase, index) {
    // Requirement 6.6: render fallback for missing or incomplete data
    if (!isUseCaseComplete(useCase)) {
      return (
        '<article class="use-case-card use-case-fallback">' +
        '<p>Use case content is unavailable for entry ' + (index + 1) + ".</p>" +
        "</article>"
      );
    }

    // Requirement 6.5: explicitly state the recommended Azure service
    return (
      '<article class="use-case-card">' +
      '<header class="use-case-header">' +
      '<span class="use-case-service">Recommended Service: ' + useCase.service + "</span>" +
      '<span class="use-case-industry">' + useCase.industry + "</span>" +
      "</header>" +
      '<section class="use-case-body">' +
      '<h3 class="use-case-scenario-title">Scenario</h3>' +
      '<p class="use-case-scenario">' + useCase.scenario + "</p>" +
      '<h3 class="use-case-explanation-title">Why ' + useCase.service + "?</h3>" +
      '<p class="use-case-explanation">' + useCase.explanation + "</p>" +
      "</section>" +
      "</article>"
    );
  });

  container.innerHTML = cards.join("");
}
