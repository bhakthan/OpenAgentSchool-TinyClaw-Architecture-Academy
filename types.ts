import { LucideIcon } from 'lucide-react';
import React from 'react';

export interface FileNode {
  name: string;
  type: 'file' | 'directory';
  children?: FileNode[];
  content?: string;
  description?: string;
}

export interface Section {
  id: string;
  title: string;
  icon: LucideIcon;
  description: string;
  content: React.ReactNode;
}

export interface AgentMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export interface SystemConcept {
  title: string;
  description: string;
  analogy: string;
  application: string;
  iconName: 'RefreshCcw' | 'Sparkles' | 'Network'; 
}

export interface Scenario {
  id: string;
  title: string;
  domain: string;
  description: string;
  steps: { role: string; action: string; iconName: string }[];
  prd: string;
  trd: string;
}

export interface SetupSection {
    title: string;
    items: { label: string; desc: string; iconName: string }[];
}

export enum LearningOutcome {
  DISTRIBUTED_SYSTEMS = 'Building Distributed Systems',
  ISOLATED_CONTEXTS = 'Managing Isolated Agent Contexts',
  REAL_TIME_COMMS = 'Real-time Platform Communication',
  ACTOR_MODEL = 'Actor-Model Architecture',
  PERSISTENCE = 'File-based Persistence & Recovery'
}