# Azure Service Decision Tool

An interactive web application that helps you choose the right Azure networking service for your needs. Answer a short series of questions about your requirements, and the tool recommends either Azure Load Balancer, Azure Application Gateway, or Azure Traffic Manager — with clear justification for the recommendation.

No installation, build tools, or internet connection required. Everything runs directly in the browser from a single HTML file.

## Features

- **Decision Wizard** — guided questionnaire covering OSI layer, protocol type, geographic distribution, SSL offloading, URL-based routing, WAF/security, and traffic routing method
- **Recommendation Engine** — scores your answers across all three Azure services and selects the best match, with alphabetical tie-breaking for equal scores
- **Justification** — the results page explains at least two specific reasons why the recommended service fits your answers
- **Comparison Table** — side-by-side feature comparison of all three services across eight dimensions (OSI Layer, Protocol, Geographic Distribution, SSL Offloading, URL Routing, Health Probes, WAF Support, Pricing Model)
- **Use Cases** — real-world scenarios for each service drawn from multiple industries (e-commerce, healthcare, finance, gaming, media streaming)
- **Responsive Design** — adapts to both desktop (≥768px) and mobile (<768px) screen sizes with touch-friendly controls

## Setup

1. Clone or download this repository to your local machine.
2. No installation steps are required — there are no dependencies, build tools, or package managers involved.

## Usage

1. Open `index.html` in any modern web browser (Chrome, Firefox, Edge, Safari).
2. On the homepage, click **Start Decision Wizard**.
3. Answer each question by selecting one of the available options. Use the **Previous** and **Next** buttons to move between questions. You must select an answer before advancing.
4. On the last question, click **Submit** to see your recommendation.
5. The results page shows the recommended Azure service, a brief description, and the specific reasons it was chosen for your answers.
6. From the results page you can:
   - Click **View Comparison Table** to see a full feature comparison of all three services.
   - Click **Restart Wizard** to start a new session with different answers.
7. Use the top navigation links to jump directly to the **Comparison Table** or **Use Cases** sections at any time.
