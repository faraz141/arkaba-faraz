'use client';
import { useEffect, useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { MessageCircle, Send, Paperclip, ImageIcon, File, Clock, User, UserX, ChevronUp } from 'lucide-react';
import usePusher from '@/app/hooks/usePusher';

export default function ChatRoom() {
  // Declare all hooks first
  const { data: session, status } = useSession();
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [anonymous, setAnonymous] = useState(false);
  const [commentInputs, setCommentInputs] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [expandedComments, setExpandedComments] = useState({});
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState(null);

  // Define functions before they are used
  const loadMessages = async (pageNum = 1, append = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoadingMessages(true);
      }
      const response = await fetch(`/api/message?page=${pageNum}&limit=20`);
      if (!response.ok) {
        throw new Error('Failed to load messages');
      }
      const data = await response.json();
      if (append) {
        setMessages((prev) => [...data.messages, ...prev]);
      } else {
        setMessages(data.messages);
      }
      setPagination(data.pagination);
      setHasMore(data.pagination.hasMore);
    } catch (error) {
      console.error('Error loading messages:', error);
    } finally {
      setLoadingMessages(false);
      setLoadingMore(false);
    }
  };

  const loadMoreMessages = () => {
    if (hasMore && !loadingMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadMessages(nextPage, true);
    }
  };

  const sendMessage = async () => {
    if (!message && !file) return;
    setIsLoading(true);
    let fileUrl = null;
    if (file) {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      fileUrl = data.fileUrl;
    }
await fetch('/api/message', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    text: message,
    fileUrl,
    anonymous,
    userName: anonymous ? 'Anonymous' : session.user.name,
    fullName: session.user.name,
    email: session.user.email,
  }),
});

    setMessage('');
    setFile(null);
    setAnonymous(false);
    setIsLoading(false);
  };

  const postComment = async (messageId) => {
    const commentText = commentInputs[messageId];
    if (!commentText) return;
    await fetch('/api/comment', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    messageId,
    text: commentText,
    anonymous,
    userName: anonymous ? 'Anonymous' : session.user.name,
    fullName: session.user.name,
    email: session.user.email,
  }),
});

    setCommentInputs((prev) => ({ ...prev, [messageId]: '' }));
  };

  const toggleComments = (messageId) => {
    setExpandedComments((prev) => ({
      ...prev,
      [messageId]: !prev[messageId],
    }));
  };

  const getFileIcon = (fileUrl) => {
    const isImage = /\.(jpe?g|png|gif|webp|bmp)$/i.test(fileUrl || '');
    return isImage ? <ImageIcon className="h-4 w-4" /> : <File className="h-4 w-4" />;
  };

  const getUserInitials = (userName) => {
    return userName === 'Anonymous' ? 'A' : userName.charAt(0).toUpperCase();
  };

  // Real-time message updates
  usePusher('chat-channel', 'new-message', (data) => {
    setMessages((prev) => [...prev, data]);
  });

  usePusher('chat-channel', 'new-comment', (comment) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg._id === comment.messageId ? { ...msg, comments: [...(msg.comments || []), comment] } : msg
      )
    );
  });

  // Initial load
  useEffect(() => {
    loadMessages();
  }, []);

  // Check authentication status after all hooks
  if (status === 'loading') {
    return <p>Loading...</p>;
  }

  if (status === 'unauthenticated') {
    return <p>Access Denied</p>;
  }

  // Loading state for initial load
  if (loadingMessages) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
        <div className="max-w-4xl mx-auto">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="flex items-center justify-center h-64">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                <span className="text-lg">Loading messages...</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header with Logout Button */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
                <MessageCircle className="h-8 w-8 text-blue-600" />
                Chat Forum
              </CardTitle>
              <Button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Logout
              </Button>
            </div>
            <p className="text-muted-foreground">Connect and share with the community</p>
            {pagination && (
              <p className="text-xs text-muted-foreground">
                Showing {messages.length} of {pagination.total} messages
              </p>
            )}
          </CardHeader>
        </Card>
        {/* Messages Area */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Messages ({messages.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[500px] pr-4">
              {hasMore && (
                <div className="mb-4">
                  <Button
                    variant="outline"
                    onClick={loadMoreMessages}
                    disabled={loadingMore}
                    className="w-full gap-2"
                  >
                    {loadingMore ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        Loading older messages...
                      </>
                    ) : (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        Load older messages
                      </>
                    )}
                  </Button>
                </div>
              )}
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <MessageCircle className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground text-lg">No messages yet</p>
                  <p className="text-sm text-muted-foreground">Be the first to start the conversation!</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messages.map((msg) => {
                    const isImage = /\.(jpe?g|png|gif|webp|bmp)$/i.test(msg.fileUrl || '');
                    const messageComments = msg.comments || [];
                    const isExpanded = expandedComments[msg._id];
                    return (
                      <Card key={msg._id} className="border border-slate-200 hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3 mb-3">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback className={msg.user === 'Anonymous' ? 'bg-slate-500' : 'bg-blue-500'}>
                                {msg.user === 'Anonymous' ? (
                                  <UserX className="h-5 w-5" />
                                ) : (
                                  <User className="h-5 w-5" />
                                )}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-semibold text-sm">{msg.user}</span>
                                {msg.user === 'Anonymous' && (
                                  <Badge variant="secondary" className="text-xs">
                                    Anonymous
                                  </Badge>
                                )}
                                <div className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
                                  <Clock className="h-3 w-3" />
                                  {new Date(msg.createdAt).toLocaleString(undefined, {
                                                  dateStyle: 'medium',
                                                  timeStyle: 'short',
                                                })}

                                </div>
                              </div>
                                        {msg.text && (
                                          <p className="text-sm text-slate-700 mb-2 leading-relaxed break-words break-all whitespace-pre-wrap w-full overflow-x-auto">
                                            {msg.text}
                                          </p>
                                        )}
                              {msg.fileUrl && (
                                <div className="mt-3">
                                  {isImage ? (
                                    <div className="relative inline-block">
                                      <img
                                        src={msg.fileUrl || '/placeholder.svg'}
                                        alt="attachment"
                                        className="max-w-xs rounded-lg border shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                                        onClick={() => window.open(msg.fileUrl, '_blank')}
                                      />
                                    </div>
                                  ) : (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="gap-2 bg-transparent"
                                      onClick={() => window.open(msg.fileUrl, '_blank')}
                                    >
                                      {getFileIcon(msg.fileUrl)}
                                      View File
                                    </Button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          <Separator className="my-3" />
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => toggleComments(msg._id)}
                                className="text-xs text-muted-foreground hover:text-foreground"
                              >
                                <MessageCircle className="h-3 w-3 mr-1" />
                                {messageComments.length} {messageComments.length === 1 ? 'comment' : 'comments'}
                              </Button>
                            </div>
                            {(isExpanded || messageComments.length === 0) && (
                              <div className="space-y-2 ml-4">
                                {messageComments.map((comment) => (
                                  <div
                                    key={comment._id}
                                    className="flex gap-2 p-2 bg-slate-50 rounded-md border-l-2 border-blue-200"
                                  >
                                    <Avatar className="h-6 w-6">
                                      <AvatarFallback className="text-xs bg-slate-400">
                                        {getUserInitials(comment.user || 'User')}
                                      </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-medium">{comment.user || 'User'}</span>
                                        <span className="text-xs text-muted-foreground">
                                          {new Date(comment.createdAt).toLocaleTimeString()}
                                        </span>
                                      </div>
                                      <p className="text-xs text-slate-600">{comment.text}</p>
                                    </div>
                                  </div>
                                ))}
                                <div className="flex gap-2 mt-2">
                                  <Input
                                    placeholder="Write a comment..."
                                    className="text-sm h-8"
                                    value={commentInputs[msg._id] || ''}
                                    onChange={(e) =>
                                      setCommentInputs((prev) => ({ ...prev, [msg._id]: e.target.value }))
                                    }
                                    onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && postComment(msg._id)}
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => postComment(msg._id)}
                                    disabled={!commentInputs[msg._id]?.trim()}
                                    className="h-8 px-3"
                                  >
                                    <Send className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
        {/* New Message Input */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg">New Message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Your name"
                  value={anonymous ? '' : session.user.name}
                  disabled
                  className="w-full"
                />
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Button variant="outline" size="sm" className="gap-2 bg-transparent" asChild>
                    <span>
                      <Paperclip className="h-4 w-4" />
                      {file ? file.name : 'Attach File'}
                    </span>
                  </Button>
                </label>
                <input id="file-upload" type="file" onChange={(e) => setFile(e.target.files[0])} className="hidden" />
              </div>
            </div>
            <Textarea
              placeholder="Type your message here..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-[100px] resize-none"
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            />
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox id="anonymous" checked={anonymous} onCheckedChange={setAnonymous} />
                <label
                  htmlFor="anonymous"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Post as anonymous
                </label>
              </div>
              <Button
                onClick={sendMessage}
                disabled={(!message && !file) || isLoading}
                className="gap-2 min-w-[100px]"
              >
                {isLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {isLoading ? 'Sending...' : 'Send'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}