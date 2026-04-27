/**
 * Usage tracker
 * Tracks current session usage
 */

import {randomBytes} from 'node:crypto';

import {getModelContextLimit} from '@/models/index';
import type {ModelPricing} from '@/models/models-types';
import type {Message} from '@/types/core';
import type {Tokenizer} from '@/types/tokenization';
import type {
	BillableUsage,
	CurrentSessionStats,
	SessionUsage,
	UsageCost,
} from '../types/usage';
import {calculateTokenBreakdown, calculateUsageCost} from './calculator';
import {addSession} from './storage';

function createEmptyBillableUsage(): BillableUsage {
	return {
		inputTokens: 0,
		outputTokens: 0,
		totalTokens: 0,
		reasoningTokens: 0,
		cachedInputTokens: 0,
	};
}

function createEmptyUsageCost(): UsageCost {
	return {
		inputUsd: 0,
		outputUsd: 0,
		totalUsd: 0,
	};
}

export class SessionTracker {
	private sessionId: string;
	private startTime: number;
	private provider: string;
	private model: string;
	private billableUsage: BillableUsage = createEmptyBillableUsage();
	private cost: UsageCost = createEmptyUsageCost();

	constructor(provider: string, model: string) {
		this.sessionId = this.generateSessionId();
		this.startTime = Date.now();
		this.provider = provider;
		this.model = model;
	}

	private generateSessionId(): string {
		return `${Date.now()}-${randomBytes(8).toString('hex')}`;
	}

	async getCurrentStats(
		messages: Message[],
		tokenizer: Tokenizer,
	): Promise<CurrentSessionStats> {
		const breakdown = calculateTokenBreakdown(messages, tokenizer);
		const contextLimit = await getModelContextLimit(this.model);
		const percentUsed = contextLimit
			? (breakdown.total / contextLimit) * 100
			: 0;

		return {
			tokens: breakdown,
			billableUsage: {...this.billableUsage},
			cost: {...this.cost},
			messageCount: messages.length,
			startTime: this.startTime,
			provider: this.provider,
			model: this.model,
			contextLimit,
			percentUsed,
		};
	}

	saveSession(messages: Message[], tokenizer: Tokenizer): void {
		const breakdown = calculateTokenBreakdown(messages, tokenizer);
		const duration = Date.now() - this.startTime;

		const session: SessionUsage = {
			id: this.sessionId,
			timestamp: this.startTime,
			provider: this.provider,
			model: this.model,
			tokens: breakdown,
			billableUsage: {...this.billableUsage},
			cost: {...this.cost},
			messageCount: messages.length,
			duration,
		};

		addSession(session);
	}

	updateProviderModel(provider: string, model: string): void {
		this.provider = provider;
		this.model = model;
	}

	recordBillableUsage(
		usage: BillableUsage,
		pricing: ModelPricing | null = null,
	): void {
		this.billableUsage = {
			inputTokens: this.billableUsage.inputTokens + usage.inputTokens,
			outputTokens: this.billableUsage.outputTokens + usage.outputTokens,
			totalTokens: this.billableUsage.totalTokens + usage.totalTokens,
			reasoningTokens:
				(this.billableUsage.reasoningTokens ?? 0) +
				(usage.reasoningTokens ?? 0),
			cachedInputTokens:
				(this.billableUsage.cachedInputTokens ?? 0) +
				(usage.cachedInputTokens ?? 0),
		};

		if (pricing) {
			const usageCost = calculateUsageCost(usage, pricing);
			this.cost = {
				inputUsd: this.cost.inputUsd + usageCost.inputUsd,
				outputUsd: this.cost.outputUsd + usageCost.outputUsd,
				totalUsd: this.cost.totalUsd + usageCost.totalUsd,
			};
		}
	}

	getUsageSummary(): {billableUsage: BillableUsage; cost: UsageCost} {
		return {
			billableUsage: {...this.billableUsage},
			cost: {...this.cost},
		};
	}

	getSessionInfo(): {
		id: string;
		startTime: number;
		provider: string;
		model: string;
	} {
		return {
			id: this.sessionId,
			startTime: this.startTime,
			provider: this.provider,
			model: this.model,
		};
	}
}

let currentSessionTracker: SessionTracker | null = null;

export function initializeSession(provider: string, model: string): void {
	currentSessionTracker = new SessionTracker(provider, model);
}

export function getCurrentSession(): SessionTracker | null {
	return currentSessionTracker;
}

export function recordCurrentUsage(
	provider: string,
	model: string,
	usage: BillableUsage,
	pricing: ModelPricing | null = null,
): void {
	if (!currentSessionTracker) {
		currentSessionTracker = new SessionTracker(provider, model);
	}

	currentSessionTracker.updateProviderModel(provider, model);
	currentSessionTracker.recordBillableUsage(usage, pricing);
}

export function clearCurrentSession(): void {
	currentSessionTracker = null;
}
