/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type HandleType = 'top' | 'bottom' | 'left' | 'right';

export interface NodeData {
  id: string;
  type: 'trigger' | 'processing' | 'storage' | 'analytics';
  title: string;
  description?: string;
  metrics?: { label: string; value: string; color?: string }[];
  image?: string;
  status?: 'active' | 'idle' | 'error';
  position: { x: number; y: number };
}

export interface Connection {
  id: string;
  sourceId: string;
  sourceHandle: HandleType;
  targetId: string;
  targetHandle: HandleType;
}
