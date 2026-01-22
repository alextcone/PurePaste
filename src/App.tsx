/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clipboard, 
  Check, 
  Trash2, 
  FileText, 
  Maximize2, 
  Minimize2,
  Info,
  Github,
  Terminal
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [text, setText] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text/plain');
    
    // Insert at cursor position
    const start = textareaRef.current?.selectionStart || 0;
    const end = textareaRef.current?.selectionEnd || 0;
    const newText = text.substring(0, start) + pastedText + text.substring(end);
    
    setText(newText);
    
    // Set cursor position after paste (async to wait for render)
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + pastedText.length;
      }
    }, 0);
  };

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  const handleClear = () => {
    setText('');
    textareaRef.current?.focus();
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = text.length;
  const lineCount = text ? text.split('\n').length : 0;

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 bg-[#0d1117]">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-5xl flex items-center justify-between mb-6"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/20">
            <Terminal className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">PurePaste</h1>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-widest">Plain Text Engine</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowInfo(!showInfo)}
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 transition-colors"
            title="How it works"
          >
            <Info className="w-5 h-5" />
          </button>
          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-2 rounded-lg hover:bg-gray-800 text-gray-400 transition-colors"
          >
            <Github className="w-5 h-5" />
          </a>
        </div>
      </motion.header>

      {/* Main Editor Container */}
      <motion.main 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "w-full max-w-5xl bg-[#161b22] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col transition-all duration-300",
          isFullscreen ? "fixed inset-4 z-50 max-w-none" : "h-[70vh]"
        )}
      >
        {/* Editor Toolbar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-[#0d1117]/50">
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/50" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
              <div className="w-3 h-3 rounded-full bg-green-500/50" />
            </div>
            <div className="h-4 w-[1px] bg-gray-800" />
            <div className="flex items-center gap-2 text-xs font-mono text-gray-500">
              <FileText className="w-3.5 h-3.5" />
              <span>buffer.txt</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClear}
              disabled={!text}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-400 hover:text-red-400 hover:bg-red-400/10 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
            <button
              onClick={handleCopy}
              disabled={!text}
              className={cn(
                "flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                isCopied 
                  ? "bg-green-600 text-white" 
                  : "bg-blue-600 text-white hover:bg-blue-500 active:scale-95 disabled:opacity-50 disabled:active:scale-100"
              )}
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Clipboard className="w-3.5 h-3.5" />
                  <span>Copy Plain Text</span>
                </>
              )}
            </button>
            <div className="h-4 w-[1px] bg-gray-800 mx-1" />
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-500 transition-colors"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Editor Body */}
        <div className="flex-1 flex overflow-hidden relative">
          {/* Line Numbers */}
          <div className="w-12 bg-[#0d1117] border-r border-gray-800 flex flex-col items-end py-4 pr-3 select-none">
            {Array.from({ length: Math.max(lineCount, 20) }).map((_, i) => (
              <div key={i} className="text-[10px] font-mono text-gray-700 leading-6">
                {i + 1}
              </div>
            ))}
          </div>

          {/* Text Area */}
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onPaste={handlePaste}
            placeholder="Paste your formatted text here (HTML, Rich Text, etc.)... it will be converted to plain text instantly."
            className="flex-1 bg-transparent p-4 font-mono text-sm leading-6 text-gray-300 outline-none resize-none custom-scrollbar placeholder:text-gray-700"
            spellCheck={false}
          />

          {/* Empty State Overlay */}
          <AnimatePresence>
            {!text && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center text-gray-600"
              >
                <Clipboard className="w-12 h-12 mb-4 opacity-10" />
                <p className="text-sm font-medium opacity-40">Command + V to strip formatting</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer / Stats */}
        <div className="px-4 py-2 border-t border-gray-800 bg-[#0d1117]/50 flex items-center justify-between text-[10px] font-mono text-gray-500">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="text-gray-600">LINES</span>
              <span className="text-blue-500 font-bold">{lineCount}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-gray-600">WORDS</span>
              <span className="text-blue-500 font-bold">{wordCount}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-gray-600">CHARS</span>
              <span className="text-blue-500 font-bold">{charCount}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-gray-800 text-gray-400">UTF-8</span>
            <span className="px-1.5 py-0.5 rounded bg-gray-800 text-gray-400">PLAIN TEXT</span>
          </div>
        </div>
      </motion.main>

      {/* Info Modal */}
      <AnimatePresence>
        {showInfo && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowInfo(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-[#161b22] border border-gray-800 rounded-2xl p-6 shadow-2xl"
            >
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-500" />
                About PurePaste
              </h2>
              <div className="space-y-4 text-gray-400 text-sm leading-relaxed">
                <p>
                  PurePaste is a specialized tool designed for developers, writers, and power users who need to strip formatting from text quickly.
                </p>
                <div className="bg-[#0d1117] p-4 rounded-xl border border-gray-800">
                  <h3 className="text-white text-xs font-bold uppercase tracking-wider mb-2">How it works</h3>
                  <ul className="space-y-2 list-disc list-inside">
                    <li>Intercepts the <code className="text-blue-400 bg-blue-400/10 px-1 rounded">paste</code> event</li>
                    <li>Extracts only the <code className="text-blue-400 bg-blue-400/10 px-1 rounded">text/plain</code> data</li>
                    <li>Discards HTML, CSS, and rich-text metadata</li>
                    <li>Maintains line breaks and spacing</li>
                  </ul>
                </div>
                <p>
                  Perfect for cleaning up text from PDFs, websites, or Word documents before pasting into code editors or emails.
                </p>
              </div>
              <button 
                onClick={() => setShowInfo(false)}
                className="w-full mt-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl transition-colors"
              >
                Got it
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Background Decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-600/5 blur-[120px]" />
      </div>
    </div>
  );
}
