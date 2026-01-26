/**
 * Tool Definitions for AI SDK Agent
 *
 * These tools are automatically traced by the AI SDK when experimental_telemetry is enabled.
 * Each tool call creates a span with the tool name, arguments, and result.
 */

import { z } from 'zod';
import { tool } from 'ai';

export const getWeather = tool({
  description: 'Get the current weather for a location',
  parameters: z.object({
    location: z.string().describe('The city and country, e.g., "London, UK"'),
    unit: z.enum(['celsius', 'fahrenheit']).default('celsius').describe('Temperature unit'),
  }),
  execute: async ({ location, unit }) => {
    // Simulated weather data
    const temp = Math.floor(Math.random() * 30) + 5;
    const conditions = ['sunny', 'cloudy', 'rainy', 'partly cloudy'][Math.floor(Math.random() * 4)];
    const tempValue = unit === 'fahrenheit' ? Math.round(temp * 9/5 + 32) : temp;

    return {
      location,
      temperature: tempValue,
      unit,
      conditions,
      humidity: Math.floor(Math.random() * 50) + 30,
    };
  },
});

export const search = tool({
  description: 'Search the web for information',
  parameters: z.object({
    query: z.string().describe('The search query'),
    maxResults: z.number().min(1).max(10).default(5).describe('Maximum number of results to return'),
  }),
  execute: async ({ query, maxResults }) => {
    // Simulated search results
    const results = Array.from({ length: maxResults }, (_, i) => ({
      title: `Result ${i + 1} for "${query}"`,
      url: `https://example.com/result-${i + 1}`,
      snippet: `This is a simulated search result ${i + 1} containing information about ${query}.`,
    }));

    return { query, results };
  },
});

export const calculate = tool({
  description: 'Perform a mathematical calculation',
  parameters: z.object({
    expression: z.string().describe('A mathematical expression to evaluate, e.g., "2 + 2" or "sqrt(16)"'),
  }),
  execute: async ({ expression }) => {
    try {
      // Safe math evaluation using basic operations
      const sanitized = expression
        .replace(/sqrt\(([^)]+)\)/g, 'Math.sqrt($1)')
        .replace(/pow\(([^,]+),\s*([^)]+)\)/g, 'Math.pow($1, $2)')
        .replace(/abs\(([^)]+)\)/g, 'Math.abs($1)')
        .replace(/sin\(([^)]+)\)/g, 'Math.sin($1)')
        .replace(/cos\(([^)]+)\)/g, 'Math.cos($1)')
        .replace(/tan\(([^)]+)\)/g, 'Math.tan($1)')
        .replace(/log\(([^)]+)\)/g, 'Math.log($1)')
        .replace(/pi/gi, 'Math.PI')
        .replace(/e(?![a-z])/gi, 'Math.E');

      // Only allow safe characters
      if (!/^[\d\s+\-*/().Math,sqrtpowabssincoantlogPIE]+$/.test(sanitized)) {
        throw new Error('Invalid characters in expression');
      }

      const result = new Function(`return ${sanitized}`)();
      return { expression, result };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { expression, error: `Failed to evaluate: ${errorMessage}` };
    }
  },
});

export const tools = {
  getWeather,
  search,
  calculate,
};
