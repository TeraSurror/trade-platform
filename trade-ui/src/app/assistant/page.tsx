'use client';

import { ChatBot } from '@/components/chat-bot';

export default function AssistantPage() {
  return (
    <div className="h-screen bg-background">
      <div className="p-6 h-full">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">AI Assistant</h1>
          <p className="text-muted-foreground mt-2">
            Get help with trading decisions, market analysis, and portfolio management
          </p>
        </div>
        
        <div className="h-[calc(100vh-180px)]">
          <ChatBot standalone={true} />
        </div>
      </div>
    </div>
  );
}