/**
 * AI SDK Agent with OpenTelemetry Tracing
 *
 * This demonstrates the minimal setup needed to enable comprehensive
 * tracing for AI SDK calls using experimental_telemetry.
 */

import { generateText } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { tools } from './tools.js';
import { getConfig } from '../config.js';
import type { Tracer } from '@opentelemetry/api';

export interface AgentOptions {
  tracer: Tracer;
  maxSteps?: number;
}

export async function runAgent(prompt: string, options: AgentOptions): Promise<string> {
  const { tracer, maxSteps = 5 } = options;
  const config = getConfig();

  const result = await generateText({
    model: anthropic('claude-sonnet-4-20250514'),
    tools,
    maxSteps,
    prompt,
    experimental_telemetry: {
      // Enable telemetry - this is the key setting
      isEnabled: true,

      // Pass the tracer to use for span creation
      tracer,

      // functionId appears as ai.telemetry.functionId in spans
      // Use it to identify different agent types or workflows
      functionId: 'ai-sdk-demo-agent',

      // Record full prompts and responses in spans (useful for debugging)
      // Set to false in production if prompts contain sensitive data
      recordInputs: true,
      recordOutputs: true,

      // Custom metadata appears as ai.telemetry.metadata.* in spans
      // Add any context useful for filtering/analysis
      metadata: {
        agentType: 'demo',
        environment: process.env.NODE_ENV || 'development',
        serviceVersion: config.serviceVersion,
      },
    },
    // onStepFinish provides visibility into agent progress
    // Use console.log for user-facing output (not telemetry - traces handle that)
    onStepFinish: ({ stepType, text, toolCalls }) => {
      if (stepType === 'tool-result' && toolCalls?.length) {
        const toolNames = toolCalls.map(c => c.toolName).join(', ');
        console.log(`  [Step] Tool calls: ${toolNames}`);
      } else if (text) {
        console.log(`  [Step] Generated response`);
      }
    },
  });

  return result.text;
}
