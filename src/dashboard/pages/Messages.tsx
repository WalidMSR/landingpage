import React, { useState, useEffect, useRef } from 'react';
import { Search, Send, Phone, Video, MoreVertical, ChevronLeft, Image, Mic, StopCircle, Paperclip, Film } from 'lucide-react';
import { Card } from '../components/ui-ortho/Card';
import { Input } from '../components/ui-ortho/Input';
import { Button } from '../components/ui-ortho/Button';
import { Avatar } from '../components/ui-ortho/Avatar';
import { Badge } from '../components/ui-ortho/Badge';
import { mockUsers, mockPatients } from '../data/mockData';
import { v4 as uuidv4 } from 'uuid';

interface Conversation {
  id: string;
  participantId: string;
  lastMessage: string;
  timestamp: string;
  unread: number;
}

interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: string;
  type: 'text' | 'voice' | 'image' | 'video';
  mediaUrl?: string;
  thumbnailUrl?: string;
}

// Mock conversations data
const mockConversations: Conversation[] = [
  {
    id: '1',
    participantId: '1',
    lastMessage: "D'accord, merci pour ces précisions.",
    timestamp: '2024-03-15T10:30:00',
    unread: 2,
  },
  {
    id: '2',
    participantId: '2',
    lastMessage: "Je confirme le rendez-vous de demain.",
    timestamp: '2024-03-15T09:15:00',
    unread: 0,
  },
  {
    id: '3',
    participantId: '3',
    lastMessage: "Pouvez-vous me renvoyer les exercices ?",
    timestamp: '2024-03-14T16:45:00',
    unread: 1,
  },
];

// Mock messages
const initialMockMessages: Message[] = [
  {
    id: '1',
    senderId: '1',
    content: "Bonjour, j'ai une question concernant les exercices à faire à la maison.",
    timestamp: '2024-03-15T10:25:00',
    type: 'text',
  },
  {
    id: '2',
    senderId: 'current-user',
    content: "Bien sûr, je vous écoute. Quels exercices vous posent problème ?",
    timestamp: '2024-03-15T10:27:00',
    type: 'text',
  },
  {
    id: '3',
    senderId: '1',
    content: "C'est l'exercice de répétition des syllabes. Je ne suis pas sûre de bien le faire.",
    timestamp: '2024-03-15T10:28:00',
    type: 'text',
  },
  {
    id: '4',
    senderId: 'current-user',
    content: "Je comprends. Pour cet exercice, il est important de bien articuler chaque syllabe distinctement. Prenez votre temps et n'hésitez pas à vous enregistrer pour vous écouter.",
    timestamp: '2024-03-15T10:29:00',
    type: 'text',
  },
  {
    id: '5',
    senderId: '1',
    content: "D'accord, merci pour ces précisions.",
    timestamp: '2024-03-15T10:30:00',
    type: 'text',
  },
];

export const Messages: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>(initialMockMessages);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const isMobile = windowWidth < 768;
  const showConversationList = !isMobile || !selectedConversation;
  const showConversation = !isMobile || selectedConversation;

  const filteredConversations = mockConversations.filter(conversation => {
    const participant = mockPatients.find(p => p.id === conversation.participantId);
    const searchString = `${participant?.firstName} ${participant?.lastName}`.toLowerCase();
    return searchString.includes(searchTerm.toLowerCase());
  });

  const getParticipantName = (participantId: string) => {
    const participant = mockPatients.find(p => p.id === participantId);
    return participant ? `${participant.firstName} ${participant.lastName}` : 'Inconnu';
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      const message: Message = {
        id: uuidv4(),
        senderId: 'current-user',
        content: newMessage,
        timestamp: new Date().toISOString(),
        type: 'text',
      };
      setMessages(prev => [...prev, message]);
      setNewMessage('');
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        
        const message: Message = {
          id: uuidv4(),
          senderId: 'current-user',
          content: 'Message vocal',
          timestamp: new Date().toISOString(),
          type: 'voice',
          mediaUrl: url,
        };
        
        setMessages(prev => [...prev, message]);
        setAudioChunks([]);
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setAudioChunks(chunks);
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      setIsRecording(false);
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const message: Message = {
        id: uuidv4(),
        senderId: 'current-user',
        content: file.name,
        timestamp: new Date().toISOString(),
        type: 'image',
        mediaUrl: url,
      };
      setMessages(prev => [...prev, message]);
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const videoUrl = URL.createObjectURL(file);
      
      // Create a video thumbnail
      const video = document.createElement('video');
      video.src = videoUrl;
      video.onloadeddata = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        const thumbnailUrl = canvas.toDataURL('image/jpeg');

        const message: Message = {
          id: uuidv4(),
          senderId: 'current-user',
          content: file.name,
          timestamp: new Date().toISOString(),
          type: 'video',
          mediaUrl: videoUrl,
          thumbnailUrl: thumbnailUrl,
        };
        setMessages(prev => [...prev, message]);
      };
    }
  };

  const renderMessage = (message: Message) => {
    const isCurrentUser = message.senderId === 'current-user';
    
    return (
      <div
        key={message.id}
        className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
      >
        <div
          className={`max-w-[70%] rounded-lg p-3 ${
            isCurrentUser
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-900'
          }`}
        >
          {message.type === 'text' && (
            <p className="text-sm">{message.content}</p>
          )}
          
          {message.type === 'voice' && message.mediaUrl && (
            <div className="flex items-center space-x-2">
              <Mic size={16} />
              <audio src={message.mediaUrl} controls className="max-w-[200px]" />
            </div>
          )}
          
          {message.type === 'image' && message.mediaUrl && (
            <div className="space-y-2">
              <img 
                src={message.mediaUrl} 
                alt="Image partagée" 
                className="rounded-lg max-w-full"
              />
            </div>
          )}

          {message.type === 'video' && message.mediaUrl && (
            <div className="space-y-2">
              <video 
                src={message.mediaUrl} 
                controls 
                poster={message.thumbnailUrl}
                className="rounded-lg max-w-full"
              >
                Votre navigateur ne supporte pas la lecture de vidéos.
              </video>
            </div>
          )}
          
          <p className={`text-xs mt-1 ${
            isCurrentUser ? 'text-blue-100' : 'text-gray-500'
          }`}>
            {formatTime(message.timestamp)}
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-12rem)]">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Messagerie</h2>
      </div>

      <div className="grid md:grid-cols-[350px_1fr] gap-6 h-full">
        {/* Conversations List */}
        <div 
          className={`
            ${showConversationList ? 'block' : 'hidden'}
            ${isMobile && selectedConversation ? 'hidden' : 'block'}
            bg-white rounded-lg shadow-sm border border-gray-200
          `}
        >
          <div className="p-4 border-b border-gray-200">
            <Input
              placeholder="Rechercher une conversation..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<Search size={18} />}
            />
          </div>
          <div className="overflow-y-auto" style={{ height: 'calc(100% - 80px)' }}>
            {filteredConversations.map((conversation) => (
              <button
                key={conversation.id}
                className={`w-full p-4 flex items-start space-x-3 hover:bg-gray-50 transition-colors border-b border-gray-200 ${
                  selectedConversation === conversation.id ? 'bg-blue-50' : ''
                }`}
                onClick={() => setSelectedConversation(conversation.id)}
              >
                <Avatar
                  src={mockUsers.find(u => u.id === conversation.participantId)?.avatar}
                  alt={getParticipantName(conversation.participantId)}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {getParticipantName(conversation.participantId)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatTime(conversation.timestamp)}
                    </p>
                  </div>
                  <p className="text-sm text-gray-500 truncate">{conversation.lastMessage}</p>
                </div>
                {conversation.unread > 0 && (
                  <Badge variant="primary" size="sm">
                    {conversation.unread}
                  </Badge>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div 
          className={`
            ${showConversation ? 'block' : 'hidden'}
            ${isMobile && !selectedConversation ? 'hidden' : 'block'}
            bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col
          `}
        >
          {selectedConversation ? (
            <>
              <div className="p-4 border-b border-gray-200 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {isMobile && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<ChevronLeft size={20} />}
                      onClick={() => setSelectedConversation(null)}
                    />
                  )}
                  <Avatar
                    src={mockUsers.find(u => u.id === mockConversations.find(c => c.id === selectedConversation)?.participantId)?.avatar}
                    alt="User"
                    size="sm"
                  />
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">
                      {getParticipantName(mockConversations.find(c => c.id === selectedConversation)?.participantId || '')}
                    </h3>
                    <p className="text-xs text-gray-500">En ligne</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="sm" icon={<Phone size={18} />} />
                  <Button variant="ghost" size="sm" icon={<Video size={18} />} />
                  <Button variant="ghost" size="sm" icon={<MoreVertical size={18} />} />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map(renderMessage)}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                  />
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    ref={videoInputRef}
                    onChange={handleVideoUpload}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    icon={<Image size={18} />}
                    onClick={() => fileInputRef.current?.click()}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    icon={<Film size={18} />}
                    onClick={() => videoInputRef.current?.click()}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    icon={isRecording ? <StopCircle size={18} /> : <Mic size={18} />}
                    onClick={isRecording ? stopRecording : startRecording}
                    className={isRecording ? 'text-red-500' : ''}
                  />
                  <Input
                    placeholder="Écrivez votre message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    fullWidth
                  />
                  <Button
                    type="submit"
                    variant="primary"
                    icon={<Send size={18} />}
                    disabled={!newMessage.trim() && !isRecording}
                  />
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-500">Sélectionnez une conversation pour commencer</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};