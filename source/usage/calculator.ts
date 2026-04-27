/**
 * Usage calculator
 * Calculates token breakdown by category
 */

import {
	TOKENS_PER_TOOL_ESTIMATE,
	USAGE_ERROR_THRESHOLD_PERCENT,
	USAGE_SUCCESS_THRESHOLD_PERCENT,
} from '@/constants';
import type {ModelPricing} from '@/models/models-types';
import type {Message} from '@/types/core';
import type {Tokenizer} from '@/types/tokenization';
import type {BillableUsage, TokenBreakdown, UsageCost} from '../types/usage';

/**
 * Calculate token breakdown from messages
 * @param messages - Messages to calculate breakdown for
 * @param tokenizer - Tokenizer instance (used as fallback if getTokens not provided)
 * @param getTokens - Optional cached token counting function for performance
 */
export function calculateTokenBreakdown(
	messages: Message[],
	tokenizer: Tokenizer,
	getTokens?: (message: Message) => number,
): TokenBreakdown {
	const breakdown: TokenBreakdown = {
		system: 0,
		userMessages: 0,
		assistantMessages: 0,
		toolDefinitions: 0,
		toolResults: 0,
		total: 0,
	};

	for (const message of messages) {
		const tokens = getTokens
			? getTokens(message)
			: tokenizer.countTokens(message);

		switch (message.role) {
			case 'system':
				breakdown.system += tokens;
				break;

			case 'user':
				breakdown.userMessages += tokens;
				break;

			case 'assistant':
				breakdown.assistantMessages += tokens;
				break;

			case 'tool':
				breakdown.toolResults += tokens;
				break;

			default:
				// Unknown roles go to assistant messages
				breakdown.assistantMessages += tokens;
		}
	}

	// Calculate total
	breakdown.total =
		breakdown.system +
		breakdown.userMessages +
		breakdown.assistantMessages +
		breakdown.toolDefinitions +
		breakdown.toolResults;

	return breakdown;
}

/**
 * Calculate tool definitions token count
 * This estimates the tokens used by tool definitions sent to the model
 */
export function calculateToolDefinitionsTokens(toolCount: number): number {
	// Rough estimate: each tool definition is about TOKENS_PER_TOOL_ESTIMATE tokens
	// This includes name, description, parameters schema
	return toolCount * TOKENS_PER_TOOL_ESTIMATE;
}

/**
 * Get status color based on percentage used
 */
export function getUsageStatusColor(
	percentUsed: number,
): 'success' | 'warning' | 'error' {
	if (percentUsed < USAGE_SUCCESS_THRESHOLD_PERCENT) {
		return 'success';
	} else if (percentUsed < USAGE_ERROR_THRESHOLD_PERCENT) {
		return 'warning';
	} else {
		return 'error';
	}
}

/**
 * Format token count with thousands separator
 */
export function formatTokenCount(tokens: number): string {
	return tokens.toLocaleString();
}

/**
 * Calculate USD cost from billable usage and model pricing.
 * Pricing values are expressed as USD per 1M tokens.
 */
export function calculateUsageCost(
	usage: BillableUsage,
	pricing: ModelPricing,
): UsageCost {
	const inputUsd = (usage.inputTokens / 1_000_000) * pricing.input;
	const outputUsd = (usage.outputTokens / 1_000_000) * pricing.output;

	return {
		inputUsd,
		outputUsd,
		totalUsd: inputUsd + outputUsd,
	};
}

/**
 * Estimate billable usage from the current conversation breakdown when the
 * provider does not return exact input/output token counts.
 */
export function estimateBillableUsageFromBreakdown(
	breakdown: TokenBreakdown,
): BillableUsage {
	const inputTokens =
		breakdown.system +
		breakdown.userMessages +
		breakdown.toolDefinitions +
		breakdown.toolResults;
	const outputTokens = breakdown.assistantMessages;

	return {
		inputTokens,
		outputTokens,
		totalTokens: inputTokens + outputTokens,
	};
}

/**
 * Format USD values for CLI display.
 */
export function formatUsd(amount: number): string {
	if (!Number.isFinite(amount) || amount <= 0) {
		return '$0.00';
	}

	if (amount >= 1) {
		return `$${amount.toFixed(2)}`;
	}

	if (amount >= 0.01) {
		return `$${amount.toFixed(4)}`;
	}

	return `$${amount.toFixed(6)}`;
}
