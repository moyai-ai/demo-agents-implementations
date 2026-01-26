# Demo Agents

AI agent implementations that send traces and logs to the Bridge OTEL Collector.

## Setup

Fill in ANTHROPIC_API_KEY and OTEL_AUTH_TOKEN (request token from Moyai)

```bash
cp .env.example .env
```

## AI SDK (TypeScript)

![CI Status](https://github.com/moyai-ai/demo-agents-implementations/actions/workflows/daily-ai-sdk-demo-agent.yml/badge.svg)

Vercel AI SDK agent with OpenTelemetry instrumentation.

```bash
cd ai-sdk
bun install
bun run dev
```

Runs a demo prompt using three tools (`getWeather`, `search`, `calculate`) and exports traces/logs to the collector.
