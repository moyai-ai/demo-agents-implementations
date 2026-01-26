/**
 * OpenTelemetry Tracer Setup for AI SDK
 *
 * This is the minimal configuration needed to enable tracing with the Vercel AI SDK.
 * The AI SDK's `experimental_telemetry` option will automatically use this tracer
 * to create spans with rich attributes including:
 *
 * - ai.model.provider, ai.model.id
 * - ai.settings.* (temperature, maxTokens, etc.)
 * - ai.telemetry.functionId, ai.telemetry.metadata.*
 * - ai.response.* (text, usage, finishReason)
 * - ai.prompt, ai.result.text (when recordInputs/recordOutputs enabled)
 */

import { NodeTracerProvider, BatchSpanProcessor } from '@opentelemetry/sdk-trace-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { Resource } from '@opentelemetry/resources';
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';
import { trace, type Tracer } from '@opentelemetry/api';
import { getConfig } from '../config.js';

let tracerProvider: NodeTracerProvider | null = null;

/**
 * Initialize the OpenTelemetry tracer with OTLP HTTP exporter.
 *
 * Uses BatchSpanProcessor to batch spans before export. This groups spans
 * from the same trace together, resulting in better storage organization
 * when the collector writes to S3 or other backends.
 */
export function initTracer(): Tracer {
  const config = getConfig();

  // Resource attributes identify this service in your observability backend
  const resource = new Resource({
    [ATTR_SERVICE_NAME]: config.serviceName,
    [ATTR_SERVICE_VERSION]: config.serviceVersion,
  });

  tracerProvider = new NodeTracerProvider({ resource });

  // OTLP HTTP exporter sends traces to your collector
  const exporter = new OTLPTraceExporter({
    url: `${config.otelCollectorUrl}/v1/traces`,
    headers: {
      'Authorization': `Bearer ${config.otelAuthToken}`,
    },
    timeoutMillis: 30000,
  });

  // BatchSpanProcessor batches spans before export
  // Using a long delay so all spans are sent together on shutdown (via forceFlush)
  // This ensures the entire trace is exported as a single batch
  tracerProvider.addSpanProcessor(new BatchSpanProcessor(exporter, {
    scheduledDelayMillis: 60000,  // Wait 60s - effectively only export on forceFlush
    exportTimeoutMillis: 30000,   // Allow 30s for export to complete
    maxExportBatchSize: 512,      // Max spans per batch
    maxQueueSize: 2048,           // Max spans queued before dropping
  }));
  tracerProvider.register();

  return trace.getTracer(config.serviceName, config.serviceVersion);
}

/**
 * Get the current tracer instance.
 * Can be called after initTracer() to get a tracer for custom spans.
 */
export function getTracer(): Tracer {
  const config = getConfig();
  return trace.getTracer(config.serviceName, config.serviceVersion);
}

/**
 * Force flush pending spans to the exporter.
 */
export async function forceFlushTracer(): Promise<void> {
  if (tracerProvider) {
    await tracerProvider.forceFlush();
  }
}

/**
 * Shutdown the tracer provider and release resources.
 */
export async function shutdownTracer(): Promise<void> {
  if (tracerProvider) {
    await tracerProvider.shutdown();
    tracerProvider = null;
  }
}
