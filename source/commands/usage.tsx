/**
 * /usage command
 * Displays token usage statistics
 */

import React from 'react';
import {UsageDisplay} from '@/components/usage/usage-display';
import {getAppConfig} from '@/config/index';
import {loadPreferences} from '@/config/preferences';
import {getToolManager} from '@/message-handler';
import {
	getModelContextLimit,
	getModelPricing,
	getSessionContextLimit,
} from '@/models/index';
import {createTokenizer} from '@/tokenization/index';
import type {Command} from '@/types/commands';
import type {Message} from '@/types/core';
import {
	calculateTokenBreakdown,
	calculateToolDefinitionsTokens,
	calculateUsageCost,
	estimateBillableUsageFromBreakdown,
} from '@/usage/calculator';
import {getCurrentSession} from '@/usage/tracker';
import {getLastBuiltPrompt} from '@/utils/prompt-builder';

export const usageCommand: Command = {
	name: 'usage',
	description: 'Display token usage statistics',
	handler: async (
		_args: string[],
		messages: Message[],
		metadata: {
			provider: string;
			model: string;
			tokens: number;
			getMessageTokens: (message: Message) => number;
		},
	) => {
		const {provider, model, getMessageTokens} = metadata;

		let tokenizer;
		let tokenizerName = 'fallback';

		try {
			// Create tokenizer for accurate breakdown
			tokenizer = createTokenizer(provider, model);
			tokenizerName = tokenizer.getName();
		} catch {
			// Fallback to a simple tokenizer if creation fails
			tokenizer = {
				encode: (text: string) => Math.ceil((text || '').length / 4),
				countTokens: (message: Message) =>
					Math.ceil(
						((message.content || '') + (message.role || '')).length / 4,
					),
				getName: () => 'fallback',
			};
			tokenizerName = 'fallback (error)';
		}

		// Generate the system prompt to include in token calculation
		const toolManager = getToolManager();
		const systemPrompt = getLastBuiltPrompt();

		// Create system message to include in token calculation
		const systemMessage: Message = {
			role: 'system',
			content: systemPrompt,
		};

		// Calculate token breakdown from messages including system prompt
		// Note: We don't use getMessageTokens for the system message since it's freshly generated
		// and won't be in the cache. Instead, we use the tokenizer directly for accurate counting.
		const baseBreakdown = calculateTokenBreakdown(
			[systemMessage, ...messages],
			tokenizer,
			message => {
				try {
					// For system message, always use tokenizer directly to avoid cache misses
					if (message.role === 'system') {
						return tokenizer.countTokens(message);
					}
					// For other messages, use cached token counts
					const tokens = getMessageTokens(message);
					// Ensure we always return a valid number
					return typeof tokens === 'number' && !Number.isNaN(tokens)
						? tokens
						: 0;
				} catch {
					// Fallback to simple estimation if tokenization fails
					return Math.ceil(
						((message.content || '') + (message.role || '')).length / 4,
					);
				}
			},
		);

		// Clean up tokenizer resources
		if (tokenizer.free) {
			tokenizer.free();
		}

		// Calculate tool definitions tokens (only when native tool calling is active)
		// When tools are disabled (XML fallback), definitions are in the system prompt instead
		const config = getAppConfig();
		const providerConfig = config.providers?.find(p => p.name === provider);
		const prefs = loadPreferences();
		const nativeToolsDisabled =
			providerConfig?.disableTools === true ||
			(providerConfig?.disableToolModels?.includes(model) ?? false) ||
			(prefs.tune?.enabled && prefs.tune.disableNativeTools);

		const toolDefinitions =
			toolManager && !nativeToolsDisabled
				? calculateToolDefinitionsTokens(
						Object.keys(toolManager.getToolRegistry()).length,
					)
				: 0;

		const breakdown = {
			...baseBreakdown,
			toolDefinitions,
			total: baseBreakdown.total + toolDefinitions,
		};

		// Get context limit: session override takes priority
		const sessionLimit = getSessionContextLimit();
		const contextLimit = sessionLimit ?? (await getModelContextLimit(model));
		const pricing = await getModelPricing(model);
		const sessionTracker = getCurrentSession();
		const sessionUsage = sessionTracker?.getUsageSummary() ?? null;
		const hasExactUsage =
			(sessionUsage?.billableUsage?.totalTokens ?? 0) > 0 &&
			sessionUsage?.cost != null;
		const estimatedBillableUsage = pricing
			? estimateBillableUsageFromBreakdown(breakdown)
			: null;
		const estimatedCost =
			pricing && estimatedBillableUsage
				? calculateUsageCost(estimatedBillableUsage, pricing)
				: null;

		return React.createElement(UsageDisplay, {
			key: `usage-${Date.now()}`,
			provider,
			model,
			contextLimit,
			currentTokens: breakdown.total,
			breakdown,
			messages,
			tokenizerName,
			getMessageTokens,
			pricing,
			billableUsage: hasExactUsage
				? (sessionUsage?.billableUsage ?? null)
				: estimatedBillableUsage,
			cost: hasExactUsage ? (sessionUsage?.cost ?? null) : estimatedCost,
			isEstimatedUsage: !hasExactUsage && estimatedBillableUsage !== null,
		});
	},
};
