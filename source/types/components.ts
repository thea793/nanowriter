import {ReactNode} from 'react';

import type {ModelPricing} from '@/models/models-types';
import type {BillableUsage, UsageCost} from '@/types/usage';

export interface AssistantMessageProps {
	message: string;
	model: string;
	turnUsage?: BillableUsage | null;
	turnCost?: UsageCost | null;
	isEstimatedCost?: boolean;
}

export interface ChatQueueProps {
	staticComponents?: ReactNode[];
	queuedComponents?: ReactNode[];
}

export type Completion = {name: string; isCustom: boolean};

export interface ToolExecutionIndicatorProps {
	toolName: string;
	currentIndex: number;
	totalTools: number;
}

export interface UserMessageProps {
	message: string;
	tokenContent?: string; // Full assembled content for accurate token counting
	pricing?: ModelPricing | null;
}
