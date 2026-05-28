'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Bell, 
  Send, 
  Users, 
  Settings as SettingsIcon,
  Globe,
  AlertCircle,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { useBroadcastNotificationMutation } from '@/services/notificationService';

interface BroadcastNotificationData {
  title: string;
  content: string;
  type: 'INFO' | 'WARNING' | 'URGENT' | 'ANNOUNCEMENT';
}

export default function AdminSettingsPage() {
  const [notificationData, setNotificationData] = useState<BroadcastNotificationData>({
    title: '',
    content: '',
    type: 'INFO'
  });
  const [lastSent, setLastSent] = useState<Date | null>(null);
  
  const [broadcastNotification, { isLoading }] = useBroadcastNotificationMutation();

  const handleInputChange = (field: keyof BroadcastNotificationData, value: string) => {
    setNotificationData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSendBroadcast = async () => {
    if (!notificationData.title.trim() || !notificationData.content.trim()) {
      toast.error('Vui lòng nhập đầy đủ tiêu đề và nội dung thông báo');
      return;
    }

    try {
      await broadcastNotification(notificationData).unwrap();
      toast.success('Thông báo đã được gửi thành công đến tất cả người dùng!');
      setLastSent(new Date());
      
      // Reset form
      setNotificationData({
        title: '',
        content: '',
        type: 'INFO'
      });
    } catch (error) {
      console.error('Error sending broadcast:', error);
      toast.error('Có lỗi xảy ra khi gửi thông báo');
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'INFO': return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700';
      case 'WARNING': return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-700';
      case 'URGENT': return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700';
      case 'ANNOUNCEMENT': return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700';
      default: return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:border-gray-600';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'INFO': return <Bell className="h-4 w-4" />;
      case 'WARNING': return <AlertCircle className="h-4 w-4" />;
      case 'URGENT': return <AlertCircle className="h-4 w-4" />;
      case 'ANNOUNCEMENT': return <CheckCircle2 className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Cài đặt hệ thống</h1>
          <p className="text-muted-foreground mt-1">
            Quản lý thông báo và cài đặt hệ thống
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <SettingsIcon className="h-8 w-8 text-primary" />
        </div>
      </div>

      <Tabs defaultValue="notifications" className="space-y-4">
        <TabsList>
          <TabsTrigger value="notifications" className="flex items-center space-x-2">
            <Bell className="h-4 w-4" />
            <span>Thông báo</span>
          </TabsTrigger>
          <TabsTrigger value="system" className="flex items-center space-x-2">
            <SettingsIcon className="h-4 w-4" />
            <span>Hệ thống</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="notifications" className="space-y-4">
          {/* Broadcast Notification Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="h-5 w-5 text-primary" />
                <span>Gửi thông báo toàn hệ thống</span>
              </CardTitle>
              <CardDescription>
                Gửi thông báo đến tất cả người dùng đang hoạt động trong hệ thống
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Notification Type */}
              <div className="space-y-2">
                <Label htmlFor="type">Loại thông báo</Label>
                <Select
                  value={notificationData.type}
                  onValueChange={(value: 'INFO' | 'WARNING' | 'URGENT' | 'ANNOUNCEMENT') => handleInputChange('type', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn loại thông báo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INFO">
                      <div className="flex items-center space-x-2">
                        <Bell className="h-4 w-4" />
                        <span>Thông tin</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="WARNING">
                      <div className="flex items-center space-x-2">
                        <AlertCircle className="h-4 w-4" />
                        <span>Cảnh báo</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="URGENT">
                      <div className="flex items-center space-x-2">
                        <AlertCircle className="h-4 w-4" />
                        <span>Khẩn cấp</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="ANNOUNCEMENT">
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Thông báo</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Tiêu đề</Label>
                <Input
                  id="title"
                  placeholder="Nhập tiêu đề thông báo..."
                  value={notificationData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  className="w-full"
                />
              </div>

              {/* Content */}
              <div className="space-y-2">
                <Label htmlFor="content">Nội dung</Label>
                <Textarea
                  id="content"
                  placeholder="Nhập nội dung thông báo..."
                  value={notificationData.content}
                  onChange={(e) => handleInputChange('content', e.target.value)}
                  rows={4}
                  className="w-full"
                />
              </div>

              {/* Preview */}
              {(notificationData.title || notificationData.content) && (
                <div className="space-y-2">
                  <Label>Xem trước thông báo</Label>
                  <div className="border rounded-lg p-4 bg-muted/30">
                    {/* Preview as Toast */}
                    <div className="mb-4">
                      <Label className="text-xs text-muted-foreground">Toast notification:</Label>
                      <div className="mt-2 p-3 bg-background border rounded-md shadow-sm">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg">📢</span>
                          <span className="font-medium text-sm">
                            {notificationData.title || 'Tiêu đề thông báo'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Preview as Notification Dropdown */}
                    <div>
                      <Label className="text-xs text-muted-foreground">Notification dropdown:</Label>
                      <div className="mt-2 p-3 bg-background border rounded-md">
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-full ${getTypeColor(notificationData.type)}`}>
                            {getTypeIcon(notificationData.type)}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center space-x-2">
                              <h4 className="font-semibold text-sm">
                                {notificationData.title || 'Tiêu đề thông báo'}
                              </h4>
                              <Badge className={`text-xs ${getTypeColor(notificationData.type)}`}>
                                {notificationData.type}
                              </Badge>
                              <div className="h-2 w-2 bg-blue-500 rounded-full" />
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {notificationData.content || 'Nội dung thông báo sẽ hiển thị ở đây...'}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs">
                                CUSTOM
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                Vừa xong
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Send Button */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4" />
                  <span>Gửi đến tất cả người dùng đang hoạt động</span>
                </div>
                <Button
                  onClick={handleSendBroadcast}
                  disabled={isLoading || !notificationData.title.trim() || !notificationData.content.trim()}
                  className="flex items-center space-x-2"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>{isLoading ? 'Đang gửi...' : 'Gửi thông báo'}</span>
                </Button>
              </div>

              {/* Last sent info */}
              {lastSent && (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    Thông báo cuối cùng đã được gửi lúc: {lastSent.toLocaleString('vi-VN')}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cài đặt hệ thống</CardTitle>
              <CardDescription>
                Các cài đặt chung cho hệ thống
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Tính năng này sẽ được phát triển trong tương lai.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
} 