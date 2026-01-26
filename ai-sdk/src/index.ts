/**
 * AI SDK + OpenTelemetry Demo
 *
 * This demo shows how easy it is to add comprehensive tracing to AI SDK calls.
 * The setup is minimal:
 * 1. Initialize the tracer (telemetry/tracer.ts)
 * 2. Pass it to generateText via experimental_telemetry
 * 3. Shutdown gracefully to flush traces
 *
 * That's it! The AI SDK automatically creates detailed spans for:
 * - Model invocations with timing and token usage
 * - Tool calls and results
 * - Full request/response content (when recordInputs/recordOutputs enabled)
 */

import { initTelemetry, shutdownTelemetry } from './telemetry/index.js';
import { runAgent } from './agent/index.js';

const DEMO_PROMPT = `You are a helpful assistant with access to tools. Please help me with the following tasks:

1. What's the weather like in Tokyo, Japan?
2. Search for "OpenTelemetry best practices" and summarize the top results
3. Calculate the result of: sqrt(144) + pow(2, 8)

Please complete all three tasks and provide a summary of your findings.`;

async function main(): Promise<void> {
  console.log('AI SDK + OpenTelemetry Demo\n');
  console.log('Initializing telemetry...');

  // Step 1: Initialize telemetry (returns tracer for AI SDK)
  const tracer = initTelemetry();

  // Handle graceful shutdown on signals
  const shutdown = async (signal: string) => {
    console.log(`\nReceived ${signal}, shutting down...`);
    await shutdownTelemetry();
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  try {
    // Step 2: Run the agent with tracing enabled
    console.log('Running agent...\n');
    const result = await runAgent(DEMO_PROMPT, { tracer, maxSteps: 5 });

    console.log('\n--- Agent Response ---\n');
    console.log(result);
    console.log('\n--- End Response ---\n');

  } catch (error) {
    console.error('Agent error:', error instanceof Error ? error.message : error);
  }

  // Step 3: Shutdown telemetry (flushes pending traces)
  // Delay to let BatchSpanProcessor complete the export
  console.log('Flushing telemetry...');
  await new Promise(resolve => setTimeout(resolve, 5000));
  await shutdownTelemetry();

  console.log('Done.');
}

main().catch(console.error);
