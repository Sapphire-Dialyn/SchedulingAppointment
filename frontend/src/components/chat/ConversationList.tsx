"use client";

import React from "react";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import { Input } from "../ui/input";
import { Search } from "lucide-react";

interface Conversation {
    id: string;
    name: string;
    avatar: string;
    lastMessage: string;
    time: string;
    unread: boolean;
    online: boolean;
    type: "doctor" | "support";
    specialty?: string;
}

interface ConversationListProps {
    conversations: Conversation[];
    selectedChat: string | null;
    setSelectedChat: React.Dispatch<React.SetStateAction<string | null>>;
    searchTerm: string;
    setSearchTerm: React.Dispatch<React.SetStateAction<string>>;
}

export const ConversationList: React.FC<ConversationListProps> = ({
    conversations,
    selectedChat,
    setSelectedChat,
    searchTerm,
    setSearchTerm,
}) => {
    const filteredConversations = conversations.filter(
        (c) =>
            c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (c.specialty?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    );

    return (
        <div className="lg:col-span-5 xl:col-span-3 h-full">
            <Card className="h-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border-blue-200/50 dark:border-blue-800/50 shadow-xl shadow-blue-500/10 h-full flex flex-col">
                <CardHeader className="pb-4">
                    <CardTitle className="flex items-center justify-between text-slate-800 dark:text-slate-200">
                        <span className="flex items-center">
                            <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full mr-3"></div>
                            Cuộc trò chuyện
                        </span>
                        <Badge
                            variant="secondary"
                            className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                        >
                            {conversations.length}
                        </Badge>
                    </CardTitle>
                    <div className="relative">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-blue-400" />
                        <Input
                            placeholder="Tìm kiếm cuộc trò chuyện..."
                            className="pl-10 bg-blue-50/50 dark:bg-blue-950/50 border-blue-200 dark:border-blue-800 focus:border-blue-400 dark:focus:border-blue-600"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            aria-label="Tìm kiếm cuộc trò chuyện"
                        />
                    </div>
                </CardHeader>

                <CardContent className="p-0 overflow-y-auto max-h-full">
                    <div className="space-y-1">
                        {filteredConversations.length > 0 ? (
                            filteredConversations.map((conversation) => {
                                const isSelected = selectedChat === conversation.id;

                                return (
                                    <div
                                        key={conversation.id}
                                        className={`p-4 cursor-pointer transition-all duration-300 hover:bg-blue-50/70 dark:hover:bg-blue-950/50 ${isSelected
                                            ? "bg-gradient-to-r from-blue-100 to-cyan-100 dark:from-blue-900 dark:to-cyan-900 border-r-4 border-blue-500"
                                            : ""
                                            }`}
                                        onClick={() => setSelectedChat(conversation.id)}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                setSelectedChat(conversation.id);
                                            }
                                        }}
                                        aria-pressed={isSelected}
                                        aria-label={`Chọn cuộc trò chuyện với ${conversation.name}`}
                                    >
                                        <div className="flex items-center space-x-3">
                                            <div className="relative">
                                                <Avatar className="h-12 w-12 ring-2 ring-blue-200 dark:ring-blue-800">
                                                    <AvatarImage
                                                        src={conversation.avatar}
                                                        alt={conversation.name}
                                                    />
                                                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-cyan-500 text-white">
                                                        {conversation.name.charAt(0)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span
                                                    className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 
                                                        ${conversation.online ? "bg-green-500" : "bg-gray-400"}`}
                                                    title={conversation.online ? "Đang hoạt động" : "Ngoại tuyến"}
                                                    aria-label={conversation.online ? "Đang hoạt động" : "Ngoại tuyến"}
                                                />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between mb-1">
                                                    <h4 className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                                                        {conversation.name}
                                                    </h4>
                                                    <time
                                                        className="text-xs text-slate-500 dark:text-slate-400"
                                                        dateTime={new Date().toISOString()}
                                                    >
                                                        {conversation.time}
                                                    </time>
                                                </div>

                                                <p
                                                    className={`text-sm truncate mb-2 ${conversation.unread
                                                        ? "font-semibold text-slate-800 dark:text-white"
                                                        : "text-slate-600 dark:text-slate-400"
                                                        }`}
                                                >
                                                    {conversation.lastMessage}
                                                </p>

                                                <div className="flex items-center justify-between">
                                                    {conversation.specialty && (
                                                        <Badge
                                                            variant="outline"
                                                            className="text-xs bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800"
                                                        >
                                                            {conversation.specialty}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <p className="p-4 text-center text-gray-500 dark:text-gray-400">
                                Không có kết quả
                            </p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
