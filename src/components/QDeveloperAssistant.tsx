import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Send, Upload, Brain, Target, BarChart3 } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  suggestedActions?: Array<{
    id: string;
    label: string;
    type: 'question' | 'action' | 'analysis';
    priority: 'high' | 'medium' | 'low';
  }>;
}

interface QDeveloperAssistantProps {
  onArchitectureGenerated?: (architecture: any) => void;
}

export const QDeveloperAssistant: React.FC<QDeveloperAssistantProps> = ({
  onArchitectureGenerated
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Initialize with welcome message
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        content: `Hello! I'm your AI assistant for machine learning, similar to Amazon Q Developer in SageMaker Canvas. 

I can help you:
• 🎯 Understand your ML problem and classify it
• 📊 Analyze your dataset for quality issues  
• 🧠 Generate neural network architectures automatically
• 📈 Suggest evaluation metrics and preprocessing steps
• 🔄 Guide you through the entire ML workflow

Tell me about your machine learning problem, or upload a dataset to get started!`,
        timestamp: Date.now(),
        suggestedActions: [
          {
            id: 'describe_problem',
            label: 'Describe your ML problem',
            type: 'question',
            priority: 'high'
          },
          {
            id: 'upload_data',
            label: 'Upload dataset',
            type: 'action',
            priority: 'high'
          },
          {
            id: 'example_problem',
            label: 'Show me an example',
            type: 'action',
            priority: 'medium'
          }
        ]
      }]);
    }
  }, [isOpen]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() && !uploadedFile) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue || (uploadedFile ? `Uploaded file: ${uploadedFile.name}` : ''),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Call AI assistant API (client-side)
      const { processAIMessage } = await import('@/lib/api/ai-assistant-api');
      
      const aiResponse = await processAIMessage(
        inputValue, 
        uploadedFile ? {
          name: uploadedFile.name,
          size: uploadedFile.size,
          type: uploadedFile.type
        } : undefined
      );

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiResponse.message,
        timestamp: Date.now(),
        suggestedActions: aiResponse.suggestedActions
      };

      setMessages(prev => [...prev, assistantMessage]);

      // Handle architecture generation
      if (aiResponse.architecture && onArchitectureGenerated) {
        onArchitectureGenerated(aiResponse.architecture);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again.',
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setIsLoading(false);
    setUploadedFile(null);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
    }
  };

  const handleSuggestedAction = (action: { id: string; label: string }) => {
    let message = '';
    switch (action.id) {
      case 'describe_problem':
        message = 'I want to build a machine learning model for ';
        break;
      case 'upload_data':
        document.getElementById('file-input')?.click();
        return;
      case 'example_problem':
        message = 'Show me an example of credit risk classification for loan default prediction';
        break;
      default:
        message = action.label;
    }
    setInputValue(message);
  };

  if (!isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 h-12 w-12 rounded-full shadow-lg bg-blue-600 hover:bg-blue-700"
        size="sm"
      >
        <Brain className="h-6 w-6 text-white" />
      </Button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 w-96 h-[600px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-2">
          <Brain className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold text-sm">Q Developer Assistant</h3>
        </div>
        <Button
          onClick={() => setIsOpen(false)}
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
        >
          ×
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg p-3 ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white ml-4'
                  : 'bg-gray-100 dark:bg-gray-800 mr-4'
              }`}
            >
              <div className="text-sm whitespace-pre-wrap">{message.content}</div>
              
              {/* Suggested Actions */}
              {message.suggestedActions && message.suggestedActions.length > 0 && (
                <div className="mt-3 space-y-2">
                  {message.suggestedActions.map((action) => (
                    <Button
                      key={action.id}
                      onClick={() => handleSuggestedAction(action)}
                      variant="outline"
                      size="sm"
                      className={`text-xs w-full justify-start ${
                        action.priority === 'high' ? 'border-blue-200' : 'border-gray-200'
                      }`}
                    >
                      {action.type === 'question' && <MessageSquare className="h-3 w-3 mr-1" />}
                      {action.type === 'action' && <Target className="h-3 w-3 mr-1" />}
                      {action.type === 'analysis' && <BarChart3 className="h-3 w-3 mr-1" />}
                      {action.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3 mr-4">
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span className="text-sm">Thinking...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4">
        {uploadedFile && (
          <div className="mb-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs">
            📎 {uploadedFile.name}
            <Button
              onClick={() => setUploadedFile(null)}
              variant="ghost"
              size="sm"
              className="h-4 w-4 p-0 ml-2"
            >
              ×
            </Button>
          </div>
        )}
        
        <div className="flex items-end space-x-2">
          <div className="flex-1">
            <Textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Describe your ML problem or ask a question..."
              className="min-h-[60px] resize-none text-sm"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
          </div>
          <div className="flex flex-col space-y-1">
            <input
              type="file"
              id="file-input"
              className="hidden"
              accept=".csv,.json,.xlsx"
              onChange={handleFileUpload}
            />
            <Button
              onClick={() => document.getElementById('file-input')?.click()}
              variant="outline"
              size="sm"
              className="h-8 w-8 p-0"
              title="Upload dataset"
            >
              <Upload className="h-4 w-4" />
            </Button>
            <Button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() && !uploadedFile}
              size="sm"
              className="h-8 w-8 p-0"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};