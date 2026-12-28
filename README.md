
# AI Stock Research Assistant

![Python](https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-000000?style=flat-square&logo=flask&logoColor=white)
![LangChain](https://img.shields.io/badge/LangChain-1C3C3C?style=flat-square)
![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=flat-square)
![Groq](https://img.shields.io/badge/Groq-F55036?style=flat-square)
![Yahoo Finance](https://img.shields.io/badge/Yahoo_Finance-6001D2?style=flat-square&logo=yahoo)
![Tavily](https://img.shields.io/badge/Tavily-Web_Search-2563EB?style=flat-square)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat-square&logo=vercel)

**Intelligent stock research through Agentic AI, financial data, and dynamic tool calling.**

## Overview

AI Stock Research Assistant is an AI-powered financial research application designed to simplify stock market research through natural language conversations.

The application combines large language models, financial data retrieval, web search, and specialized financial calculation tools within a LangGraph-based agentic architecture.

Unlike traditional chatbots that rely primarily on pretrained knowledge, the assistant dynamically selects and executes external tools to retrieve relevant market information, perform financial calculations, and generate data-informed responses.

The frontend was designed and developed using Google Antigravity as an AI-assisted development environment.

## Live Demo

**Live Application:** [Launch AI Stock Research Assistant](https://ai-stock-research-assistant-ui-liard.vercel.app/)

## Key Features

### Agentic AI

- Dynamic tool selection based on user queries.
- Multi-step research through LangGraph workflows.
- Conditional routing between the language model and external tools.
- Integration of retrieved financial information into generated responses.
- Session-based conversational context.
- Visibility into agent tool execution.

### Stock Market Research

- Stock and index information retrieval.
- Company market capitalization and trading volume.
- Historical stock price analysis.
- Dividend and stock split information.
- Indian and US stock market support.
- Stock performance comparison against market benchmarks.

### Financial Calculations

- Return on Investment (ROI).
- Compound Annual Growth Rate (CAGR).
- Profit and Loss (P&L).
- Compound interest calculations.
- Benchmark performance comparisons.

### Financial News and Web Research

- Financial news retrieval using Tavily.
- Web-based company and market research.
- Integration of external information into AI responses.
- Source attribution instructions for research responses.

### User Interface

- Interactive conversational research workspace.
- Stock quote and historical price visualization support.
- Session-based conversation management.
- Tool execution transparency.
- AI-assisted frontend development using Google Antigravity.

## Technology Stack

| Category | Technology |
| --- | --- |
| Programming Language | Python |
| Backend Framework | Flask |
| Frontend | HTML, CSS, JavaScript |
| UI Development | Google Antigravity |
| AI Framework | LangChain |
| Agent Orchestration | LangGraph |
| LLM Provider | Groq |
| Language Model | OpenAI GPT-OSS 20B |
| Financial Data Library | yfinance |
| Financial Data Source | Yahoo Finance |
| Web Search | Tavily |
| Financial Calculations | Python |
| Conversation Storage | In-Memory Sessions |
| Environment Management | Python-dotenv |
| Deployment | Vercel |
| Version Control | Git and GitHub |

## AI Agent Tools

The assistant integrates nine specialized tools that enable the language model to interact with external financial data sources and perform financial calculations.

| Tool | Description |
| --- | --- |
| `get_stock_info` | Retrieves stock information, including company name, price, market capitalization, and trading volume. |
| `get_dividends_and_splits` | Retrieves dividend history and stock split information. |
| `get_historical_price` | Retrieves historical stock price data. |
| `web_search` | Searches the web for relevant financial news and market information using Tavily. |
| `calculate_roi` | Calculates the percentage return on an investment. |
| `calculate_cagr` | Calculates the compound annual growth rate of an investment. |
| `calculate_pnl` | Calculates investment profit or loss. |
| `calculate_compound_interest` | Calculates investment growth through compound interest. |
| `compare_to_benchmark` | Compares stock performance against a selected market benchmark. |

The language model determines which tools are appropriate for a given query and can execute multiple tools when additional information is required.

## System Architecture

The application uses a LangGraph-based agentic architecture with conditional routing between the language model and specialized tools.

```mermaid
flowchart TD
    A[User Query] --> B[Web Interface]
    B --> C[Flask Backend]
    C --> D[LangGraph Agent]
    D --> E[Groq - GPT-OSS 20B]
    E --> F{Tool Required?}

    F -->|Yes| G[ToolNode]
    G --> H[Yahoo Finance]
    G --> I[Tavily Web Search]
    G --> J[Financial Calculators]

    H --> K[Tool Results]
    I --> K
    J --> K

    K --> D

    F -->|No| L[Final Response]
    L --> B
```

## Agent Workflow

1. **Query Submission:** The user submits a financial research question through the web interface.
2. **Request Processing:** The Flask backend processes the request and retrieves the available conversation context.
3. **Query Interpretation:** The language model determines the user's intent and information requirements.
4. **Tool Selection:** The agent selects the appropriate financial data, web search, or calculation tools.
5. **Tool Execution:** LangGraph executes the selected tools through its tool execution node.
6. **Result Processing:** Retrieved information is returned to the language model for further processing.
7. **Iterative Research:** The agent can execute additional tools when more information is required.
8. **Response Generation:** The language model generates a response using the available research results.
9. **Response Delivery:** The final response is displayed in the conversational interface.

## Supported Stock Markets

The application supports financial research across Indian and US stock markets using Yahoo Finance ticker symbols.

### Indian Stock Market

| Company or Index | Ticker |
| --- | --- |
| Reliance Industries | `RELIANCE.NS` |
| Tata Consultancy Services | `TCS.NS` |
| Infosys | `INFY.NS` |
| HDFC Bank | `HDFCBANK.NS` |
| NIFTY 50 | `^NSEI` |
| BSE SENSEX | `^BSESN` |

Indian stocks listed on the National Stock Exchange generally use the `.NS` suffix, while stocks listed on the Bombay Stock Exchange generally use the `.BO` suffix.

### US Stock Market

| Company or Index | Ticker |
| --- | --- |
| Apple | `AAPL` |
| Microsoft | `MSFT` |
| NVIDIA | `NVDA` |
| Alphabet | `GOOGL` |
| Amazon | `AMZN` |
| S&P 500 | `^GSPC` |
| NASDAQ Composite | `^IXIC` |

Financial data availability depends on Yahoo Finance coverage and the selected ticker symbol.

## Financial Calculation Capabilities

### Return on Investment (ROI)

Measures the percentage gain or loss relative to the initial investment.

### Compound Annual Growth Rate (CAGR)

Measures the annualized growth rate of an investment over a specified period.

### Profit and Loss (P&L)

Calculates the financial gain or loss based on investment values and applicable inputs.

### Compound Interest

Estimates investment growth when accumulated interest is reinvested over time.

### Benchmark Comparison

Evaluates the historical performance of a stock relative to a selected market index.

These calculations are performed using dedicated Python tools rather than relying exclusively on language model-generated arithmetic.

## Project Structure

```text
AI-Stock-Research-Assistant/
│
├── static/                  # Frontend static assets
├── templates/               # HTML templates
│
├── agent.py                 # LangGraph agent and tool routing
├── app.py                   # Flask application and API endpoints
├── llm.py                   # Language model configuration
├── tools.py                 # Financial research and calculation tools
│
├── requirements.txt         # Python dependencies
├── .gitignore               # Git exclusion rules
└── README.md                # Project documentation
```

## Getting Started

Follow the instructions below to run the application in a local development environment.

### Prerequisites

- Python
- Git
- Groq API key
- Tavily API key

### 1. Clone the Repository

```bash
git clone https://github.com/HemanthPotnuru2005/AI-stock-research-assistant-UI.git
cd AI-stock-research-assistant-UI
```

### 2. Create a Virtual Environment

```bash
python -m venv venv
```

Activate the virtual environment.

**Windows (PowerShell):**

```powershell
.\venv\Scripts\Activate.ps1
```

**Windows (Command Prompt):**

```cmd
venv\Scripts\activate.bat
```

**macOS / Linux:**

```bash
source venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory and add the following environment variables:

```env
GROQ_API_KEY=your_groq_api_key
TAVILY_API_KEY=your_tavily_api_key
```

API keys can be obtained from:

- [Groq Console](https://console.groq.com/keys)
- [Tavily](https://app.tavily.com/)

Never commit API keys or sensitive environment variables to version control.

### 5. Run the Application

```bash
python app.py
```

Open the local application URL displayed in the terminal.

## Environment Variables

| Variable | Description | Required |
| --- | --- | --- |
| `GROQ_API_KEY` | Authenticates requests to Groq's LLM inference service. | Yes |
| `TAVILY_API_KEY` | Authenticates requests to Tavily's web search service. | Yes for web research |

## API Documentation

The Flask backend exposes endpoints for conversational research, stock information, historical prices, and session management.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/` | Serves the main application interface. |
| GET | `/api/health` | Provides an application health check. |
| POST | `/api/chat` | Processes AI-powered financial research queries. |
| POST | `/api/clear` | Clears the conversation history for a session. |
| GET | `/api/quote` | Retrieves stock quote information. |
| GET | `/api/history` | Retrieves historical stock price information. |

## Example Research Queries

### Stock Information

- What is the latest available stock price of Reliance Industries?
- What is NVIDIA's market capitalization?
- Show me the trading volume of Infosys.
- Retrieve the dividend history of Microsoft.

### Historical Performance

- Show the historical performance of TCS over the past year.
- Compare Apple's performance against the S&P 500.
- How has NIFTY 50 performed over the past six months?
- Retrieve NVIDIA's historical stock prices.

### Financial Calculations

- Calculate the ROI of an investment that increased from 50,000 to 65,000.
- Calculate the CAGR of an investment that doubled in five years.
- Calculate compound interest on an investment of 100,000 at an annual interest rate of 8%.
- Calculate the profit from buying 20 shares at 500 and selling them at 650.

### Financial News

- Find recent financial news about Tesla.
- Summarize recent developments affecting the Indian stock market.
- Research recent developments related to the semiconductor industry.

Responses depend on the availability, freshness, and accuracy of external financial data sources.

## Conversation Management

The application maintains session-based conversation history to support follow-up questions and contextual research.

Users can continue a research conversation or clear the existing conversation history to start a new session.

Conversation data is currently stored in memory and may not persist across application restarts or serverless function invocations.

## AI-Assisted Frontend Development

The user interface was designed and implemented using Google Antigravity as an AI-assisted development environment.

The frontend uses HTML, CSS, and JavaScript to provide an interactive financial research workspace with conversational interactions, market data visualization, and tool execution visibility.

The backend integrates the interface with Flask, LangChain, LangGraph, Groq, Yahoo Finance, Tavily, and specialized financial calculation tools.

## Deployment

AI Stock Research Assistant is deployed on Vercel.

| Configuration | Details |
| --- | --- |
| Hosting Platform | Vercel |
| Application Framework | Flask |
| Execution Environment | Serverless |
| LLM Inference | Groq API |
| Financial Data | Yahoo Finance |
| Web Search | Tavily API |
| Environment Configuration | Vercel Environment Variables |

The required API keys must be configured securely within the Vercel deployment environment.

## Current Limitations

- Financial market data may be delayed or temporarily unavailable.
- External API rate limits may affect application performance.
- In-memory conversation storage does not guarantee persistence across serverless invocations.
- Language model responses may contain inaccuracies or incomplete interpretations.
- Financial data coverage depends on Yahoo Finance and other external services.
- Web search results may vary in quality and reliability.
- The application is intended for financial research and educational purposes, not automated trading.

## Roadmap

### AI and Financial Research

- [ ] Introduce advanced financial ratio analysis.
- [ ] Add company fundamental analysis.
- [ ] Integrate earnings and financial statement analysis.
- [ ] Implement portfolio performance analysis.
- [ ] Add technical indicators and advanced chart analysis.
- [ ] Introduce multi-agent financial research workflows.
- [ ] Implement agent evaluation and response accuracy testing.

### Backend and Infrastructure

- [ ] Introduce persistent conversation storage.
- [ ] Implement secure user authentication.
- [ ] Add API rate limiting and input validation.
- [ ] Introduce market data caching.
- [ ] Implement structured logging and observability.
- [ ] Add automated testing and continuous integration.

### User Experience

- [ ] Add personalized stock watchlists.
- [ ] Introduce research report export.
- [ ] Expand interactive financial visualizations.
- [ ] Add market data timestamps and freshness indicators.
- [ ] Improve accessibility and responsive design.

## Learning Objectives

This project was developed to explore the practical implementation of modern AI engineering and financial technology concepts, including:

- Agentic AI architecture.
- Large language model integration.
- Dynamic tool calling.
- LangGraph conditional routing.
- Multi-step agent execution.
- External financial data retrieval.
- Web search integration.
- Programmatic financial calculations.
- Session-based conversational AI.
- Full-stack AI application development.
- AI-assisted frontend development.
- Serverless cloud deployment.

## Financial Disclaimer

This application is intended solely for educational, informational, and financial research purposes.

It does not provide professional financial advice, personalized investment recommendations, or automated trading services.

Financial data may be delayed, incomplete, or inaccurate. Users should independently verify all information and consult a qualified financial professional before making investment decisions.

## Author

**Hemanth Potnuru**

[GitHub Profile](https://github.com/HemanthPotnuru2005)

---

**AI Stock Research Assistant — Connecting artificial intelligence with financial research.**
