/**
 * Telemetry initialization for AI SDK
 *
 * This module provides a minimal setup for OpenTelemetry tracing with the Vercel AI SDK.
 * The AI SDK's `experimental_telemetry` option automatically creates spans for:
 * - ai.generateText / ai.streamText (outer span for full call)
 * - ai.generateText.doGenerate (inner span for model invocation)
 * - Tool calls and results
 *
 * No custom logging is needed - traces provide complete observability.
 */

import { initTracer, shutdownTracer, forceFlushTracer, getTracer } from './tracer.js';
import type { Tracer } from '@opentelemetry/api';

let initialized = false;

/**
 * Initialize OpenTelemetry tracing.
 * Call this once at application startup before running the agent.
 */
export function initTelemetry(): Tracer {
  if (initialized) {
    return getTracer();
  }

  const tracer = initTracer();
  initialized = true;

  return tracer;
}

/**
 * Force flush all pending traces to the collector.
 * Useful before shutdown to ensure no data is lost.
 */
export async function forceFlushTelemetry(): Promise<void> {
  if (!initialized) {
    return;
  }

  await forceFlushTracer();
}

/**
 * Gracefully shutdown telemetry.
 * Flushes pending data and releases resources.
 */
export async function shutdownTelemetry(): Promise<void> {
  if (!initialized) {
    return;
  }

  try {
    await forceFlushTelemetry();
    await shutdownTracer();
  } catch (error) {
    console.warn('Telemetry shutdown warning:', error instanceof Error ? error.message : error);
  }

  initialized = false;
}

export { getTracer } from './tracer.js';
