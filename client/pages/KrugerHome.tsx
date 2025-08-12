import React, { useState, useEffect } from "react";
import { Search, Mic, Shield, Zap, Globe, Eye, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import StartupAnimation from "@/components/StartupAnimation";
import HomeWidgets from "@/components/HomeWidgets";
import { useVoiceRecognition } from "@/hooks/use-voice-recognition";
import { useMetaSearch } from "@/hooks/use-meta-search";
import { motion } from "framer-motion";

interface KrugerHomeProps {
  onSearch: (query: string, searchEngine?: string) => void;
}

export default function KrugerHome({ onSearch }: KrugerHomeProps) {
  const [showStartupAnimation, setShowStartupAnimation] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const voice = useVoiceRecognition();
  const { settings, updateSettings } = useMetaSearch();
  const selectedEngine = settings.selectedEngine;
  const setSelectedEngine = (engine: string) => updateSettings({ selectedEngine: engine });

  const quickLinks = [
    { name: "Gmail", url: "https://gmail.com", icon: "📧" },
    { name: "YouTube", url: "https://youtube.com", icon: "📺" },
    { name: "GitHub", url: "https://github.com", icon: "💻" },
    { name: "Stack Overflow", url: "https://stackoverflow.com", icon: "❓" },
    { name: "Reddit", url: "https://reddit.com", icon: "🤖" },
    { name: "Wikipedia", url: "https://wikipedia.org", icon: "📚" },
  ];

  useEffect(() => {
    if (voice.transcript && !voice.isListening) {
      setSearchQuery(voice.transcript);
      handleSearch(voice.transcript);
      voice.resetTranscript();
    }
  }, [voice.transcript, voice.isListening]);

  const handleSearch = (query: string = searchQuery) => {
    if (query.trim()) {
      onSearch(query, selectedEngine);
    }
  };

  const handleVoiceSearch = async () => {
    if (voice.isListening) {
      voice.stopListening();
    } else {
      await voice.startListening();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <>
      {/* Startup Animation */}
      {showStartupAnimation && (
        <StartupAnimation
          onComplete={() => {
            console.log("KrugerHome: Startup animation completed");
            setShowStartupAnimation(false);
          }}
        />
      )}

      {/* Main Content */}
      {!showStartupAnimation && (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
          {/* Animated Background */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-400 rounded-full filter blur-3xl animate-pulse-slow"></div>
            <div
              className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-400 rounded-full filter blur-3xl animate-pulse-slow"
              style={{ animationDelay: "2s" }}
            ></div>
          </div>

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4">
            {/* Logo and Title */}
            <div className="mb-8 text-center animate-fade-in">
              <div className="text-6xl font-bold mb-2 text-gradient bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent animate-glow">
                KRUGERX
              </div>
              <div className="text-xl text-slate-600 font-light tracking-wider">
                Your Secure Browser Companion
              </div>
            </div>

            {/* Search Bar */}
            <div className="w-full max-w-4xl mx-auto mb-8 relative">
              {/* Animated background glow */}
              <div className="absolute -inset-4 bg-gradient-to-r from-blue-400/20 via-indigo-500/20 to-purple-400/20 rounded-3xl blur-2xl opacity-60 animate-pulse"></div>
              
              {/* Main search container */}
              <div className="relative bg-white/80 backdrop-blur-xl rounded-3xl border border-white/20 shadow-2xl">
                <div className="flex items-center p-2">
                  {/* Search Engine Selector */}
                  <select
                    value={selectedEngine}
                    onChange={(e) => setSelectedEngine(e.target.value)}
                    className="px-3 py-2 bg-transparent border-r border-slate-200 text-slate-600 text-sm focus:outline-none"
                  >
                    <option value="google">Google</option>
                    <option value="bing">Bing</option>
                    <option value="duckduckgo">DuckDuckGo</option>
                    <option value="brave">Brave</option>
                  </select>

                  {/* Search Input */}
                  <Input
                    type="text"
                    placeholder="Search the web securely..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="flex-1 border-0 bg-transparent text-slate-800 placeholder-slate-500 text-lg px-4 py-3 focus:ring-0 focus:outline-none"
                  />

                  {/* Voice Search Button */}
                  <Button
                    onClick={handleVoiceSearch}
                    variant="ghost"
                    size="sm"
                    className={`mr-2 transition-all duration-200 ${
                      voice.isListening
                        ? "text-red-500 bg-red-50 hover:bg-red-100"
                        : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <Mic className="h-5 w-5" />
                  </Button>

                  {/* Search Button */}
                  <Button
                    onClick={() => handleSearch()}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-2xl transition-all duration-200 transform hover:scale-105 shadow-lg"
                  >
                    <Search className="h-5 w-5 mr-2" />
                    Search
                  </Button>
                </div>
              </div>

              {/* Voice status indicator */}
              {voice.isListening && (
                <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2 bg-red-500 text-white px-4 py-2 rounded-full text-sm animate-pulse">
                  🎤 Listening... Say your search query
                </div>
              )}
            </div>

            {/* Quick Links Grid */}
            <div className="w-full max-w-4xl mx-auto mb-8">
              <h3 className="text-lg font-semibold text-slate-700 mb-4 text-center">
                Quick Access
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {quickLinks.map((link, index) => (
                  <motion.div
                    key={link.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Card
                      className="bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80 transition-all duration-200 cursor-pointer group"
                      onClick={() => onSearch(link.url)}
                    >
                      <CardContent className="p-4 text-center">
                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform duration-200">
                          {link.icon}
                        </div>
                        <div className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
                          {link.name}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Feature Highlights */}
            <div className="w-full max-w-4xl mx-auto">
              <h3 className="text-lg font-semibold text-slate-700 mb-4 text-center">
                Why Choose KrugerX?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80 transition-all duration-200">
                  <CardContent className="p-6 text-center">
                    <Shield className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-slate-800 mb-2">Enhanced Privacy</h4>
                    <p className="text-slate-600 text-sm">
                      Built-in ad blocking, tracker protection, and secure browsing features
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80 transition-all duration-200">
                  <CardContent className="p-6 text-center">
                    <Zap className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-slate-800 mb-2">AI-Powered</h4>
                    <p className="text-slate-600 text-sm">
                      Intelligent search suggestions and smart browsing assistance
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-white/60 backdrop-blur-sm border-white/20 hover:bg-white/80 transition-all duration-200">
                  <CardContent className="p-6 text-center">
                    <Globe className="h-12 w-12 text-purple-500 mx-auto mb-4" />
                    <h4 className="text-lg font-semibold text-slate-800 mb-2">Fast & Secure</h4>
                    <p className="text-slate-600 text-sm">
                      Optimized performance with enterprise-grade security protocols
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>

          {/* Home Widgets */}
          <HomeWidgets />
        </div>
      )}
    </>
  );
}

